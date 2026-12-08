import { useEffect, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../AuthContext'
import { feeFor, slots, types } from '../visits'

export default function BookAppointmentPage() {
  const { token, logout } = useAuth()
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [doctorId, setDoctorId] = useState('')
  const [date, setDate] = useState('')
  const [timeSlot, setTimeSlot] = useState('')
  const [visitType, setVisitType] = useState('in-person')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    const abort = new AbortController()
    api('/doctors', { token, signal: abort.signal }).then(data => setDoctors(data.doctors))
      .catch(err => { if (!abort.signal.aborted) { setMessage(err.message); if (err.status === 401) logout() } })
      .finally(() => { if (!abort.signal.aborted) setLoading(false) })
    return () => abort.abort()
  }, [token, logout])
  const doctor = doctors.find(item => item._id === doctorId)
  const today = new Date().toISOString().slice(0, 10)
  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      const { appointment } = await api('/appointments', {
        method: 'POST', token, body: { doctorId, date, timeSlot, visitType },
      })
      setMessage('Appointment booked: ' + appointment.appointmentNo)
      setTimeSlot('')
    } catch (err) {
      if (err.status === 401) logout()
      else setMessage(err.message)
    } finally { setBusy(false) }
  }
  return <main className="page narrow"><span className="eyebrow">Patient portal</span><h1>Book a visit</h1>
    <form className="sheet" onSubmit={submit}>
      <label>Doctor<select value={doctorId} onChange={e => setDoctorId(e.target.value)} required>
        <option value="">{loading ? 'Loading doctors…' : 'Choose a doctor'}</option>
        {doctors.map(d => <option key={d._id} value={d._id} disabled={!d.isAvailable}>{d.name} · {d.specialization}{!d.isAvailable && ' (unavailable)'}</option>)}
      </select></label>
      <div className="pair"><label>Date<input type="date" min={today} value={date} onChange={e => setDate(e.target.value)} required /></label>
        <label>Time slot<select value={timeSlot} onChange={e => setTimeSlot(e.target.value)} required><option value="">Choose a time</option>{slots.map(t => <option key={t}>{t}</option>)}</select></label></div>
      <label>Visit type<select value={visitType} onChange={e => setVisitType(e.target.value)}>{types.map(t => <option key={t}>{t}</option>)}</select></label>
      <div className="fee">Payable fee: <strong>{doctor ? '₹' + feeFor(doctor, visitType) : '—'}</strong></div>
      <button disabled={!doctor || busy}>{busy ? 'Booking…' : 'Book appointment'}</button>
      {message && <p role="status">{message}</p>}
    </form></main>
}
