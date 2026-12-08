import mongoose from 'mongoose'

const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, required: true, lowercase: true, trim: true, unique: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  password: { type: String, required: true, select: false },
  phone: { type: String, required: true, match: [/^\d{10}$/, 'Enter a 10-digit phone number.'] },
  role: { type: String, enum: ['patient', 'doctor', 'admin'], default: 'patient', required: true },
}, { collection: 'User', timestamps: true })

export default mongoose.model('User', schema)
