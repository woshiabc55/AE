import { ACHIEVEMENTS, TIER_META } from '@/data/achievements';
import { isUnlocked } from '@/store/useAchievementStore';
import { Card } from '@/components/common/Card';
import { DynamicIcon } from '@/components/common/DynamicIcon';
import type { UnlockedAchievement } from '@/types';
import { cn } from '@/lib/utils';

export function BadgeWall({ unlocked }: { unlocked: UnlockedAchievement[] }) {
  const unlockedCount = ACHIEVEMENTS.filter((a) => isUnlocked(unlocked, a.id)).length;

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink-900">成就徽章墙</h2>
          <p className="text-xs text-ink-500">已解锁 {unlockedCount} / {ACHIEVEMENTS.length} 枚</p>
        </div>
        <div className="flex gap-1.5">
          {(['bronze', 'silver', 'gold', 'platinum'] as const).map((t) => (
            <span key={t} className="rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ background: `${TIER_META[t].color}22`, color: TIER_META[t].color }}>
              {TIER_META[t].label}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {ACHIEVEMENTS.map((a) => {
          const got = isUnlocked(unlocked, a.id);
          const tier = TIER_META[a.tier];
          return (
            <div
              key={a.id}
              title={`${a.name} · ${a.description}`}
              className={cn(
                'group relative flex flex-col items-center rounded-2xl p-3 text-center transition-all',
                got ? 'bg-ivory-50 ring-1 ring-ink-900/[0.06]' : 'bg-ink-900/[0.02] opacity-60',
              )}
              style={got ? { boxShadow: `inset 0 0 0 1px ${tier.ring}` } : undefined}
            >
              <div
                className={cn('grid h-12 w-12 place-items-center rounded-full transition-transform group-hover:scale-110', got ? '' : 'grayscale')}
                style={got ? { background: `${tier.color}1a`, color: tier.color } : { background: 'rgba(28,27,41,0.06)', color: '#9A989F' }}
              >
                <DynamicIcon name={a.icon} size={22} />
              </div>
              <div className="mt-1.5 text-[11px] font-semibold leading-tight text-ink-900">{a.name}</div>
              <div className="mt-0.5 text-[9px] text-ink-400">{tier.label}级</div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
