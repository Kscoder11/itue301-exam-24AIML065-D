import mongoose from 'mongoose'
import { fail, slots, types } from '../domain.js'

export default function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body || {}
  if (!mongoose.isObjectIdOrHexString(doctorId)) fail(400, 'Select a valid doctor.')
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) fail(400, 'Use YYYY-MM-DD for the date.')
  const midnight = new Date(date + 'T00:00:00.000Z')
  if (Number.isNaN(midnight.valueOf()) || midnight.toISOString().slice(0, 10) !== date) fail(400, 'Enter a valid calendar date.')
  if (date < new Date().toISOString().slice(0, 10)) fail(400, 'Select today or a future date.')
  if (!slots.includes(timeSlot)) fail(400, 'Choose one of the allowed time slots.')
  if (!types.includes(visitType)) fail(400, 'Choose an in-person or video visit.')
  req.booking = { doctorId, date: midnight, timeSlot, visitType }
  next()
}
