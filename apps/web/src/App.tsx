import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom'
import { trpc, trpcClient, queryClient } from './shared/lib/trpc'
import Schedule from './schedule/pages/Schedule'
import Exchange from './exchange/pages/Exchange'

function Nav() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `px-4 py-2 rounded text-sm font-medium transition-colors ${
      isActive
        ? 'bg-blue-600 text-white'
        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
    }`

  return (
    <nav className="border-b border-gray-200 bg-white px-6 py-3 flex items-center gap-4">
      <span className="font-bold text-blue-700 mr-4">ShiftExchange</span>
      <NavLink to="/schedule" className={linkClass}>
        Schedule
      </NavLink>
      <NavLink to="/exchange" className={linkClass}>
        Exchange Board
      </NavLink>
      <span className="ml-auto text-xs text-gray-400">Logged in as Alice (user #1)</span>
    </nav>
  )
}

export default function App() {
  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <div className="min-h-screen bg-gray-50">
            <Nav />
            <main className="max-w-7xl mx-auto px-6 py-8">
              <Routes>
                <Route path="/" element={<Schedule />} />
                <Route path="/schedule" element={<Schedule />} />
                <Route path="/exchange" element={<Exchange />} />
              </Routes>
            </main>
          </div>
        </BrowserRouter>
      </QueryClientProvider>
    </trpc.Provider>
  )
}
