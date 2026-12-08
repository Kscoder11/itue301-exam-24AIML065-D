import mongoose from 'mongoose'
import app from './app.js'
import './listeners/reminderListener.js'

try {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('Set a JWT_SECRET of at least 32 characters.')
  if (!process.env.MONGO_URI) throw new Error('Set MONGO_URI in backend/.env.')
  await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 5000 })
  await Promise.all(mongoose.modelNames().map(name => mongoose.model(name).init()))
  const port = Number(process.env.PORT || 5000)
  app.listen(port, () => console.log('MediSlot API listening on port ' + port))
} catch (err) {
  console.error('Startup failed:', err.name === 'Error' ? err.message : err.name)
  await mongoose.disconnect()
  process.exitCode = 1
}
