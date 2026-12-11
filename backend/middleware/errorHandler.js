export class ApiError extends Error {
  constructor(statusCode, message, details) {
    super(message)
    this.name = 'ApiError'
    this.statusCode = statusCode
    this.details = details
  }
}

export function notFoundHandler(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`))
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)

  const statusCode = error.statusCode || error.status || (
    error.type === 'entity.parse.failed' || ['ValidationError', 'CastError'].includes(error.name) ? 400 :
      error.code === 11000 ? 409 : 500
  )
  const message = statusCode >= 500 ? 'An unexpected server error occurred.' : error.message
  if (statusCode >= 500) console.error(error)

  res.status(statusCode).json({
    error: { message, ...(error.details ? { details: error.details } : {}) },
  })
}