import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Header from '../components/Header'
import { fetchAllProducts, fetchProductById } from '../api/products'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import './ProductDetail.css'

const TABS = [
  { id: 'detail', label: '상품상세' },
  { id: 'info', label: '필수정보' },
  { id: 'delivery', label: '배송안내' },
]

function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isLoggedIn } = useAuth()
  const { addToCart } = useCart()
  const [product, setProduct] = useState(null)
  const [relatedProducts, setRelatedProducts] = useState([])
  const [activeTab, setActiveTab] = useState('detail')
  const [quantity, setQuantity] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cartLoading, setCartLoading] = useState(false)
  const [cartMessage, setCartMessage] = useState({ type: '', text: '' })

  useEffect(() => {
    const loadProduct = async () => {
      setLoading(true)
      setError('')

      try {
        const [data, allProducts] = await Promise.all([
          fetchProductById(id),
          fetchAllProducts(),
        ])

        setProduct(data)
        setRelatedProducts(allProducts.filter((item) => item._id !== id).slice(0, 8))
      } catch (err) {
        setProduct(null)
        setRelatedProducts([])
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadProduct()
  }, [id])

  const decreaseQuantity = () => {
    setQuantity((prev) => Math.max(1, prev - 1))
  }

  const increaseQuantity = () => {
    setQuantity((prev) => prev + 1)
  }

  const handleAddToCart = async () => {
    if (!isLoggedIn) {
      navigate('/login')
      return
    }

    setCartLoading(true)
    setCartMessage({ type: '', text: '' })

    try {
      await addToCart(product._id, quantity)
      setCartMessage({ type: 'success', text: '장바구니에 담았습니다.' })
    } catch (err) {
      setCartMessage({ type: 'error', text: err.message })
    } finally {
      setCartLoading(false)
    }
  }

  const handleBuyNow = async () => {
    if (!isLoggedIn) {
      navigate('/login')
      return
    }

    setCartLoading(true)
    setCartMessage({ type: '', text: '' })

    try {
      await addToCart(product._id, quantity)
      navigate('/checkout')
    } catch (err) {
      setCartMessage({ type: 'error', text: err.message })
    } finally {
      setCartLoading(false)
    }
  }

  return (
    <div className="page pd-page">
      <Header />

      <div className="breadcrumb pd-breadcrumb">
        <Link to="/">홈</Link>
        {product && (
          <>
            <span>&gt;</span>
            <span>{product.category}</span>
            <span>&gt;</span>
            <span>{product.name}</span>
          </>
        )}
        {!product && !loading && <span>&gt;</span>}
        {!product && !loading && <span>상품 상세</span>}
      </div>

      <main className="pd-container">
        {loading && <p className="pd-message">상품 정보를 불러오는 중...</p>}
        {error && <p className="pd-message error">{error}</p>}

        {!loading && !error && product && (
          <>
            <section className="pd-main">
              <div className="pd-gallery">
                <div className="pd-thumbs">
                  <button type="button" className="pd-thumb active" aria-label="상품 이미지">
                    <img src={product.image} alt="" />
                  </button>
                </div>
                <div className="pd-main-image">
                  <img src={product.image} alt={product.name} />
                </div>
              </div>

              <div className="pd-buybox">
                <div className="pd-buybox-top">
                  <Link to="/" className="pd-category-link">
                    {product.category}
                  </Link>
                  <div className="pd-actions">
                    <button type="button" className="pd-icon-btn" aria-label="찜">
                      ♡
                    </button>
                    <button type="button" className="pd-icon-btn" aria-label="공유">
                      ⤴
                    </button>
                  </div>
                </div>

                <h1 className="pd-title">{product.name}</h1>

                <div className="pd-rating">
                  <span className="pd-stars">★★★★☆</span>
                  <span className="pd-review-count">리뷰 0</span>
                </div>

                <div className="pd-price-block">
                  <p className="pd-price">{product.price.toLocaleString('ko-KR')}원</p>
                  <p className="pd-shipping">
                    <span className="pd-badge">무료배송</span>
                    내일 도착 예정
                  </p>
                </div>

                <div className="pd-option-row">
                  <span className="pd-option-label">옵션</span>
                  <div className="pd-option-value">
                    <img src={product.image} alt="" />
                    <span>
                      {product.category} / {product.sku}
                    </span>
                  </div>
                </div>

                <div className="pd-quantity-row">
                  <span className="pd-option-label">수량</span>
                  <div className="pd-quantity">
                    <button type="button" onClick={decreaseQuantity} aria-label="수량 감소">
                      −
                    </button>
                    <span>{quantity}</span>
                    <button type="button" onClick={increaseQuantity} aria-label="수량 증가">
                      +
                    </button>
                  </div>
                </div>

                <div className="pd-total">
                  <span>총 상품금액</span>
                  <strong>{(product.price * quantity).toLocaleString('ko-KR')}원</strong>
                </div>

                <div className="pd-cta">
                  <button
                    type="button"
                    className="pd-btn-cart"
                    onClick={handleAddToCart}
                    disabled={cartLoading}
                  >
                    {cartLoading ? '처리 중...' : '장바구니'}
                  </button>
                  <button
                    type="button"
                    className="pd-btn-buy"
                    onClick={handleBuyNow}
                    disabled={cartLoading}
                  >
                    바로구매
                  </button>
                </div>

                {cartMessage.text && (
                  <p className={`pd-cart-message ${cartMessage.type}`}>{cartMessage.text}</p>
                )}

                <ul className="pd-spec-list">
                  <li>SKU : {product.sku}</li>
                  <li>카테고리 : {product.category}</li>
                  <li>등록일 : {new Date(product.createdAt).toLocaleDateString('ko-KR')}</li>
                </ul>
              </div>
            </section>

            {relatedProducts.length > 0 && (
              <section className="pd-related">
                <h2>함께 보면 좋은 상품</h2>
                <div className="pd-related-scroll">
                  {relatedProducts.map((item) => (
                    <Link key={item._id} to={`/products/${item._id}`} className="pd-related-card">
                      <div className="pd-related-image">
                        <img src={item.image} alt={item.name} />
                      </div>
                      <p className="pd-related-name">{item.name}</p>
                      <p className="pd-related-price">{item.price.toLocaleString('ko-KR')}원</p>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <section className="pd-tabs-section">
              <div className="pd-tabs">
                {TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    className={`pd-tab ${activeTab === tab.id ? 'active' : ''}`}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {activeTab === 'detail' && (
                <div className="pd-tab-panel">
                  <div className="pd-hero">
                    <p className="pd-hero-tag">PRODUCT STORY</p>
                    <h2>스타일과 실용성을 함께 담은 쇼핑몰 데모 상품</h2>
                    <p>
                      {product.description ||
                        '상세 설명이 등록되지 않은 상품입니다. 관리자 페이지에서 상품 설명을 추가할 수 있습니다.'}
                    </p>
                  </div>
                  <div className="pd-detail-image">
                    <img src={product.image} alt={product.name} />
                  </div>
                  {product.description && (
                    <div className="pd-detail-text">
                      <h3>상품 설명</h3>
                      <p>{product.description}</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'info' && (
                <div className="pd-tab-panel">
                  <h3 className="pd-info-title">필수 표기 정보</h3>
                  <table className="pd-info-table">
                    <tbody>
                      <tr>
                        <th>품명 및 모델명</th>
                        <td>{product.name}</td>
                        <th>SKU</th>
                        <td>{product.sku}</td>
                      </tr>
                      <tr>
                        <th>카테고리</th>
                        <td>{product.category}</td>
                        <th>가격</th>
                        <td>{product.price.toLocaleString('ko-KR')}원</td>
                      </tr>
                      <tr>
                        <th>제조국</th>
                        <td>대한민국</td>
                        <th>A/S 책임자</th>
                        <td>쇼핑몰 데모 고객센터</td>
                      </tr>
                      <tr>
                        <th colSpan={1}>소비자 상담 관련 전화번호</th>
                        <td colSpan={3}>1588-0000 (데모)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === 'delivery' && (
                <div className="pd-tab-panel">
                  <div className="pd-delivery-banner">
                    <div className="pd-delivery-icon">📦</div>
                    <div>
                      <p className="pd-delivery-label">DELIVERY NOTICE</p>
                      <h3>국내배송</h3>
                      <p>낮 12시 이전 구매 시 당일 발송</p>
                    </div>
                  </div>
                  <ul className="pd-delivery-list">
                    <li>배송비 : 무료배송</li>
                    <li>배송사 : CJ대한통운 (데모)</li>
                    <li>제주/도서산간 지역은 추가 배송비가 발생할 수 있습니다.</li>
                  </ul>
                </div>
              )}
            </section>

            <div className="pd-back-wrap">
              <Link to="/" className="secondary-button">
                상품 목록으로
              </Link>
            </div>
          </>
        )}
      </main>
    </div>
  )
}

export default ProductDetail
