import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Header from '../components/Header'
import {
  fetchMyOrderById,
  getOrderItemCount,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
} from '../api/orders'
import { useAuth } from '../context/AuthContext'
import './OrderComplete.css'

function formatOrderDate(dateString) {
  return new Date(dateString).toLocaleString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function OrderComplete() {
  const { orderId } = useParams()
  const { isLoggedIn, token } = useAuth()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadOrder = async () => {
      if (!token) {
        setLoading(false)
        return
      }

      setLoading(true)
      setError('')

      try {
        const data = await fetchMyOrderById(token, orderId)
        setOrder(data)
      } catch (err) {
        setOrder(null)
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadOrder()
  }, [token, orderId])

  if (!isLoggedIn) {
    return (
      <div className="page">
        <Header />
        <main className="order-complete-main">
          <p className="order-complete-message">주문 내역은 로그인 후 확인할 수 있습니다.</p>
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
        <span>주문 완료</span>
      </div>

      <main className="order-complete-main">
        {loading && <p className="order-complete-message">주문 정보를 불러오는 중...</p>}
        {error && <p className="order-complete-error">{error}</p>}

        {!loading && !error && order && (
          <>
            <section className="order-complete-hero">
              <div className="order-complete-icon" aria-hidden="true">
                ✓
              </div>
              <p className="order-complete-badge">결제 완료</p>
              <h1>주문 및 결제가 성공적으로 완료되었습니다</h1>
              <p className="order-complete-lead">
                주문해 주셔서 감사합니다. 아래 주문 정보를 확인해 주세요.
              </p>
              <div className="order-complete-summary-pills">
                <span>주문번호 {order.orderNumber}</span>
                <span>{formatOrderDate(order.createdAt)}</span>
              </div>
            </section>

            <div className="order-complete-grid">
              <section className="order-complete-card">
                <h2>주문 정보</h2>
                <dl className="order-complete-dl">
                  <div>
                    <dt>주문 상태</dt>
                    <dd>{ORDER_STATUS_LABELS[order.orderStatus] || order.orderStatus}</dd>
                  </div>
                  <div>
                    <dt>주문 일시</dt>
                    <dd>{formatOrderDate(order.createdAt)}</dd>
                  </div>
                  <div>
                    <dt>결제 수단</dt>
                    <dd>{PAYMENT_METHOD_LABELS[order.payment.method] || order.payment.method}</dd>
                  </div>
                  <div>
                    <dt>총 상품 수량</dt>
                    <dd>{getOrderItemCount(order)}개</dd>
                  </div>
                  <div>
                    <dt>결제 금액</dt>
                    <dd className="order-complete-amount">
                      {order.totalAmount.toLocaleString('ko-KR')}원
                    </dd>
                  </div>
                </dl>
              </section>

              <section className="order-complete-card">
                <h2>배송 정보</h2>
                <dl className="order-complete-dl">
                  <div>
                    <dt>수령인</dt>
                    <dd>{order.shipping.recipientName}</dd>
                  </div>
                  <div>
                    <dt>연락처</dt>
                    <dd>{order.shipping.phone}</dd>
                  </div>
                  <div>
                    <dt>주소</dt>
                    <dd>
                      {order.shipping.zipCode ? `[${order.shipping.zipCode}] ` : ''}
                      {order.shipping.address}
                    </dd>
                  </div>
                  {order.memo && (
                    <div>
                      <dt>배송 메모</dt>
                      <dd>{order.memo}</dd>
                    </div>
                  )}
                </dl>
              </section>
            </div>

            <section className="order-complete-card order-complete-items">
              <h2>주문 상품 ({order.items.length}종)</h2>
              <ul>
                {order.items.map((item) => (
                  <li key={item._id} className="order-complete-item">
                    <img src={item.image} alt={item.name} />
                    <div className="order-complete-item-info">
                      <p className="order-complete-item-name">{item.name}</p>
                      <p className="order-complete-item-meta">
                        수량 {item.quantity}개 · 단가 {item.price.toLocaleString('ko-KR')}원
                      </p>
                    </div>
                    <strong>{(item.price * item.quantity).toLocaleString('ko-KR')}원</strong>
                  </li>
                ))}
              </ul>
              <div className="order-complete-price-rows">
                <div className="order-complete-price-row">
                  <span>상품 금액</span>
                  <span>{order.subtotal.toLocaleString('ko-KR')}원</span>
                </div>
                <div className="order-complete-price-row">
                  <span>배송비</span>
                  <span>{order.shippingFee === 0 ? '무료' : `${order.shippingFee.toLocaleString('ko-KR')}원`}</span>
                </div>
              </div>
              <div className="order-complete-total">
                <span>총 결제금액</span>
                <strong>{order.totalAmount.toLocaleString('ko-KR')}원</strong>
              </div>
            </section>

            <div className="order-complete-actions">
              <Link to="/" className="primary-button">
                쇼핑 계속하기
              </Link>
              <Link to="/orders" className="secondary-button">
                주문목록 보기
              </Link>
            </div>
          </>
        )}
      </main>
    </div>
  )
}

export default OrderComplete
