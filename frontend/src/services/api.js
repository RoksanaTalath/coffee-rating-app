/**
 * api.js — Axios instance with:
 *   - Base URL from env
 *   - Request/response interceptors
 *   - Simple in-memory cache for GET requests
 *   - Centralized error handling
 */

import axios from 'axios'
import toast from 'react-hot-toast'

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'

// ── Axios instance ──────────────────────────────────────────────────────────

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
})

// ── Simple LRU-ish cache (TTL = 30 seconds) ─────────────────────────────────

const cache = new Map()
const CACHE_TTL = 30_000

function getCached(key) {
  const entry = cache.get(key)
  if (!entry) return null
  if (Date.now() - entry.ts > CACHE_TTL) { cache.delete(key); return null }
  return entry.data
}

function setCache(key, data) {
  cache.set(key, { data, ts: Date.now() })
}

export function invalidateCache(prefix) {
  for (const key of cache.keys()) {
    if (key.startsWith(prefix)) cache.delete(key)
  }
}

// ── Request interceptor ─────────────────────────────────────────────────────

api.interceptors.request.use(
  (config) => {
    // Attach cache key for GET requests
    if (config.method === 'get') {
      const cacheKey = `${config.url}?${new URLSearchParams(config.params).toString()}`
      const cached = getCached(cacheKey)
      if (cached) {
        // Signal to response interceptor that this is cached
        config._cached = cached
        config._cacheKey = cacheKey
      }
      config._cacheKey = config._cacheKey || cacheKey
    }
    return config
  },
  (error) => Promise.reject(error)
)

// ── Response interceptor ────────────────────────────────────────────────────

api.interceptors.response.use(
  (response) => {
    // Cache successful GET responses
    if (response.config.method === 'get' && response.config._cacheKey) {
      setCache(response.config._cacheKey, response.data)
    }
    return response
  },
  (error) => {
    const status = error.response?.status
    const detail = error.response?.data?.detail

    if (status === 429) {
      toast.error('Slow down! Too many requests.')
    } else if (status === 404) {
      toast.error('Resource not found.')
    } else if (status >= 500) {
      toast.error('Server error. Please try again.')
    } else if (!error.response) {
      toast.error('Cannot connect to server. Is the API running?')
    }

    return Promise.reject(error)
  }
)

// ── Coffee API methods ──────────────────────────────────────────────────────

export const coffeeApi = {
  getAll: (params) => api.get('/coffees', { params }),
  getById: (id) => api.get(`/coffees/${id}`),
  getStats: () => api.get('/coffees/stats'),
  getLeaderboard: (limit = 5) => api.get('/coffees/leaderboard', { params: { limit } }),
  create: (data) => api.post('/coffees', data),
  update: (id, data) => api.patch(`/coffees/${id}`, data),
  delete: (id) => api.delete(`/coffees/${id}`),
  vote: (id, voteType) => {
    invalidateCache('/coffees')
    return api.post(`/coffees/${id}/vote/${voteType}`)
  },
}

export default api
