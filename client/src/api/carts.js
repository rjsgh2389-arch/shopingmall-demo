import { apiFetch, authHeaders, parseResponse } from './http'

export const fetchMyCart = async (token) => {
  const response = await apiFetch('/api/carts/me', {
    headers: authHeaders(token),
  })

  const data = await parseResponse(response)
  return data.data
}

export const addCartItem = async (token, productId, quantity) => {
  const response = await apiFetch('/api/carts/items', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ productId, quantity }),
  })

  const data = await parseResponse(response)
  return data.data
}

export const updateCartItem = async (token, itemId, quantity) => {
  const response = await apiFetch(`/api/carts/items/${itemId}`, {
    method: 'PUT',
    headers: authHeaders(token),
    body: JSON.stringify({ quantity }),
  })

  const data = await parseResponse(response)
  return data.data
}

export const removeCartItem = async (token, itemId) => {
  const response = await apiFetch(`/api/carts/items/${itemId}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  })

  const data = await parseResponse(response)
  return data.data
}

export const clearCart = async (token) => {
  const response = await apiFetch('/api/carts', {
    method: 'DELETE',
    headers: authHeaders(token),
  })

  const data = await parseResponse(response)
  return data.data
}

export function getCartItemCount(cart) {
  if (!cart?.items?.length) return 0

  return cart.items.reduce((sum, item) => sum + item.quantity, 0)
}

export function getCartTotalPrice(cart) {
  if (!cart?.items?.length) return 0

  return cart.items.reduce((sum, item) => {
    if (!item.product?.price) return sum
    return sum + item.product.price * item.quantity
  }, 0)
}
