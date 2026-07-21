import { useNavigate, useLocation } from 'react-router-dom'
import { Home, Swords, Trophy, User, LogOut } from 'lucide-react'
import { useGameStore } from '@/store/useGameStore'

const items = [
  { to: '/game', label: '村庄', icon: Home },
  { to: '/attack', label: '进攻', icon: Swords },
  { to: '/leaderboard', label: '排行', icon: Trophy },
  { to: '/profile', label: '战绩', icon: User },
]

export default function TopNav() {
  const nav = useNavigate()
  const loc = useLocation()
  const logout = useGameStore((s) => s.logout)
  const user = useGameStore((s) => s.user)

  return (
    <div className="pointer-events-auto flex items-center gap-1.5">
      {items.map(({ to, label, icon: Icon }) => {
        const active = loc.pathname.startsWith(to)
        return (
          <button key={to} onClick={() => nav(to)}
            className={`btn !px-3 !py-1.5 text-xs ${active ? 'btn-gold' : 'btn-ghost'}`}>
            <Icon size={14} /> {label}
          </button>
        )
      })}
      <button onClick={() => { logout(); nav('/login') }} className="btn-ghost !px-3 !py-1.5 text-xs" title="退出登录">
        <LogOut size={14} />
      </button>
      <span className="hud-chip ml-1 text-xs">{user?.username}</span>
    </div>
  )
}
