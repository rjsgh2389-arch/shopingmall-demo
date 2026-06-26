import { apiFetch, authHeaders, parseResponse } from './http'

export const prepareOrderFromCart = async (token, payload) => {
  const response = await apiFetch('/api/orders', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  })

  const data = await parseResponse(response)
  return data.data
}

export const completeOrderPayment = async (token, orderId, paymentId) => {
  const response = await apiFetch(`/api/orders/${orderId}/complete`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ paymentId }),
  })

  const data = await parseResponse(response)
  return data.data
}

export const fetchMyOrders = async (token) => {
  const response = await apiFetch('/api/orders/me', {
    headers: authHeaders(token),
  })

  const data = await parseResponse(response)
  return data.data
}

export const fetchMyOrderById = async (token, orderId) => {
  const response = await apiFetch(`/api/orders/${orderId}`, {
    headers: authHeaders(token),
  })

  const data = await parseResponse(response)
  return data.data
}

export const fetchAdminOrders = async (token, { page = 1, limit = 20, status } = {}) => {
  const params = new URLSearchParams()
  params.set('page', String(page))
  params.set('limit', String(limit))
  if (status) params.set('status', status)

  const response = await apiFetch(`/api/orders/admin?${params.toString()}`, {
    headers: authHeaders(token),
  })

  const data = await parseResponse(response)
  return {
    orders: data.data,
    pagination: data.pagination,
  }
}

export const updateAdminOrderStatus = async (token, orderId, status) => {
  const response = await apiFetch(`/api/orders/admin/${orderId}/status`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify({ status }),
  })

  const data = await parseResponse(response)
  return data.data
}

export const PAYMENT_METHOD_LABELS = {
  card: '신용/체크카드',
  bank_transfer: '가상계좌',
  simple_pay: '간편결제',
}

export const ORDER_STATUS_LABELS = {
  pending: '결제 대기',
  paid: '결제 완료',
  preparing: '상품 준비 중',
  shipping: '배송 중',
  delivered: '배송 완료',
  cancelled: '주문 취소',
}

export function getOrderItemCount(order) {
  if (!order?.items?.length) return 0

  return order.items.reduce((sum, item) => sum + item.quantity, 0)
}
