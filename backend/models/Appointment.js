import mongoose from 'mongoose'
import { slots, statuses, types } from '../domain.js'

const schema = new mongoose.Schema({
  appointmentNo: { type: String, unique: true, required: true },
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  date: { type: Date, required: true },
  timeSlot: { type: String, enum: slots, required: true },
  visitType: { type: String, enum: types, required: true },
  fee: { type: Number, required: true, min: 0 },
  status: { type: String, enum: statuses, required: true, default: 'booked' },
}, { collection: 'Appointment', timestamps: true })

// A cancelled visit releases the slot while its history stays in the collection.
schema.index({ doctorId: 1, date: 1, timeSlot: 1 }, {
  name: 'one_active_visit_per_slot', unique: true,
  partialFilterExpression: { status: { $in: statuses.filter(status => status !== 'cancelled') } },
})
schema.index({ patientId: 1, date: -1 })

export default mongoose.model('Appointment', schema)
