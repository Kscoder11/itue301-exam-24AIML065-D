import { Router } from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { fail } from '../domain.js'

const router = Router()
const publicUser = ({ _id, name, email, phone, role }) => ({ id: _id, name, email, phone, role })

router.post('/register', async (req, res) => {
  const { name, email, password, phone } = req.body || {}
  if (![name, email, phone, password].every(v => typeof v === 'string' && v.trim())) fail(400, 'Name, email, phone and password are required.')
  if (password.length < 8 || Buffer.byteLength(password) > 72) fail(400, 'Use at least 8 characters and at most 72 UTF-8 bytes for your password.')
  const user = await User.create({ name, email, phone, password: await bcrypt.hash(password, 12), role: 'patient' })
  res.status(201).json({ success: true, user: publicUser(user) })
})

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {}
  if (typeof email !== 'string' || typeof password !== 'string') fail(400, 'Email and password are required.')
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password')
  if (!user || !(await bcrypt.compare(password, user.password))) fail(401, 'Incorrect email or password.')
  const token = jwt.sign({ role: user.role }, process.env.JWT_SECRET, { subject: String(user._id), expiresIn: '2h', algorithm: 'HS256' })
  res.json({ success: true, user: publicUser(user), token })
})

export default router
