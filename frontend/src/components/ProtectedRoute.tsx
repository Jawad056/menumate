import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, admin }: { children: JSX.Element; admin?: boolean }) {
  const { user, loading } = useAuth()
  const loc = useLocation()
  if (loading) return <div className="grid h-[60vh] place-items-center"><div className="h-9 w-9 animate-spin rounded-full border-4 border-accent border-t-transparent" /></div>
  if (!user) return <Navigate to={admin ? '/admin/login' : '/login'} state={{ from: loc.pathname }} replace />
  if (admin && user.role !== 'admin') return <Navigate to="/admin/login" replace />
  return children
}
