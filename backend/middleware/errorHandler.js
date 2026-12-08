export default function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err)
  if (err.type === 'entity.parse.failed') return res.status(400).json({ success: false, message: 'Invalid JSON body.' })
  const status = err.status || 500
  if (status >= 500) console.error('[API error]', err.name)
  res.status(status).json({ success: false, message: status >= 500 ? 'An unexpected server error occurred.' : err.message })
}
