import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { coffeeApi } from '@/services/api'

const ROAST_COLORS = {
  'Light':       'bg-amber-100 text-amber-800',
  'Medium':      'bg-coffee-100 text-coffee-800',
  'Medium-Dark': 'bg-orange-100 text-orange-800',
  'Dark':        'bg-stone-200 text-stone-700',
  'Extra Dark':  'bg-stone-900 text-stone-100',
}

export default function CoffeeDetailPage() {
  const { id } = useParams()
  const [coffee, setCoffee] = useState(null)
  const [loading, setLoading] = useState(true)
  const [voting, setVoting] = useState(false)
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    coffeeApi.getById(id)
      .then((res) => setCoffee(res.data))
      .catch(() => setCoffee(null))
      .finally(() => setLoading(false))
  }, [id])

  const handleVote = async (type) => {
    if (voting) return
    setVoting(true)

    // Optimistic
    setCoffee((c) => ({
      ...c,
      upvotes:   type === 'up'   ? c.upvotes + 1 : c.upvotes,
      downvotes: type === 'down' ? c.downvotes + 1 : c.downvotes,
      net_votes: type === 'up'   ? c.net_votes + 1 : c.net_votes - 1,
    }))

    try {
      const res = await coffeeApi.vote(id, type)
      setCoffee((c) => ({ ...c, ...res.data }))
      toast.success(type === 'up' ? '👍 Upvoted!' : '👎 Downvoted!')
    } catch {
      // Rollback
      setCoffee((c) => ({
        ...c,
        upvotes:   type === 'up'   ? c.upvotes - 1 : c.upvotes,
        downvotes: type === 'down' ? c.downvotes - 1 : c.downvotes,
        net_votes: type === 'up'   ? c.net_votes - 1 : c.net_votes + 1,
      }))
    } finally {
      setTimeout(() => setVoting(false), 800)
    }
  }

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 animate-pulse flex flex-col gap-6">
        <div className="skeleton h-8 w-32 rounded" />
        <div className="skeleton aspect-video rounded-2xl" />
        <div className="skeleton h-10 w-3/4 rounded" />
        <div className="skeleton h-4 w-full rounded" />
        <div className="skeleton h-4 w-5/6 rounded" />
      </div>
    )
  }

  if (!coffee) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <span className="text-5xl">☕</span>
        <h2 className="font-display font-bold text-2xl text-stone-700 dark:text-stone-300">Coffee not found</h2>
        <Link to="/coffees" className="text-coffee-600 hover:underline font-sans text-sm">
          ← Back to Browse
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <Link to="/coffees" className="text-sm text-stone-500 hover:text-coffee-600 font-sans transition-colors mb-6 inline-flex items-center gap-1">
        ← Back to Browse
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card overflow-hidden mt-4"
      >
        {/* Image */}
        <div className="relative aspect-[16/7] bg-stone-200 dark:bg-stone-800">
          {!imgError ? (
            <img
              src={coffee.image_url}
              alt={coffee.name}
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-8xl bg-gradient-to-br from-coffee-100 to-coffee-200 dark:from-stone-800 dark:to-stone-700">
              ☕
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-8 flex flex-col gap-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="font-display font-bold text-3xl text-stone-900 dark:text-stone-50">{coffee.name}</h1>
              <p className="text-stone-500 dark:text-stone-400 font-sans mt-1 flex items-center gap-1.5">
                <span>📍</span> {coffee.origin}
              </p>
            </div>
            <span className={`roast-badge text-sm px-3 py-1.5 ${ROAST_COLORS[coffee.roast_type] ?? 'bg-stone-100 text-stone-700'}`}>
              {coffee.roast_type} Roast
            </span>
          </div>

          <p className="text-stone-600 dark:text-stone-400 font-sans text-base leading-relaxed">{coffee.description}</p>

          {/* Vote section */}
          <div className="flex flex-col sm:flex-row gap-4 items-center p-6 rounded-2xl bg-stone-50 dark:bg-stone-900/50 border border-stone-200 dark:border-stone-700">
            <div className="text-center">
              <p className={`font-display font-black text-5xl ${coffee.net_votes >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                {coffee.net_votes >= 0 ? '+' : ''}{coffee.net_votes}
              </p>
              <p className="text-xs text-stone-400 font-sans mt-1">net votes</p>
            </div>

            <div className="h-px sm:h-12 sm:w-px w-full bg-stone-200 dark:bg-stone-700" />

            <div className="flex gap-3 flex-1 justify-center">
              <button onClick={() => handleVote('up')} disabled={voting} className="vote-btn-up text-base px-6 py-3">
                👍 Upvote <span className="ml-1 font-bold">{coffee.upvotes}</span>
              </button>
              <button onClick={() => handleVote('down')} disabled={voting} className="vote-btn-down text-base px-6 py-3">
                👎 Downvote <span className="ml-1 font-bold">{coffee.downvotes}</span>
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
