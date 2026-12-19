import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import api from '../api/client'
import { apiError } from '../utils'

export default function Trips() {
  const [params] = useSearchParams()
  const [trips, setTrips] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    api
      .get('/trips/', {
        params: {
          from_city: params.get('from') || undefined,
          to_city: params.get('to') || undefined,
          date: params.get('date') || undefined,
          ordering: 'departure_time',
        },
      })
      .then(({ data }) => setTrips(data.results))
      .catch((err) => setError(apiError(err)))
      .finally(() => setLoading(false))
  }, [params])

  if (loading) return <p>Searching trips...</p>
  if (error) return <p className="text-red-700">{error}</p>
  if (trips.length === 0) return <p>No trips found. Try another date or route.</p>

  return (
    <div className="space-y-3">
      <h1 className="text-xl font-bold">{trips.length} trip(s) found</h1>
      {trips.map((t) => (
        <div key={t.id}
          className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-gray-500">{t.operator.name_en} · {t.bus_type}</p>
            <p className="text-lg font-semibold">
              {t.origin.city.name_en} → {t.destination.city.name_en}
            </p>
            <p className="text-sm text-gray-600">{new Date(t.departure_time).toLocaleString()}</p>
          </div>
          <div className="text-right">
            <p className="text-xl font-bold text-green-700">{Number(t.price).toLocaleString()} ETB</p>
            <Link to={`/trips/${t.id}`}
              className="mt-2 inline-block rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700">
              Select seats
            </Link>
          </div>
        </div>
      ))}
    </div>
  )
}