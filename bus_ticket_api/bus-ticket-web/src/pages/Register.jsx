import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BusIcon, EyeIcon, EyeOffIcon } from '../components/Icons'
import { useAuth } from '../context/AuthContext'
import { btnCls, cardCls, fieldHintCls, inputCls, labelCls } from '../ui'
import { apiError, toE164 } from '../utils'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ full_name: '', phone: '', email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const payload = { ...form, phone: toE164(form.phone) }
      if (!payload.email) delete payload.email
      await register(payload)
      navigate('/', { replace: true })
    } catch (err) {
      setError(apiError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto mt-4 max-w-md sm:mt-8">
      <div className={`${cardCls} overflow-hidden`}>
        <div className="flex h-1.5 w-full">
          <div className="flex-1 bg-emerald-500" />
          <div className="flex-1 bg-amber-400" />
          <div className="flex-1 bg-red-600" />
        </div>
        <form onSubmit={onSubmit} className="space-y-4 p-6 sm:p-8">
          <div className="text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-md shadow-emerald-600/25">
              <BusIcon className="h-6 w-6" />
            </span>
            <h1 className="mt-3 text-2xl font-extrabold text-slate-900">Create account</h1>
            <p className="mt-1 text-sm text-slate-500">Book seats and keep your tickets in one place</p>
          </div>

          {error && (
            <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">
              {error}
            </p>
          )}

        <div>
          <label htmlFor="reg-name" className={labelCls}>
            Full name
          </label>
          <input
            id="reg-name"
            autoComplete="name"
            className={inputCls}
            placeholder="Abebe Kebede"
            value={form.full_name}
            onChange={set('full_name')}
            required
          />
        </div>

        <div>
          <label htmlFor="reg-phone" className={labelCls}>
            Phone number
          </label>
          <input
            id="reg-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            className={inputCls}
            placeholder="0911223344"
            value={form.phone}
            onChange={set('phone')}
            required
          />
        </div>

        <div>
          <label htmlFor="reg-email" className={labelCls}>
            Email (optional)
          </label>
          <input
            id="reg-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            className={inputCls}
            placeholder="you@example.com"
            value={form.email}
            onChange={set('email')}
          />
        </div>

        <div>
          <label htmlFor="reg-password" className={labelCls}>
            Password
          </label>
          <div className="relative">
            <input
              id="reg-password"
              className={`${inputCls} pr-11`}
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Min 8 characters"
              value={form.password}
              onChange={set('password')}
              minLength={8}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            >
              {showPassword ? <EyeOffIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
            </button>
          </div>
          <p className={fieldHintCls}>Use at least 8 characters</p>
        </div>

        <button className={`${btnCls} w-full`} disabled={busy}>
          {busy ? 'Creating account...' : 'Register'}
        </button>

        <p className="text-center text-sm text-slate-600">
          Have an account?{' '}
          <Link to="/login" className="font-bold text-emerald-700 hover:underline">
            Login
          </Link>
        </p>
      </form>
      </div>
    </div>
  )
}
