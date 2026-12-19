import { createContext, useContext, useEffect, useState } from 'react'
import api from '../api/client'

const AuthContext = createContext(null)

function saveTokens({ access, refresh }) {
  localStorage.setItem('access', access)
  localStorage.setItem('refresh', refresh)
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function init() {
      if (localStorage.getItem('access')) {
        try {
          const { data } = await api.get('/users/me/')
          setUser(data)
        } catch { /* token invalid: stay logged out */ }
      }
      setLoading(false)
    }
    init()
    const onLogout = () => setUser(null)
    window.addEventListener('auth:logout', onLogout)
    return () => window.removeEventListener('auth:logout', onLogout)
  }, [])

  async function login(phone, password) {
    const { data } = await api.post('/auth/login/', { phone, password })
    saveTokens(data)
    const me = await api.get('/users/me/')
    setUser(me.data)
  }

  async function register(payload) {
    const { data } = await api.post('/auth/register/', payload)
    saveTokens(data.tokens)
    setUser(data.user)
  }

  function logout() {
    localStorage.removeItem('access')
    localStorage.removeItem('refresh')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)