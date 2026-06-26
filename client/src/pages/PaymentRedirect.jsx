import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import Header from '../components/Header'
import { completeOrderPayment } from '../api/orders'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { PENDING_ORDER_STORAGE_KEY } from '../utils/portone'
import './PaymentRedirect.css'

function PaymentRedirect() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { token, isLoggedIn } = useAuth()
  const { refreshCart } = useCart()
  const [error, setError] = useState('')

  useEffect(() => {
    const processPayment = async () => {
      if (!isLoggedIn || !token) {
        navigate('/login', { replace: true })
        return
      }

      const paymentId = searchParams.get('paymentId')
      const code = searchParams.get('code')
      const message = searchParams.get('message')
      const orderId = sessionStorage.getItem(PENDING_ORDER_STORAGE_KEY)

      if (code) {
        sessionStorage.removeItem(PENDING_ORDER_STORAGE_KEY)
        setError(message || '결제가 취소되었습니다.')
        return
      }

      if (!paymentId || !orderId) {
        setError('결제 결과를 확인할 수 없습니다. 장바구니에서 다시 시도해 주세요.')
        return
      }

      try {
        const order = await completeOrderPayment(token, orderId, paymentId)
        sessionStorage.removeItem(PENDING_ORDER_STORAGE_KEY)
        navigate(`/orders/${order._id}`, { replace: true })
        await refreshCart()
      } catch (err) {
        sessionStorage.removeItem(PENDING_ORDER_STORAGE_KEY)
        setError(err.message)
      }
    }

    processPayment()
  }, [isLoggedIn, token, searchParams, navigate, refreshCart])

  return (
    <div className="page">
      <Header />
      <main className="payment-redirect-main">
        {!error && <p className="payment-redirect-message">결제 결과를 확인하는 중...</p>}
        {error && (
          <div className="payment-redirect-error">
            <p>{error}</p>
            <Link to="/cart" className="primary-button">
              장바구니로 돌아가기
            </Link>
          </div>
        )}
      </main>
    </div>
  )
}

export default PaymentRedirect
