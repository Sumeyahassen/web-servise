import { useCallback, useEffect, useState } from 'react'
import { adminApi } from '../api/admin'
import {
  ArrowRightIcon,
  BusIcon,
  ClockIcon,
  MapPinIcon,
  SearchIcon,
  TicketIcon,
  XIcon,
} from '../components/Icons'
import { btnCls, btnSecondaryCls, cardCls, inputCls, labelCls } from '../ui'
import { apiError } from '../utils'

const TABS = [
  { id: 'trips', label: 'Trips & Prices' },
  { id: 'routes', label: 'Routes & Buses' },
  { id: 'places', label: 'Cities & Stations' },
  { id: 'bookings', label: 'Bookings' },
]

const TRIP_STATUSES = ['scheduled', 'boarding', 'departed', 'completed', 'cancelled']
const BUS_TYPES = ['standard', 'vip', 'minibus']

const STATUS_BADGE = {
  scheduled: 'bg-emerald-600 text-white',
  boarding: 'bg-amber-500 text-slate-950',
  departed: 'bg-sky-600 text-white',
  completed: 'bg-slate-600 text-white',
  cancelled: 'bg-red-600 text-white',
}

function defaultDepartureLocal() {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  d.setHours(8, 0, 0, 0)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function AdminDashboard() {
  const [tab, setTab] = useState('trips')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')

  const [trips, setTrips] = useState([])
  const [routes, setRoutes] = useState([])
  const [buses, setBuses] = useState([])
  const [stations, setStations] = useState([])
  const [cities, setCities] = useState([])
  const [operators, setOperators] = useState([])
  const [bookings, setBookings] = useState([])

  // Filters
  const [tripQuery, setTripQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showTripModal, setShowTripModal] = useState(false)

  // Forms
  const [tripForm, setTripForm] = useState({
    route_id: '',
    bus_id: '',
    departure_time: defaultDepartureLocal(),
    arrival_time: '',
    price: '',
    status: 'scheduled',
  })
  const [editingTrip, setEditingTrip] = useState(null)
  const [routeForm, setRouteForm] = useState({
    origin_station_id: '',
    destination_station_id: '',
    distance_km: '',
    estimated_duration_min: '',
  })
  const [busForm, setBusForm] = useState({
    operator_id: '',
    plate_number: '',
    bus_type: 'standard',
    total_seats: '45',
    amenities: '',
  })
  const [cityForm, setCityForm] = useState({ name_en: '', name_am: '' })
  const [stationForm, setStationForm] = useState({
    city_id: '',
    name_en: '',
    name_am: '',
    address: '',
  })
  const [operatorForm, setOperatorForm] = useState({
    name_en: '',
    name_am: '',
    contact_phone: '',
  })

  const loadAll = useCallback(async () => {
    try {
      const [tRes, rRes, bRes, sRes, cRes, oRes, bkRes] = await Promise.all([
        adminApi.listTrips(),
        adminApi.listRoutes(),
        adminApi.listBuses(),
        adminApi.listStations(),
        adminApi.listCities(),
        adminApi.listOperators(),
        adminApi.listAllBookings(),
      ])
      setTrips(tRes.data.results || [])
      setRoutes(rRes.data.results || [])
      setBuses(bRes.data.results || [])
      setStations(sRes.data.results || [])
      setCities(cRes.data.results || [])
      setOperators(oRes.data.results || [])
      setBookings(bkRes.data.results || [])
    } catch (e) {
      setFormError(apiError(e))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadAll()
  }, [loadAll])

  function flash(msg) {
    setNotice(msg)
    setTimeout(() => setNotice(''), 3500)
  }

  async function runAction(fn, successMsg) {
    setFormError('')
    setBusy(true)
    try {
      await fn()
      flash(successMsg)
      await loadAll()
      return true
    } catch (e) {
      setFormError(apiError(e))
      return false
    } finally {
      setBusy(false)
    }
  }

  async function submitTrip(e) {
    e.preventDefault()
    setFormError('')

    if (!tripForm.route_id) return setFormError('Please select a route.')
    if (!tripForm.bus_id) return setFormError('Please select a bus.')
    if (!tripForm.departure_time) return setFormError('Please choose a departure date and time.')
    const numPrice = Number(tripForm.price)
    if (!numPrice || numPrice <= 0) return setFormError('Price must be greater than 0 ETB.')

    if (
      tripForm.arrival_time &&
      new Date(tripForm.arrival_time) <= new Date(tripForm.departure_time)
    ) {
      return setFormError('Arrival time must be after departure time.')
    }

    const payload = {
      route_id: Number(tripForm.route_id),
      bus_id: Number(tripForm.bus_id),
      departure_time: new Date(tripForm.departure_time).toISOString(),
      price: numPrice.toFixed(2),
      status: tripForm.status,
    }
    if (tripForm.arrival_time) {
      payload.arrival_time = new Date(tripForm.arrival_time).toISOString()
    }

    const ok = await runAction(() => adminApi.createTrip(payload), 'Trip created successfully.')
    if (ok) {
      setTripForm({
        route_id: '',
        bus_id: '',
        departure_time: defaultDepartureLocal(),
        arrival_time: '',
        price: '',
        status: 'scheduled',
      })
      setShowTripModal(false)
    }
  }

  async function saveTripEdit(e) {
    e.preventDefault()
    if (!editingTrip) return
    const numPrice = Number(editingTrip.price)
    if (!numPrice || numPrice <= 0) return setFormError('Price must be greater than 0 ETB.')

    const ok = await runAction(
      () =>
        adminApi.updateTrip(editingTrip.id, {
          price: numPrice.toFixed(2),
          status: editingTrip.status,
        }),
      'Trip updated.'
    )
    if (ok) setEditingTrip(null)
  }

  async function submitRoute(e) {
    e.preventDefault()
    if (routeForm.origin_station_id === routeForm.destination_station_id) {
      return setFormError('Origin and destination stations must be different.')
    }
    const payload = {
      origin_station_id: Number(routeForm.origin_station_id),
      destination_station_id: Number(routeForm.destination_station_id),
    }
    if (routeForm.distance_km) payload.distance_km = Number(routeForm.distance_km)
    if (routeForm.estimated_duration_min) {
      payload.estimated_duration_min = Number(routeForm.estimated_duration_min)
    }
    const ok = await runAction(() => adminApi.createRoute(payload), 'Route added.')
    if (ok) {
      setRouteForm({
        origin_station_id: '',
        destination_station_id: '',
        distance_km: '',
        estimated_duration_min: '',
      })
    }
  }

  async function submitBus(e) {
    e.preventDefault()
    const ok = await runAction(
      () =>
        adminApi.createBus({
          operator_id: Number(busForm.operator_id),
          plate_number: busForm.plate_number.trim(),
          bus_type: busForm.bus_type,
          total_seats: Number(busForm.total_seats),
          amenities: busForm.amenities.trim(),
        }),
      'Bus added.'
    )
    if (ok) {
      setBusForm({
        operator_id: '',
        plate_number: '',
        bus_type: 'standard',
        total_seats: '45',
        amenities: '',
      })
    }
  }

  async function submitCity(e) {
    e.preventDefault()
    const ok = await runAction(() => adminApi.createCity(cityForm), 'City added.')
    if (ok) setCityForm({ name_en: '', name_am: '' })
  }

  async function submitStation(e) {
    e.preventDefault()
    const ok = await runAction(
      () =>
        adminApi.createStation({
          ...stationForm,
          city_id: Number(stationForm.city_id),
        }),
      'Station added.'
    )
    if (ok) setStationForm({ city_id: '', name_en: '', name_am: '', address: '' })
  }

  async function submitOperator(e) {
    e.preventDefault()
    const ok = await runAction(() => adminApi.createOperator(operatorForm), 'Operator added.')
    if (ok) setOperatorForm({ name_en: '', name_am: '', contact_phone: '' })
  }

  const filteredTrips = trips.filter((t) => {
    if (statusFilter !== 'all' && t.status !== statusFilter) return false
    const q = tripQuery.trim().toLowerCase()
    if (!q) return true
    return (
      t.origin.city.name_en.toLowerCase().includes(q) ||
      t.destination.city.name_en.toLowerCase().includes(q) ||
      t.operator.name_en.toLowerCase().includes(q)
    )
  })

  return (
    <div className="space-y-5">
      {/* Attractive Admin Hero Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-emerald-950 to-emerald-900 p-5 text-white shadow-lg sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1 text-xs font-bold text-amber-300 ring-1 ring-amber-400/30">
              Admin Console
            </span>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Manage Trips & Operations
            </h1>
            <p className="mt-1 text-xs text-emerald-100/80 sm:text-sm">
              Schedule departures, update ticket prices, and manage routes, buses, and bookings.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setFormError('')
              setShowTripModal(true)
            }}
            className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-400/30 transition hover:bg-amber-300 active:scale-[0.98]"
          >
            + Add new trip
          </button>
        </div>

        {/* Stat tiles */}
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-emerald-400/30 bg-emerald-800/70 p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-200">
              Total trips
            </p>
            <p className="mt-0.5 text-2xl font-extrabold text-white">{trips.length}</p>
          </div>
          <div className="rounded-2xl border border-sky-400/30 bg-sky-900/50 p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-sky-200">
              Routes
            </p>
            <p className="mt-0.5 text-2xl font-extrabold text-white">{routes.length}</p>
          </div>
          <div className="rounded-2xl border border-amber-400/30 bg-amber-900/40 p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-200">
              Active buses
            </p>
            <p className="mt-0.5 text-2xl font-extrabold text-white">{buses.length}</p>
          </div>
          <div className="rounded-2xl border border-teal-400/30 bg-teal-900/50 p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-teal-200">
              Bookings
            </p>
            <p className="mt-0.5 text-2xl font-extrabold text-white">{bookings.length}</p>
          </div>
        </div>
      </section>

      {/* Toast notice */}
      {notice && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 shadow-sm">
          {notice}
        </div>
      )}

      {/* Global error (for non-modal tabs) */}
      {formError && !showTripModal && (
        <div className="flex items-start justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{formError}</span>
          <button
            type="button"
            onClick={() => setFormError('')}
            aria-label="Dismiss error"
            className="text-red-500 hover:text-red-700"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setFormError('')
              setTab(t.id)
            }}
            className={`min-h-[42px] shrink-0 rounded-xl px-4 text-sm font-semibold transition ${
              tab === t.id
                ? 'bg-emerald-700 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className={`${cardCls} animate-pulse p-5`}>
              <div className="h-5 w-44 rounded bg-slate-200" />
              <div className="mt-2 h-4 w-64 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* TRIPS & PRICES */}
          {tab === 'trips' && (
            <div className="space-y-4">
              {/* Search + status filter bar */}
              <div className={`${cardCls} flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between`}>
                <div className="relative flex-1">
                  <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={tripQuery}
                    onChange={(e) => setTripQuery(e.target.value)}
                    placeholder="Filter by city or operator..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="flex gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
                  {['all', ...TRIP_STATUSES].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStatusFilter(s)}
                      className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                        statusFilter === s
                          ? 'bg-emerald-100 text-emerald-800 ring-1 ring-emerald-300'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {filteredTrips.length === 0 ? (
                <div className={`${cardCls} p-8 text-center`}>
                  <p className="text-sm font-semibold text-slate-700">No matching trips</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Try another filter or click "+ Add new trip" above.
                  </p>
                </div>
              ) : (
                <div className="grid gap-3 md:grid-cols-2">
                  {filteredTrips.map((t) => {
                    const isEditing = editingTrip?.id === t.id
                    return (
                      <div key={t.id} className={`${cardCls} flex flex-col justify-between p-4`}>
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                              <BusIcon className="h-3.5 w-3.5" />
                              {t.operator.name_en}
                            </span>
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                                STATUS_BADGE[t.status] || 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {t.status}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 text-lg font-extrabold text-slate-900">
                            <span>{t.origin.city.name_en}</span>
                            <ArrowRightIcon className="h-4 w-4 text-emerald-600" />
                            <span>{t.destination.city.name_en}</span>
                          </div>

                          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                            <span className="inline-flex items-center gap-1">
                              <ClockIcon className="h-3.5 w-3.5" />
                              {new Date(t.departure_time).toLocaleString([], {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                            <span>·</span>
                            <span>
                              {t.bus_type} ({t.total_seats} seats)
                            </span>
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                          <div>
                            <p className="text-[11px] font-medium text-slate-400">Ticket price</p>
                            <p className="text-lg font-extrabold text-emerald-700">
                              {Number(t.price).toLocaleString()} ETB
                            </p>
                          </div>

                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setFormError('')
                                setEditingTrip(
                                  isEditing ? null : { id: t.id, price: t.price, status: t.status }
                                )
                              }}
                              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border-2 border-sky-200 bg-sky-50 px-4 text-sm font-bold text-sky-800 transition hover:bg-sky-100"
                            >
                              {isEditing ? 'Close' : 'Edit'}
                            </button>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                runAction(() => adminApi.deleteTrip(t.id), 'Trip deleted.')
                              }
                              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border-2 border-red-200 bg-red-50 px-4 text-sm font-bold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                            >
                              Delete
                            </button>
                          </div>
                        </div>

                        {isEditing && (
                          <form
                            onSubmit={saveTripEdit}
                            className="mt-3 grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
                          >
                            <div>
                              <label className={labelCls}>Price (ETB)</label>
                              <input
                                type="number"
                                min="1"
                                step="0.01"
                                className={inputCls}
                                value={editingTrip.price}
                                onChange={(e) =>
                                  setEditingTrip({ ...editingTrip, price: e.target.value })
                                }
                                required
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Trip status</label>
                              <select
                                className={inputCls}
                                value={editingTrip.status}
                                onChange={(e) =>
                                  setEditingTrip({ ...editingTrip, status: e.target.value })
                                }
                              >
                                {TRIP_STATUSES.map((s) => (
                                  <option key={s} value={s}>
                                    {s}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <button type="submit" disabled={busy} className={btnCls}>
                              Save changes
                            </button>
                          </form>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* ROUTES & BUSES */}
          {tab === 'routes' && (
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <form onSubmit={submitRoute} className={`${cardCls} space-y-3.5 p-5`}>
                  <div className="border-b border-slate-100 pb-2.5">
                    <h2 className="text-base font-extrabold text-slate-900">Add route</h2>
                    <p className="text-xs text-slate-500">Connect an origin and destination station</p>
                  </div>
                  <div>
                    <label className={labelCls}>Origin station</label>
                    <select
                      className={inputCls}
                      value={routeForm.origin_station_id}
                      onChange={(e) =>
                        setRouteForm({ ...routeForm, origin_station_id: e.target.value })
                      }
                      required
                    >
                      <option value="">Select origin station...</option>
                      {stations.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.city.name_en} — {s.name_en}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Destination station</label>
                    <select
                      className={inputCls}
                      value={routeForm.destination_station_id}
                      onChange={(e) =>
                        setRouteForm({ ...routeForm, destination_station_id: e.target.value })
                      }
                      required
                    >
                      <option value="">Select destination station...</option>
                      {stations.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.city.name_en} — {s.name_en}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>Distance (km)</label>
                      <input
                        type="number"
                        min="1"
                        className={inputCls}
                        placeholder="e.g. 560"
                        value={routeForm.distance_km}
                        onChange={(e) => setRouteForm({ ...routeForm, distance_km: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Duration (min)</label>
                      <input
                        type="number"
                        min="1"
                        className={inputCls}
                        placeholder="e.g. 480"
                        value={routeForm.estimated_duration_min}
                        onChange={(e) =>
                          setRouteForm({ ...routeForm, estimated_duration_min: e.target.value })
                        }
                      />
                    </div>
                  </div>
                  <button type="submit" disabled={busy} className={`${btnCls} w-full`}>
                    Add route
                  </button>
                </form>

                <div className="space-y-2">
                  {routes.map((r) => (
                    <div
                      key={r.id}
                      className={`${cardCls} flex items-center justify-between gap-2 p-3.5`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">
                          {r.origin_station.city.name_en} → {r.destination_station.city.name_en}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {r.origin_station.name_en} to {r.destination_station.name_en}
                          {r.distance_km ? ` · ${r.distance_km} km` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => runAction(() => adminApi.deleteRoute(r.id), 'Route deleted.')}
                        className="text-xs font-semibold text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <form onSubmit={submitBus} className={`${cardCls} space-y-3.5 p-5`}>
                  <div className="border-b border-slate-100 pb-2.5">
                    <h2 className="text-base font-extrabold text-slate-900">Add bus</h2>
                    <p className="text-xs text-slate-500">Register a bus under an operator</p>
                  </div>
                  <div>
                    <label className={labelCls}>Bus operator</label>
                    <select
                      className={inputCls}
                      value={busForm.operator_id}
                      onChange={(e) => setBusForm({ ...busForm, operator_id: e.target.value })}
                      required
                    >
                      <option value="">Select operator...</option>
                      {operators.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.name_en}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>Plate number</label>
                      <input
                        className={inputCls}
                        placeholder="e.g. ET-A12345"
                        value={busForm.plate_number}
                        onChange={(e) => setBusForm({ ...busForm, plate_number: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Bus type</label>
                      <select
                        className={inputCls}
                        value={busForm.bus_type}
                        onChange={(e) => setBusForm({ ...busForm, bus_type: e.target.value })}
                      >
                        {BUS_TYPES.map((bt) => (
                          <option key={bt} value={bt}>
                            {bt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>Total seats</label>
                      <input
                        type="number"
                        min="1"
                        max="100"
                        className={inputCls}
                        placeholder="45"
                        value={busForm.total_seats}
                        onChange={(e) => setBusForm({ ...busForm, total_seats: e.target.value })}
                        required
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Amenities</label>
                      <input
                        className={inputCls}
                        placeholder="WiFi, AC, USB"
                        value={busForm.amenities}
                        onChange={(e) => setBusForm({ ...busForm, amenities: e.target.value })}
                      />
                    </div>
                  </div>
                  <button type="submit" disabled={busy} className={`${btnCls} w-full`}>
                    Add bus
                  </button>
                </form>

                <div className="space-y-2">
                  {buses.map((b) => (
                    <div
                      key={b.id}
                      className={`${cardCls} flex items-center justify-between gap-2 p-3.5`}
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {b.plate_number} · {b.operator.name_en}
                        </p>
                        <p className="text-xs text-slate-500">
                          {b.bus_type} · {b.total_seats} seats
                          {b.amenities ? ` · ${b.amenities}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => runAction(() => adminApi.deleteBus(b.id), 'Bus deleted.')}
                        className="text-xs font-semibold text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* CITIES, STATIONS & OPERATORS */}
          {tab === 'places' && (
            <div className="grid gap-6 md:grid-cols-3">
              <div className="space-y-3">
                <form onSubmit={submitCity} className={`${cardCls} space-y-3.5 p-5`}>
                  <div className="border-b border-slate-100 pb-2">
                    <h2 className="text-base font-extrabold text-slate-900">Add city</h2>
                  </div>
                  <div>
                    <label className={labelCls}>City name (English)</label>
                    <input
                      className={inputCls}
                      placeholder="e.g. Addis Ababa"
                      value={cityForm.name_en}
                      onChange={(e) => setCityForm({ ...cityForm, name_en: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Amharic name (optional)</label>
                    <input
                      className={inputCls}
                      placeholder="e.g. አዲስ አበባ"
                      value={cityForm.name_am}
                      onChange={(e) => setCityForm({ ...cityForm, name_am: e.target.value })}
                    />
                  </div>
                  <button type="submit" disabled={busy} className={`${btnCls} w-full`}>
                    Add city
                  </button>
                </form>

                <div className={`${cardCls} divide-y divide-slate-100`}>
                  {cities.map((c) => (
                    <div key={c.id} className="flex items-center justify-between px-3.5 py-2.5 text-sm">
                      <span className="flex items-center gap-2 font-medium text-slate-800">
                        <MapPinIcon className="h-4 w-4 text-emerald-600" />
                        {c.name_en}
                      </span>
                      <button
                        type="button"
                        onClick={() => runAction(() => adminApi.deleteCity(c.id), 'City deleted.')}
                        className="text-xs font-semibold text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <form onSubmit={submitStation} className={`${cardCls} space-y-3.5 p-5`}>
                  <div className="border-b border-slate-100 pb-2">
                    <h2 className="text-base font-extrabold text-slate-900">Add station</h2>
                  </div>
                  <div>
                    <label className={labelCls}>City</label>
                    <select
                      className={inputCls}
                      value={stationForm.city_id}
                      onChange={(e) => setStationForm({ ...stationForm, city_id: e.target.value })}
                      required
                    >
                      <option value="">Select city...</option>
                      {cities.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name_en}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Station name (English)</label>
                    <input
                      className={inputCls}
                      placeholder="e.g. Autobus Tera"
                      value={stationForm.name_en}
                      onChange={(e) => setStationForm({ ...stationForm, name_en: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Address (optional)</label>
                    <input
                      className={inputCls}
                      placeholder="Street or landmark"
                      value={stationForm.address}
                      onChange={(e) => setStationForm({ ...stationForm, address: e.target.value })}
                    />
                  </div>
                  <button type="submit" disabled={busy} className={`${btnCls} w-full`}>
                    Add station
                  </button>
                </form>

                <div className={`${cardCls} divide-y divide-slate-100`}>
                  {stations.map((s) => (
                    <div key={s.id} className="flex items-center justify-between px-3.5 py-2.5 text-sm">
                      <div>
                        <p className="font-medium text-slate-800">{s.name_en}</p>
                        <p className="text-xs text-slate-400">{s.city.name_en}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          runAction(() => adminApi.deleteStation(s.id), 'Station deleted.')
                        }
                        className="text-xs font-semibold text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <form onSubmit={submitOperator} className={`${cardCls} space-y-3.5 p-5`}>
                  <div className="border-b border-slate-100 pb-2">
                    <h2 className="text-base font-extrabold text-slate-900">Add operator</h2>
                  </div>
                  <div>
                    <label className={labelCls}>Operator name (English)</label>
                    <input
                      className={inputCls}
                      placeholder="e.g. Selam Bus"
                      value={operatorForm.name_en}
                      onChange={(e) =>
                        setOperatorForm({ ...operatorForm, name_en: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Contact phone (optional)</label>
                    <input
                      type="tel"
                      inputMode="tel"
                      className={inputCls}
                      placeholder="0911223344"
                      value={operatorForm.contact_phone}
                      onChange={(e) =>
                        setOperatorForm({ ...operatorForm, contact_phone: e.target.value })
                      }
                    />
                  </div>
                  <button type="submit" disabled={busy} className={`${btnCls} w-full`}>
                    Add operator
                  </button>
                </form>

                <div className={`${cardCls} divide-y divide-slate-100`}>
                  {operators.map((o) => (
                    <div key={o.id} className="flex items-center justify-between px-3.5 py-2.5 text-sm">
                      <div>
                        <p className="font-medium text-slate-800">{o.name_en}</p>
                        {o.contact_phone && (
                          <p className="text-xs text-slate-400">{o.contact_phone}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          runAction(() => adminApi.deleteOperator(o.id), 'Operator deleted.')
                        }
                        className="text-xs font-semibold text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ALL BOOKINGS */}
          {tab === 'bookings' && (
            <div className="space-y-3">
              {bookings.length === 0 ? (
                <div className={`${cardCls} p-8 text-center text-sm text-slate-500`}>
                  No bookings found.
                </div>
              ) : (
                bookings.map((b) => (
                  <div key={b.id} className={`${cardCls} p-4`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <TicketIcon className="h-4 w-4 text-emerald-600" />
                        <span className="font-bold text-slate-900">{b.reference}</span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-700">
                          {b.status}
                        </span>
                      </div>
                      <span className="text-sm font-extrabold text-emerald-700">
                        {Number(b.total_price).toLocaleString()} ETB
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {new Date(b.created_at).toLocaleString()} · {b.tickets.length} ticket(s)
                    </p>
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}

      {/* Add Trip Modal / Bottom Sheet */}
      {showTripModal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] sm:items-center sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowTripModal(false)
          }}
        >
          <div className="max-h-[90vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:max-w-lg sm:rounded-2xl sm:p-6">
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-200 sm:hidden" />
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">Create new trip</h2>
                <p className="text-xs text-slate-500">Set route, bus, schedule, and ticket price</p>
              </div>
              <button
                type="button"
                onClick={() => setShowTripModal(false)}
                aria-label="Close modal"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
              >
                <XIcon className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={submitTrip} className="mt-4 space-y-3.5">
              {routes.length === 0 || buses.length === 0 ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                  You need at least one route and one bus before creating a trip.{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setShowTripModal(false)
                      setTab('routes')
                    }}
                    className="font-bold underline"
                  >
                    Go to Routes & Buses
                  </button>
                </div>
              ) : null}

              <div>
                <label className={labelCls}>Route</label>
                <select
                  className={inputCls}
                  value={tripForm.route_id}
                  onChange={(e) => setTripForm({ ...tripForm, route_id: e.target.value })}
                  required
                >
                  <option value="">Select route...</option>
                  {routes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.origin_station.city.name_en} ({r.origin_station.name_en}) →{' '}
                      {r.destination_station.city.name_en} ({r.destination_station.name_en})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelCls}>Bus</label>
                <select
                  className={inputCls}
                  value={tripForm.bus_id}
                  onChange={(e) => setTripForm({ ...tripForm, bus_id: e.target.value })}
                  required
                >
                  <option value="">Select bus...</option>
                  {buses.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.operator.name_en} · {b.plate_number} ({b.bus_type}, {b.total_seats} seats)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Departure time</label>
                  <input
                    type="datetime-local"
                    className={inputCls}
                    value={tripForm.departure_time}
                    onChange={(e) => setTripForm({ ...tripForm, departure_time: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className={labelCls}>Arrival time (optional)</label>
                  <input
                    type="datetime-local"
                    className={inputCls}
                    value={tripForm.arrival_time}
                    onChange={(e) => setTripForm({ ...tripForm, arrival_time: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Price (ETB)</label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    className={inputCls}
                    placeholder="1200"
                    value={tripForm.price}
                    onChange={(e) => setTripForm({ ...tripForm, price: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className={labelCls}>Status</label>
                  <select
                    className={inputCls}
                    value={tripForm.status}
                    onChange={(e) => setTripForm({ ...tripForm, status: e.target.value })}
                  >
                    {TRIP_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {formError && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {formError}
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowTripModal(false)}
                  className={`${btnSecondaryCls} flex-1`}
                >
                  Cancel
                </button>
                <button type="submit" disabled={busy} className={`${btnCls} flex-1`}>
                  {busy ? 'Creating...' : 'Create trip'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
