import { motion } from 'framer-motion'

export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.totalPages <= 1) return null

  const { page, totalPages, hasNext, hasPrev } = pagination

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)

  // Insert ellipsis markers
  const withEllipsis = []
  let prev = null
  for (const p of pages) {
    if (prev && p - prev > 1) withEllipsis.push('...')
    withEllipsis.push(p)
    prev = p
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex items-center justify-center gap-1.5 mt-10"
    >
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={!hasPrev}
        className="px-3 py-2 rounded-lg text-sm font-medium font-sans
                   border border-stone-200 dark:border-stone-700
                   text-stone-600 dark:text-stone-400
                   hover:bg-stone-100 dark:hover:bg-stone-800
                   disabled:opacity-30 disabled:cursor-not-allowed
                   transition-colors"
      >
        ← Prev
      </button>

      {withEllipsis.map((p, i) =>
        p === '...' ? (
          <span key={`ellipsis-${i}`} className="px-2 text-stone-400">…</span>
        ) : (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className={`w-9 h-9 rounded-lg text-sm font-medium font-sans transition-colors
              ${p === page
                ? 'bg-coffee-600 text-white shadow-md'
                : 'text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 border border-stone-200 dark:border-stone-700'
              }`}
          >
            {p}
          </button>
        )
      )}

      <button
        onClick={() => onPageChange(page + 1)}
        disabled={!hasNext}
        className="px-3 py-2 rounded-lg text-sm font-medium font-sans
                   border border-stone-200 dark:border-stone-700
                   text-stone-600 dark:text-stone-400
                   hover:bg-stone-100 dark:hover:bg-stone-800
                   disabled:opacity-30 disabled:cursor-not-allowed
                   transition-colors"
      >
        Next →
      </button>
    </motion.div>
  )
}
