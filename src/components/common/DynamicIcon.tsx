import * as Icons from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

interface IconProps {
  name: string
  className?: string
  size?: number
}

export function DynamicIcon({ name, className, size = 18 }: IconProps) {
  const Comp = (Icons as unknown as Record<string, LucideIcon>)[name] || Icons.Sparkles
  return <Comp className={className} size={size} />
}
