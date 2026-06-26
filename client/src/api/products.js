import { apiFetch, authHeaders, parseResponse } from './http'

export const fetchCategories = async () => {
  const response = await apiFetch('/api/products/categories/list')
  const data = await parseResponse(response)
  return data.data
}

export const fetchAllProducts = async (category) => {
  const params = new URLSearchParams()

  if (category) params.set('category', category)

  const query = params.toString()
  const response = await apiFetch(`/api/products${query ? `?${query}` : ''}`)
  const data = await parseResponse(response)

  return data.data
}

export const fetchProductById = async (id) => {
  const response = await apiFetch(`/api/products/${id}`)
  const data = await parseResponse(response)
  return data.data
}

export const fetchProducts = async ({ category, page = 1, limit = 2 } = {}) => {
  const params = new URLSearchParams()

  if (category) params.set('category', category)
  params.set('page', String(page))
  params.set('limit', String(limit))

  const response = await apiFetch(`/api/products?${params.toString()}`)
  const data = await parseResponse(response)

  return {
    products: data.data,
    pagination: data.pagination,
  }
}

export const createProduct = async (token, payload) => {
  const response = await apiFetch('/api/products', {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  })

  const data = await parseResponse(response)
  return data.data
}
