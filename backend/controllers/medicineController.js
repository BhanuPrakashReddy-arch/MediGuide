import medicineData from '../data/medicines.json' with { type: 'json' }
import Medicine from '../models/Medicine.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { escapeRegex } from '../utils/query.js'

export const listMedicines = asyncHandler(async (req, res) => {
  const search = req.query.search?.trim()
  const category = req.query.category?.trim()
  const records = Medicine.db.readyState === 1 ? await Medicine.find().lean() : medicineData
  const matcher = search ? new RegExp(escapeRegex(search), 'i') : null
  const medicines = records.filter((medicine) => (
    (!category || medicine.category.toLowerCase().includes(category.toLowerCase())) &&
    (!matcher || matcher.test(medicine.name) || matcher.test(medicine.category) || matcher.test(medicine.uses))
  )).map(({ name, category: medicineCategory, uses, sideEffects, warnings, generalDosageInformation }) => ({
    name,
    category: medicineCategory,
    uses,
    sideEffects,
    warnings,
    generalDosageInformation: generalDosageInformation || 'Follow the product label or a clinician’s instructions; this guide does not provide an individual dose.',
    educationalOnly: true,
  }))

  res.json({ count: medicines.length, source: Medicine.db.readyState === 1 ? 'mongodb' : 'sample', medicines })
})