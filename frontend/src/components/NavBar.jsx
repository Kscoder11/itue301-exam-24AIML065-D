import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../AuthContext'

export default function NavBar() {
  const { user, role, logout } = useAuth()
  return <header className="navbar">
    <Link to="/" className="brand"><span className="mark" aria-hidden="true">✚</span>MediSlot</Link>
    {user && <nav aria-label="Primary">
      {role === 'patient' && <NavLink to="/book-appointment">Book a visit</NavLink>}
      <NavLink to="/my-appointments">My appointments</NavLink>
      {role === 'doctor' && <NavLink to="/doctor">Doctor panel</NavLink>}
    </nav>}
    {user ? <button className="secondary compact" onClick={logout}>Sign out</button> : <span className="clinic">Multi-speciality clinic</span>}
  </header>
}
