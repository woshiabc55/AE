import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Home } from '@/pages/Home'
import { TerminalPage } from '@/pages/Terminal'
import { Skills } from '@/pages/Skills'
import { Games } from '@/pages/Games'
import { Memes } from '@/pages/Memes'
import { Scraper } from '@/pages/Scraper'
import { Sidebar, MobileTabBar } from '@/components/layout/Sidebar'
import { ToastStack } from '@/components/common/Toast'

export default function App() {
  return (
    <Router>
      <div className="bg-cyber min-h-screen flex">
        <div className="scanline-overlay" />
        <Sidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/terminal" element={<TerminalPage />} />
            <Route path="/skills" element={<Skills />} />
            <Route path="/games" element={<Games />} />
            <Route path="/memes" element={<Memes />} />
            <Route path="/scraper" element={<Scraper />} />
          </Routes>
        </div>
        <MobileTabBar />
        <ToastStack />
      </div>
    </Router>
  )
}
