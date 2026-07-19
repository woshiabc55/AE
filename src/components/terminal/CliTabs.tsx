import { cn } from '@/lib/utils'
import type { CliName } from '@/types'

interface CliTab {
  cli: CliName
  label: string
  color: 'green' | 'cyan' | 'violet'
  version: string
}

const tabs: CliTab[] = [
  { cli: 'qwen', label: 'qwen', color: 'green', version: 'v1.0' },
  { cli: 'qoder', label: 'qoder', color: 'cyan', version: 'v1.0' },
  { cli: 'trae', label: 'trae', color: 'violet', version: 'v1.0' },
]

const colorText = {
  green: 'text-neon-green',
  cyan: 'text-neon-cyan',
  violet: 'text-neon-violet',
}

const colorBorder = {
  green: 'border-neon-green/50 shadow-neon-green',
  cyan: 'border-neon-cyan/50 shadow-neon-cyan',
  violet: 'border-neon-violet/50 shadow-neon-violet',
}

interface CliTabsProps {
  active: CliName
  onChange: (cli: CliName) => void
  statusMap?: Record<CliName, 'ready' | 'running' | 'offline'>
}

export function CliTabs({ active, onChange, statusMap }: CliTabsProps) {
  return (
    <div className="flex items-center gap-2 p-1 rounded-xl bg-ink-900/60 border border-white/5">
      {tabs.map((tab) => {
        const isActive = tab.cli === active
        const status = statusMap?.[tab.cli] || 'offline'
        return (
          <button
            key={tab.cli}
            onClick={() => onChange(tab.cli)}
            className={cn(
              'relative px-3 py-1.5 rounded-lg text-xs font-mono transition-all',
              'flex items-center gap-2',
              isActive
                ? `bg-ink-700/80 border ${colorBorder[tab.color]}`
                : 'border border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-white/5',
            )}
          >
            <span
              className={cn(
                'w-1.5 h-1.5 rounded-full',
                status === 'ready' && 'bg-neon-green animate-pulse',
                status === 'running' && 'bg-neon-yellow animate-ping',
                status === 'offline' && 'bg-zinc-600',
              )}
            />
            <span className={isActive ? colorText[tab.color] : ''}>{tab.label}</span>
            <span className="text-[10px] opacity-60">{tab.version}</span>
          </button>
        )
      })}
    </div>
  )
}
