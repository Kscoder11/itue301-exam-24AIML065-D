export const statuses = ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled']
export const types = ['in-person', 'video']
export const slots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30']

export function formatDate(value) {
  const [year, month, day] = value.slice(0, 10).split('-')
  return [day, month, year].join('/')
}
export const feeFor = (doctor, type) => type === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee
