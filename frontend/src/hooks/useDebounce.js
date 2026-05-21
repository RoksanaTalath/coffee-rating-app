import { useState, useEffect } from 'react'

/**
 * Returns a debounced version of `value`.
 * Useful for search inputs to prevent API spam.
 */
export function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}
