import { useEffect, useRef, useState } from 'react'
import { CheckIcon, ChevronDownIcon, MapPinIcon, SearchIcon, XIcon } from './Icons'

export default function CityPicker({
  id,
  label,
  placeholder,
  value,
  onChange,
  cities,
  accent = 'emerald',
  otherValue = '',
  otherLabel = '',
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const containerRef = useRef(null)
  const searchRef = useRef(null)

  const selectedCity = cities.find((c) => c.name_en === value)

  useEffect(() => {
    if (!open) return
    const timer = setTimeout(() => searchRef.current?.focus(), 60)

    function onKeyDown(e) {
      if (e.key === 'Escape') setOpen(false)
    }
    function onPointerDown(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('mousedown', onPointerDown)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('mousedown', onPointerDown)
    }
  }, [open])

  const normalized = query.trim().toLowerCase()
  const filtered = normalized
    ? cities.filter(
        (c) =>
          c.name_en.toLowerCase().includes(normalized) ||
          (c.name_am && c.name_am.toLowerCase().includes(normalized))
      )
    : cities

  const pinCls =
    accent === 'teal'
      ? 'bg-teal-600 text-white shadow-sm shadow-teal-600/30'
      : 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/30'

  function toggleOpen() {
    setQuery('')
    setOpen((v) => !v)
  }

  function pick(cityName) {
    onChange(cityName)
    setOpen(false)
  }

  return (
    <div ref={containerRef} className="relative">
      {/* Trigger card */}
      <div
        className={`group flex min-h-[62px] w-full items-center gap-3 rounded-2xl border-2 bg-white px-3.5 py-2.5 shadow-sm transition ${
          open
            ? 'border-emerald-600 ring-4 ring-emerald-600/15'
            : 'border-slate-300 hover:border-emerald-500'
        }`}
      >
        <button
          id={id}
          type="button"
          onClick={toggleOpen}
          aria-expanded={open}
          aria-haspopup="listbox"
          className="flex min-w-0 flex-1 items-center gap-3 text-left focus:outline-none"
        >
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ${pinCls}`}
          >
            <MapPinIcon className="h-4 w-4" />
          </span>

          <div className="min-w-0 flex-1">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {label}
            </span>
            {selectedCity ? (
              <div className="flex items-baseline gap-1.5 truncate">
                <span className="truncate text-base font-bold text-slate-900">
                  {selectedCity.name_en}
                </span>
                {selectedCity.name_am && (
                  <span className="truncate text-xs font-medium text-slate-400">
                    {selectedCity.name_am}
                  </span>
                )}
              </div>
            ) : (
              <span className="block truncate text-base font-medium text-slate-400">
                {placeholder}
              </span>
            )}
          </div>
        </button>

        {value ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onChange('')
            }}
            aria-label={`Clear ${label} city`}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700"
          >
            <XIcon className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={toggleOpen}
            aria-label={`Choose ${label} city`}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition group-hover:text-slate-600"
          >
            <ChevronDownIcon className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>

      {/* Dropdown (desktop) / Bottom Sheet (mobile) */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end bg-slate-900/40 backdrop-blur-[2px] sm:absolute sm:inset-auto sm:left-0 sm:right-0 sm:top-[calc(100%+8px)] sm:block sm:bg-transparent sm:backdrop-blur-none"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false)
          }}
        >
          <div
            role="listbox"
            aria-label={`${label} cities`}
            className="flex max-h-[82vh] w-full flex-col overflow-hidden rounded-t-3xl border-2 border-slate-200 bg-white shadow-2xl sm:max-h-80 sm:min-w-[290px] sm:rounded-2xl"
          >
            {/* Mobile drag handle & header */}
            <div className="border-b border-slate-100 px-4 pb-3 pt-2.5 sm:p-3">
              <div className="mx-auto mb-2.5 h-1.5 w-10 rounded-full bg-slate-200 sm:hidden" />
              <div className="mb-2.5 flex items-center justify-between sm:hidden">
                <span className="text-base font-bold text-slate-900">Select {label.toLowerCase()} city</span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close city picker"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-600"
                >
                  <XIcon className="h-4 w-4" />
                </button>
              </div>

              <div className="relative">
                <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  ref={searchRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search city name..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none sm:py-2 sm:text-sm"
                />
              </div>
            </div>

            {/* City options */}
            <div className="safe-pb flex-1 overflow-y-auto p-2">
              {!normalized && (
                <button
                  type="button"
                  onClick={() => pick('')}
                  className={`flex min-h-[48px] w-full items-center justify-between rounded-xl px-3 py-2 text-left transition ${
                    value === ''
                      ? 'bg-emerald-50 text-emerald-800'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                      <MapPinIcon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold">Any city</p>
                      <p className="text-xs text-slate-400">Show all departures</p>
                    </div>
                  </div>
                  {value === '' && <CheckIcon className="h-4 w-4 text-emerald-600" />}
                </button>
              )}

              {filtered.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-slate-500">
                  No cities matching "{query}"
                </p>
              ) : (
                <div className="mt-1 space-y-0.5">
                  {filtered.map((c) => {
                    const isSelected = c.name_en === value
                    const isOther = otherValue && c.name_en === otherValue
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => pick(c.name_en)}
                        className={`flex min-h-[50px] w-full items-center justify-between rounded-xl px-3 py-2 text-left transition ${
                          isSelected
                            ? 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200'
                            : 'text-slate-800 hover:bg-slate-50 active:bg-slate-100'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                              isSelected
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            <MapPinIcon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">{c.name_en}</p>
                            {c.name_am && (
                              <p className="truncate text-xs text-slate-400">{c.name_am}</p>
                            )}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          {isOther && !isSelected && (
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                              {otherLabel}
                            </span>
                          )}
                          {isSelected && <CheckIcon className="h-4 w-4 text-emerald-600" />}
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
