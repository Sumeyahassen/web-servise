import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/client'
import { ClockIcon, TicketIcon } from '../components/Icons'
import { btnCls, btnSecondaryCls, cardCls } from '../ui'
import { apiError } from '../utils'

const badge = {
  pending: 'bg-amber-100 text-amber-800 ring-1 ring-amber-200',
  confirmed: 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-200',
  cancelled: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
  expired: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
}

export default function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(() => {
    api
      .get('/bookings/')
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

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">My bookings</h1>
        <Link to="/" className="text-xs font-semibold text-emerald-700 hover:underline sm:text-sm">
          Book another trip
        </Link>
      </div>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading && (
        <div className="space-y-3">
          {[1, 2].map((n) => (
            <div key={n} className={`${cardCls} animate-pulse p-5`}>
              <div className="h-5 w-40 rounded bg-slate-200" />
              <div className="mt-2 h-4 w-56 rounded bg-slate-100" />
              <div className="mt-4 h-12 rounded-xl bg-slate-100" />
            </div>
          ))}
        </div>
      )}

      {!loading && bookings.length === 0 && (
        <div className={`${cardCls} p-8 text-center`}>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <TicketIcon className="h-6 w-6" />
          </div>
          <h2 className="mt-3 text-base font-bold text-slate-900">No bookings yet</h2>
          <p className="mt-1 text-sm text-slate-500">
            When you reserve or purchase a bus ticket, it will appear here.
          </p>
          <Link to="/" className={`${btnCls} mt-4`}>
            Search buses
          </Link>
        </div>
      )}

      {!loading &&
        bookings.map((b) => {
          const open = b.status === 'pending' && new Date(b.expires_at) > new Date()
          const displayStatus = b.status === 'pending' && !open ? 'expired' : b.status

          return (
            <div key={b.id} className={`${cardCls} overflow-hidden p-4 sm:p-5`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-base font-bold text-slate-900">Booking {b.reference}</p>
                  <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                    <span className="font-semibold text-emerald-700">
                      {Number(b.total_price).toLocaleString()} ETB
                    </span>{' '}
                    · {new Date(b.created_at).toLocaleString([], {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                    badge[displayStatus] || 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {displayStatus}
                </span>
              </div>

              <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
                {b.tickets
                  .filter((t) => t.status !== 'cancelled')
                  .map((t) => (
                    <div
                      key={t.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-sm"
                    >
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-white px-2 py-0.5 text-xs font-bold text-slate-700 ring-1 ring-slate-200">
                          Seat {t.seat_number}
                        </span>
                        <span className="font-medium text-slate-800">{t.passenger_name}</span>
                      </div>
                      {t.ticket_code && (
                        <span className="rounded-lg bg-emerald-50 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                          {t.ticket_code}
                        </span>
                      )}
                    </div>
                  ))}
              </div>

              {open && (
                <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700">
                    <ClockIcon className="h-4 w-4" />
                    Hold ends {new Date(b.expires_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <div className="grid grid-cols-2 gap-2 sm:flex">
                    <button type="button" onClick={() => cancel(b)} className={btnSecondaryCls}>
                      Cancel
                    </button>
                    <button type="button" onClick={() => pay(b)} className={btnCls}>
                      Pay now
                    </button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
    </div>
  )
}
