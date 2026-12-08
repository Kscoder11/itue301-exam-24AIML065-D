import NodeCache from 'node-cache'
import Doctor from './models/Doctor.js'

const cache = new NodeCache({ stdTTL: 60, checkperiod: 60, useClones: false })
const key = 'doctors:all'
let generation = 0

export function invalidateDoctors() {
  generation++
  cache.del(key)
}

export async function listDoctors() {
  const cached = cache.get(key)
  if (cached !== undefined) return { doctors: cached, source: 'HIT' }
  const atRead = generation
  const doctors = await Doctor.find().sort({ name: 1 }).lean()
  // A read started before an availability edit must not refill the cache with stale data.
  if (generation === atRead) cache.set(key, doctors)
  return { doctors, source: 'MISS' }
}
