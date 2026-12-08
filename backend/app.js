import express from 'express'
import cors from 'cors'
import auth from './routes/auth.js'
import doctors from './routes/doctors.js'
import appointments from './routes/appointments.js'
import requestLogger from './middleware/requestLogger.js'
import authGuard from './middleware/authGuard.js'
import notFound from './middleware/notFound.js'
import errorHandler from './middleware/errorHandler.js'

const app = express()
app.use(requestLogger)
app.use(cors({
  origin: (process.env.CLIENT_ORIGINS || 'http://localhost:5173,http://localhost:4173').split(',').map(v => v.trim()),
  exposedHeaders: ['X-Cache'],
}))
app.use(express.json({ limit: '32kb' }))
app.use('/api/v1/auth', auth)
app.use('/api/v1/doctors', authGuard, doctors)
app.use('/api/v1/appointments', authGuard, appointments)
app.use(notFound)
app.use(errorHandler)
export default app
