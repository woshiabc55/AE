import { cn } from '@/lib/utils'

interface ProgressBarProps {
  value: number // 0-100
  color?: 'green' | 'cyan' | 'violet' | 'pink' | 'orange'
  size?: 'xs' | 'sm' | 'md'
  showLabel?: boolean
  label?: string
  animate?: boolean
  className?: string
}

const colorMap = {
  green: 'from-neon-green to-emerald-400',
  cyan: 'from-neon-cyan to-sky-400',
  violet: 'from-neon-violet to-fuchsia-400',
  pink: 'from-neon-pink to-rose-400',
  orange: 'from-neon-orange to-amber-400',
}

const heightMap = {
  xs: 'h-1',
  sm: 'h-1.5',
  md: 'h-2.5',
}

export function ProgressBar({
  value,
  color = 'green',
  size = 'sm',
  showLabel = false,
  label,
  animate = true,
  className,
}: ProgressBarProps) {
  const v = Math.max(0, Math.min(100, value))
  return (
    <div className={cn('w-full', className)}>
      {(showLabel || label) && (
        <div className="flex items-center justify-between text-xs mb-1">
          <span className="text-zinc-400">{label || '进度'}</span>
          <span className="font-mono text-zinc-300">{v}%</span>
        </div>
      )}
      <div
        className={cn(
          'w-full rounded-full bg-ink-700/80 overflow-hidden border border-white/5',
          heightMap[size],
        )}
      >
        <div
          className={cn('h-full rounded-full bg-gradient-to-r transition-all duration-500', colorMap[color])}
          style={{
            width: `${v}%`,
            backgroundSize: animate ? '200% 100%' : undefined,
            animation: animate ? 'shimmer 2.5s linear infinite' : undefined,
          }}
        />
      </div>
    </div>
  )
}
