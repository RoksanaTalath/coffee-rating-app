import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { coffeeApi } from '@/services/api'

const MEDALS = ['🥇', '🥈', '🥉']

export default function LeaderboardPage() {
  const [coffees, setCoffees] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    coffeeApi.getLeaderboard(20)
      .then((res) => setCoffees(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display font-bold text-4xl text-stone-900 dark:text-stone-50 mb-2">
          🏆 Leaderboard
        </h1>
        <p className="text-stone-500 dark:text-stone-400 font-sans mb-8">Top coffees ranked by net votes</p>
      </motion.div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="skeleton h-20 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {coffees.map((coffee, idx) => (
            <motion.div
              key={coffee.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="glass-card p-4 flex items-center gap-4 hover:shadow-2xl transition-all"
            >
              <div className="w-10 text-center font-display font-black text-2xl">
                {idx < 3 ? MEDALS[idx] : <span className="text-stone-400 text-lg font-sans">#{idx + 1}</span>}
              </div>

              <div className="w-14 h-14 rounded-xl overflow-hidden bg-stone-200 dark:bg-stone-800 flex-shrink-0">
                {coffee.image_url ? (
                  <img src={coffee.image_url} alt={coffee.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-2xl">☕</div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <Link to={`/coffees/${coffee.id}`}>
                  <p className="font-display font-semibold text-stone-900 dark:text-stone-100 truncate hover:text-coffee-600 dark:hover:text-coffee-400 transition-colors">
                    {coffee.name}
                  </p>
                </Link>
                <p className="text-xs text-stone-500 dark:text-stone-500 font-sans">
                  {coffee.origin} · {coffee.roast_type} Roast
                </p>
              </div>

              <div className="text-right flex-shrink-0">
                <p className={`font-bold text-xl font-sans ${coffee.net_votes >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                  {coffee.net_votes >= 0 ? '+' : ''}{coffee.net_votes}
                </p>
                <p className="text-xs text-stone-400 font-sans">
                  {coffee.upvotes}↑ {coffee.downvotes}↓
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
