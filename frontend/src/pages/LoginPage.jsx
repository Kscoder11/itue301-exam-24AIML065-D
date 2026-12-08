import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../AuthContext'

export default function LoginPage() {
  const { token, role, login } = useAuth()
  const [register, setRegister] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (token) return <Navigate to={role === 'doctor' ? '/doctor' : '/my-appointments'} replace />
  async function submit(event) {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    setError('')
    try {
      if (register) await api('/auth/register', { method: 'POST', body: fields })
      login(await api('/auth/login', { method: 'POST', body: { email: fields.email, password: fields.password } }))
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }
  return <main className="login-layout">
    <section className="intro">
      <span className="eyebrow">Appointment desk</span>
      <h1>Your next visit<br />starts here.</h1>
      <p>Choose your doctor, reserve a time and follow your appointment from check-in to completion.</p>
      <div className="hours"><small>Booking hours</small><strong>09:00 <i>—</i> 12:30</strong><span>In-person &amp; video consultations</span></div>
    </section>
    <section className="login-form"><h2>{register ? 'Create an account' : 'Welcome back'}</h2>
      <p>{register ? 'Register to book your first appointment.' : 'Sign in to access your appointments.'}</p>
      <form onSubmit={submit}>
        {register && <><label>Full name<input name="name" autoComplete="name" required /></label>
          <label>Phone<input name="phone" type="tel" autoComplete="tel" required placeholder="10-digit mobile number" pattern="[0-9]{10}" /></label></>}
        <label>Email address<input type="email" name="email" autoComplete="email" placeholder="you@example.com" required /></label>
        <label>Password<input name="password" type="password" autoComplete={register ? 'new-password' : 'current-password'} minLength={register ? 8 : 1} required /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</button>
      </form>
      <button disabled={busy} className="text-button" onClick={() => { setRegister(!register); setError('') }}>
        {register ? 'Already registered? Sign in' : 'New patient? Create an account'}
      </button>
    </section>
  </main>
}
