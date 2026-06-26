import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { sidebarMenus } from '../../data/adminDashboard'

function AdminLayout({ children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const storeInitial = user?.name?.charAt(0) || 'S'

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div className="admin-topbar-left">
          <Link to="/admin" className="admin-brand">
            <span className="admin-brand-logo">W CONCEPT</span>
            <span className="admin-brand-sub">ADMIN</span>
          </Link>
          <nav className="admin-topbar-links">
            <Link to="/">쇼핑몰</Link>
            <Link to="/admin/products">상품관리</Link>
            <Link to="/admin/orders">주문관리</Link>
          </nav>
        </div>
        <div className="admin-topbar-right">
          <span className="admin-user-email">{user?.email}</span>
          <Link to="/" className="admin-text-link">
            쇼핑몰 메인
          </Link>
          <span className="admin-store-label">W CONCEPT</span>
          <button type="button" className="admin-text-link" onClick={handleLogout}>
            로그아웃
          </button>
        </div>
      </header>

      <div className="admin-body">
        <aside className="admin-sidebar">
          <div className="admin-store-profile">
            <div className="admin-store-avatar">{storeInitial}</div>
            <div className="admin-store-info">
              <strong>W CONCEPT</strong>
              <span>통합 매니저</span>
            </div>
          </div>

          <div className="admin-sidebar-search">
            <input type="search" placeholder="메뉴검색" aria-label="메뉴검색" />
          </div>

          <nav className="admin-sidebar-nav">
            {sidebarMenus.map((menu) =>
              menu.path ? (
                <NavLink
                  key={menu.id}
                  to={menu.path}
                  end={menu.id === 'sales'}
                  className={({ isActive }) =>
                    `admin-sidebar-item ${isActive ? 'active' : ''}`
                  }
                >
                  <span className="admin-sidebar-icon">{menu.icon}</span>
                  {menu.label}
                </NavLink>
              ) : (
                <span key={menu.id} className="admin-sidebar-item disabled" title="준비 중">
                  <span className="admin-sidebar-icon">{menu.icon}</span>
                  {menu.label}
                </span>
              ),
            )}
          </nav>

          <Link to="/" className="admin-back-link">
            ← 쇼핑몰 메인으로
          </Link>
        </aside>

        <main className="admin-content">{children}</main>
      </div>
    </div>
  )
}

export default AdminLayout
