import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../api/client'
import { useAuth } from '../context/AuthContext'
import { apiError } from '../utils'
import { btnCls, inputCls } from '../ui'

const seatStyle = {
  available: 'bg-white border-gray-300 hover:bg-green-100',
  held: 'bg-yellow-200 border-yellow-400 cursor-not-allowed',
  booked: 'bg-gray-300 border-gray-400 cursor-not-allowed',
  selected: 'bg-green-600 border-green-700 text-white',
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
    api.get(`/trips/${id}/`).then(({ data }) => setTrip(data)).catch((e) => setError(apiError(e)))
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

  if (!trip) return <p>{error || 'Loading...'}</p>
  const total = Number(trip.price) * selected.length

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div>
        <h1 className="text-xl font-bold">
          {trip.origin.city.name_en} → {trip.destination.city.name_en}
        </h1>
        <p className="text-sm text-gray-600">
          {trip.operator.name_en} · {new Date(trip.departure_time).toLocaleString()} ·{' '}
          {Number(trip.price).toLocaleString()} ETB per seat
        </p>

        <div className="mt-4 flex gap-3 text-xs text-gray-600">
          <span>⬜ Available</span>
          <span>🟩 Selected</span>
          <span>🟨 Held</span>
          <span>⬛ Booked</span>
        </div>

        <div className="mt-3 grid grid-cols-4 gap-2 rounded-xl bg-white p-4 shadow-sm sm:grid-cols-5">
          {seats.map((s) => {
            const isSel = selected.includes(s.seat_number)
            return (
              <button
                key={s.seat_number}
                disabled={s.status !== 'available'}
                onClick={() => toggle(s.seat_number)}
                className={`h-12 rounded border text-sm font-medium ${
                  isSel ? seatStyle.selected : seatStyle[s.status]
                }`}
              >
                {s.seat_number}
              </button>
            )
          })}
        </div>
      </div>

      <div className="h-fit rounded-xl bg-white p-4 shadow-sm">
        <h2 className="text-lg font-semibold">Passengers</h2>
        {selected.length === 0 && (
          <p className="mt-2 text-sm text-gray-500">Select a seat to continue.</p>
        )}
        <div className="mt-3 space-y-2">
          {selected.map((s) => (
            <div key={s} className="flex items-center gap-2">
              <span className="w-16 text-sm font-medium">Seat {s}</span>
              <input
                className={inputCls}
                placeholder="Passenger full name"
                value={names[s] || ''}
                onChange={(e) => setNames({ ...names, [s]: e.target.value })}
              />
            </div>
          ))}
        </div>

        {error && <p className="mt-3 rounded bg-red-50 p-2 text-sm text-red-700">{error}</p>}

        {selected.length > 0 && (
          <div className="mt-4 flex items-center justify-between">
            <p className="text-lg font-bold">{total.toLocaleString()} ETB</p>
            <button onClick={bookAndPay} disabled={busy} className={btnCls}>
              {busy ? 'Please wait...' : user ? 'Book and pay' : 'Login to book'}
            </button>
          </div>
        )}
        <p className="mt-3 text-xs text-gray-500">Seats are held for 10 minutes while you pay.</p>
      </div>
    </div>
  )
}