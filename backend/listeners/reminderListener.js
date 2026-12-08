import { setTimeout as delay } from 'node:timers/promises'
import appointmentEvents from '../events/appointmentEvents.js'

appointmentEvents.on('appointment-booked', async ({ appointmentNo, doctorName, date, timeSlot }) => {
  try {
    console.log(new Date().toISOString(), '[REMINDER] start', appointmentNo, doctorName, date.toISOString().slice(0, 10), timeSlot)
    await delay(2000)
    console.log(new Date().toISOString(), '[REMINDER] done', appointmentNo)
  } catch (err) {
    console.error(new Date().toISOString(), '[REMINDER] failed', appointmentNo, err.message)
  }
})
