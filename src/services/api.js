
import {
  clearAuthSession,
  isBrowserSessionActive,
} from '../utils/authSession'

const API_BASE_URL = 'http://localhost:5000/api'

const apiRequest = async (
  endpoint,
  options = {},
) => {
  // Token hanya digunakan jika sesi browser aktif
  const token = isBrowserSessionActive()
    ? localStorage.getItem('token')
    : null

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(
    `${API_BASE_URL}${endpoint}`,
    {
      ...options,
      headers,
    },
  )

  let result

  try {
    result = await response.json()
  } catch (error) {
    result = {
      success: false,
      message: 'Response dari server tidak valid.',
    }
  }

  // Jika token tidak valid atau sudah kedaluwarsa
  if (response.status === 401) {
    clearAuthSession()

    window.location.href = '/login'

    throw new Error(
      result.message ||
        'Sesi login telah berakhir.',
    )
  }

  if (!response.ok) {
    throw new Error(
      result.message ||
        'Terjadi kesalahan pada server.',
    )
  }

  return result
}

// GET
export const apiGet = (endpoint) => {
  return apiRequest(endpoint, {
    method: 'GET',
  })
}

// POST
export const apiPost = (
  endpoint,
  data,
) => {
  return apiRequest(endpoint, {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

// PUT
export const apiPut = (
  endpoint,
  data,
) => {
  return apiRequest(endpoint, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

// DELETE
export const apiDelete = (endpoint) => {
  return apiRequest(endpoint, {
    method: 'DELETE',
  })
}

export default apiRequest
