import { randomUUID } from 'node:crypto'
import mongoose from 'mongoose'
import Disease from '../models/Disease.js'
import DiseaseMedicine from '../models/DiseaseMedicine.js'
import Doctor from '../models/Doctor.js'
import Hospital from '../models/Hospital.js'
import Medicine from '../models/Medicine.js'
import { ApiError } from '../middleware/errorHandler.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { sampleRecords } from '../services/recordStore.js'

const definitions = {
  diseases: { model: Disease, sampleKey: 'diseases', required: ['name', 'description'] },
  medicines: { model: Medicine, sampleKey: 'medicines', required: ['name', 'category', 'uses'] },
  hospitals: { model: Hospital, sampleKey: 'hospitals', required: ['name', 'address', 'city', 'latitude', 'longitude'] },
}

function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function entityConfig(entity) {
  const definition = definitions[entity]
  if (!definition) throw new ApiError(404, 'Admin resource not found.')
  return definition
}

function sampleId(entity, record) {
  return record.id || record.slug || slugify(record.name)
}

function sanitizeRecord(entity, record) {
  if (entity === 'diseases') {
    return { ...record, id: record.id || String(record._id || record.slug), medicineNames: record.medicineNames || [] }
  }
  return { ...record, id: record.id || String(record._id || sampleId(entity, record)) }
}

async function listEntity(entity) {
  const config = entityConfig(entity)
  if (config.model.db.readyState !== 1) return sampleRecords[config.sampleKey].map((record) => sanitizeRecord(entity, record))
  const records = await config.model.find().lean()
  if (entity !== 'diseases') return records.map((record) => sanitizeRecord(entity, record))

  const mappings = await DiseaseMedicine.find().populate('medicineId', 'name').lean()
  const medicineNames = new Map()
  for (const mapping of mappings) {
    const names = medicineNames.get(String(mapping.diseaseId)) || []
    if (mapping.medicineId) names.push(mapping.medicineId.name)
    medicineNames.set(String(mapping.diseaseId), names)
  }
  return records.map((record) => sanitizeRecord(entity, { ...record, medicineNames: medicineNames.get(String(record._id)) || [] }))
}

async function makeDiseaseMappings(diseaseId, names = []) {
  if (!Array.isArray(names) || names.some((name) => typeof name !== 'string')) throw new ApiError(400, 'medicineNames must be an array of medicine names.')
  const uniqueNames = [...new Set(names.map((name) => name.trim()).filter(Boolean))]
  const medicines = uniqueNames.length ? await Medicine.find({ name: { $in: uniqueNames } }) : []
  if (medicines.length !== uniqueNames.length) throw new ApiError(400, 'Every mapped medicine must exist in the medicine collection.')
  await DiseaseMedicine.deleteMany({ diseaseId })
  if (medicines.length) {
    await DiseaseMedicine.insertMany(medicines.map((medicine) => ({ diseaseId, medicineId: medicine._id })))
  }
}

