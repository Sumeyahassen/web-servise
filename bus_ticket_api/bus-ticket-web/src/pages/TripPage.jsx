import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../api/client'
import { ArrowRightIcon, BusIcon, ChevronLeftIcon, ClockIcon, ShieldCheckIcon, XIcon } from '../components/Icons'
import { useAuth } from '../context/AuthContext'
import { btnCls, cardCls, inputCls } from '../ui'
import { apiError } from '../utils'

const seatStyle = {
  available:
    'border-2 border-emerald-300 bg-white text-slate-900 shadow-sm hover:border-emerald-600 hover:bg-emerald-50 active:scale-95',
  held: 'cursor-not-allowed border-2 border-amber-400 bg-amber-100 text-amber-900',
  booked: 'cursor-not-allowed border-2 border-slate-300 bg-slate-200 text-slate-500',
  selected:
    'border-2 border-emerald-700 bg-emerald-600 text-white shadow-md shadow-emerald-600/30 ring-2 ring-emerald-500/30 active:scale-95',
}
const MAX_SEATS = 5

export default function TripPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [trip, setTrip] = useState(null)
  const [seats, setSeats] = useState([])
  const [selected, setSelected] = useState([])
  const [names, setNames] = useState({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const loadSeats = useCallback(() => {
    api.get(`/trips/${id}/seats/`).then(({ data }) => setSeats(data))
  }, [id])

  useEffect(() => {
    api
      .get(`/trips/${id}/`)
      .then(({ data }) => setTrip(data))
      .catch((e) => setError(apiError(e)))
    loadSeats()
  }, [id, loadSeats])

  function toggle(num) {
    setError('')
    setSelected((cur) => {
      if (cur.includes(num)) return cur.filter((s) => s !== num)
      if (cur.length >= MAX_SEATS) {
        setError(`You can book up to ${MAX_SEATS} seats at once.`)
        return cur
      }
      return [...cur, num]
    })
  }

  async function bookAndPay() {
    if (!user) return navigate('/login', { state: { from: `/trips/${id}` } })
    const passengers = selected.map((s) => ({
      seat_number: s,
      passenger_name: (names[s] || '').trim(),
      passenger_phone: user.phone,
    }))
    if (passengers.some((p) => !p.passenger_name)) {
      return setError('Enter a name for every passenger.')
    }

    setError('')
    setBusy(true)
    let booking
    try {
      const res = await api.post('/bookings/', {
        trip: Number(id),
        passengers,
        idempotency_key: crypto.randomUUID(),
      })
      booking = res.data
    } catch (err) {
      if (err.response?.status === 409) {
        setError('Someone just took one of those seats. Please choose again.')
        setSelected([])
        loadSeats()
      } else {
        setError(apiError(err))
      }
      return setBusy(false)
    }

    try {
      const { data: payment } = await api.post('/payments/initiate/', { booking: booking.id })
      sessionStorage.setItem(
        'pending_payment',
        JSON.stringify({ tx_ref: payment.tx_ref, booking: booking.id })
      )
      window.location.href = payment.checkout_url
    } catch {
      // Seats are held; the user can retry from My bookings
      navigate('/bookings')
    }
  }

  if (!trip) {
    return (
      <div className={`${cardCls} p-6`}>
        {error ? (
          <p className="text-sm text-red-700">{error}</p>
        ) : (
          <div className="animate-pulse space-y-3">
            <div className="h-6 w-48 rounded bg-slate-200" />
            <div className="h-4 w-64 rounded bg-slate-100" />
          </div>
        )}
      </div>
    )
  }

  const total = Number(trip.price) * selected.length
  const dep = new Date(trip.departure_time)

  return (
    <div className="space-y-5 pb-20 sm:pb-0">
      {/* Trip summary header */}
      <div>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
        >
          <ChevronLeftIcon className="h-4 w-4" />
          Back to trips
        </button>

        <div className={`${cardCls} mt-2 p-4 sm:p-5`}>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
                <BusIcon className="h-4 w-4" />
                <span>{trip.operator.name_en}</span>
                <span className="text-slate-300">·</span>
                <span className="text-slate-500">{trip.bus_type}</span>
              </div>
              <h1 className="flex flex-wrap items-center gap-2 text-xl font-extrabold text-slate-900 sm:text-2xl">
                <span>{trip.origin.city.name_en}</span>
                <ArrowRightIcon className="h-5 w-5 text-emerald-600" />
                <span>{trip.destination.city.name_en}</span>
              </h1>
              <p className="flex items-center gap-1.5 text-xs text-slate-500 sm:text-sm">
                <ClockIcon className="h-4 w-4 text-slate-400" />
                {dep.toLocaleString([], {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
            <div className="border-t border-slate-100 pt-2 sm:border-t-0 sm:pt-0 sm:text-right">
              <p className="text-xs text-slate-400">Seat price</p>
              <p className="text-xl font-extrabold text-emerald-700">
                {Number(trip.price).toLocaleString()} <span className="text-sm font-bold">ETB</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        {/* Seat map */}
        <section className={`${cardCls} p-4 sm:p-5`}>
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Select your seats</h2>
            <span className="text-xs font-medium text-slate-500">Max {MAX_SEATS} seats</span>
          </div>

          {/* Legend */}
          <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3.5 w-3.5 rounded border border-slate-300 bg-white" />
              Available
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3.5 w-3.5 rounded border border-emerald-700 bg-emerald-600" />
              Selected
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3.5 w-3.5 rounded border border-amber-300 bg-amber-100" />
              Held
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3.5 w-3.5 rounded border border-slate-200 bg-slate-200" />
              Booked
            </span>
          </div>

          {/* Bus cabin */}
          <div className="mx-auto mt-4 max-w-sm rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="mb-3 flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <span>Front of bus</span>
              <span>Driver</span>
            </div>

            <div className="grid grid-cols-4 gap-2.5">
              {seats.map((s) => {
                const isSel = selected.includes(s.seat_number)
                return (
                  <button
                    key={s.seat_number}
                    type="button"
                    disabled={s.status !== 'available'}
                    onClick={() => toggle(s.seat_number)}
                    aria-pressed={isSel}
                    className={`flex min-h-[48px] items-center justify-center rounded-xl border text-sm font-bold transition ${
                      isSel ? seatStyle.selected : seatStyle[s.status]
                    }`}
                  >
                    {s.seat_number}
                  </button>
                )
              })}
            </div>
          </div>
        </section>

        {/* Passenger details & checkout */}
        <section className={`${cardCls} p-4 sm:p-5`}>
          <h2 className="text-base font-bold text-slate-900">Passenger details</h2>

          {selected.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-6 text-center">
              <p className="text-sm font-medium text-slate-600">No seats selected yet</p>
              <p className="mt-1 text-xs text-slate-400">
                Tap any available seat on the map to add passengers.
              </p>
            </div>
          ) : (
            <div className="mt-3 space-y-3">
              {selected.map((s, idx) => (
                <div
                  key={s}
                  className="rounded-xl border border-slate-200 bg-slate-50/50 p-3"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="inline-flex items-center rounded-lg bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                      Seat {s}
                    </span>
                    <div className="flex items-center gap-2">
                      {idx === 0 && user?.full_name && !names[s] && (
                        <button
                          type="button"
                          onClick={() => setNames({ ...names, [s]: user.full_name })}
                          className="text-xs font-semibold text-emerald-700 hover:underline"
                        >
                          Use my name
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => toggle(s)}
                        aria-label={`Remove seat ${s}`}
                        className="rounded-lg p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
                      >
                        <XIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <input
                    className={inputCls}
                    placeholder="Passenger full name"
                    value={names[s] || ''}
                    onChange={(e) => setNames({ ...names, [s]: e.target.value })}
                  />
                </div>
              ))}
            </div>
          )}

          {error && (
            <p className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {/* Desktop checkout footer */}
          {selected.length > 0 && (
            <div className="mt-5 hidden items-center justify-between border-t border-slate-100 pt-4 sm:flex">
              <div>
                <p className="text-xs text-slate-500">
                  Total ({selected.length} {selected.length === 1 ? 'seat' : 'seats'})
                </p>
                <p className="text-xl font-extrabold text-slate-900">
                  {total.toLocaleString()} <span className="text-sm font-bold">ETB</span>
                </p>
              </div>
              <button type="button" onClick={bookAndPay} disabled={busy} className={btnCls}>
                {busy ? 'Please wait...' : user ? 'Book and pay' : 'Login to book'}
              </button>
            </div>
          )}

          <p className="mt-4 flex items-center gap-1.5 text-xs text-slate-500">
            <ShieldCheckIcon className="h-4 w-4 shrink-0 text-emerald-600" />
            Seats are held for 10 minutes while you complete payment.
          </p>
        </section>
      </div>

      {/* Sticky mobile checkout bar above bottom nav */}
      {selected.length > 0 && (
        <div className="fixed inset-x-0 bottom-[57px] z-30 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-lg backdrop-blur-md sm:hidden">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium text-slate-500">
                {selected.length} {selected.length === 1 ? 'seat' : 'seats'} selected
              </p>
              <p className="text-lg font-extrabold text-slate-900">
                {total.toLocaleString()} <span className="text-xs font-bold">ETB</span>
              </p>
            </div>
            <button type="button" onClick={bookAndPay} disabled={busy} className={`${btnCls} shrink-0`}>
              {busy ? 'Please wait...' : user ? 'Book & pay' : 'Login to book'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
