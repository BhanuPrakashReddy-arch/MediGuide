import diseaseData from '../data/diseases.json' with { type: 'json' }
import medicineData from '../data/medicines.json' with { type: 'json' }
import Disease from '../models/Disease.js'
import DiseaseMedicine from '../models/DiseaseMedicine.js'
import Medicine from '../models/Medicine.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { escapeRegex } from '../utils/query.js'
import { sampleRecords } from '../services/recordStore.js'

function enrichSampleDiseases(records) {
  return records.map((disease) => ({
    ...disease,
    recommendedMedicines: (disease.medicineNames || []).map((name) => {
      const medicine = sampleRecords.medicines.find((entry) => entry.name === name) || medicineData.find((entry) => entry.name === name)
      return medicine ? {
        name: medicine.name,
        category: medicine.category,
        uses: medicine.uses,
        sideEffects: medicine.sideEffects,
        warnings: medicine.warnings,
        generalDosageInformation: medicine.generalDosageInformation || 'Follow the product label or a clinician’s instructions; this guide does not provide an individual dose.',
        educationalOnly: true,
      } : null
    }).filter(Boolean),
  }))
}

async function loadDiseases() {
  if (Disease.db.readyState !== 1) return enrichSampleDiseases(sampleRecords.diseases)
  const [diseases, mappings] = await Promise.all([
    Disease.find().lean(),
    DiseaseMedicine.find().populate('medicineId').lean(),
  ])
  const byDisease = new Map()
  for (const mapping of mappings) {
    if (!mapping.medicineId) continue
    const key = String(mapping.diseaseId)
    const medicines = byDisease.get(key) || []
    medicines.push({
      name: mapping.medicineId.name,
      category: mapping.medicineId.category,
      uses: mapping.medicineId.uses,
      sideEffects: mapping.medicineId.sideEffects,
      warnings: mapping.medicineId.warnings,
      generalDosageInformation: mapping.generalDosageInformation || mapping.medicineId.generalDosageInformation,
      educationalOnly: true,
    })
    byDisease.set(key, medicines)
  }
  return diseases.map((disease) => ({ ...disease, recommendedMedicines: byDisease.get(String(disease._id)) || [] }))
}

function filterDiseases(diseases, search) {
  if (!search) return diseases
  const matcher = new RegExp(escapeRegex(search), 'i')
  return diseases.filter((disease) => matcher.test(disease.name) || matcher.test(disease.description) || disease.symptoms.some((symptom) => matcher.test(symptom)))
}

export const listDiseases = asyncHandler(async (req, res) => {
  const diseases = filterDiseases(await loadDiseases(), req.query.search?.trim())
  res.json({ count: diseases.length, source: Disease.db.readyState === 1 ? 'mongodb' : 'sample', diseases })
})

export const getDisease = asyncHandler(async (req, res) => {
  const diseases = await loadDiseases()
  const disease = diseases.find((entry) => entry.slug === req.params.slug || String(entry._id || '') === req.params.slug)
  if (!disease) return res.status(404).json({ error: { message: 'Disease information was not found.' } })
  res.json({ disease })
})