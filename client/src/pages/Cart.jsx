import { Link, useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import { getCartTotalPrice } from '../api/carts'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import './Cart.css'

function Cart() {
  const navigate = useNavigate()
  const { isLoggedIn } = useAuth()
  const { cart, loading, updateItemQuantity, removeItem } = useCart()

  const totalPrice = getCartTotalPrice(cart)

  const handleQuantityChange = async (itemId, nextQuantity) => {
    if (nextQuantity < 1) return

    try {
      await updateItemQuantity(itemId, nextQuantity)
    } catch (error) {
      alert(error.message)
    }
  }

  const handleRemove = async (itemId) => {
    try {
      await removeItem(itemId)
    } catch (error) {
      alert(error.message)
    }
  }

  if (!isLoggedIn) {
    return (
      <div className="page">
        <Header />
        <main className="cart-main">
          <p className="cart-message">장바구니는 로그인 후 이용할 수 있습니다.</p>
          <Link to="/login" className="primary-button">
            로그인하기
          </Link>
        </main>
      </div>
    )
  }

  return (
    <div className="page">
      <Header />

      <div className="breadcrumb">
        <Link to="/">홈</Link>
        <span>&gt;</span>
        <span>장바구니</span>
      </div>

      <main className="cart-main">
        <h1 className="cart-title">장바구니</h1>

        {loading && <p className="cart-message">장바구니를 불러오는 중...</p>}

        {!loading && (!cart?.items || cart.items.length === 0) && (
          <div className="cart-empty">
            <p>장바구니에 담긴 상품이 없습니다.</p>
            <Link to="/" className="primary-button">
              쇼핑 계속하기
            </Link>
          </div>
        )}

        {!loading && cart?.items?.length > 0 && (
          <div className="cart-layout">
            <ul className="cart-list">
              {cart.items.map((item) => (
                <li key={item._id} className="cart-item">
                  <Link to={`/products/${item.product._id}`} className="cart-item-image">
                    <img src={item.product.image} alt={item.product.name} />
                  </Link>

                  <div className="cart-item-info">
                    <Link to={`/products/${item.product._id}`} className="cart-item-name">
                      {item.product.name}
                    </Link>
                    <p className="cart-item-category">{item.product.category}</p>
                    <p className="cart-item-price">
                      {item.product.price.toLocaleString('ko-KR')}원
                    </p>
                  </div>

                  <div className="cart-item-actions">
                    <div className="cart-quantity">
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(item._id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        aria-label="수량 감소"
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(item._id, item.quantity + 1)}
                        aria-label="수량 증가"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="cart-remove-btn"
                      onClick={() => handleRemove(item._id)}
                    >
                      삭제
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <aside className="cart-summary">
              <h2>주문 요약</h2>
              <div className="cart-summary-row">
                <span>상품 금액</span>
                <strong>{totalPrice.toLocaleString('ko-KR')}원</strong>
              </div>
              <div className="cart-summary-row">
                <span>배송비</span>
                <strong>무료</strong>
              </div>
              <div className="cart-summary-total">
                <span>총 결제금액</span>
                <strong>{totalPrice.toLocaleString('ko-KR')}원</strong>
              </div>
              <button
                type="button"
                className="primary-button full-width"
                onClick={() => navigate('/checkout')}
              >
                주문하기
              </button>
              <button type="button" className="secondary-button full-width" onClick={() => navigate('/')}>
                쇼핑 계속하기
              </button>
            </aside>
          </div>
        )}
      </main>
    </div>
  )
}

export default Cart
