import { type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  surface?: boolean;
}

export function Card({ className, hover, surface = true, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl',
        surface && 'bg-ivory-50 shadow-card',
        surface && 'ring-1 ring-ink-900/[0.06]',
        hover && 'hover-lift hover:shadow-card-hover hover:ring-ink-900/[0.1]',
        className,
      )}
      {...props}
    />
  );
}
