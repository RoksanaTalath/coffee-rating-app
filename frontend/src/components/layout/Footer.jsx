export default function Footer() {
  return (
    <footer className="border-t border-stone-200 dark:border-stone-800 bg-white/60 dark:bg-stone-950/60 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">☕</span>
            <span className="font-display font-bold gradient-text">BrewVote</span>
          </div>
          <p className="text-sm text-stone-500 dark:text-stone-500 font-sans">
            Discover the world's finest coffees. Vote. Rank. Repeat.
          </p>
          <p className="text-xs text-stone-400 dark:text-stone-600 font-sans">
            © {new Date().getFullYear()} BrewVote. Built with FastAPI + React.
          </p>
        </div>
      </div>
    </footer>
  )
}
