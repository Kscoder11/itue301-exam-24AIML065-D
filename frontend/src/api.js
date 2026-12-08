const base = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1').replace(/\/$/, '')

export async function api(path, { token, body, headers, ...options } = {}) {
  const response = await fetch(base + path, {
    ...options,
    headers: {
      ...(body && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: 'Bearer ' + token }),
      ...headers,
    },
    body: body && JSON.stringify(body),
  })
  const data = await response.json()
  if (!response.ok) {
    const error = new Error(data.message || 'Your request could not be completed.')
    error.status = response.status
    throw error
  }
  return data
}
