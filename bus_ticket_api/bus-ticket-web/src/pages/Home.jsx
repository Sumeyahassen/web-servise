import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/client'
import CityPicker from '../components/CityPicker'
import { CalendarIcon, SearchIcon, ShieldCheckIcon, SwapIcon, TicketIcon } from '../components/Icons'
import { btnCls, cardCls } from '../ui'

function formatLocalDate(offsetDays = 0) {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export default function Home() {
  const navigate = useNavigate()
  const [cities, setCities] = useState([])
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [date, setDate] = useState('')

  const today = formatLocalDate(0)
  const tomorrow = formatLocalDate(1)

  useEffect(() => {
    api.get('/cities/').then(({ data }) => setCities(data.results)).catch(() => {})
  }, [])

  function swapCities() {
    setFrom(to)
    setTo(from)
  }

  function onSubmit(e) {
    e.preventDefault()
    const params = new URLSearchParams()
    if (from) params.set('from', from)
    if (to) params.set('to', to)
    if (date) params.set('date', date)
    navigate(`/trips?${params.toString()}`)
  }

  return (
    <div className="space-y-8">
      {/* Hero section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-700 px-4 py-8 text-white shadow-lg sm:px-10 sm:py-12">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-emerald-400/15 blur-2xl" />

        <div className="relative mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-100 ring-1 ring-white/20">
            Fast, reliable intercity booking
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-4xl">
            Book your bus ticket in seconds
          </h1>
          <p className="mt-2 text-sm text-emerald-100 sm:text-base">
            Compare departures, pick your exact seat, and pay securely with Chapa.
          </p>
        </div>

        {/* Search card */}
        <form
          onSubmit={onSubmit}
          className="relative mx-auto mt-6 max-w-4xl rounded-2xl bg-white p-4 text-slate-900 shadow-xl sm:mt-8 sm:p-6"
        >
          <div className="grid gap-3 md:grid-cols-[1fr_220px]">
            {/* Connected From / To city picker */}
            <div className="relative grid gap-2.5 sm:grid-cols-2 sm:gap-3">
              <CityPicker
                id="from-city"
                label="From"
                placeholder="Any origin city"
                value={from}
                onChange={setFrom}
                cities={cities}
                accent="emerald"
                otherValue={to}
                otherLabel="To"
              />

              <button
                type="button"
                onClick={swapCities}
                aria-label="Swap origin and destination"
                className="absolute left-1/2 top-1/2 z-10 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-md transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 active:scale-90 sm:h-10 sm:w-10"
              >
                <SwapIcon className="h-4 w-4 rotate-90 sm:rotate-0" />
              </button>

              <CityPicker
                id="to-city"
                label="To"
                placeholder="Any destination city"
                value={to}
                onChange={setTo}
                cities={cities}
                accent="teal"
                otherValue={from}
                otherLabel="From"
              />
            </div>

            {/* Travel date field matching CityPicker card style */}
            <label
              htmlFor="travel-date"
              className="flex min-h-[60px] cursor-pointer items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 transition focus-within:border-emerald-600 focus-within:bg-white focus-within:ring-4 focus-within:ring-emerald-600/10 hover:border-slate-300 hover:bg-white"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 ring-1 ring-amber-100">
                <CalendarIcon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Travel date
                </span>
                <input
                  id="travel-date"
                  type="date"
                  className="w-full bg-transparent text-base font-bold text-slate-900 focus:outline-none"
                  value={date}
                  min={today}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>
            </label>
          </div>

          <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500">Quick date:</span>
              <button
                type="button"
                onClick={() => setDate(today)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  date === today
                    ? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setDate(tomorrow)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  date === tomorrow
                    ? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Tomorrow
              </button>
              {date && (
                <button
                  type="button"
                  onClick={() => setDate('')}
                  className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100"
                >
                  Any date
                </button>
              )}
            </div>

            <button type="submit" className={`${btnCls} w-full sm:w-auto sm:min-w-[180px]`}>
              <SearchIcon className="h-4 w-4" />
              Search buses
            </button>
          </div>
        </form>
      </section>

      {/* Highlights */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className={`${cardCls} flex items-start gap-3.5 p-4`}>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <TicketIcon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Choose your exact seat</h2>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
              Live seat map shows available, held, and booked seats before you pay.
            </p>
          </div>
        </div>

        <div className={`${cardCls} flex items-start gap-3.5 p-4`}>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <CalendarIcon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900">10-minute seat hold</h2>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
              Your selected seats stay reserved for 10 minutes while you complete checkout.
            </p>
          </div>
        </div>

        <div className={`${cardCls} flex items-start gap-3.5 p-4`}>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
            <ShieldCheckIcon className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900">Instant digital ticket</h2>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
              Pay securely via Chapa and get your ticket code immediately in My Bookings.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
