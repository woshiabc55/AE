// 通用按钮
import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Variant = 'primary' | 'ghost' | 'outline' | 'danger' | 'subtle';
type Size = 'sm' | 'md' | 'lg' | 'icon';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  children?: ReactNode;
}

const variantClasses: Record<Variant, string> = {
  primary:
    'bg-cyan-glow/15 text-cyan-glow border border-cyan-glow/40 hover:bg-cyan-glow/25 hover:border-cyan-glow/70 hover:shadow-glow',
  ghost:
    'bg-transparent text-space-200 hover:text-white hover:bg-white/5 border border-transparent',
  outline:
    'bg-space-800/60 text-space-100 border border-space-600 hover:border-space-400 hover:bg-space-700/60',
  danger:
    'bg-coral-500/15 text-coral-400 border border-coral-500/40 hover:bg-coral-500/25 hover:border-coral-500/70',
  subtle:
    'bg-white/5 text-space-100 border border-white/5 hover:bg-white/10',
};

const sizeClasses: Record<Size, string> = {
  sm: 'h-7 px-2.5 text-xs rounded-md gap-1.5',
  md: 'h-9 px-3.5 text-sm rounded-md gap-2',
  lg: 'h-11 px-5 text-base rounded-lg gap-2',
  icon: 'h-9 w-9 rounded-md justify-center',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'outline', size = 'md', className, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center font-medium transition-all duration-150 select-none',
          'disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-inherit',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-glow/50',
          'active:scale-[0.97]',
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';
