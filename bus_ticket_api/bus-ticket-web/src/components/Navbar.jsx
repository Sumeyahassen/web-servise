import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import heroEthiopia from '../assets/hero-ethiopia.jpg'
import { useAuth } from '../context/AuthContext'
import { BusIcon, MenuIcon, SearchIcon, TicketIcon, UserIcon, XIcon } from './Icons'

export default function Navbar() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const isAdmin = Boolean(user && (user.is_admin || user.role === 'admin'))

  const navLinkCls = ({ isActive }) =>
    `rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
      isActive
        ? 'bg-white/20 text-amber-300 ring-1 ring-white/25'
        : 'text-slate-100 hover:bg-white/10 hover:text-white'
    }`

  const bottomItemCls = (active) =>
    `flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium transition ${
      active ? 'text-emerald-700' : 'text-slate-500 hover:text-slate-800'
    }`

  return (
    <>
      <header className="sticky top-0 z-40 overflow-hidden border-b border-white/15 bg-slate-950 text-white shadow-lg">
        {/* Subtle Ethiopian photo + dark glass overlay */}
        <img
          src={heroEthiopia}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/90 via-emerald-950/85 to-slate-950/90 backdrop-blur-sm" />

        {/* Ethiopian accent hairline */}
        <div className="relative z-10 flex h-1 w-full">
          <div className="flex-1 bg-emerald-500" />
          <div className="flex-1 bg-amber-400" />
          <div className="flex-1 bg-red-600" />
        </div>

        <div className="relative z-10 mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <Link to="/" onClick={() => setOpen(false)} className="group flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-amber-400 text-slate-950 shadow-md shadow-amber-400/20 transition-transform duration-300 group-hover:scale-105">
              <BusIcon className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <span className="block text-lg font-extrabold tracking-tight text-white">
                Ethio<span className="text-amber-300">Bus</span>
              </span>
              <span className="hidden text-[10px] font-semibold uppercase tracking-widest text-emerald-200 sm:block">
                National Intercity
              </span>
            </div>
          </Link>

          {/* Desktop navigation */}
          <nav className="hidden items-center gap-1.5 sm:flex">
            {user ? (
              <>
                <NavLink to="/" end className={navLinkCls}>
                  Search trips
                </NavLink>
                <NavLink to="/bookings" className={navLinkCls}>
                  My bookings
                </NavLink>
                {isAdmin && (
                  <NavLink to="/admin" className={navLinkCls}>
                    Admin
                  </NavLink>
                )}
                <div className="ml-2 flex items-center gap-2.5 border-l border-white/15 pl-3">
                  <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-100">
                    <UserIcon className="h-3.5 w-3.5 text-amber-300" />
                    {user.full_name}
                  </span>
                  <button
                    onClick={logout}
                    className="rounded-xl border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-white/20"
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-amber-400 px-4 py-2 text-sm font-extrabold text-slate-950 shadow-md shadow-amber-400/20 transition hover:bg-amber-300"
                >
                  Register
                </Link>
              </div>
            )}
          </nav>

          {/* Mobile top-right menu button */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-white/20 sm:hidden"
          >
            {open ? <XIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile slide-down drawer */}
        {open && (
          <div className="relative z-10 border-t border-white/15 bg-slate-950/95 px-4 py-4 backdrop-blur-md sm:hidden">
            {user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 rounded-xl bg-white/10 p-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-white">
                    <UserIcon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{user.full_name}</p>
                    <p className="truncate text-xs text-emerald-200">{user.phone}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/bookings"
                    onClick={() => setOpen(false)}
                    className="flex min-h-[44px] items-center justify-center rounded-xl bg-white/10 px-3 text-sm font-medium text-white"
                  >
                    My bookings
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setOpen(false)}
                      className="flex min-h-[44px] items-center justify-center rounded-xl bg-amber-400/20 px-3 text-sm font-semibold text-amber-200"
                    >
                      Admin Panel
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      setOpen(false)
                      logout()
                    }}
                    className={`flex min-h-[44px] items-center justify-center rounded-xl bg-white px-3 text-sm font-bold text-slate-900 ${
                      isAdmin ? 'col-span-2' : ''
                    }`}
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="flex min-h-[44px] items-center justify-center rounded-xl bg-white/10 px-3 text-sm font-semibold text-white"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setOpen(false)}
                  className="flex min-h-[44px] items-center justify-center rounded-xl bg-amber-400 px-3 text-sm font-extrabold text-slate-950"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Mobile bottom navigation bar for thumb-friendly navigation */}
      <nav
        aria-label="Mobile navigation"
        className="safe-pb fixed inset-x-0 bottom-0 z-40 flex border-t border-slate-200 bg-white/95 backdrop-blur-md sm:hidden"
      >
        {user ? (
          <>
            <Link
              to="/"
              className={bottomItemCls(location.pathname === '/' || location.pathname.startsWith('/trips'))}
            >
              <SearchIcon className="h-5 w-5" />
              <span>Search</span>
            </Link>
            <Link
              to="/bookings"
              className={bottomItemCls(location.pathname === '/bookings')}
            >
              <TicketIcon className="h-5 w-5" />
              <span>Bookings</span>
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                className={bottomItemCls(location.pathname.startsWith('/admin'))}
              >
                <BusIcon className="h-5 w-5" />
                <span>Admin</span>
              </Link>
            )}
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className={bottomItemCls(open)}
            >
              <UserIcon className="h-5 w-5" />
              <span className="max-w-[72px] truncate">{user.full_name.split(' ')[0]}</span>
            </button>
          </>
        ) : (
          <>
            <Link to="/" className={bottomItemCls(location.pathname === '/')}>
              <BusIcon className="h-5 w-5" />
              <span>Home</span>
            </Link>
            <Link to="/login" className={bottomItemCls(location.pathname === '/login')}>
              <UserIcon className="h-5 w-5" />
              <span>Login</span>
            </Link>
            <Link to="/register" className={bottomItemCls(location.pathname === '/register')}>
              <TicketIcon className="h-5 w-5" />
              <span>Register</span>
            </Link>
          </>
        )}
      </nav>
    </>
  )
}
