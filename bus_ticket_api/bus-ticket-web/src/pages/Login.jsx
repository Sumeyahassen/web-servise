import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { apiError, toE164 } from '../utils'
import { btnCls, inputCls } from '../ui'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await login(toE164(phone), password)
      navigate(location.state?.from || '/', { replace: true })
    } catch (err) {
      setError(err.response?.status === 401 ? 'Wrong phone or password.' : apiError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="mx-auto mt-10 max-w-sm space-y-4 rounded-xl bg-white p-6 shadow">
      <h1 className="text-xl font-bold">Login</h1>
      {error && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{error}</p>}
      <input className={inputCls} placeholder="Phone (0911223344)" value={phone}
        onChange={(e) => setPhone(e.target.value)} required />
      <input className={inputCls} type="password" placeholder="Password" value={password}
        onChange={(e) => setPassword(e.target.value)} required />
      <button className={`${btnCls} w-full`} disabled={busy}>
        {busy ? 'Please wait...' : 'Login'}
      </button>
      <p className="text-center text-sm text-gray-600">
        No account? <Link to="/register" className="text-green-700 underline">Register</Link>
      </p>
    </form>
  )
}