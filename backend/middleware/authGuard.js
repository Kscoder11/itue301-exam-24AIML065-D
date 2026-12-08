import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import { fail } from '../domain.js'

export default function authGuard(req, res, next) {
  const token = /^Bearer (\S+)$/i.exec(req.get('Authorization') || '')?.[1]
  if (!token) fail(401, 'A Bearer token is required.')
  try {
    const { sub, role } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] })
    if (!mongoose.isObjectIdOrHexString(sub) || !['patient', 'doctor', 'admin'].includes(role)) throw new Error()
    req.user = { id: sub, role }
  } catch { fail(401, 'Your session is invalid or expired.') }
  next()
}
