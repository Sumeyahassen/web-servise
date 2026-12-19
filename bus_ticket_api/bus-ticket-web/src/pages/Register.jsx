import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { apiError, toE164 } from '../utils'
import { btnCls, inputCls } from '../ui'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ full_name: '', phone: '', email: '', password: '' })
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
    <form onSubmit={onSubmit} className="mx-auto mt-10 max-w-sm space-y-4 rounded-xl bg-white p-6 shadow">
      <h1 className="text-xl font-bold">Create account</h1>
      {error && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{error}</p>}
      <input className={inputCls} placeholder="Full name" value={form.full_name}
        onChange={set('full_name')} required />
      <input className={inputCls} placeholder="Phone (0911223344)" value={form.phone}
        onChange={set('phone')} required />
      <input className={inputCls} type="email" placeholder="Email (optional)" value={form.email}
        onChange={set('email')} />
      <input className={inputCls} type="password" placeholder="Password (min 8 characters)"
        value={form.password} onChange={set('password')} minLength={8} required />
      <button className={`${btnCls} w-full`} disabled={busy}>
        {busy ? 'Please wait...' : 'Register'}
      </button>
      <p className="text-center text-sm text-gray-600">
        Have an account? <Link to="/login" className="text-green-700 underline">Login</Link>
      </p>
    </form>
  )
}