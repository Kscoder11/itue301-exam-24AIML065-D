import { Link } from 'react-router-dom'

export default function MyAppointmentsPage() {
  return <main className="page"><span className="eyebrow">Patient portal</span><h1>My appointments</h1>
    <Link className="action" to="/book-appointment">Book a visit</Link></main>
}
