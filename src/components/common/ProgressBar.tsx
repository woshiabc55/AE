import { cn } from '@/lib/utils';

interface ProgressBarProps {
  value: number; // 0-100
  className?: string;
  barClassName?: string;
  height?: number;
}

export function ProgressBar({ value, className, barClassName, height = 6 }: ProgressBarProps) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn('w-full rounded-full bg-ink-900/[0.08] overflow-hidden', className)}
      style={{ height }}
    >
      <div
        className={cn('h-full rounded-full bg-amber-500 transition-all duration-500 ease-out', barClassName)}
        style={{ width: `${v}%` }}
      />
    </div>
  );
}
