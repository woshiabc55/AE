import { useProgressStore } from '@/store/useProgressStore';
import { Card } from '@/components/common/Card';
import { lastNDays } from '@/lib/date';

// 最近 7 天学习分钟柱状图 + 平均正确率
export function StatsChart() {
  const studyDays = useProgressStore((s) => s.studyDays);
  const records = useProgressStore((s) => s.records);

  const days = lastNDays(7);
  const map = new Map(studyDays.map((d) => [d.date, d]));
  const data = days.map((date) => ({
    date,
    minutes: map.get(date)?.minutes ?? 0,
    label: ['日', '一', '二', '三', '四', '五', '六'][new Date(date).getDay()],
  }));
  const max = Math.max(30, ...data.map((d) => d.minutes));

  const totalMin = data.reduce((s, d) => s + d.minutes, 0);
  const avgAccuracy = records.length === 0 ? 0 : Math.round(records.reduce((s, r) => s + r.accuracy, 0) / records.length);

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink-900">本周学习统计</h2>
          <p className="text-xs text-ink-500">最近 7 天学习时长</p>
        </div>
        <div className="flex gap-4 text-xs">
          <div className="text-center">
            <div className="font-display text-xl font-bold text-ink-900">{totalMin}</div>
            <div className="text-ink-500">分钟</div>
          </div>
          <div className="text-center">
            <div className="font-display text-xl font-bold text-mint-500">{avgAccuracy}%</div>
            <div className="text-ink-500">正确率</div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex h-40 items-end justify-between gap-2">
        {data.map((d) => {
          const h = d.minutes === 0 ? 4 : Math.max(8, (d.minutes / max) * 130);
          return (
            <div key={d.date} className="flex flex-1 flex-col items-center gap-2">
              <div className="flex w-full flex-1 items-end justify-center">
                <div
                  className="w-full max-w-[36px] rounded-t-md transition-all duration-500"
                  style={{
                    height: h,
                    background: d.minutes === 0 ? 'rgba(28,27,41,0.06)' : 'linear-gradient(180deg, #C8956D 0%, #B17C54 100%)',
                  }}
                  title={`${d.date} · ${d.minutes} 分钟`}
                />
              </div>
              <span className="text-[10px] text-ink-400">{d.label}</span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
