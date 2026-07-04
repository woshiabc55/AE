import { Coins, Heart, Sparkles, Sun, Cloud, Moon } from 'lucide-react';
import { usePlayerStore } from '@/store/playerStore';
import type { ReactNode } from 'react';

function TimeIcon({ slot }: { slot: 'morning' | 'noon' | 'evening' }) {
  if (slot === 'morning') return <Sun size={16} className="text-honey-400" />;
  if (slot === 'noon') return <Cloud size={16} className="text-mint-500" />;
  return <Moon size={16} className="text-berry-500" />;
}

const slotLabel = { morning: '上午', noon: '下午', evening: '夜晚' };

interface CurrencyBarProps {
  right?: ReactNode;
}

export default function CurrencyBar({ right }: CurrencyBarProps) {
  const { gold, sakuraCoins, reputation, day, timeSlot } = usePlayerStore();
  return (
    <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
      <div className="chip text-honey-500">
        <Coins size={14} />
        <span className="font-num font-bold">{gold}</span>
      </div>
      <div className="chip text-berry-500">
        <Sparkles size={14} />
        <span className="font-num font-bold">{sakuraCoins}</span>
      </div>
      <div className="chip text-sakura-500">
        <Heart size={14} />
        <span className="font-num font-bold">{reputation}</span>
      </div>
      <div className="chip text-wood-500">
        <TimeIcon slot={timeSlot} />
        <span>第 {day} 天 · {slotLabel[timeSlot]}</span>
      </div>
      {right}
    </div>
  );
}
