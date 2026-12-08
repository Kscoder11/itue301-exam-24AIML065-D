export default function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err)
  if (err.type === 'entity.parse.failed') return res.status(400).json({ success: false, message: 'Invalid JSON body.' })
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(detail => detail.message)
    return res.status(400).json({ success: false, message: 'Validation failed.', errors })
  }
  if (err.name === 'CastError') return res.status(400).json({ success: false, message: 'Invalid identifier or field value.' })
  if (err.code === 11000) {
    const message = err.keyPattern?.email ? 'Email already registered.' :
      err.keyPattern?.doctorId ? 'This slot is already taken.' : 'A record with that identifier already exists.'
    return res.status(409).json({ success: false, message })
  }
  const status = err.status || 500
  if (status >= 500) console.error('[API error]', err.name)
  res.status(status).json({ success: false, message: status >= 500 ? 'An unexpected server error occurred.' : err.message })
}
