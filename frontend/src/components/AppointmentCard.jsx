import { formatDate } from '../visits'

const colors = { booked: 'blue', 'checked-in': 'teal', 'in-consultation': 'orange', completed: 'green', cancelled: 'grey' }

export default function AppointmentCard({ appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel }) {
  return <article className="card">
    <div className="row"><small>{appointmentNo}</small><span className={'badge ' + colors[status]}>{status}</span></div>
    <h2>{doctorName}</h2>
    <div className="details">
      <div><small>Date</small>{formatDate(date)}</div><div><small>Time</small>{timeSlot}</div>
      <div><small>Visit</small>{visitType === 'video' ? <span className="video">VIDEO</span> : visitType}</div>
      <div><small>Fee</small>₹{fee}</div>
    </div>
    {status === 'booked' && <button className="secondary compact" onClick={() => onCancel(appointmentNo)}>Cancel</button>}
  </article>
}
