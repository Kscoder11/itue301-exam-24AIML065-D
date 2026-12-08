import mongoose from 'mongoose'

const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  specialization: { type: String, required: true, trim: true },
  consultationFee: { type: Number, required: true, min: 0, max: 100000 },
  isAvailable: { type: Boolean, required: true, default: true },
}, { collection: 'Doctor', timestamps: true })

export default mongoose.model('Doctor', schema)
