import { asyncHandler } from '../utils/asyncHandler.js'
import { ApiError } from '../middleware/errorHandler.js'
import { searchNearbyCare } from '../services/openStreetMapService.js'

function parseCoordinates(query) {
  const hasLatitude = query.latitude !== undefined
  const hasLongitude = query.longitude !== undefined
  if (hasLatitude !== hasLongitude || !hasLatitude) {
    throw new ApiError(400, 'latitude and longitude must be supplied together.')
  }

  const latitude = Number(query.latitude)
  const longitude = Number(query.longitude)
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 ||
    !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    throw new ApiError(400, 'latitude or longitude is out of range.')
  }
  return { latitude, longitude }
}

export const listNearbyCare = asyncHandler(async (req, res) => {
  const coordinates = parseCoordinates(req.query)
  const radius = Number(req.query.radius || 10000)
  if (!Number.isFinite(radius) || radius < 100 || radius > 50000) {
    throw new ApiError(400, 'radius must be between 100 and 50000 meters.')
  }

  const facilities = await searchNearbyCare({ ...coordinates, radius })
  res.json({ count: facilities.length, source: 'openstreetmap', facilities })
})
