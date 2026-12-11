import Hospital from '../models/Hospital.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { ApiError } from '../middleware/errorHandler.js'
import { searchNearbyHospitals } from '../services/googlePlacesService.js'
import { asBoolean, escapeRegex } from '../utils/query.js'
import { sampleRecords } from '../services/recordStore.js'

function parseCoordinates(query) {
  const hasLatitude = query.latitude !== undefined
  const hasLongitude = query.longitude !== undefined
  if (hasLatitude !== hasLongitude) throw new ApiError(400, 'latitude and longitude must be supplied together.')
  if (!hasLatitude) return null
  const latitude = Number(query.latitude)
  const longitude = Number(query.longitude)
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    throw new ApiError(400, 'latitude or longitude is out of range.')
  }
  return { latitude, longitude }
}

function filterHospitals(records, query) {
  const city = query.city?.trim()
  const department = query.department?.trim().toLowerCase()
  const specialization = query.specialization?.trim().toLowerCase()
  const emergency = asBoolean(query.emergency)
  const openNow = asBoolean(query.openNow)
  const ownershipType = query.ownershipType?.trim().toLowerCase()
  const name = query.name?.trim()
  if (emergency === null) throw new ApiError(400, 'emergency must be true or false.')
  if (openNow === null) throw new ApiError(400, 'openNow must be true or false.')
  if (ownershipType && !['government', 'private', 'other'].includes(ownershipType)) throw new ApiError(400, 'ownershipType must be Government, Private, or Other.')

  return records.filter((hospital) => {
    if (name && !new RegExp(escapeRegex(name), 'i').test(hospital.name)) return false
    if (city && !new RegExp(escapeRegex(city), 'i').test(hospital.city || hospital.address)) return false
    if (department && ![...(hospital.departments || []), ...(hospital.specialization || [])].some((value) => value.toLowerCase().includes(department))) return false
    if (specialization && ![...(hospital.specialization || []), ...(hospital.departments || [])].some((value) => value.toLowerCase().includes(specialization))) return false
    if (emergency !== undefined && hospital.emergency !== emergency) return false
    if (openNow !== undefined && Boolean(hospital.openNow || hospital.open24Hours) !== openNow) return false
    if (ownershipType && String(hospital.ownershipType || 'Other').toLowerCase() !== ownershipType) return false
    return true
  })
}

export const listHospitals = asyncHandler(async (req, res) => {
  const coordinates = parseCoordinates(req.query)
  const radius = Number(req.query.radius || process.env.PLACES_SEARCH_RADIUS_METERS || 10000)
  if (!Number.isFinite(radius) || radius < 100 || radius > 50000) throw new ApiError(400, 'radius must be between 100 and 50000 meters.')

  if (coordinates && process.env.GOOGLE_MAPS_API_KEY) {
    const nearby = await searchNearbyHospitals({ ...coordinates, radius })
    if (nearby) return res.json({ count: nearby.length, source: 'google-places', hospitals: filterHospitals(nearby, req.query) })
  }

  const records = Hospital.db.readyState === 1 ? await Hospital.find().lean() : sampleRecords.hospitals
  const hospitals = filterHospitals(records, req.query)
  res.json({ count: hospitals.length, source: Hospital.db.readyState === 1 ? 'mongodb' : 'sample', hospitals })
})