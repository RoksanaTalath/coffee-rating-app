import { motion } from 'framer-motion'

export default function EmptyState({ icon = '☕', title, message, action }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-20 text-center gap-4"
    >
      <span className="text-6xl">{icon}</span>
      <div>
        <h3 className="font-display font-semibold text-xl text-stone-700 dark:text-stone-300">{title}</h3>
        {message && <p className="text-stone-500 dark:text-stone-500 font-sans text-sm mt-1">{message}</p>}
      </div>
      {action && (
        <button
          onClick={action.onClick}
          className="mt-2 px-5 py-2.5 bg-coffee-600 hover:bg-coffee-700 text-white rounded-xl
                     font-sans font-medium text-sm transition-colors"
        >
          {action.label}
        </button>
      )}
    </motion.div>
  )
}
