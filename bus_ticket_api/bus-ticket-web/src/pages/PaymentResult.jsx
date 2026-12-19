import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'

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
      } catch { /* try again below */ }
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

  const box = 'mx-auto mt-8 max-w-lg rounded-xl bg-white p-6 shadow'

  if (state.status === 'checking')
    return <div className={box}>Confirming your payment with Chapa. Please wait...</div>

  if (state.status === 'success')
    return (
      <div className={box}>
        <h1 className="text-xl font-bold text-green-700">Payment successful ✔</h1>
        <p className="mt-1 text-sm text-gray-600">Booking {state.booking.reference}</p>
        <div className="mt-4 space-y-2">
          {state.booking.tickets.map((t) => (
            <div key={t.id} className="rounded border border-green-200 bg-green-50 p-3">
              <p className="font-semibold">{t.passenger_name} · Seat {t.seat_number}</p>
              <p className="font-mono text-lg">{t.ticket_code}</p>
            </div>
          ))}
        </div>
        <Link to="/bookings" className="mt-4 inline-block text-green-700 underline">My bookings</Link>
      </div>
    )

  if (state.status === 'failed')
    return (
      <div className={box}>
        <h1 className="text-xl font-bold text-red-700">Payment was not completed</h1>
        <p className="mt-2 text-sm">Your seats were released. Please search and try again.</p>
        <Link to="/" className="mt-4 inline-block text-green-700 underline">Back to search</Link>
      </div>
    )

  if (state.status === 'needs_review')
    return (
      <div className={box}>
        <h1 className="text-xl font-bold text-yellow-700">We need to check your payment</h1>
        <p className="mt-2 text-sm">
          Your payment was received but we could not confirm your seat automatically. Contact
          support with booking reference <b>{state.reference}</b>.
        </p>
      </div>
    )

  if (state.status === 'pending')
    return (
      <div className={box}>
        <p>We have not received confirmation yet.</p>
        <Link to="/bookings" className="mt-2 inline-block text-green-700 underline">
          Check My bookings in a minute
        </Link>
      </div>
    )

  return (
    <div className={box}>
      <p>No payment in progress.</p>
      <Link to="/bookings" className="text-green-700 underline">My bookings</Link>
    </div>
  )
}