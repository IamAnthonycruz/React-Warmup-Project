import { Routes, Route, Link } from 'react-router-dom'
import SearchPage from './pages/SearchPage'
import UserDetailPage from './pages/UserDetailPage'

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <Link to="/" className="text-lg font-semibold hover:underline">
            GitHub Explorer
          </Link>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-6 py-8">
        <Routes>
          <Route path="/" element={<SearchPage />} />
          <Route path="/users/:username" element={<UserDetailPage />} />
        </Routes>
      </main>
    </div>
  )
}
