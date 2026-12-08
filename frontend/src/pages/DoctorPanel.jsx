import { useEffect, useState } from 'react'
import { api } from '../api'
import { useAuth } from '../AuthContext'
import { formatDate } from '../visits'

const next = { booked: 'checked-in', 'checked-in': 'in-consultation', 'in-consultation': 'completed' }

export default function DoctorPanel() {
  const { token, logout } = useAuth()
  const [queue, setQueue] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    const abort = new AbortController()
    api('/appointments/doctor', { token, signal: abort.signal }).then(data => setQueue(data.appointments))
      .catch(err => { if (!abort.signal.aborted) { if (err.status === 401) logout(); else setError(err.message) } })
      .finally(() => { if (!abort.signal.aborted) setLoading(false) })
    return () => abort.abort()
  }, [token, logout])
  async function advance(a) {
    setError('')
    try {
      const { appointment } = await api('/appointments/' + a._id + '/status', { token, method: 'PATCH', body: { status: next[a.status] } })
      setQueue(items => items.map(item => item._id === a._id ? { ...item, status: appointment.status } : item))
    } catch (err) { if (err.status === 401) logout(); else setError(err.message) }
  }
  return <main className="page"><span className="eyebrow">Clinician workspace</span><h1>Doctor panel</h1>
    <h2>Patient visits</h2>
    {error && <p className="error" role="alert">{error}</p>}
    {loading ? <p role="status">Loading your queue…</p> : queue.length ? <div className="grid">{queue.map(a =>
      <article key={a._id} className="card"><small>{a.appointmentNo}</small><h2>{a.patientId?.name}</h2>
        <p>{formatDate(a.date)} · {a.timeSlot} · {a.visitType}</p><p>Status: {a.status}</p>
        {next[a.status] && <button onClick={() => advance(a)}>Move to {next[a.status]}</button>}
      </article>)}</div> : !error && <p className="sheet">No patient visits scheduled.</p>}
  </main>
}
