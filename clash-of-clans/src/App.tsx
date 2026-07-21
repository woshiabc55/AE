import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useGameStore } from '@/store/useGameStore'
import Login from '@/pages/Login'
import Game from '@/pages/Game'
import Attack from '@/pages/Attack'
import Leaderboard from '@/pages/Leaderboard'
import Profile from '@/pages/Profile'

export default function App() {
  const authLoading = useGameStore((s) => s.authLoading)

  if (authLoading) {
    return (
      <div className="flex h-full items-center justify-center bg-[#1c2b14] text-parchment/60">
        <div className="text-center">
          <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-wood-dark border-t-gold" />
          <p className="font-display">加载中…</p>
        </div>
      </div>
    )
  }

  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/game" element={<Game />} />
        <Route path="/attack" element={<Attack />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="*" element={<Navigate to="/game" replace />} />
      </Routes>
    </Router>
  )
}
