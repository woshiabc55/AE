import { type ButtonHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/lib/utils'

type Variant = 'green' | 'cyan' | 'violet' | 'pink' | 'orange' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

interface NeonButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
}

const variantMap: Record<Variant, string> = {
  green:
    'bg-neon-green/10 text-neon-green border-neon-green/60 hover:bg-neon-green/20 hover:shadow-neon-green',
  cyan:
    'bg-neon-cyan/10 text-neon-cyan border-neon-cyan/60 hover:bg-neon-cyan/20 hover:shadow-neon-cyan',
  violet:
    'bg-neon-violet/10 text-neon-violet border-neon-violet/60 hover:bg-neon-violet/20 hover:shadow-neon-violet',
  pink: 'bg-neon-pink/10 text-neon-pink border-neon-pink/60 hover:bg-neon-pink/20 hover:shadow-neon-pink',
  orange:
    'bg-neon-orange/10 text-neon-orange border-neon-orange/60 hover:bg-neon-orange/20 hover:shadow-[0_0_20px_rgba(255,107,53,0.35)]',
  ghost:
    'bg-white/5 text-zinc-200 border-white/15 hover:bg-white/10 hover:border-white/30',
}

const sizeMap: Record<Size, string> = {
  sm: 'text-xs px-2.5 py-1 gap-1',
  md: 'text-sm px-4 py-2 gap-2',
  lg: 'text-base px-6 py-2.5 gap-2',
}

export const NeonButton = forwardRef<HTMLButtonElement, NeonButtonProps>(
  ({ className, variant = 'green', size = 'md', children, ...rest }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'btn-3d inline-flex items-center justify-center rounded-lg border font-medium',
          'backdrop-blur-sm select-none disabled:opacity-50 disabled:cursor-not-allowed',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-900',
          variantMap[variant],
          sizeMap[size],
          className,
        )}
        {...rest}
      >
        {children}
      </button>
    )
  },
)
NeonButton.displayName = 'NeonButton'
