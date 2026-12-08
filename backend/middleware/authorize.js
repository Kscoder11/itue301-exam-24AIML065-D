import { fail } from '../domain.js'

export default function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) fail(403, 'Your role cannot perform this action.')
    next()
  }
}
