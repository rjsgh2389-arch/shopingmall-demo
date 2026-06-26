import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

const NAV_ITEMS = [
  '여름잡화',
  '베스트',
  '단독',
  '세일',
  '신상',
  '추천',
  '발견',
  '여성',
  '액티브',
  '뷰티',
  '라이프',
  '키즈',
  '남성',
]

function Header() {
  const navigate = useNavigate()
  const { isLoggedIn, user, logout } = useAuth()
  const { cartCount } = useCart()

  const handleLogout = () => {
    logout()
    navigate('/')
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
        <button type="button" className="menu-button" aria-label="메뉴">
          <span />
          <span />
          <span />
        </button>

        <nav className="main-nav">
          {NAV_ITEMS.map((item) => (
            <a key={item} href="#">
              {item}
            </a>
          ))}
        </nav>
      </div>

      <div className="header-search">
        <input type="search" placeholder="액티브위크 ~90%+30% 쿠폰" />
        <button type="button" aria-label="검색">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        </button>
      </div>
    </header>
  )
}

export default Header
