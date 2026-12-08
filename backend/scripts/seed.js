import mongoose from 'mongoose'
import bcrypt from 'bcrypt'
import User from '../models/User.js'
import Doctor from '../models/Doctor.js'

const doctors = [
  { _id: '650000000000000000000001', name: 'Dr. Mira Shah', specialization: 'General medicine', consultationFee: 500, isAvailable: true },
  { _id: '650000000000000000000002', name: 'Dr. Arjun Rao', specialization: 'Dermatology', consultationFee: 750, isAvailable: true },
  { _id: '650000000000000000000003', name: 'Dr. Leela Das', specialization: 'Cardiology', consultationFee: 900, isAvailable: false },
]

try {
  const password = process.env.SEED_DOCTOR_PASSWORD || ''
  if (password.length < 8 || Buffer.byteLength(password) > 72) throw new Error('Set SEED_DOCTOR_PASSWORD to at least 8 characters and at most 72 UTF-8 bytes.')
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 })
  await Promise.all([User.init(), Doctor.init()])
  for (const doctor of doctors) {
    await Doctor.updateOne({ _id: doctor._id }, { $setOnInsert: doctor }, { upsert: true, runValidators: true })
  }
  const email = (process.env.SEED_DOCTOR_EMAIL || 'doctor@example.test').trim().toLowerCase()
  const doctor = doctors[0]
  const existing = await User.findById(doctor._id)
  if (existing && (existing.role !== 'doctor' || existing.email !== email)) throw new Error('Seed identity already belongs to a different account.')
  if (!existing) {
    await User.create({ _id: doctor._id, name: doctor.name, email, password: await bcrypt.hash(password, 12), phone: '9000000001', role: 'doctor' })
  }
  console.log('Three doctor records are ready. Doctor login: ' + email)
} catch (err) {
  console.error('Seed failed:', err.code === 11000 ? 'Email already in use.' : err.message)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
