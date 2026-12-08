export const slots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30']
export const types = ['in-person', 'video']
export const workflow = ['booked', 'checked-in', 'in-consultation', 'completed']
export const statuses = [...workflow, 'cancelled']
export function fail(status, message) {
  const error = new Error(message)
  error.status = status
  throw error
}
