import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import mongoose from 'mongoose'
import jwt from 'jsonwebtoken'
import app from '../app.js'
import Doctor from '../models/Doctor.js'
import Appointment from '../models/Appointment.js'

test('concurrent reservation, cancellation, ownership and status transitions', async t => {
  process.env.JWT_SECRET ||= randomUUID()
  const database = 'medislot_test_' + randomUUID().replaceAll('-', '')
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017', { dbName: database, serverSelectionTimeoutMS: 5000 })
  t.after(async () => {
    // The connection explicitly selects the disposable database named above.
    await mongoose.connection.dropDatabase()
    await mongoose.disconnect()
  })
  await Appointment.init()
  const server = app.listen(0, '127.0.0.1')
  await new Promise(resolve => server.once('listening', resolve))
  t.after(() => new Promise(resolve => server.close(resolve)))
  const root = 'http://127.0.0.1:' + server.address().port + '/api/v1'
  const doctor = await Doctor.create({ name: 'Test Doctor', specialization: 'General', consultationFee: 503 })
  const sign = (role, id = new mongoose.Types.ObjectId()) => jwt.sign({ role }, process.env.JWT_SECRET, { subject: String(id) })
  const patients = [sign('patient'), sign('patient')]
  const clinician = sign('doctor', doctor._id)
  async function call(token, path, method, body) {
    const res = await fetch(root + path, { method, headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    return { status: res.status, data: await res.json() }
  }
  const body = { doctorId: String(doctor._id), date: '2099-06-12', timeSlot: '09:00', visitType: 'video', fee: 1 }
  const race = await Promise.all(patients.map(token => call(token, '/appointments', 'POST', body)))
  assert.deepEqual(race.map(r => r.status).sort(), [201, 409])
  const winner = race.findIndex(r => r.status === 201)
  const first = race[winner].data.appointment
  assert.equal(first.fee, 402)
  assert.equal(first.date, '2099-06-12T00:00:00.000Z')
  const original = '/appointments/' + first._id
  assert.equal((await call(patients[1 - winner], original + '/cancel', 'PATCH')).status, 404)
  assert.equal((await call(patients[winner], original + '/cancel', 'PATCH')).status, 200)
  const newVisit = await call(patients[1 - winner], '/appointments', 'POST', body)
  assert.equal(newVisit.status, 201)
  const current = '/appointments/' + newVisit.data.appointment._id
  const advance = status => call(clinician, current + '/status', 'PATCH', { status })
  assert.equal((await advance('completed')).status, 400)
  assert.equal((await advance('checked-in')).status, 200)
  assert.equal((await call(patients[1 - winner], current + '/cancel', 'PATCH')).status, 400)
  assert.equal((await advance('in-consultation')).status, 200)
  assert.equal((await advance('checked-in')).status, 400)
  assert.equal((await advance('completed')).status, 200)
  const mine = await call(patients[winner], '/appointments/my', 'GET')
  assert.equal(mine.data.appointments.length, 1)
  assert.equal(mine.data.appointments[0].doctorId.name, doctor.name)
  assert.equal((await call(patients[winner], '/appointments/bad-id/cancel', 'PATCH')).status, 400)
})
