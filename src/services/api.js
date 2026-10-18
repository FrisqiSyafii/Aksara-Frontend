const API_BASE_URL = 'http://localhost:5000/api'

const apiRequest = async (
  endpoint,
  options = {},
) => {
  const token = localStorage.getItem('token')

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

  if (response.status === 401) {
    localStorage.removeItem('token')
    localStorage.removeItem('currentUser')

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

export const apiGet = (endpoint) => {
  return apiRequest(endpoint, {
    method: 'GET',
  })
}

export const apiPost = (
  endpoint,
  data,
) => {
  return apiRequest(endpoint, {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export const apiPut = (
  endpoint,
  data,
) => {
  return apiRequest(endpoint, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export const apiDelete = (endpoint) => {
  return apiRequest(endpoint, {
    method: 'DELETE',
  })
}

export default apiRequest