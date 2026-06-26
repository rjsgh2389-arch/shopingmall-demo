import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../components/Header'
import { fetchAllProducts } from '../api/products'
import { useAuth } from '../context/AuthContext'
import './Home.css'

function Home() {
  const { isLoggedIn, user, loading: authLoading } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const data = await fetchAllProducts()
        setProducts(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadProducts()
  }, [])

  return (
    <div className="page">
      <Header />

      <div className="breadcrumb">
        <Link to="/">홈</Link>
      </div>

      <main className="page-main home-main">
        <h1 className="page-title">SHOPPING MALL</h1>
        <p className="page-description">
          {authLoading
            ? '유저 정보를 불러오는 중...'
            : isLoggedIn
              ? `${user.name}님, 쇼핑몰 데모에 오신 것을 환영합니다.`
              : '쇼핑몰 데모에 오신 것을 환영합니다.'}
        </p>

        <div className="home-actions">
          {!isLoggedIn && (
            <>
              <Link to="/login" className="primary-button">
                로그인
              </Link>
              <Link to="/signup" className="secondary-button">
                회원가입
              </Link>
            </>
          )}
        </div>

        <section className="home-products">
          <div className="home-products-header">
            <h2>전체 상품</h2>
            <span>{loading ? '불러오는 중...' : `총 ${products.length}개`}</span>
          </div>

          {loading && <p className="home-products-message">상품을 불러오는 중...</p>}
          {error && <p className="home-products-message error">{error}</p>}

          {!loading && !error && products.length === 0 && (
            <p className="home-products-message">등록된 상품이 없습니다.</p>
          )}

          {!loading && !error && products.length > 0 && (
            <ul className="product-grid">
              {products.map((product) => (
                <li key={product._id}>
                  <Link to={`/products/${product._id}`} className="product-card">
                    <div className="product-card-image-wrap">
                      <img src={product.image} alt={product.name} className="product-card-image" />
                    </div>
                    <div className="product-card-body">
                      <span className="product-card-category">{product.category}</span>
                      <h3 className="product-card-name">{product.name}</h3>
                      <p className="product-card-price">
                        {product.price.toLocaleString('ko-KR')}원
                      </p>
                      {product.description && (
                        <p className="product-card-desc">{product.description}</p>
                      )}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  )
}

export default Home
