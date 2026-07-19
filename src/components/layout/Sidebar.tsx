import { NavLink, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  TerminalSquare,
  Zap,
  Gamepad2,
  Flame,
  Download,
  Cpu,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const nav = [
  { to: '/', label: '驾驶舱', icon: LayoutDashboard, color: 'text-neon-green' },
  { to: '/terminal', label: 'AI 终端', icon: TerminalSquare, color: 'text-neon-cyan' },
  { to: '/skills', label: '技能广场', icon: Zap, color: 'text-neon-violet' },
  { to: '/games', label: '热门游戏', icon: Gamepad2, color: 'text-neon-cyan' },
  { to: '/memes', label: '热梗词典', icon: Flame, color: 'text-neon-pink' },
  { to: '/scraper', label: '抓取中心', icon: Download, color: 'text-neon-orange' },
]

export function Sidebar() {
  const location = useLocation()
  return (
    <aside className="hidden md:flex flex-col w-60 shrink-0 border-r border-white/5 bg-ink-900/80 backdrop-blur-xl">
      <div className="h-16 flex items-center gap-2 px-5 border-b border-white/5">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-neon-green to-neon-cyan grid place-items-center shadow-neon-green">
          <Cpu className="w-5 h-5 text-ink-900" />
        </div>
        <div>
          <h1 className="font-display font-bold text-sm text-zinc-100 leading-none">AI FORGE</h1>
          <p className="text-[10px] text-zinc-500 font-mono mt-1">v1.0 · terminal hub</p>
        </div>
      </div>

      <nav className="flex-1 py-4 px-3 space-y-1">
        {nav.map((item) => {
          const Icon = item.icon
          const active =
            item.to === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(item.to)
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={cn(
                'relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all',
                'hover:bg-white/5',
                active ? 'bg-white/5 text-zinc-100' : 'text-zinc-400',
              )}
            >
              {active && (
                <motion.span
                  layoutId="nav-active"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r bg-neon-green shadow-neon-green"
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <Icon className={cn('w-4 h-4', active ? item.color : '')} />
              <span className="font-medium">{item.label}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="m-3 p-3 rounded-xl border border-neon-green/20 bg-gradient-to-br from-neon-green/5 to-neon-cyan/5">
        <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">SYSTEM</p>
        <p className="text-xs text-zinc-300 mt-1">3 个 CLI 已就绪</p>
        <div className="flex items-center gap-1.5 mt-2">
          <span className="w-2 h-2 rounded-full bg-neon-green animate-pulse" />
          <span className="w-2 h-2 rounded-full bg-neon-cyan animate-pulse" style={{ animationDelay: '0.3s' }} />
          <span className="w-2 h-2 rounded-full bg-neon-violet animate-pulse" style={{ animationDelay: '0.6s' }} />
        </div>
      </div>
    </aside>
  )
}

export function MobileTabBar() {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-ink-900/95 backdrop-blur-xl border-t border-white/5 flex items-center justify-around py-1.5">
      {nav.map((item) => {
        const Icon = item.icon
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] rounded-md',
                isActive ? item.color : 'text-zinc-500',
              )
            }
          >
            <Icon className="w-4 h-4" />
            <span className="text-[10px]">{item.label}</span>
          </NavLink>
        )
      })}
    </nav>
  )
}
