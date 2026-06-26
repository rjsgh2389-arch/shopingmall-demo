const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')

export function apiUrl(path) {
  return `${API_BASE}${path}`
}

export async function apiFetch(path, options) {
  return fetch(apiUrl(path), options)
}

export async function parseResponse(response) {
  const text = await response.text()

  if (!text) {
    throw new Error(
      '서버에 연결할 수 없습니다. server 폴더에서 npm run dev 실행 및 MongoDB 실행 여부를 확인해 주세요.',
    )
  }

  let data
  try {
    data = JSON.parse(text)
  } catch {
    if (text.trimStart().startsWith('<!')) {
      throw new Error(
        'API 응답이 아닙니다. server가 실행 중인지, 요청 URL이 /api/... 인지 확인해 주세요.',
      )
    }

    throw new Error('서버 응답을 처리할 수 없습니다.')
  }

  if (!response.ok) {
    throw new Error(data.message || '요청에 실패했습니다.')
  }

  return data
}

export function authHeaders(token) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }
}
