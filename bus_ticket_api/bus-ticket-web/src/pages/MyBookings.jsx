import { useCallback, useEffect, useState } from 'react'
import api from '../api/client'
import { apiError } from '../utils'

const badge = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-green-100 text-green-800',
  cancelled: 'bg-gray-200 text-gray-700',
  expired: 'bg-gray-200 text-gray-700',
}

export default function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(() => {
    api.get('/bookings/')
      .then(({ data }) => setBookings(data.results))
      .catch((e) => setError(apiError(e)))
      .finally(() => setLoading(false))
  }, [])

  useEffect(load, [load])

  async function pay(b) {
    setError('')
    try {
      const { data } = await api.post('/payments/initiate/', { booking: b.id })
      sessionStorage.setItem('pending_payment', JSON.stringify({ tx_ref: data.tx_ref, booking: b.id }))
      window.location.href = data.checkout_url
    } catch (e) {
      setError(apiError(e))
    }
  }

  async function cancel(b) {
    setError('')
    try {
      await api.post(`/bookings/${b.id}/cancel/`)
      load()
    } catch (e) {
      setError(apiError(e))
    }
  }

  if (loading) return <p>Loading...</p>

  return (
    <div className="space-y-3">
      <h1 className="text-xl font-bold">My bookings</h1>
      {error && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{error}</p>}
      {bookings.length === 0 && <p>You have no bookings yet.</p>}

      {bookings.map((b) => {
        const open = b.status === 'pending' && new Date(b.expires_at) > new Date()
        return (
          <div key={b.id} className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="font-semibold">Booking {b.reference}</p>
              <span className={`rounded px-2 py-0.5 text-xs font-medium ${badge[b.status] || 'bg-gray-100'}`}>
                {b.status === 'pending' && !open ? 'expired' : b.status}
              </span>
            </div>
            <p className="text-sm text-gray-600">
              {Number(b.total_price).toLocaleString()} ETB · booked {new Date(b.created_at).toLocaleString()}
            </p>

            <div className="mt-2 space-y-1">
              {b.tickets.filter((t) => t.status !== 'cancelled').map((t) => (
                <p key={t.id} className="text-sm">
                  Seat {t.seat_number} · {t.passenger_name}{' '}
                  {t.ticket_code && <span className="ml-2 font-mono text-green-700">{t.ticket_code}</span>}
                </p>
              ))}
            </div>

            {open && (
              <div className="mt-3 flex gap-2">
                <button onClick={() => pay(b)} className="rounded bg-green-600 px-3 py-1 text-white hover:bg-green-700">
                  Pay now
                </button>
                <button onClick={() => cancel(b)} className="rounded border border-gray-300 px-3 py-1 hover:bg-gray-100">
                  Cancel
                </button>
                <span className="self-center text-xs text-gray-500">
                  Hold ends {new Date(b.expires_at).toLocaleTimeString()}
                </span>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}