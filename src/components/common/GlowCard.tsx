import { forwardRef, type HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface GlowCardProps extends HTMLAttributes<HTMLDivElement> {
  glow?: 'green' | 'cyan' | 'violet' | 'pink' | 'orange' | 'none'
  flow?: boolean
}

const glowMap: Record<string, string> = {
  green: 'hover:shadow-neon-green hover:border-neon-green/40',
  cyan: 'hover:shadow-neon-cyan hover:border-neon-cyan/40',
  violet: 'hover:shadow-neon-violet hover:border-neon-violet/40',
  pink: 'hover:shadow-neon-pink hover:border-neon-pink/40',
  orange: 'hover:border-neon-orange/40 hover:shadow-[0_0_20px_rgba(255,107,53,0.35)]',
  none: '',
}

export const GlowCard = forwardRef<HTMLDivElement, GlowCardProps>(
  ({ className, glow = 'green', flow = false, children, ...rest }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'glass-card rounded-2xl p-4 transition-all duration-300 cursor-default',
          'hover:-translate-y-1',
          glowMap[glow],
          flow && 'border-flow',
          className,
        )}
        {...rest}
      >
        {children}
      </div>
    )
  },
)
GlowCard.displayName = 'GlowCard'
