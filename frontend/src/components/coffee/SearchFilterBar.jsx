import { useState, useEffect } from 'react'
import { useDebounce } from '@/hooks/useDebounce'

const ROAST_TYPES = ['', 'Light', 'Medium', 'Medium-Dark', 'Dark', 'Extra Dark']
const SORT_OPTIONS = [
  { value: 'net_votes', label: 'Top Rated' },
  { value: 'upvotes',   label: 'Most Upvoted' },
  { value: 'name',      label: 'A–Z' },
  { value: 'created_at', label: 'Newest' },
]

export default function SearchFilterBar({ params, onUpdate }) {
  const [search, setSearch] = useState(params.search || '')
  const debouncedSearch = useDebounce(search, 400)

  useEffect(() => {
    onUpdate({ search: debouncedSearch })
  }, [debouncedSearch])

  return (
    <div className="flex flex-col sm:flex-row gap-3 w-full">
      {/* Search */}
      <div className="relative flex-1">
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          placeholder="Search by name, origin…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm font-sans
                     bg-white dark:bg-stone-900
                     border border-stone-200 dark:border-stone-700
                     text-stone-800 dark:text-stone-200
                     placeholder-stone-400 dark:placeholder-stone-600
                     focus:outline-none focus:ring-2 focus:ring-coffee-400 dark:focus:ring-coffee-600
                     transition-all duration-200"
        />
      </div>

      {/* Roast filter */}
      <select
        value={params.roast_type || ''}
        onChange={(e) => onUpdate({ roast_type: e.target.value })}
        className="px-3 py-2.5 rounded-xl text-sm font-sans
                   bg-white dark:bg-stone-900
                   border border-stone-200 dark:border-stone-700
                   text-stone-700 dark:text-stone-300
                   focus:outline-none focus:ring-2 focus:ring-coffee-400
                   transition-all duration-200 cursor-pointer"
      >
        {ROAST_TYPES.map((r) => (
          <option key={r} value={r}>{r || 'All Roasts'}</option>
        ))}
      </select>

      {/* Sort */}
      <select
        value={params.sort_by}
        onChange={(e) => onUpdate({ sort_by: e.target.value })}
        className="px-3 py-2.5 rounded-xl text-sm font-sans
                   bg-white dark:bg-stone-900
                   border border-stone-200 dark:border-stone-700
                   text-stone-700 dark:text-stone-300
                   focus:outline-none focus:ring-2 focus:ring-coffee-400
                   transition-all duration-200 cursor-pointer"
      >
        {SORT_OPTIONS.map(({ value, label }) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>
    </div>
  )
}
