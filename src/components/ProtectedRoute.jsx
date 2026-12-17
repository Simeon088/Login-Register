import { Navigate } from 'react-router-dom'
import { useAuth } from '../AuthContext'

// Защита на страниците: само влезли потребители с потвърден имейл (и по роля)
export default function ProtectedRoute({ children, role }) {
  const { signedIn, loading, profile, profileLoading } = useAuth()
  if (loading || profileLoading) return <p className="center">Зареждане…</p>
  if (!signedIn) return <Navigate to="/login" replace />
  if (role && profile?.role !== role) return <Navigate to="/dashboard" replace />
  return children
}
