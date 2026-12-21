import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'
import { CheckCircleIcon, ClockIcon, ShieldCheckIcon } from '../components/Icons'
import { btnCls, btnSecondaryCls, cardCls } from '../ui'

export default function PaymentResult() {
  const [state, setState] = useState({ status: 'checking' })

  useEffect(() => {
    const raw = sessionStorage.getItem('pending_payment')
    if (!raw) {
      setState({ status: 'none' })
      return
    }
    const { tx_ref, booking } = JSON.parse(raw)
    let tries = 0
    let timer
    let cancelled = false

    async function check() {
      try {
        const { data } = await api.get(`/payments/${tx_ref}/status/`)
        if (cancelled) return
        if (data.status === 'success') {
          const b = await api.get(`/bookings/${booking}/`)
          sessionStorage.removeItem('pending_payment')
          setState({ status: 'success', booking: b.data })
          return
        }
        if (data.status === 'failed' || data.status === 'needs_review') {
          setState({ status: data.status, reference: data.booking_reference })
          return
        }
      } catch {
        /* try again below */
      }
      tries += 1
      if (tries >= 10) return setState({ status: 'pending' })
      timer = setTimeout(check, 3000)
    }

    check()
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [])

  const box = `${cardCls} mx-auto mt-6 max-w-lg p-6 sm:p-8`

  if (state.status === 'checking')
    return (
      <div className={`${box} text-center`}>
        <div className="mx-auto flex h-12 w-12 animate-pulse items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
          <ShieldCheckIcon className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-lg font-bold text-slate-900">Confirming your payment</h1>
        <p className="mt-1 text-sm text-slate-500">
          Checking with Chapa. Please keep this page open...
        </p>
      </div>
    )

  if (state.status === 'success')
    return (
      <div className={box}>
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <CheckCircleIcon className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-xl font-extrabold text-emerald-700">Payment successful</h1>
            <p className="text-xs font-medium text-slate-500">
              Booking reference: <span className="font-semibold text-slate-800">{state.booking.reference}</span>
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-2.5">
          {state.booking.tickets.map((t) => (
            <div
              key={t.id}
              className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5"
            >
              <div className="flex items-center justify-between text-sm">
                <span className="font-bold text-slate-900">{t.passenger_name}</span>
                <span className="rounded-md bg-white px-2 py-0.5 text-xs font-bold text-emerald-800 ring-1 ring-emerald-200">
                  Seat {t.seat_number}
                </span>
              </div>
              <p className="mt-1.5 font-mono text-lg font-bold tracking-wider text-emerald-800">
                {t.ticket_code}
              </p>
            </div>
          ))}
        </div>

        <Link to="/bookings" className={`${btnCls} mt-5 w-full`}>
          View my bookings
        </Link>
      </div>
    )

  if (state.status === 'failed')
    return (
      <div className={`${box} text-center`}>
        <h1 className="text-xl font-bold text-red-700">Payment was not completed</h1>
        <p className="mt-2 text-sm text-slate-600">
          Your seats were released. Please search and try again.
        </p>
        <Link to="/" className={`${btnCls} mt-5 w-full`}>
          Back to search
        </Link>
      </div>
    )

  if (state.status === 'needs_review')
    return (
      <div className={box}>
        <h1 className="text-xl font-bold text-amber-700">We need to check your payment</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Your payment was received but we could not confirm your seat automatically. Contact
          support with booking reference <b className="text-slate-900">{state.reference}</b>.
        </p>
        <Link to="/bookings" className={`${btnSecondaryCls} mt-5 w-full`}>
          Go to my bookings
        </Link>
      </div>
    )

  if (state.status === 'pending')
    return (
      <div className={`${box} text-center`}>
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
          <ClockIcon className="h-6 w-6" />
        </div>
        <h1 className="mt-3 text-lg font-bold text-slate-900">Waiting for confirmation</h1>
        <p className="mt-1 text-sm text-slate-500">
          We have not received confirmation yet.
        </p>
        <Link to="/bookings" className={`${btnCls} mt-5 w-full`}>
          Check My bookings in a minute
        </Link>
      </div>
    )

  return (
    <div className={`${box} text-center`}>
      <p className="text-sm font-medium text-slate-600">No payment in progress.</p>
      <Link to="/bookings" className={`${btnSecondaryCls} mt-4`}>
        Go to my bookings
      </Link>
    </div>
  )
}
