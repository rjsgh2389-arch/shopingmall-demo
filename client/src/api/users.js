import { apiFetch, parseResponse } from './http'

export const loginUser = async (email, password) => {
  const response = await apiFetch('/api/users/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  })

  const data = await parseResponse(response)
  return data.data
}

export const fetchMe = async (token) => {
  const response = await apiFetch('/api/users/me', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  const data = await parseResponse(response)
  return data.data
}

export const fetchUsers = async (token) => {
  const response = await apiFetch('/api/users', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })

  const data = await parseResponse(response)
  return data.data
}

export const signupUser = async (payload) => {
  const response = await apiFetch('/api/users', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  const data = await parseResponse(response)
  return data.data
}
