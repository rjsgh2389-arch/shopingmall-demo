import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { fetchCategories } from '../api/products'
import { PRODUCT_CATEGORIES } from '../constants/productCategories'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

function Header() {
  const navigate = useNavigate()
  const location = useLocation()
  const { isLoggedIn, user, logout } = useAuth()
  const { cartCount } = useCart()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [categories, setCategories] = useState(PRODUCT_CATEGORIES)

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [menuOpen])

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await fetchCategories()
        if (data.length > 0) {
          setCategories(data)
        }
      } catch {
        setCategories(PRODUCT_CATEGORIES)
      }
    }

    loadCategories()
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const handleCategoryClick = (category) => {
    navigate(`/?cat=${encodeURIComponent(category)}`)
    setMenuOpen(false)
  }

  const handleSearchSubmit = (event) => {
    event.preventDefault()
    const query = searchQuery.trim()

    if (!query) {
      navigate('/')
      return
    }

    navigate(`/?q=${encodeURIComponent(query)}`)
    setMenuOpen(false)
  }

  return (
    <header className="site-header">
      <div className="header-top">
        <Link to="/" className="site-logo">
          W CONCEPT
        </Link>

        <div className="header-icons">
          {isLoggedIn ? (
            <>
              <span className="user-greeting">{user.name}님 반갑습니다.</span>
              {user.user_type === 'admin' && (
                <Link to="/admin" className="text-button">
                  관리자
                </Link>
              )}
              <Link to="/orders" className="text-button">
                주문목록
              </Link>
              <button type="button" className="text-button" onClick={handleLogout}>
                로그아웃
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="icon-button" aria-label="로그인">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <path d="M10 11V3h4v8" />
                  <path d="M10 15h4" />
                </svg>
              </Link>
              <Link to="/signup" className="text-button">
                회원가입
              </Link>
            </>
          )}
          <button type="button" className="icon-button" aria-label="찜">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 20.5 4.5 13a5 5 0 0 1 7.07-7.07L12 6.36l.43-.43A5 5 0 0 1 19.5 13Z" />
            </svg>
          </button>
          <Link
            to={isLoggedIn ? '/orders' : '/login'}
            className="icon-button"
            aria-label="주문 목록"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20a8 8 0 0 1 16 0" />
            </svg>
          </Link>
          <Link to="/cart" className="icon-button cart-button" aria-label="장바구니">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6h15l-1.5 9h-12z" />
              <path d="M6 6 5 3H2" />
              <circle cx="9" cy="20" r="1.5" />
              <circle cx="18" cy="20" r="1.5" />
            </svg>
            <span>{cartCount}</span>
          </Link>
        </div>
      </div>

      <div className="header-nav">
        <button
          type="button"
          className={`menu-button ${menuOpen ? 'open' : ''}`}
          aria-label="메뉴"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className="main-nav">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              className="main-nav-link"
              onClick={() => handleCategoryClick(item)}
            >
              {item}
            </button>
          ))}
        </nav>
      </div>

      <form className="header-search" onSubmit={handleSearchSubmit}>
        <input
          type="search"
          placeholder="덤벨, 랙, 홈짐 장비 검색"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
        />
        <button type="submit" aria-label="검색">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        </button>
      </form>

      {menuOpen && (
        <div className="header-menu">
          <button
            type="button"
            className="header-menu-backdrop"
            aria-label="메뉴 닫기"
            onClick={() => setMenuOpen(false)}
          />
          <aside className="header-menu-panel" aria-label="전체 메뉴">
            <div className="header-menu-head">
              <strong>W CONCEPT</strong>
              <button type="button" className="header-menu-close" onClick={() => setMenuOpen(false)}>
                닫기
              </button>
            </div>

            <nav className="header-menu-nav">
              {categories.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="header-menu-item"
                  onClick={() => handleCategoryClick(item)}
                >
                  {item}
                </button>
              ))}
            </nav>

            <div className="header-menu-links">
              <Link to="/" onClick={() => setMenuOpen(false)}>
                홈
              </Link>
              <Link to="/cart" onClick={() => setMenuOpen(false)}>
                장바구니
              </Link>
              {isLoggedIn ? (
                <>
                  <Link to="/orders" onClick={() => setMenuOpen(false)}>
                    주문목록
                  </Link>
                  {user.user_type === 'admin' && (
                    <Link to="/admin" onClick={() => setMenuOpen(false)}>
                      관리자
                    </Link>
                  )}
                  <button type="button" onClick={handleLogout}>
                    로그아웃
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMenuOpen(false)}>
                    로그인
                  </Link>
                  <Link to="/signup" onClick={() => setMenuOpen(false)}>
                    회원가입
                  </Link>
                </>
              )}
            </div>
          </aside>
        </div>
      )}
    </header>
  )
}

export default Header
