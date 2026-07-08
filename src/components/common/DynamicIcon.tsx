import {
  Sparkles, BookMarked, GraduationCap, Flame, Crown, Star, Award, Trophy,
  Languages, Globe2, Hourglass, type LucideIcon,
} from 'lucide-react';

const MAP: Record<string, LucideIcon> = {
  Sparkles, BookMarked, GraduationCap, Flame, Crown, Star, Award, Trophy,
  Languages, Globe2, Hourglass,
};

interface DynamicIconProps {
  name: string;
  size?: number;
  className?: string;
  strokeWidth?: number;
}

export function DynamicIcon({ name, size = 20, className, strokeWidth = 1.75 }: DynamicIconProps) {
  const Icon = MAP[name] ?? Sparkles;
  return <Icon size={size} className={className} strokeWidth={strokeWidth} />;
}
