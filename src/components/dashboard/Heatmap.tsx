import { useMemo } from 'react';
import { useProgressStore } from '@/store/useProgressStore';
import { lastNDays, weekdayLabel } from '@/lib/date';
import { cn } from '@/lib/utils';

// 按强度分 5 级
function level(minutes: number): number {
  if (minutes <= 0) return 0;
  if (minutes < 10) return 1;
  if (minutes < 20) return 2;
  if (minutes < 35) return 3;
  return 4;
}

const LEVEL_BG = [
  'bg-ink-900/[0.05]',
  'bg-mint-500/25',
  'bg-mint-500/45',
  'bg-mint-500/70',
  'bg-mint-500',
];

export function Heatmap() {
  const studyDays = useProgressStore((s) => s.studyDays);
  const days = useMemo(() => lastNDays(84), []); // 12 周

  const map = useMemo(() => {
    const m = new Map<string, number>();
    for (const d of studyDays) m.set(d.date, d.minutes);
    return m;
  }, [studyDays]);

  // 按周分组（7 天一列）
  const weeks: string[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  const totalMinutes = studyDays.reduce((s, d) => s + d.minutes, 0);
  const activeDays = studyDays.length;

  return (
    <div className="rounded-2xl bg-ivory-50 p-5 shadow-card ring-1 ring-ink-900/[0.06]">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-semibold text-ink-900">学习热力图</h3>
          <p className="text-xs text-ink-500">最近 12 周的学习强度</p>
        </div>
        <div className="flex gap-4 text-xs">
          <div><span className="font-display text-lg font-bold text-ink-900">{activeDays}</span><span className="ml-1 text-ink-500">活跃天</span></div>
          <div><span className="font-display text-lg font-bold text-ink-900">{Math.round(totalMinutes)}</span><span className="ml-1 text-ink-500">分钟</span></div>
        </div>
      </div>

      <div className="mt-5 flex gap-1.5 overflow-x-auto pb-1">
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-1.5">
            {week.map((date) => {
              const mins = map.get(date) ?? 0;
              const lv = level(mins);
              return (
                <div
                  key={date}
                  title={`${date} · ${mins} 分钟`}
                  className={cn('h-3.5 w-3.5 rounded-[3px] transition-colors', LEVEL_BG[lv])}
                />
              );
            })}
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-[10px] text-ink-400">
          <span>少</span>
          {LEVEL_BG.map((b, i) => (
            <span key={i} className={cn('h-3 w-3 rounded-[3px]', b)} />
          ))}
          <span>多</span>
        </div>
        <div className="text-[10px] text-ink-400">{weekdayLabel(days[days.length - 1])} 为今日</div>
      </div>
    </div>
  );
}
