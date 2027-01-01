import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../api/client'
import { ArrowRightIcon, BusIcon, ChevronLeftIcon, ClockIcon } from '../components/Icons'
import { btnCls, btnSecondaryCls, cardCls } from '../ui'
import { apiError } from '../utils'

export default function Trips() {
  const [params, setParams] = useSearchParams()
  const [trips, setTrips] = useState([])
  const [operators, setOperators] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const from = params.get('from')
  const to = params.get('to')
  const date = params.get('date')
  const operator = params.get('operator') || ''

  useEffect(() => {
    api
      .get('/operators/', { params: { page_size: 100 } })
      .then(({ data }) => setOperators(data.results || []))
      .catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    setError('')
    api
      .get('/trips/', {
        params: {
          from_city: from || undefined,
          to_city: to || undefined,
          date: date || undefined,
          operator: operator || undefined,
          ordering: 'departure_time',
        },
      })
      .then(({ data }) => setTrips(data.results))
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false))
  }, [from, to, date, operator])

  function selectOperator(opId) {
    const next = new URLSearchParams(params)
    if (opId) {
      next.set('operator', String(opId))
    } else {
      next.delete('operator')
    }
    setParams(next)
  }

  const selectedOp = operators.find((o) => String(o.id) === operator)
  const routeLabel =
    from || to ? `${from || 'Anywhere'} → ${to || 'Anywhere'}` : 'All available routes'

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
          >
            <ChevronLeftIcon className="h-4 w-4" />
            Modify search
          </Link>
          <h1 className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">{routeLabel}</h1>
          <p className="text-xs text-slate-500 sm:text-sm">
            {date ? new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }) : 'Any date'}
            {selectedOp ? ` · ${selectedOp.name_en}` : ' · All buses'}
            {!loading && !error && ` · ${trips.length} ${trips.length === 1 ? 'trip' : 'trips'} found`}
          </p>
        </div>
      </div>

      {/* Bus / Operator filter pills */}
      {operators.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => selectOperator('')}
            className={`min-h-[38px] shrink-0 rounded-xl px-3.5 text-xs font-bold transition ${
              operator === ''
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            All buses
          </button>
          {operators.map((op) => (
            <button
              key={op.id}
              type="button"
              onClick={() => selectOperator(op.id)}
              className={`min-h-[38px] shrink-0 rounded-xl px-3.5 text-xs font-bold transition ${
                operator === String(op.id)
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {op.name_en}
            </button>
          ))}
        </div>
      )}

      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className={`${cardCls} animate-pulse p-5`}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-2.5">
                  <div className="h-4 w-32 rounded bg-slate-200" />
                  <div className="h-6 w-56 rounded bg-slate-200" />
                  <div className="h-4 w-44 rounded bg-slate-100" />
                </div>
                <div className="h-11 w-full rounded-xl bg-slate-200 sm:w-36" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <div className={`${cardCls} border-red-200 bg-red-50 p-5 text-sm text-red-700`}>
          {error}
        </div>
      )}

      {!loading && !error && trips.length === 0 && (
        <div className={`${cardCls} p-8 text-center`}>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <BusIcon className="h-6 w-6" />
          </div>
          <h2 className="mt-3 text-base font-bold text-slate-900">No trips found</h2>
          <p className="mt-1 text-sm text-slate-500">
            Try another date, select "All buses", or clear one of your city filters.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {operator && (
              <button
                type="button"
                onClick={() => selectOperator('')}
                className={btnCls}
              >
                Show all buses
              </button>
            )}
            <Link to="/" className={btnSecondaryCls}>
              Back to search
            </Link>
          </div>
        </div>
      )}

      {!loading && !error && trips.length > 0 && (
        <div className="space-y-3">
          {trips.map((t) => {
            const dep = new Date(t.departure_time)
            const timeStr = dep.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            const dateStr = dep.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })

            return (
              <div
                key={t.id}
                className={`${cardCls} p-4 transition hover:border-emerald-200 hover:shadow-md sm:p-5`}
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                        <BusIcon className="h-3.5 w-3.5" />
                        {t.operator.name_en}
                      </span>
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                        {t.bus_type}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-lg font-bold text-slate-900 sm:text-xl">
                      <span>{t.origin.city.name_en}</span>
                      <ArrowRightIcon className="h-4 w-4 text-emerald-600" />
                      <span>{t.destination.city.name_en}</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-sm text-slate-500">
                      <ClockIcon className="h-4 w-4 text-slate-400" />
                      <span className="font-semibold text-slate-700">{timeStr}</span>
                      <span>·</span>
                      <span>{dateStr}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                    <div>
                      <p className="text-xs font-medium text-slate-400 sm:text-right">Per seat</p>
                      <p className="text-xl font-extrabold text-emerald-700 sm:text-2xl">
                        {Number(t.price).toLocaleString()} <span className="text-sm font-bold">ETB</span>
                      </p>
                    </div>
                    <Link to={`/trips/${t.id}`} className={`${btnCls} shrink-0`}>
                      Select seats
                    </Link>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
