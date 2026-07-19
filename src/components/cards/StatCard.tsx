import { motion } from 'framer-motion'
import { GlowCard } from '@/components/common/GlowCard'
import { DynamicIcon } from '@/components/common/DynamicIcon'
import { cn } from '@/lib/utils'

interface StatCardProps {
  icon: string
  label: string
  value: string | number
  hint?: string
  color?: 'green' | 'cyan' | 'violet' | 'pink' | 'orange'
  index?: number
}

const colorText = {
  green: 'text-neon-green',
  cyan: 'text-neon-cyan',
  violet: 'text-neon-violet',
  pink: 'text-neon-pink',
  orange: 'text-neon-orange',
}

const colorGlow = {
  green: 'shadow-neon-green',
  cyan: 'shadow-neon-cyan',
  violet: 'shadow-neon-violet',
  pink: 'shadow-neon-pink',
  orange: 'shadow-[0_0_20px_rgba(255,107,53,0.35)]',
}

export function StatCard({
  icon,
  label,
  value,
  hint,
  color = 'green',
  index = 0,
}: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
    >
      <GlowCard glow={color} className="relative overflow-hidden">
        <div
          className={cn(
            'absolute -top-6 -right-6 w-20 h-20 rounded-full blur-2xl opacity-30',
            colorGlow[color],
          )}
        />
        <div className="relative flex items-start justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-widest text-zinc-500 font-mono">{label}</p>
            <p className="font-display text-3xl font-bold mt-1 text-zinc-100">{value}</p>
            {hint && <p className="text-[11px] text-zinc-500 mt-1">{hint}</p>}
          </div>
          <div
            className={cn(
              'w-11 h-11 rounded-xl grid place-items-center bg-ink-700/80 border border-white/10',
              colorText[color],
            )}
          >
            <DynamicIcon name={icon} size={20} />
          </div>
        </div>
      </GlowCard>
    </motion.div>
  )
}
