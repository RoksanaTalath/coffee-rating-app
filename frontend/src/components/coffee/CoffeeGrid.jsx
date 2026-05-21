import { AnimatePresence } from 'framer-motion'
import CoffeeCard from './CoffeeCard'
import SkeletonCard from '@/components/ui/SkeletonCard'
import EmptyState from '@/components/ui/EmptyState'

export default function CoffeeGrid({ coffees, loading, error, onVote, isVoting }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <EmptyState
        icon="⚠️"
        title="Something went wrong"
        message={error}
        action={{ label: 'Retry', onClick: () => window.location.reload() }}
      />
    )
  }

  if (!coffees?.length) {
    return (
      <EmptyState
        icon="☕"
        title="No coffees found"
        message="Try adjusting your search or filters."
      />
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      <AnimatePresence mode="popLayout">
        {coffees.map((coffee) => (
          <CoffeeCard
            key={coffee.id}
            coffee={coffee}
            onVote={onVote}
            isVoting={isVoting(coffee.id)}
          />
        ))}
      </AnimatePresence>
    </div>
  )
}
