import { Navigate, Route, Routes } from 'react-router-dom'
import NavBar from './components/NavBar'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import BookAppointmentPage from './pages/BookAppointmentPage'
import MyAppointmentsPage from './pages/MyAppointmentsPage'
import { lazy, Suspense } from 'react'

const DoctorPanel = lazy(() => import('./pages/DoctorPanel'))

export default function App() {
  return <><NavBar /><Routes>
    <Route path="/" element={<LoginPage />} />
    <Route element={<ProtectedRoute />}>
      <Route path="/my-appointments" element={<MyAppointmentsPage />} />
      <Route path="/book-appointment" element={<BookAppointmentPage />} />
    </Route>
    <Route element={<ProtectedRoute requiredRole="doctor" />}>
      <Route path="/doctor" element={<Suspense fallback={<p className="page" role="status">Loading doctor tools…</p>}><DoctorPanel /></Suspense>} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></>
}
