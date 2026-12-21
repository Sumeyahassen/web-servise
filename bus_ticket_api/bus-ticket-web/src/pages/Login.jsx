import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { BusIcon } from '../components/Icons'
import { useAuth } from '../context/AuthContext'
import { btnCls, cardCls, inputCls, labelCls } from '../ui'
import { apiError, toE164 } from '../utils'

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
    <div className="mx-auto mt-4 max-w-md sm:mt-10">
      <form onSubmit={onSubmit} className={`${cardCls} space-y-4 p-6 sm:p-8`}>
        <div className="text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
            <BusIcon className="h-6 w-6" />
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-slate-900">Welcome back</h1>
          <p className="mt-1 text-sm text-slate-500">Sign in to manage your bus tickets</p>
        </div>

        {error && (
          <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div>
          <label htmlFor="login-phone" className={labelCls}>
            Phone number
          </label>
          <input
            id="login-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            className={inputCls}
            placeholder="0911223344"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="login-password" className={labelCls}>
            Password
          </label>
          <input
            id="login-password"
            className={inputCls}
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button className={`${btnCls} w-full`} disabled={busy}>
          {busy ? 'Signing in...' : 'Login'}
        </button>

        <p className="text-center text-sm text-slate-600">
          No account?{' '}
          <Link to="/register" className="font-semibold text-emerald-700 hover:underline">
            Register
          </Link>
        </p>
      </form>
    </div>
  )
}
