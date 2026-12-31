import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/client'
import CityPicker from '../components/CityPicker'
import {
  ArrowRightIcon,
  BusIcon,
  CalendarIcon,
  CheckCircleIcon,
  SearchIcon,
  ShieldCheckIcon,
  SwapIcon,
  TicketIcon,
} from '../components/Icons'
import { useAuth } from '../context/AuthContext'
import { btnCls, cardCls } from '../ui'

function formatLocalDate(offsetDays = 0) {
  const d = new Date()
  d.setDate(d.getDate() + offsetDays)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function GuestLanding() {
  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-700 px-5 py-10 text-white shadow-xl sm:px-10 sm:py-14">
        <div className="pointer-events-none absolute -right-14 -top-14 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-12 h-52 w-52 rounded-full bg-amber-400/15 blur-2xl" />

        <div className="relative mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold tracking-wide text-emerald-100 ring-1 ring-white/25">
            <BusIcon className="h-4 w-4" />
            EthioBus Online Ticketing System
          </span>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Travel across Ethiopia with confidence
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-emerald-100 sm:text-base">
            EthioBus connects passengers with trusted intercity bus operators. Create an account
            to search live departures, choose your exact seat, and pay securely online with Chapa.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              to="/register"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-amber-400 px-7 py-3 text-base font-extrabold text-slate-950 shadow-lg shadow-amber-400/30 transition hover:bg-amber-300 active:scale-[0.98]"
            >
              Register now
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border-2 border-white/40 bg-white/10 px-7 py-3 text-base font-bold text-white backdrop-blur-sm transition hover:bg-white/20 active:scale-[0.98]"
            >
              Login to your account
            </Link>
          </div>

          <p className="mt-4 text-xs text-emerald-200">
            Registration takes less than 30 seconds — required to search routes and book seats.
          </p>
        </div>
      </section>

      {/* How it works */}
      <section className="space-y-4">
        <div className="text-center">
          <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
            How EthioBus works
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Simple, airline-style booking built for Ethiopian intercity bus travel
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className={`${cardCls} p-5`}>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-sm font-extrabold text-white">
              1
            </span>
            <h3 className="mt-3 text-base font-bold text-slate-900">Create your account</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              Register with your Ethiopian phone number so your tickets and seat holds are saved
              safely under your profile.
            </p>
          </div>

          <div className={`${cardCls} p-5`}>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-teal-600 text-sm font-extrabold text-white">
              2
            </span>
            <h3 className="mt-3 text-base font-bold text-slate-900">Search & pick seats</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              Compare departure times, bus types, and ETB fares, then tap your exact seats on the
              live bus seat map.
            </p>
          </div>

          <div className={`${cardCls} p-5`}>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 text-sm font-extrabold text-slate-950">
              3
            </span>
            <h3 className="mt-3 text-base font-bold text-slate-900">Pay & board</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              Seats are held for 10 minutes while you pay via Chapa. Receive your verified ticket
              code instantly.
            </p>
          </div>
        </div>
      </section>

      {/* Why EthioBus */}
      <section className={`${cardCls} grid gap-4 p-5 sm:grid-cols-3 sm:p-6`}>
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <TicketIcon className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Live seat availability</h3>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
              No double booking — see available, held, and booked seats in real time.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white">
            <ShieldCheckIcon className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Secure Chapa checkout</h3>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
              Pay safely with telebirr, CBE Birr, or cards through verified Chapa payments.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white">
            <CheckCircleIcon className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Digital ticket history</h3>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
              Access all your upcoming and past bookings anytime from your phone.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

export default function Home() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [cities, setCities] = useState([])
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [date, setDate] = useState('')

  const today = formatLocalDate(0)
  const tomorrow = formatLocalDate(1)

  useEffect(() => {
    if (!user) return
    api.get('/cities/').then(({ data }) => setCities(data.results)).catch(() => {})
  }, [user])

  if (loading) {
    return (
      <div className={`${cardCls} animate-pulse p-8`}>
        <div className="mx-auto h-7 w-56 rounded bg-slate-200" />
        <div className="mx-auto mt-3 h-4 w-80 rounded bg-slate-100" />
      </div>
    )
  }

  if (!user) {
    return <GuestLanding />
  }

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
            Welcome back, {user.full_name}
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
              className="flex min-h-[62px] cursor-pointer items-center gap-3 rounded-2xl border-2 border-slate-300 bg-white px-3.5 py-2.5 shadow-sm transition focus-within:border-emerald-600 focus-within:ring-4 focus-within:ring-emerald-600/15 hover:border-emerald-500"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white shadow-sm shadow-amber-500/30">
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
