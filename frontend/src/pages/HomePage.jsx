import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { coffeeApi } from '@/services/api'
import { useStats } from '@/hooks/useStats'
import StatCard from '@/components/ui/StatCard'

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
}
const item = {
  hidden: { opacity: 0, y: 20 },
  show:   { opacity: 1, y: 0 },
}

export default function HomePage() {
  const { stats, loading: statsLoading } = useStats()
  const [leaderboard, setLeaderboard] = useState([])
  const [lbLoading, setLbLoading] = useState(true)

  useEffect(() => {
    coffeeApi.getLeaderboard(5)
      .then((res) => setLeaderboard(res.data))
      .catch(() => {})
      .finally(() => setLbLoading(false))
  }, [])

  return (
    <div className="flex flex-col gap-20 pb-20">

      {/* ── Hero ────────────────────────────────────────────────────────── */}
      <section className="relative min-h-[60vh] flex items-center overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-coffee-950 via-stone-900 to-coffee-800 dark:from-stone-950 dark:via-coffee-950 dark:to-stone-900" />
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_30%_50%,#d97f21_0%,transparent_60%)]" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center text-white">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <p className="text-coffee-400 font-sans text-sm uppercase tracking-widest mb-4">
              The World's Coffee Ranker
            </p>
            <h1 className="font-display font-black text-5xl sm:text-7xl leading-tight mb-6">
              Rate the
              <span className="block text-coffee-400">Perfect Brew</span>
            </h1>
            <p className="text-stone-300 font-sans text-lg max-w-2xl mx-auto mb-10">
              Discover exceptional single-origins, vote for your favorites,
              and help the community find the world's finest coffees.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/coffees"
                className="px-8 py-3.5 bg-coffee-500 hover:bg-coffee-400 text-white rounded-xl
                           font-sans font-semibold text-base transition-all duration-200
                           shadow-lg shadow-coffee-900/50 hover:shadow-coffee-700/50 hover:-translate-y-0.5"
              >
                Browse Coffees ☕
              </Link>
              <Link
                to="/leaderboard"
                className="px-8 py-3.5 bg-white/10 hover:bg-white/20 text-white rounded-xl
                           font-sans font-semibold text-base transition-all duration-200
                           backdrop-blur-sm border border-white/20"
              >
                View Leaderboard 🏆
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Stats ───────────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <motion.h2
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="font-display font-bold text-2xl text-stone-800 dark:text-stone-200 mb-6"
        >
          Community Stats
        </motion.h2>
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <motion.div variants={item}>
            <StatCard icon="☕" label="Total Coffees" value={stats?.total_coffees} loading={statsLoading} />
          </motion.div>
          <motion.div variants={item}>
            <StatCard icon="🗳️" label="Total Votes Cast" value={stats?.total_votes} loading={statsLoading} />
          </motion.div>
          <motion.div variants={item}>
            <StatCard icon="👍" label="Total Upvotes" value={stats?.total_upvotes} loading={statsLoading} />
          </motion.div>
          <motion.div variants={item}>
            <StatCard icon="🏆" label="Top Rated" value={stats?.top_rated_coffee?.name} loading={statsLoading} />
          </motion.div>
        </motion.div>
      </section>

      {/* ── Leaderboard preview ──────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex items-center justify-between mb-6">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="font-display font-bold text-2xl text-stone-800 dark:text-stone-200"
          >
            🏆 Top Rated Coffees
          </motion.h2>
          <Link to="/leaderboard" className="text-sm text-coffee-600 dark:text-coffee-400 hover:underline font-sans">
            View all →
          </Link>
        </div>

        {lbLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="skeleton h-16 rounded-xl" />
            ))}
          </div>
        ) : (
          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="space-y-3"
          >
            {leaderboard.map((coffee, idx) => (
              <motion.div
                key={coffee.id}
                variants={item}
                className="glass-card p-4 flex items-center gap-4 hover:shadow-2xl transition-shadow"
              >
                <span className={`text-2xl font-display font-black w-8 text-center
                  ${idx === 0 ? 'text-yellow-500' : idx === 1 ? 'text-stone-400' : idx === 2 ? 'text-amber-700' : 'text-stone-400'}`}>
                  {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`}
                </span>
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-stone-200 dark:bg-stone-800 flex-shrink-0">
                  {coffee.image_url
                    ? <img src={coffee.image_url} alt={coffee.name} className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-xl">☕</div>
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <Link to={`/coffees/${coffee.id}`}>
                    <p className="font-display font-semibold text-stone-900 dark:text-stone-100 truncate hover:text-coffee-600 dark:hover:text-coffee-400 transition-colors">
                      {coffee.name}
                    </p>
                  </Link>
                  <p className="text-xs text-stone-500 dark:text-stone-500 font-sans">{coffee.origin} · {coffee.roast_type}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-emerald-600 dark:text-emerald-400 font-sans text-lg">
                    +{coffee.net_votes}
                  </p>
                  <p className="text-xs text-stone-400 font-sans">net votes</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </section>
    </div>
  )
}
