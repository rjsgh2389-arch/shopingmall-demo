import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Header from '../components/Header'
import { fetchAllProducts } from '../api/products'
import { useAuth } from '../context/AuthContext'
import './Home.css'

function Home() {
  const { isLoggedIn, user, loading: authLoading } = useAuth()
  const [searchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const activeCategory = searchParams.get('cat') || ''
  const searchQuery = searchParams.get('q') || ''

  const filteredProducts = useMemo(() => {
    if (!searchQuery) {
      return products
    }

    const keyword = searchQuery.toLowerCase()
    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(keyword) ||
        product.category?.toLowerCase().includes(keyword) ||
        product.description?.toLowerCase().includes(keyword),
    )
  }, [products, searchQuery])

  const sectionTitle = searchQuery
    ? `"${searchQuery}" 검색 결과`
    : activeCategory
      ? `${activeCategory} 상품`
      : '전체 상품'

  useEffect(() => {
    if (!loading && (activeCategory || searchQuery)) {
      document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [activeCategory, searchQuery, loading])

  useEffect(() => {
    const loadProducts = async () => {
      setLoading(true)
      setError('')

      try {
        const data = await fetchAllProducts(activeCategory || undefined)
        setProducts(data)
      } catch (err) {
        setError(err.message)
        setProducts([])
      } finally {
        setLoading(false)
      }
    }

    loadProducts()
  }, [activeCategory])

  return (
    <div className="page">
      <Header />

      <main className="page-main home-main">
        <h1 className="page-title">W CONCEPT</h1>
        <p className="page-description">
          {authLoading
            ? '유저 정보를 불러오는 중...'
            : isLoggedIn
              ? `${user.name}님, W CONCEPT에 오신 것을 환영합니다.`
              : 'W CONCEPT에 오신 것을 환영합니다.'}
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

        <section className="home-products" id="products">
          <div className="home-products-header">
            <h2>{sectionTitle}</h2>
            {(activeCategory || searchQuery) && (
              <Link to="/" className="home-products-reset">
                전체 보기
              </Link>
            )}
          </div>

          {loading && <p className="home-products-message">상품을 불러오는 중...</p>}
          {error && <p className="home-products-message error">{error}</p>}

          {!loading && !error && filteredProducts.length === 0 && (
            <p className="home-products-message">
              {activeCategory || searchQuery
                ? '조건에 맞는 상품이 없습니다.'
                : '등록된 상품이 없습니다.'}
            </p>
          )}

          {!loading && !error && filteredProducts.length > 0 && (
            <ul className="product-grid">
              {filteredProducts.map((product) => (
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