async function writeRecord(entity, current, payload, isCreate) {
  const config = entityConfig(entity)
  const currentData = current?.toObject ? current.toObject() : current
  const merged = { ...(currentData || {}), ...payload }
  for (const field of config.required) {
    if (merged[field] === undefined || merged[field] === null || String(merged[field]).trim() === '') {
      throw new ApiError(400, `${field} is required.`)
    }
  }

  if (entity === 'hospitals') {
    const latitude = Number(merged.latitude)
    const longitude = Number(merged.longitude)
    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      throw new ApiError(400, 'latitude or longitude is out of range.')
    }
    merged.latitude = latitude
    merged.longitude = longitude
    for (const field of ['emergency', 'open24Hours', 'openNow']) {
      if (merged[field] !== undefined && typeof merged[field] !== 'boolean') throw new ApiError(400, `${field} must be a boolean.`)
    }
    merged.emergency = merged.emergency ?? false
    merged.open24Hours = merged.open24Hours ?? false
    merged.openNow = Boolean(merged.openNow || merged.open24Hours)
    if (merged.ownershipType !== undefined && !['Government', 'Private', 'Other'].includes(merged.ownershipType)) {
      throw new ApiError(400, 'ownershipType must be Government, Private, or Other.')
    }
    merged.ownershipType = merged.ownershipType || 'Other'
    merged.city = merged.city || 'Central District'
    merged.directionsUrl = merged.directionsUrl || `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`
  }

  if (entity === 'diseases') {
    merged.slug = payload.slug || (currentData?.name !== merged.name ? slugify(merged.name) : merged.slug || slugify(merged.name))
    merged.symptoms = Array.isArray(merged.symptoms) ? merged.symptoms : []
    merged.precautions = Array.isArray(merged.precautions) ? merged.precautions : []
  }
  if (entity === 'medicines') {
    merged.sideEffects = Array.isArray(merged.sideEffects) ? merged.sideEffects : []
    merged.warnings = Array.isArray(merged.warnings) ? merged.warnings : []
    merged.educationalOnly = true
  }

  if (config.model.db.readyState === 1) {
    const record = isCreate ? new config.model(merged) : await config.model.findByIdAndUpdate(current._id, merged, { new: true, runValidators: true })
    if (isCreate) await record.save()
    if (entity === 'diseases') await makeDiseaseMappings(record._id, merged.medicineNames || [])
    return sanitizeRecord(entity, record.toObject ? record.toObject() : record)
  }

  const target = sampleRecords[config.sampleKey]
  if (current) Object.assign(current, merged)
  else {
    const record = { ...merged, id: randomUUID() }
    target.push(record)
    current = record
  }
  return sanitizeRecord(entity, current)
}

export const listAdminRecords = asyncHandler(async (req, res) => {
  const records = await listEntity(req.params.entity)
  res.json({ count: records.length, records })
})

export const createAdminRecord = asyncHandler(async (req, res) => {
  const entity = req.params.entity
  const config = entityConfig(entity)
  const payload = req.body || {}
  if (entity === 'diseases' && payload.medicineNames !== undefined) {
    if (!Array.isArray(payload.medicineNames)) throw new ApiError(400, 'medicineNames must be an array of medicine names.')
    if (config.model.db.readyState !== 1 && payload.medicineNames.some((name) => !sampleRecords.medicines.some((medicine) => medicine.name === name))) {
      throw new ApiError(400, 'Every mapped medicine must exist in the medicine collection.')
    }
  }
  const record = await writeRecord(entity, null, payload, true)
  res.status(201).json({ record })
})

export const updateAdminRecord = asyncHandler(async (req, res) => {
  const entity = req.params.entity
  const config = entityConfig(entity)
  let current
  if (config.model.db.readyState === 1) {
    if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, 'Record not found.')
    current = await config.model.findById(req.params.id)
    if (!current) throw new ApiError(404, 'Record not found.')
  } else {
    current = sampleRecords[config.sampleKey].find((record) => String(sampleId(entity, record)) === req.params.id)
    if (!current) throw new ApiError(404, 'Record not found.')
  }
  const record = await writeRecord(entity, current, req.body || {}, false)
  res.json({ record })
})

export const deleteAdminRecord = asyncHandler(async (req, res) => {
  const entity = req.params.entity
  const config = entityConfig(entity)
  if (config.model.db.readyState === 1) {
    if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, 'Record not found.')
    const current = await config.model.findById(req.params.id)
    if (!current) throw new ApiError(404, 'Record not found.')
    if (entity === 'diseases') await DiseaseMedicine.deleteMany({ diseaseId: current._id })
    if (entity === 'medicines') await DiseaseMedicine.deleteMany({ medicineId: current._id })
    await config.model.deleteOne({ _id: current._id })
  } else {
    const target = sampleRecords[config.sampleKey]
    const index = target.findIndex((record) => String(sampleId(entity, record)) === req.params.id)
    if (index < 0) throw new ApiError(404, 'Record not found.')
    const [removed] = target.splice(index, 1)
    if (entity === 'diseases') sampleRecords.diseaseMedicines = sampleRecords.diseaseMedicines.filter((mapping) => mapping.diseaseId !== sampleId(entity, removed))
    if (entity === 'medicines') sampleRecords.diseases.forEach((disease) => { disease.medicineNames = disease.medicineNames.filter((name) => name !== removed.name) })
  }
  res.json({ deleted: true, id: req.params.id })
})