import { createContext, useCallback, useContext, useState } from 'react'

const Auth = createContext(null)
const key = 'medislot.session'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem(key)) } catch { return null }
  })
  function login({ user, token }) {
    const next = { user, token }
    sessionStorage.setItem(key, JSON.stringify(next))
    setSession(next)
  }
  const logout = useCallback(() => {
    sessionStorage.removeItem(key)
    setSession(null)
  }, [])
  return <Auth.Provider value={{ user: session?.user, token: session?.token, role: session?.user?.role, login, logout }}>
    {children}
  </Auth.Provider>
}

export const useAuth = () => useContext(Auth)
