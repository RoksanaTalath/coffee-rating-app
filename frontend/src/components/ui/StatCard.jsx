import { motion } from 'framer-motion'

export default function StatCard({ icon, label, value, loading }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 flex flex-col gap-2"
    >
      <span className="text-3xl">{icon}</span>
      {loading ? (
        <div className="skeleton h-8 w-24 rounded mt-1" />
      ) : (
        <p className="font-display font-bold text-3xl gradient-text">{value?.toLocaleString()}</p>
      )}
      <p className="text-sm text-stone-500 dark:text-stone-400 font-sans">{label}</p>
    </motion.div>
  )
}
