import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <p className="p-6 text-sm text-slate-500">Loading...</p>
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />
  if (adminOnly && !(user.is_admin || user.role === 'admin')) {
    return <Navigate to="/" replace />
  }
  return children
}
