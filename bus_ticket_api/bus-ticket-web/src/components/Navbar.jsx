import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { BusIcon, MenuIcon, SearchIcon, TicketIcon, UserIcon, XIcon } from './Icons'

export default function Navbar() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const isAdmin = Boolean(user && (user.is_admin || user.role === 'admin'))

  const navLinkCls = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive ? 'bg-emerald-800/80 text-white' : 'text-emerald-100 hover:bg-emerald-800/40 hover:text-white'
    }`

  const bottomItemCls = (active) =>
    `flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium transition ${
      active ? 'text-emerald-700' : 'text-slate-500 hover:text-slate-800'
    }`

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-emerald-900/15 bg-emerald-800 text-white shadow-sm">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <Link to="/" onClick={() => setOpen(false)} className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/20">
              <BusIcon className="h-5 w-5 text-emerald-100" />
            </span>
            <div className="leading-tight">
              <span className="block text-lg font-extrabold tracking-tight">EthioBus</span>
              <span className="hidden text-[10px] font-medium uppercase tracking-widest text-emerald-200 sm:block">
                Intercity Travel
              </span>
            </div>
          </Link>

          {/* Desktop navigation */}
          <nav className="hidden items-center gap-2 sm:flex">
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
                <div className="ml-2 flex items-center gap-2 border-l border-emerald-700 pl-3">
                  <span className="flex items-center gap-1.5 text-sm font-medium text-emerald-100">
                    <UserIcon className="h-4 w-4" />
                    {user.full_name}
                  </span>
                  <button
                    onClick={logout}
                    className="rounded-xl bg-white/15 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/25"
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <div className="ml-2 flex items-center gap-2">
                <Link
                  to="/login"
                  className="rounded-xl px-3.5 py-2 text-sm font-medium text-emerald-100 transition hover:bg-emerald-700/60 hover:text-white"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-emerald-800 shadow-sm transition hover:bg-emerald-50"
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
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white transition hover:bg-white/20 sm:hidden"
          >
            {open ? <XIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile slide-down drawer */}
        {open && (
          <div className="border-t border-emerald-700/70 bg-emerald-900/95 px-4 py-4 sm:hidden">
            {user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3 rounded-xl bg-white/10 p-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-700 text-white">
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
                      className="flex min-h-[44px] items-center justify-center rounded-xl bg-amber-400/20 px-3 text-sm font-semibold text-amber-100"
                    >
                      Admin Panel
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      setOpen(false)
                      logout()
                    }}
                    className={`flex min-h-[44px] items-center justify-center rounded-xl bg-white px-3 text-sm font-semibold text-emerald-900 ${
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
                  className="flex min-h-[44px] items-center justify-center rounded-xl bg-white px-3 text-sm font-semibold text-emerald-900"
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
