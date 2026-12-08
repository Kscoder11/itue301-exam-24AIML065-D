import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../AuthContext'
import AppointmentCard from '../components/AppointmentCard'
import { statuses, types } from '../visits'

export default function MyAppointmentsPage() {
  const { token, role, logout } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('All')
  const [type, setType] = useState('All')
  const [attempt, setAttempt] = useState(0)
  const [actionError, setActionError] = useState('')
  useEffect(() => {
    const abort = new AbortController()
    async function load() {
      setLoading(true)
      setError('')
      try {
        const data = await api('/appointments/my', { token, signal: abort.signal })
        if (!abort.signal.aborted) setAppointments(data.appointments)
      } catch (err) {
        if (abort.signal.aborted) return
        if (err.status === 401) logout()
        else setError('Unable to load your appointments. Please try again.')
      } finally { if (!abort.signal.aborted) setLoading(false) }
    }
    load()
    return () => abort.abort()
  }, [token, logout, attempt])

  async function cancel(number) {
    const item = appointments.find(a => a.appointmentNo === number)
    setActionError('')
    try {
      const { appointment } = await api('/appointments/' + item._id + '/cancel', { method: 'PATCH', token })
      setAppointments(items => items.map(a => a._id === item._id ? appointment : a))
    } catch (err) {
      if (err.status === 401) logout()
      else setActionError(err.message)
    }
  }
  const visible = appointments.filter(a => (status === 'All' || a.status === status) && (type === 'All' || a.visitType === type))
  return <main className="page"><span className="eyebrow">Appointment desk</span>
    <div className="row"><h1>My appointments</h1>{role === 'patient' && <Link className="action" to="/book-appointment">Book a visit</Link>}</div>
    <div className="filters"><label>Status<select value={status} onChange={e => setStatus(e.target.value)}>{['All', ...statuses].map(s => <option key={s}>{s}</option>)}</select></label>
      <label>Visit type<select value={type} onChange={e => setType(e.target.value)}>{['All', ...types].map(t => <option key={t}>{t}</option>)}</select></label></div>
    {loading ? <p role="status">Loading your appointments…</p> : error ? <div role="alert"><p className="error">{error}</p><button className="secondary" onClick={() => setAttempt(n => n + 1)}>Try again</button></div> :
      visible.length ? <div className="grid">{visible.map(a => <AppointmentCard key={a._id} {...a} doctorName={a.doctorId?.name || 'Doctor unavailable'} onCancel={cancel} />)}</div> :
      <p className="sheet">{appointments.length ? 'No appointments match these filters.' : 'You have no appointments yet.'}</p>}
    {actionError && <p className="error" role="alert">{actionError}</p>}
  </main>
}
