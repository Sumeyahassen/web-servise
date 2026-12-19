import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  return (
    <nav className="bg-green-700 text-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-lg font-bold">EthioBus</Link>
        <div className="flex items-center gap-4 text-sm">
          <Link to="/" className="hover:underline">Search</Link>
          {user ? (
            <>
              <Link to="/bookings" className="hover:underline">My bookings</Link>
              <span className="hidden sm:inline">{user.full_name}</span>
              <button onClick={logout} className="rounded bg-white px-3 py-1 text-green-700">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:underline">Login</Link>
              <Link to="/register" className="rounded bg-white px-3 py-1 text-green-700">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}