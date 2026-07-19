import { useEffect, useState } from 'react'
import { Search, Activity, Wifi } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { api } from '@/api/client'
import { cn } from '@/lib/utils'

interface TopBarProps {
  title: string
  subtitle?: string
  onSearch?: (q: string) => void
}

export function TopBar({ title, subtitle, onSearch }: TopBarProps) {
  const [time, setTime] = useState(new Date())
  const cliStatus = useAppStore((s) => s.cliStatus)
  const setCliStatus = useAppStore((s) => s.setCliStatus)

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    api.getCliStatus().then(setCliStatus).catch(() => {})
  }, [setCliStatus])

  return (
    <header className="sticky top-0 z-30 h-16 px-4 md:px-6 flex items-center gap-4 border-b border-white/5 bg-ink-900/80 backdrop-blur-xl">
      <div className="flex-1 min-w-0">
        <h2 className="font-display text-lg md:text-xl font-bold text-zinc-100 truncate">
          {title}
        </h2>
        {subtitle && <p className="text-xs text-zinc-500 truncate">{subtitle}</p>}
      </div>

      {onSearch && (
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-ink-700/60 border border-white/5 w-72">
          <Search className="w-4 h-4 text-zinc-500" />
          <input
            onChange={(e) => onSearch(e.target.value)}
            placeholder="搜索…"
            className="bg-transparent text-sm outline-none flex-1 text-zinc-200 placeholder:text-zinc-600"
          />
          <kbd className="text-[10px] font-mono text-zinc-600 border border-white/10 px-1 rounded">⌘K</kbd>
        </div>
      )}

      <div className="hidden sm:flex items-center gap-3 text-xs">
        {cliStatus &&
          (['qwen', 'qoder', 'trae'] as const).map((cli) => {
            const s = cliStatus[cli]
            return (
              <span key={cli} className="inline-flex items-center gap-1.5">
                <span
                  className={cn(
                    'w-1.5 h-1.5 rounded-full',
                    s.status === 'ready' && 'bg-neon-green shadow-neon-green',
                    s.status === 'running' && 'bg-neon-yellow animate-pulse',
                    s.status === 'offline' && 'bg-zinc-600',
                  )}
                />
                <span className="font-mono text-zinc-400 uppercase">{cli}</span>
              </span>
            )
          })}
      </div>

      <div className="flex items-center gap-2 text-xs text-zinc-400">
        <Activity className="w-3.5 h-3.5 text-neon-green animate-pulse" />
        <span className="font-mono">{time.toLocaleTimeString('zh-CN', { hour12: false })}</span>
      </div>
      <div className="hidden md:flex items-center gap-1 text-[10px] text-zinc-500">
        <Wifi className="w-3 h-3 text-neon-cyan" />
        <span className="font-mono">ONLINE</span>
      </div>
    </header>
  )
}
