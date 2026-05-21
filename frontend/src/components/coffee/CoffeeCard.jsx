/**
 * CoffeeCard — displays a single coffee with voting buttons.
 * Supports optimistic UI updates via the onVote callback.
 */

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

const ROAST_COLORS = {
  'Light':       'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
  'Medium':      'bg-coffee-100 text-coffee-800 dark:bg-coffee-900/30 dark:text-coffee-400',
  'Medium-Dark': 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
  'Dark':        'bg-stone-200 text-stone-700 dark:bg-stone-800 dark:text-stone-300',
  'Extra Dark':  'bg-stone-900 text-stone-100 dark:bg-stone-950 dark:text-stone-200',
}

export default function CoffeeCard({ coffee, onVote, isVoting }) {
  const [imgError, setImgError] = useState(false)

  const handleVote = (type) => {
    if (isVoting) return
    onVote(coffee.id, type)
  }

  const netVotes = coffee.net_votes ?? (coffee.upvotes - coffee.downvotes)

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
      className="glass-card overflow-hidden flex flex-col group cursor-pointer"
    >
      {/* Image */}
      <Link to={`/coffees/${coffee.id}`} className="relative overflow-hidden aspect-[4/3] bg-stone-200 dark:bg-stone-800">
        {!imgError ? (
          <img
            src={coffee.image_url || `https://source.unsplash.com/400x300/?coffee,${encodeURIComponent(coffee.name)}`}
            alt={coffee.name}
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-5xl bg-gradient-to-br from-coffee-100 to-coffee-200 dark:from-stone-800 dark:to-stone-700">
            ☕
          </div>
        )}

        {/* Roast badge overlay */}
        <div className="absolute top-3 right-3">
          <span className={`roast-badge shadow-sm ${ROAST_COLORS[coffee.roast_type] ?? 'bg-stone-100 text-stone-700'}`}>
            {coffee.roast_type}
          </span>
        </div>

        {/* Net votes overlay */}
        <div className={`absolute top-3 left-3 flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold font-sans shadow-sm
          ${netVotes >= 0
            ? 'bg-emerald-500/90 text-white'
            : 'bg-red-500/90 text-white'}`}>
          {netVotes >= 0 ? '+' : ''}{netVotes}
        </div>
      </Link>

      {/* Content */}
      <div className="flex flex-col flex-1 p-5 gap-3">
        <div>
          <Link to={`/coffees/${coffee.id}`}>
            <h3 className="font-display font-semibold text-lg text-stone-900 dark:text-stone-50 leading-snug group-hover:text-coffee-700 dark:group-hover:text-coffee-400 transition-colors">
              {coffee.name}
            </h3>
          </Link>
          <p className="text-xs text-stone-500 dark:text-stone-400 font-sans mt-0.5 flex items-center gap-1">
            <span>📍</span> {coffee.origin}
          </p>
        </div>

        <p className="text-sm text-stone-600 dark:text-stone-400 font-sans leading-relaxed line-clamp-2 flex-1">
          {coffee.description}
        </p>

        {/* Vote buttons */}
        <div className="flex items-center gap-2 pt-1 border-t border-stone-100 dark:border-stone-800">
          <button
            className="vote-btn-up flex-1"
            onClick={() => handleVote('up')}
            disabled={isVoting}
            aria-label="Upvote"
          >
            <span className="text-base">👍</span>
            <span>{coffee.upvotes}</span>
          </button>

          <button
            className="vote-btn-down flex-1"
            onClick={() => handleVote('down')}
            disabled={isVoting}
            aria-label="Downvote"
          >
            <span className="text-base">👎</span>
            <span>{coffee.downvotes}</span>
          </button>
        </div>
      </div>
    </motion.article>
  )
}
