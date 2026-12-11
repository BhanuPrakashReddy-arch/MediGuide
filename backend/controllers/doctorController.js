import doctorData from '../data/doctors.json' with { type: 'json' }
import Doctor from '../models/Doctor.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { ApiError } from '../middleware/errorHandler.js'
import { escapeRegex } from '../utils/query.js'

export const listDoctors = asyncHandler(async (req, res) => {
  const hospital = req.query.hospital?.trim()
  const specialization = req.query.specialization?.trim()
  const rating = req.query.rating === undefined ? undefined : Number(req.query.rating)
  if (rating !== undefined && (!Number.isFinite(rating) || rating < 0 || rating > 5)) {
    throw new ApiError(400, 'rating must be a number between 0 and 5.')
  }

  const records = Doctor.db.readyState === 1 ? await Doctor.find().lean() : doctorData
  const doctors = records.filter((doctor) => (
    (!hospital || new RegExp(escapeRegex(hospital), 'i').test(doctor.hospital)) &&
    (!specialization || new RegExp(escapeRegex(specialization), 'i').test(doctor.specialization)) &&
    (rating === undefined || doctor.rating >= rating)
  ))
  res.json({ count: doctors.length, source: Doctor.db.readyState === 1 ? 'mongodb' : 'sample', doctors })
})