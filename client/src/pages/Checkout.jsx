import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import { getCartTotalPrice } from '../api/carts'
import { completeOrderPayment, prepareOrderFromCart, PAYMENT_METHOD_LABELS } from '../api/orders'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import {
  isPortoneConfigured,
  PENDING_ORDER_STORAGE_KEY,
  requestPortonePayment,
} from '../utils/portone'
import './Checkout.css'

const PAYMENT_METHODS = ['card', 'bank_transfer', 'simple_pay']

function Checkout() {
  const navigate = useNavigate()
  const { isLoggedIn, token, user } = useAuth()
  const { cart, loading, refreshCart } = useCart()

  const [form, setForm] = useState({
    recipientName: '',
    phone: '',
    address: '',
    zipCode: '',
    paymentMethod: 'card',
    memo: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        recipientName: prev.recipientName || user.name || '',
        address: prev.address || user.address || '',
      }))
    }
  }, [user])

  useEffect(() => {
    if (submitting) return

    if (!loading && isLoggedIn && cart && cart.items.length === 0) {
      navigate('/cart', { replace: true })
    }
  }, [loading, isLoggedIn, cart, navigate, submitting])

  const totalPrice = getCartTotalPrice(cart)
  const portoneReady = isPortoneConfigured()

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const finalizeOrder = async (orderId, paymentId) => {
    const order = await completeOrderPayment(token, orderId, paymentId)
    sessionStorage.removeItem(PENDING_ORDER_STORAGE_KEY)
    navigate(`/orders/${order._id}`, { replace: true })
    await refreshCart()
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!token) {
      navigate('/login')
      return
    }

    if (!portoneReady) {
      setError(
        '포트원 테스트 연동 정보가 없습니다. client/.env에 VITE_PORTONE_STORE_ID, VITE_PORTONE_CHANNEL_KEY를 설정해 주세요.',
      )
      return
    }

    setSubmitting(true)

    try {
      const order = await prepareOrderFromCart(token, {
        shipping: {
          recipientName: form.recipientName,
          phone: form.phone,
          address: form.address,
          zipCode: form.zipCode || undefined,
        },
        paymentMethod: form.paymentMethod,
        memo: form.memo || undefined,
      })

      const paymentId = order.payment.paymentId
      sessionStorage.setItem(PENDING_ORDER_STORAGE_KEY, order._id)

      const response = await requestPortonePayment({
        paymentId,
        orderName: order.orderName,
        totalAmount: order.totalAmount,
        paymentMethod: form.paymentMethod,
        customer: {
          fullName: form.recipientName,
          phoneNumber: form.phone,
          email: user?.email,
          address: form.address,
          zipcode: form.zipCode || undefined,
        },
        redirectUrl: `${window.location.origin}/payment/redirect`,
      })

      if (response?.code) {
        sessionStorage.removeItem(PENDING_ORDER_STORAGE_KEY)
        throw new Error(response.message || '결제가 취소되었습니다.')
      }

      await finalizeOrder(order._id, paymentId)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (!isLoggedIn) {
    return (
      <div className="page">
        <Header />
        <main className="checkout-main">
          <p className="checkout-message">주문은 로그인 후 이용할 수 있습니다.</p>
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
        <Link to="/cart">장바구니</Link>
        <span>&gt;</span>
        <span>주문하기</span>
      </div>

      <main className="checkout-main">
        <h1 className="checkout-title">주문하기</h1>

        {!portoneReady && (
          <p className="checkout-notice">
            포트원 테스트 연동: `client/.env`에 Store ID와 Channel Key를 설정해 주세요.
          </p>
        )}

        {loading && <p className="checkout-message">주문 정보를 불러오는 중...</p>}

        {!loading && cart?.items?.length > 0 && (
          <form className="checkout-layout" onSubmit={handleSubmit}>
            <section className="checkout-form">
              <h2>배송 정보</h2>
              <div className="checkout-field">
                <label htmlFor="recipientName">수령인</label>
                <input
                  id="recipientName"
                  name="recipientName"
                  value={form.recipientName}
                  onChange={handleChange}
                  required
                  placeholder="이름을 입력하세요"
                />
              </div>
              <div className="checkout-field">
                <label htmlFor="phone">연락처</label>
                <input
                  id="phone"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  placeholder="010-0000-0000"
                />
              </div>
              <div className="checkout-field">
                <label htmlFor="zipCode">우편번호 (선택)</label>
                <input
                  id="zipCode"
                  name="zipCode"
                  value={form.zipCode}
                  onChange={handleChange}
                  placeholder="06234"
                />
              </div>
              <div className="checkout-field">
                <label htmlFor="address">배송 주소</label>
                <input
                  id="address"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  required
                  placeholder="주소를 입력하세요"
                />
              </div>
              <div className="checkout-field">
                <label htmlFor="memo">배송 메모 (선택)</label>
                <textarea
                  id="memo"
                  name="memo"
                  value={form.memo}
                  onChange={handleChange}
                  rows={3}
                  placeholder="문 앞에 놓아주세요"
                />
              </div>

              <h2>결제 수단</h2>
              <div className="checkout-payment-options">
                {PAYMENT_METHODS.map((method) => (
                  <label key={method} className="checkout-payment-option">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method}
                      checked={form.paymentMethod === method}
                      onChange={handleChange}
                    />
                    <span>{PAYMENT_METHOD_LABELS[method]}</span>
                  </label>
                ))}
              </div>
            </section>

            <aside className="checkout-summary">
              <h2>주문 상품</h2>
              <ul className="checkout-items">
                {cart.items.map((item) => (
                  <li key={item._id} className="checkout-item">
                    <img src={item.product.image} alt={item.product.name} />
                    <div>
                      <p className="checkout-item-name">{item.product.name}</p>
                      <p className="checkout-item-meta">
                        {item.quantity}개 · {item.product.price.toLocaleString('ko-KR')}원
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="checkout-summary-row">
                <span>상품 금액</span>
                <strong>{totalPrice.toLocaleString('ko-KR')}원</strong>
              </div>
              <div className="checkout-summary-row">
                <span>배송비</span>
                <strong>무료</strong>
              </div>
              <div className="checkout-summary-total">
                <span>총 결제금액</span>
                <strong>{totalPrice.toLocaleString('ko-KR')}원</strong>
              </div>

              {error && <p className="checkout-error">{error}</p>}

              <button
                type="submit"
                className="primary-button full-width"
                disabled={submitting || !portoneReady}
              >
                {submitting
                  ? '결제창 여는 중...'
                  : `${totalPrice.toLocaleString('ko-KR')}원 포트원 결제하기`}
              </button>
              <Link to="/cart" className="secondary-button full-width">
                장바구니로 돌아가기
              </Link>
            </aside>
          </form>
        )}
      </main>
    </div>
  )
}

export default Checkout
