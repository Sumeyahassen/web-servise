import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/client'
import cityBahirdar from '../assets/city-bahirdar.jpg'
import cityDiredawa from '../assets/city-diredawa.jpg'
import cityGondar from '../assets/city-gondar.jpg'
import cityHawassa from '../assets/city-hawassa.jpg'
import heroEthiopia from '../assets/hero-ethiopia.jpg'
import CityPicker from '../components/CityPicker'
import {
  ArrowRightIcon,
  BusIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  MapPinIcon,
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

const HERO_SLIDES = [
  { src: heroEthiopia, label: 'Ethiopian Highlands Highway' },
  { src: cityBahirdar, label: 'Bahir Dar · Blue Nile Falls' },
  { src: cityHawassa, label: 'Hawassa · Rift Valley' },
  { src: cityGondar, label: 'Gondar · Fasil Ghebbi' },
  { src: cityDiredawa, label: 'Dire Dawa · Eastern Route' },
]

const POPULAR_ROUTES = [
  { from: 'Addis Ababa', to: 'Bahir Dar', tag: 'Daily departures', img: cityBahirdar },
  { from: 'Addis Ababa', to: 'Hawassa', tag: 'Express & VIP', img: cityHawassa },
  { from: 'Addis Ababa', to: 'Gondar', tag: 'Morning coaches', img: cityGondar },
  { from: 'Addis Ababa', to: 'Dire Dawa', tag: 'Long distance', img: cityDiredawa },
]

function GuestLanding() {
  const [slide, setSlide] = useState(0)

  useEffect(() => {
    const id = setInterval(() => {
      setSlide((s) => (s + 1) % HERO_SLIDES.length)
    }, 6000)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Animated Ethiopian intercity photo Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 text-white shadow-xl">
        {HERO_SLIDES.map((item, idx) => (
          <img
            key={item.label}
            src={item.src}
            alt={item.label}
            className={`animate-ken-burns absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-1000 ${
              idx === slide ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/75 to-slate-950/45" />

        {/* Subtle Ethiopian green-gold-red accent bar */}
        <div className="relative z-10 flex h-1.5 w-full">
          <div className="flex-1 bg-emerald-500" />
          <div className="flex-1 bg-amber-400" />
          <div className="flex-1 bg-red-600" />
        </div>

        <div className="relative z-10 grid items-center gap-8 px-5 py-9 sm:px-10 sm:py-12 lg:grid-cols-[1.2fr_0.9fr]">
          {/* Left: Brand message + CTAs */}
          <div className="animate-fade-up text-center lg:text-left">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold tracking-wide text-amber-300 ring-1 ring-amber-300/30">
              <BusIcon className="h-4 w-4" />
              EthioBus · National Intercity Travel
            </span>

            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Your journey across Ethiopia starts here
            </h1>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-emerald-100 sm:text-base lg:mx-0">
              <strong className="text-white">EthioBus</strong> brings modern, reliable intercity
              bus booking to every traveler. Register or sign in to check live schedules, select
              your preferred seat, and receive an instant digital boarding pass via Chapa.
            </p>

            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
              <Link
                to="/register"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl bg-amber-400 px-7 py-3 text-base font-extrabold text-slate-950 shadow-lg shadow-amber-400/30 transition hover:bg-amber-300 active:scale-[0.98]"
              >
                Create free account
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl border-2 border-white/40 bg-white/10 px-7 py-3 text-base font-bold text-white backdrop-blur-sm transition hover:bg-white/20 active:scale-[0.98]"
              >
                Login
              </Link>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-emerald-100 lg:justify-start">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircleIcon className="h-4 w-4 text-amber-300" />
                Free 30-second signup
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircleIcon className="h-4 w-4 text-amber-300" />
                10-min seat hold
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircleIcon className="h-4 w-4 text-amber-300" />
                telebirr & CBE Birr via Chapa
              </span>
            </div>
          </div>

          {/* Right: Visual Sample Boarding Pass */}
          <div className="animate-float mx-auto w-full max-w-sm rounded-2xl bg-white p-5 text-slate-900 shadow-2xl ring-1 ring-white/20">
            <div className="flex items-center justify-between border-b border-dashed border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-700 text-white">
                  <BusIcon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                    EthioBus Boarding Pass
                  </p>
                  <p className="text-[11px] text-slate-500">Selam Bus · VIP Coach</p>
                </div>
              </div>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                Confirmed
              </span>
            </div>

            <div className="my-4 flex items-center justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase text-slate-400">From</p>
                <p className="text-base font-extrabold text-slate-900">Addis Ababa</p>
                <p className="text-xs text-slate-500">Autobus Tera</p>
              </div>
              <div className="flex flex-col items-center px-2">
                <ArrowRightIcon className="h-5 w-5 text-emerald-700" />
                <span className="mt-0.5 text-[10px] font-bold text-slate-400">Direct</span>
              </div>
              <div className="text-right">
                <p className="text-[11px] font-semibold uppercase text-slate-400">To</p>
                <p className="text-base font-extrabold text-slate-900">Bahir Dar</p>
                <p className="text-xs text-slate-500">Main Terminal</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-100 p-3 text-center">
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-400">Departure</p>
                <p className="text-xs font-extrabold text-slate-800">06:00 AM</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-400">Seat</p>
                <p className="text-xs font-extrabold text-emerald-700">Seat 12</p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-400">Ticket ID</p>
                <p className="font-mono text-xs font-extrabold text-slate-800">ET-8492</p>
              </div>
            </div>
          </div>
        </div>

        {/* Slide indicator */}
        <div className="relative z-10 flex items-center justify-between border-t border-white/10 bg-slate-950/45 px-5 py-2.5 text-xs text-slate-200 sm:px-10">
          <span className="font-medium">{HERO_SLIDES[slide].label}</span>
          <div className="flex items-center gap-1.5">
            {HERO_SLIDES.map((item, idx) => (
              <button
                key={item.label}
                type="button"
                aria-label={`Show ${item.label}`}
                onClick={() => setSlide(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === slide ? 'w-6 bg-amber-400' : 'w-2 bg-white/40 hover:bg-white/70'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Quick Action Bar (Book / Manage / Travel Info) */}
      <section className="grid gap-3 sm:grid-cols-3">
        <Link
          to="/register"
          className={`${cardCls} flex items-center gap-3.5 border-l-4 border-l-emerald-600 p-4 transition hover:shadow-md`}
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <SearchIcon className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-extrabold text-slate-900">Book a Trip</p>
            <p className="text-xs text-slate-500">Register to search routes & fares</p>
          </div>
        </Link>

        <Link
          to="/login"
          className={`${cardCls} flex items-center gap-3.5 border-l-4 border-l-amber-500 p-4 transition hover:shadow-md`}
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-slate-950">
            <TicketIcon className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-extrabold text-slate-900">Manage Bookings</p>
            <p className="text-xs text-slate-500">Login to view or pay for tickets</p>
          </div>
        </Link>

        <Link
          to="/register"
          className={`${cardCls} flex items-center gap-3.5 border-l-4 border-l-teal-600 p-4 transition hover:shadow-md`}
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white">
            <ClockIcon className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-extrabold text-slate-900">Departure Schedules</p>
            <p className="text-xs text-slate-500">Check live buses & seat maps</p>
          </div>
        </Link>
      </section>

      {/* What is EthioBus - 3 simple steps */}
      <section className="space-y-4">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            Simple & Fast
          </span>
          <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            How EthioBus works in 3 steps
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Everything you need to plan and book your trip from your phone
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className={`${cardCls} relative p-5`}>
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-base font-extrabold text-white shadow-sm shadow-emerald-600/30">
                1
              </span>
              <h3 className="text-base font-extrabold text-slate-900">Register & sign in</h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Sign up with your Ethiopian phone number. Your account keeps your seat reservations,
              passenger names, and ticket codes safe.
            </p>
          </div>

          <div className={`${cardCls} relative p-5`}>
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-600 text-base font-extrabold text-white shadow-sm shadow-teal-600/30">
                2
              </span>
              <h3 className="text-base font-extrabold text-slate-900">Search & pick seats</h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Choose your origin, destination, and date. View departure times, ETB prices, and tap
              available seats directly on the bus layout.
            </p>
          </div>

          <div className={`${cardCls} relative p-5`}>
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 text-base font-extrabold text-slate-950 shadow-sm shadow-amber-500/30">
                3
              </span>
              <h3 className="text-base font-extrabold text-slate-900">Pay & get your ticket</h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Your seats are held for 10 minutes while you pay via Chapa. Once confirmed, your
              digital ticket code is ready to show at boarding.
            </p>
          </div>
        </div>
      </section>

      {/* Popular Routes preview */}
      <section className="space-y-4">
        <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">Popular routes</h2>
            <p className="text-sm text-slate-600">
              Sign in or register to view live schedules, prices, and open seats
            </p>
          </div>
          <Link to="/register" className="text-sm font-bold text-emerald-700 hover:underline">
            Register to search all routes →
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {POPULAR_ROUTES.map((r) => (
            <Link
              key={`${r.from}-${r.to}`}
              to="/login"
              className="group relative flex min-h-[190px] flex-col justify-between overflow-hidden rounded-2xl bg-slate-900 p-4 text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              <img
                src={r.img}
                alt={`${r.to}, Ethiopia`}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/20" />

              <div className="relative z-10 flex items-center justify-between">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/20 text-white backdrop-blur-sm">
                  <MapPinIcon className="h-4 w-4" />
                </span>
                <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-[11px] font-bold text-slate-950">
                  {r.tag}
                </span>
              </div>

              <div className="relative z-10">
                <div className="flex items-center gap-1.5 text-base font-extrabold text-white">
                  <span>{r.from}</span>
                  <ArrowRightIcon className="h-4 w-4 text-amber-300 transition-transform group-hover:translate-x-0.5" />
                  <span>{r.to}</span>
                </div>
                <p className="mt-1 flex items-center gap-1 text-xs font-medium text-slate-200">
                  <ClockIcon className="h-3.5 w-3.5 text-amber-300" />
                  Login to view times
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Why EthioBus */}
      <section className={`${cardCls} grid gap-5 p-5 sm:grid-cols-3 sm:p-6`}>
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <TicketIcon className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-sm font-bold text-slate-900">No double booking</h3>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
              Real-time seat locking ensures your chosen seat stays yours during checkout.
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
              Pay safely with telebirr, CBE Birr, or cards with instant payment verification.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white">
            <CheckCircleIcon className="h-5 w-5" />
          </span>
          <div>
            <h3 className="text-sm font-bold text-slate-900">All tickets in one place</h3>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
              View upcoming trips, pending holds, and ticket codes anytime on mobile.
            </p>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-6 text-center sm:flex sm:items-center sm:justify-between sm:text-left">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">Ready to book your next trip?</h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Create an account or log in to search live buses and reserve your seat.
          </p>
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:mt-0 sm:flex-row">
          <Link to="/register" className={btnCls}>
            Register
          </Link>
          <Link
            to="/login"
            className="inline-flex min-h-[46px] items-center justify-center rounded-xl border-2 border-emerald-600 bg-white px-5 py-2.5 text-sm font-bold text-emerald-700 transition hover:bg-emerald-50"
          >
            Login
          </Link>
        </div>
      </section>
    </div>
  )
}

export default function Home() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [cities, setCities] = useState([])
  const [operators, setOperators] = useState([])
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [date, setDate] = useState('')
  const [operator, setOperator] = useState('')

  const today = formatLocalDate(0)
  const tomorrow = formatLocalDate(1)

  useEffect(() => {
    if (!user) return
    api
      .get('/cities/', { params: { page_size: 100 } })
      .then(({ data }) => setCities(data.results || []))
      .catch(() => {})
    api
      .get('/operators/', { params: { page_size: 100 } })
      .then(({ data }) => setOperators(data.results || []))
      .catch(() => {})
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
    if (operator) params.set('operator', operator)
    navigate(`/trips?${params.toString()}`)
  }

  return (
    <div className="space-y-8">
      {/* Hero section */}
      <section className="relative rounded-3xl bg-slate-900 px-4 py-8 text-white shadow-xl sm:px-10 sm:py-12">
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl">
          <img
            src={heroEthiopia}
            alt="Ethiopian intercity highway"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/70 to-slate-950/85" />
        </div>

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
          className="relative mx-auto mt-6 max-w-5xl rounded-2xl bg-white p-4 text-slate-900 shadow-xl sm:mt-8 sm:p-6"
        >
          <div className="grid gap-3 md:grid-cols-[1fr_200px_200px]">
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

            {/* Bus / Operator selector */}
            <label
              htmlFor="bus-operator"
              className="flex min-h-[62px] cursor-pointer items-center gap-3 rounded-2xl border-2 border-slate-300 bg-white px-3.5 py-2.5 shadow-sm transition focus-within:border-emerald-600 focus-within:ring-4 focus-within:ring-emerald-600/15 hover:border-emerald-500"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/30">
                <BusIcon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Bus name
                </span>
                <select
                  id="bus-operator"
                  className="w-full bg-transparent text-base font-bold text-slate-900 focus:outline-none"
                  value={operator}
                  onChange={(e) => setOperator(e.target.value)}
                >
                  <option value="">All buses</option>
                  {operators.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name_en}
                    </option>
                  ))}
                </select>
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
