import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'

export default function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 gap-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 200 }}
        className="text-8xl"
      >
        ☕
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <h1 className="font-display font-black text-6xl gradient-text mb-3">404</h1>
        <p className="font-display font-semibold text-2xl text-stone-700 dark:text-stone-300 mb-2">
          This brew doesn't exist
        </p>
        <p className="text-stone-500 dark:text-stone-500 font-sans text-sm mb-6">
          The page you're looking for has gone cold.
        </p>
        <Link
          to="/"
          className="px-6 py-3 bg-coffee-600 hover:bg-coffee-700 text-white rounded-xl
                     font-sans font-medium transition-colors"
        >
          Back to Home
        </Link>
      </motion.div>
    </div>
  )
}
