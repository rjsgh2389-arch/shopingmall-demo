import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../components/Header'
import {
  fetchMyOrders,
  getOrderItemCount,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
} from '../api/orders'
import { useAuth } from '../context/AuthContext'
import './OrderList.css'

function formatOrderDate(dateString) {
  return new Date(dateString).toLocaleString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function OrderList() {
  const { isLoggedIn, token } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadOrders = async () => {
      if (!token) {
        setLoading(false)
        return
      }

      setLoading(true)
      setError('')

      try {
        const data = await fetchMyOrders(token)
        setOrders(data)
      } catch (err) {
        setOrders([])
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadOrders()
  }, [token])

  if (!isLoggedIn) {
    return (
      <div className="page">
        <Header />
        <main className="order-list-main">
          <p className="order-list-message">주문 목록은 로그인 후 확인할 수 있습니다.</p>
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
        <span>주문 목록</span>
      </div>

      <main className="order-list-main">
        <h1 className="order-list-title">주문 목록</h1>

        {loading && <p className="order-list-message">주문 내역을 불러오는 중...</p>}
        {error && <p className="order-list-error">{error}</p>}

        {!loading && !error && orders.length === 0 && (
          <div className="order-list-empty">
            <p>주문 내역이 없습니다.</p>
            <Link to="/" className="primary-button">
              쇼핑하러 가기
            </Link>
          </div>
        )}

        {!loading && !error && orders.length > 0 && (
          <ul className="order-list">
            {orders.map((order) => (
              <li key={order._id} className="order-list-card">
                <div className="order-list-card-header">
                  <div>
                    <p className="order-list-number">{order.orderNumber}</p>
                    <p className="order-list-date">{formatOrderDate(order.createdAt)}</p>
                  </div>
                  <span className={`order-list-status status-${order.orderStatus}`}>
                    {ORDER_STATUS_LABELS[order.orderStatus] || order.orderStatus}
                  </span>
                </div>

                <ul className="order-list-items">
                  {order.items.map((item) => (
                    <li key={item._id} className="order-list-item">
                      <img src={item.image} alt={item.name} />
                      <div>
                        <p className="order-list-item-name">{item.name}</p>
                        <p className="order-list-item-meta">
                          {item.quantity}개 · {item.price.toLocaleString('ko-KR')}원
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="order-list-card-footer">
                  <div className="order-list-meta">
                    <span>총 {getOrderItemCount(order)}개</span>
                    <span>{PAYMENT_METHOD_LABELS[order.payment.method] || order.payment.method}</span>
                    <strong>{order.totalAmount.toLocaleString('ko-KR')}원</strong>
                  </div>
                  <Link to={`/orders/${order._id}`} className="secondary-button">
                    주문 상세보기
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  )
}

export default OrderList
