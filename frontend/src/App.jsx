import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { ThemeProvider } from '@/context/ThemeContext'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'

import HomePage from '@/pages/HomePage'
import CoffeesPage from '@/pages/CoffeesPage'
import CoffeeDetailPage from '@/pages/CoffeeDetailPage'
import LeaderboardPage from '@/pages/LeaderboardPage'
import NotFoundPage from '@/pages/NotFoundPage'

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-cream-50 dark:bg-stone-950">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/"                element={<HomePage />} />
              <Route path="/coffees"         element={<CoffeesPage />} />
              <Route path="/coffees/:id"     element={<CoffeeDetailPage />} />
              <Route path="/leaderboard"     element={<LeaderboardPage />} />
              <Route path="*"               element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />
        </div>

        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: 'var(--toast-bg, #1c1917)',
              color: '#f5f5f4',
              fontFamily: '"DM Sans", sans-serif',
              fontSize: '14px',
              borderRadius: '12px',
              border: '1px solid rgba(255,255,255,0.1)',
            },
          }}
        />
      </BrowserRouter>
    </ThemeProvider>
  )
}
