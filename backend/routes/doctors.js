import { Router } from 'express'
import Doctor from '../models/Doctor.js'
import authorize from '../middleware/authorize.js'
import { fail } from '../domain.js'

const router = Router()
router.get('/', async (req, res) => {
  const doctors = await Doctor.find().sort({ name: 1 }).lean()
  res.json({ success: true, doctors })
})

router.patch('/:id', authorize('doctor', 'admin'), async (req, res) => {
  if (req.user.role === 'doctor' && req.user.id !== req.params.id) fail(403, 'You may update only your own availability.')
  if (typeof req.body?.isAvailable !== 'boolean') fail(400, 'isAvailable must be a Boolean.')
  const doctor = await Doctor.findByIdAndUpdate(req.params.id, { isAvailable: req.body.isAvailable }, { new: true, runValidators: true })
  if (!doctor) fail(404, 'Doctor not found.')
  res.json({ success: true, doctor })
})
export default router
