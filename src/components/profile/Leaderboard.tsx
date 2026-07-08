import { SEED_LEADERBOARD } from '@/data/leaderboard';
import { useProgressStore } from '@/store/useProgressStore';
import { useAuthStore } from '@/store/useAuthStore';
import { Card } from '@/components/common/Card';
import { Avatar } from '@/components/common/Avatar';
import { Crown, Flame, Star } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Leaderboard() {
  const user = useAuthStore((s) => s.user);
  const stats = useProgressStore((s) => s.stats(user?.id ?? ''));

  // 将当前用户插入排行
  const merged = [
    ...SEED_LEADERBOARD.map((e) => ({ ...e, isCurrentUser: false })),
    { id: 'me', name: user?.username ?? '我', avatar: user?.avatar ?? '#C8956D', xp: stats.xpTotal, streak: stats.streak, isCurrentUser: true },
  ].sort((a, b) => b.xp - a.xp).slice(0, 10);

  const myRank = merged.findIndex((e) => e.isCurrentUser) + 1;

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink-900">学习排行榜</h2>
          <p className="text-xs text-ink-500">本周经验值 · 你当前第 {myRank} 名</p>
        </div>
        <span className="rounded-full bg-amber-500/12 px-2.5 py-1 text-[10px] font-bold text-amber-600">本周</span>
      </div>

      <div className="mt-4 space-y-1.5">
        {merged.map((e, i) => {
          const rank = i + 1;
          return (
            <div
              key={e.id}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors',
                e.isCurrentUser ? 'bg-amber-500/10 ring-1 ring-amber-500/20' : 'hover:bg-ink-900/[0.03]',
              )}
            >
              <div className="w-6 text-center">
                {rank <= 3 ? (
                  <span className="grid h-6 w-6 place-items-center rounded-full text-white" style={{ background: ['#C8956D', '#9A989F', '#B17C54'][rank - 1] }}>
                    <Crown size={13} />
                  </span>
                ) : (
                  <span className="font-display text-sm font-bold text-ink-400">{rank}</span>
                )}
              </div>
              <Avatar name={e.name} color={e.avatar} size={36} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-ink-900">
                  {e.name} {e.isCurrentUser && <span className="text-[10px] text-amber-600">(我)</span>}
                </div>
              </div>
              <div className="flex items-center gap-1 text-xs text-coral-500">
                <Flame size={12} /> <span className="tabular-nums">{e.streak}</span>
              </div>
              <div className="flex items-center gap-1 text-sm font-bold text-amber-600">
                <Star size={13} /> <span className="tabular-nums">{e.xp}</span>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
