import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api/client'
import { btnCls, inputCls } from '../ui'

export default function Home() {
  const navigate = useNavigate()
  const [cities, setCities] = useState([])
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [date, setDate] = useState('')

  useEffect(() => {
    api.get('/cities/').then(({ data }) => setCities(data.results))
  }, [])

  function onSubmit(e) {
    e.preventDefault()
    const params = new URLSearchParams()
    if (from) params.set('from', from)
    if (to) params.set('to', to)
    if (date) params.set('date', date)
    navigate(`/trips?${params.toString()}`)
  }

  return (
    <div>
      <h1 className="mt-6 text-center text-3xl font-bold text-green-800">Book your bus ticket</h1>
      <form onSubmit={onSubmit}
        className="mx-auto mt-8 grid max-w-3xl gap-3 rounded-xl bg-white p-4 shadow md:grid-cols-4">
        <select className={inputCls} value={from} onChange={(e) => setFrom(e.target.value)}>
          <option value="">From (any)</option>
          {cities.map((c) => <option key={c.id} value={c.name_en}>{c.name_en}</option>)}
        </select>
        <select className={inputCls} value={to} onChange={(e) => setTo(e.target.value)}>
          <option value="">To (any)</option>
          {cities.map((c) => <option key={c.id} value={c.name_en}>{c.name_en}</option>)}
        </select>
        <input type="date" className={inputCls} value={date}
          min={new Date().toISOString().slice(0, 10)} onChange={(e) => setDate(e.target.value)} />
        <button className={btnCls}>Search</button>
      </form>
    </div>
  )
}