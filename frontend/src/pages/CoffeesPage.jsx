import { motion } from 'framer-motion'
import { useCoffees } from '@/hooks/useCoffees'
import CoffeeGrid from '@/components/coffee/CoffeeGrid'
import SearchFilterBar from '@/components/coffee/SearchFilterBar'
import Pagination from '@/components/ui/Pagination'

export default function CoffeesPage() {
  const { coffees, pagination, loading, error, params, updateParams, vote, isVoting } = useCoffees()

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col gap-8">

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-stone-900 dark:text-stone-50 mb-1">
          Browse Coffees ☕
        </h1>
        <p className="text-stone-500 dark:text-stone-400 font-sans">
          {pagination ? `${pagination.total} coffees in our collection` : 'Loading…'}
        </p>
      </motion.div>

      {/* Filters */}
      <SearchFilterBar params={params} onUpdate={updateParams} />

      {/* Grid */}
      <CoffeeGrid
        coffees={coffees}
        loading={loading}
        error={error}
        onVote={vote}
        isVoting={isVoting}
      />

      {/* Pagination */}
      <Pagination
        pagination={pagination}
        onPageChange={(page) => updateParams({ page })}
      />
    </div>
  )
}
