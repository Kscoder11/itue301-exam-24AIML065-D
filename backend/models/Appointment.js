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

export default mongoose.model('Appointment', schema)
