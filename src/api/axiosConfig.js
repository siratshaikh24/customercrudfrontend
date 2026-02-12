import axios from 'axios'

// Backend base URL (Render)
const BASE_URL = 'https://customer1crud.onrender.com'

// Timeout (Render can be slow on first request)
const timeout =
  Number(import.meta.env.VITE_API_TIMEOUT_MS) > 0
    ? Number(import.meta.env.VITE_API_TIMEOUT_MS)
    : 60000

const api = axios.create({
  baseURL: BASE_URL,
  timeout,
  headers: {
    'Content-Type': 'application/json',
  },
})

export default api

export function getErrorMessage(err, fallback = 'Request failed.') {
  const data = err?.response?.data

  if (
    err?.code === 'ECONNABORTED' ||
    (typeof err?.message === 'string' &&
      err.message.toLowerCase().includes('timeout'))
  ) {
    return `Request timed out after ${timeout}ms. Server may be waking up. Try again.`
  }

  if (typeof data === 'string' && data.trim()) return data

  if (data && typeof data === 'object') {
    if (typeof data.message === 'string' && data.message.trim()) {
      return data.message
    }
    try {
      return JSON.stringify(data, null, 2)
    } catch {}
  }

  if (typeof err?.message === 'string' && err.message.trim()) {
    return err.message
  }

  return fallback
}
