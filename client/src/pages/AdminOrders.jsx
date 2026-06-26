import { useCallback, useEffect, useMemo, useState } from 'react'
import AdminLayout from '../components/admin/AdminLayout'
import { fetchAdminOrders, ORDER_STATUS_LABELS, updateAdminOrderStatus } from '../api/orders'
import { useAuth } from '../context/AuthContext'
import './AdminOrders.css'

const PAGE_SIZE = 20
const STATUS_OPTIONS = [
  { value: '', label: '전체' },
  { value: 'pending', label: ORDER_STATUS_LABELS.pending },
  { value: 'paid', label: ORDER_STATUS_LABELS.paid },
  { value: 'preparing', label: ORDER_STATUS_LABELS.preparing },
  { value: 'shipping', label: ORDER_STATUS_LABELS.shipping },
  { value: 'delivered', label: ORDER_STATUS_LABELS.delivered },
  { value: 'cancelled', label: ORDER_STATUS_LABELS.cancelled },
]

function formatOrderDate(dateString) {
  return new Date(dateString).toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function AdminOrders() {
  const { token } = useAuth()
  const [orders, setOrders] = useState([])
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingOrderId, setUpdatingOrderId] = useState('')

  const statusLabel = useMemo(() => {
    const selected = STATUS_OPTIONS.find((opt) => opt.value === statusFilter)
    return selected?.label || '전체'
  }, [statusFilter])

  const loadOrders = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const { orders: data, pagination: pageInfo } = await fetchAdminOrders(token, {
        page,
        limit: PAGE_SIZE,
        status: statusFilter || undefined,
      })

      setOrders(data)
      setPagination(pageInfo)
    } catch (err) {
      setOrders([])
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [page, statusFilter, token])

  useEffect(() => {
    if (token) {
      loadOrders()
    }
  }, [token, loadOrders])

  const handlePrevPage = () => {
    setPage((prev) => Math.max(1, prev - 1))
  }

  const handleNextPage = () => {
    setPage((prev) => Math.min(pagination.totalPages, prev + 1))
  }

  const handleStatusFilterChange = (event) => {
    setStatusFilter(event.target.value)
    setPage(1)
  }

  const handleUpdateStatus = async (orderId, nextStatus) => {
    if (!token) return
    setUpdatingOrderId(orderId)

    try {
      const updated = await updateAdminOrderStatus(token, orderId, nextStatus)
      setOrders((prev) => prev.map((item) => (item._id === updated._id ? updated : item)))
    } catch (err) {
      alert(err.message)
    } finally {
      setUpdatingOrderId('')
    }
  }

  return (
    <AdminLayout>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">주문 관리</h1>
          <p className="admin-page-desc">
            전체 주문을 확인하고 상태를 변경할 수 있습니다. (현재 필터: {statusLabel})
          </p>
        </div>
        <button type="button" className="admin-secondary-btn" onClick={loadOrders} disabled={loading}>
          새로고침
        </button>
      </div>

      <section className="dash-card">
        <header className="dash-card-header">
          <h2>주문 목록</h2>
          <div className="admin-orders-toolbar">
            <select
              className="admin-filter-select"
              value={statusFilter}
              onChange={handleStatusFilterChange}
              aria-label="주문 상태 필터"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value || 'all'} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </header>

        {loading && <p className="admin-message">주문을 불러오는 중...</p>}
        {error && <p className="admin-message error">{error}</p>}

        {!loading && !error && (
          <>
            <div className="admin-table-wrap">
              <table className="admin-table admin-orders-table">
                <thead>
                  <tr>
                    <th>주문일시</th>
                    <th>주문번호</th>
                    <th>고객</th>
                    <th>상품</th>
                    <th>결제금액</th>
                    <th>상태</th>
                    <th>상태 변경</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order._id}>
                      <td>{formatOrderDate(order.createdAt)}</td>
                      <td className="admin-orders-order-number">{order.orderNumber}</td>
                      <td>
                        <div className="admin-orders-customer">
                          <strong>{order.user?.name || '—'}</strong>
                          <span>{order.user?.email || ''}</span>
                        </div>
                      </td>
                      <td className="admin-orders-items">
                        <div>
                          <strong>{order.orderName || (order.items?.[0]?.name ?? '—')}</strong>
                          <span>총 {order.items?.length || 0}종</span>
                        </div>
                      </td>
                      <td className="admin-orders-amount">
                        {order.totalAmount.toLocaleString('ko-KR')}원
                      </td>
                      <td>
                        <span className={`admin-orders-status status-${order.orderStatus}`}>
                          {ORDER_STATUS_LABELS[order.orderStatus] || order.orderStatus}
                        </span>
                      </td>
                      <td>
                        <select
                          value={order.orderStatus}
                          onChange={(e) => handleUpdateStatus(order._id, e.target.value)}
                          disabled={updatingOrderId === order._id}
                          className="admin-orders-status-select"
                          aria-label="주문 상태 변경"
                        >
                          {STATUS_OPTIONS.filter((opt) => opt.value).map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="admin-pagination">
              <button
                type="button"
                className="admin-secondary-btn"
                onClick={handlePrevPage}
                disabled={page <= 1 || loading}
              >
                이전
              </button>
              <span className="admin-page-indicator">
                {pagination.page} / {pagination.totalPages} (총 {pagination.total}건)
              </span>
              <button
                type="button"
                className="admin-secondary-btn"
                onClick={handleNextPage}
                disabled={page >= pagination.totalPages || loading}
              >
                다음
              </button>
            </div>
          </>
        )}
      </section>
    </AdminLayout>
  )
}

export default AdminOrders

