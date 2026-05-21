/**
 * useCoffees — custom hook that manages the full coffee list state:
 *   - Fetching with search/filter/sort/pagination
 *   - Optimistic vote updates
 *   - Debounce protection on votes
 */

import { useState, useEffect, useCallback, useRef } from 'react'
import toast from 'react-hot-toast'
import { coffeeApi } from '@/services/api'

const DEBOUNCE_MS = 800

export function useCoffees(initialParams = {}) {
  const [coffees, setCoffees] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Filter/sort/pagination state
  const [params, setParams] = useState({
    page: 1,
    page_size: 12,
    search: '',
    roast_type: '',
    sort_by: 'net_votes',
    sort_order: 'desc',
    ...initialParams,
  })

  // Track voting state per coffee to prevent spam
  const votingRef = useRef(new Set())

  const fetchCoffees = useCallback(async (fetchParams) => {
    setLoading(true)
    setError(null)
    try {
      const cleanParams = Object.fromEntries(
        Object.entries(fetchParams).filter(([, v]) => v !== '' && v !== null)
      )
      const res = await coffeeApi.getAll(cleanParams)
      setCoffees(res.data.items)
      setPagination({
        total: res.data.total,
        page: res.data.page,
        totalPages: res.data.total_pages,
        hasNext: res.data.has_next,
        hasPrev: res.data.has_prev,
        pageSize: res.data.page_size,
      })
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load coffees')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCoffees(params)
  }, [params, fetchCoffees])

  // Optimistic vote — updates UI immediately, rolls back on error
  const vote = useCallback(async (coffeeId, voteType) => {
    if (votingRef.current.has(coffeeId)) return   // debounce

    votingRef.current.add(coffeeId)
    setTimeout(() => votingRef.current.delete(coffeeId), DEBOUNCE_MS)

    // Optimistic update
    setCoffees((prev) =>
      prev.map((c) => {
        if (c.id !== coffeeId) return c
        const updated = { ...c }
        if (voteType === 'up') updated.upvotes += 1
        else updated.downvotes += 1
        updated.net_votes = updated.upvotes - updated.downvotes
        return updated
      })
    )

    try {
      const res = await coffeeApi.vote(coffeeId, voteType)
      // Confirm with server values
      setCoffees((prev) =>
        prev.map((c) =>
          c.id === coffeeId
            ? { ...c, upvotes: res.data.upvotes, downvotes: res.data.downvotes, net_votes: res.data.net_votes }
            : c
        )
      )
      toast.success(voteType === 'up' ? '👍 Upvoted!' : '👎 Downvoted!')
    } catch {
      // Rollback
      setCoffees((prev) =>
        prev.map((c) => {
          if (c.id !== coffeeId) return c
          const rolled = { ...c }
          if (voteType === 'up') rolled.upvotes -= 1
          else rolled.downvotes -= 1
          rolled.net_votes = rolled.upvotes - rolled.downvotes
          return rolled
        })
      )
      toast.error('Vote failed. Please try again.')
    }
  }, [])

  const updateParams = useCallback((updates) => {
    setParams((prev) => ({
      ...prev,
      ...updates,
      // Reset to page 1 on filter changes (not on explicit page change)
      page: updates.page ?? 1,
    }))
  }, [])

  const refresh = useCallback(() => fetchCoffees(params), [params, fetchCoffees])

  return { coffees, pagination, loading, error, params, updateParams, vote, refresh, isVoting: (id) => votingRef.current.has(id) }
}
