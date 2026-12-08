import { Router } from 'express'
import { randomUUID } from 'node:crypto'
import Appointment from '../models/Appointment.js'
import Doctor from '../models/Doctor.js'
import appointmentEvents from '../events/appointmentEvents.js'
import authorize from '../middleware/authorize.js'
import validateAppointment from '../middleware/validateAppointment.js'
import { fail, workflow } from '../domain.js'

const router = Router()
router.get('/my', async (req, res) => {
  const appointments = await Appointment.find({ patientId: req.user.id }).sort({ date: -1, timeSlot: 1 }).populate('doctorId', 'name specialization')
  res.json({ success: true, appointments })
})
router.get('/doctor', authorize('doctor'), async (req, res) => {
  const appointments = await Appointment.find({ doctorId: req.user.id }).sort({ date: 1, timeSlot: 1 }).populate('patientId', 'name')
  res.json({ success: true, appointments })
})
router.post('/', authorize('patient'), validateAppointment, async (req, res) => {
  const doctor = await Doctor.findById(req.booking.doctorId)
  if (!doctor?.isAvailable) fail(400, 'This doctor is unavailable for booking.')
  const { doctorId, date, timeSlot, visitType } = req.booking
  if (await Appointment.exists({ doctorId, date, timeSlot, status: { $ne: 'cancelled' } })) fail(409, 'This slot is already taken.')
  const appointment = await Appointment.create({
    ...req.booking, appointmentNo: 'MS-' + randomUUID(), patientId: req.user.id,
    fee: visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee,
  })
  appointmentEvents.emit('appointment-booked', { appointmentNo: appointment.appointmentNo, doctorName: doctor.name, date, timeSlot })
  res.status(201).json({ success: true, appointment })
})

async function transition(req, from, to, owner) {
  const scope = { _id: req.params.id, [owner]: req.user.id }
  const updated = await Appointment.findOneAndUpdate({ ...scope, status: from }, { status: to }, { new: true, runValidators: true }).populate('doctorId', 'name specialization')
  if (updated) return updated
  if (!await Appointment.exists(scope)) fail(404, 'Appointment not found.')
  fail(400, 'The current appointment status does not allow this change.')
}
router.patch('/:id/cancel', authorize('patient'), async (req, res) => {
  const appointment = await transition(req, 'booked', 'cancelled', 'patientId')
  res.json({ success: true, appointment })
})
router.patch('/:id/status', authorize('doctor'), async (req, res) => {
  const index = workflow.indexOf(req.body?.status)
  if (index < 1) fail(400, 'Choose the next visit status.')
  const appointment = await transition(req, workflow[index - 1], workflow[index], 'doctorId')
  res.json({ success: true, appointment })
})
export default router
