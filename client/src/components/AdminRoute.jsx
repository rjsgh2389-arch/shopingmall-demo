import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function AdminRoute({ children }) {
  const { isLoggedIn, user, loading } = useAuth()

  if (loading) {
    return <div className="admin-loading">관리자 페이지를 불러오는 중...</div>
  }

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />
  }

  if (user?.user_type !== 'admin') {
    return <Navigate to="/" replace />
  }

  return children
}

export default AdminRoute
