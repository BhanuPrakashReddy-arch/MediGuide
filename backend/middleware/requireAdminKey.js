import { timingSafeEqual } from 'node:crypto'
import { ApiError } from './errorHandler.js'

export function requireAdminKey(req, res, next) {
  const expected = process.env.ADMIN_API_KEY
  if (!expected) return next(new ApiError(503, 'Admin management is not configured on this server.'))

  const supplied = req.get('x-admin-key') || ''
  const expectedBuffer = Buffer.from(expected)
  const suppliedBuffer = Buffer.from(supplied)
  const matches = expectedBuffer.length === suppliedBuffer.length && timingSafeEqual(expectedBuffer, suppliedBuffer)
  if (!matches) return next(new ApiError(401, 'A valid admin key is required.'))
  return next()
}