const STATS = [
  { num: '12.8K+', label: '活跃学习者', sub: '每月精进' },
  { num: '9', label: '分级课程', sub: '覆盖三门语言' },
  { num: '180万', label: '累计学习分钟', sub: '真实投入' },
  { num: '4.9', label: '学员满意度', sub: '满分 5.0' },
];

export function StatsBand() {
  return (
    <section className="bg-ivory-100 py-16">
      <div className="container mx-auto max-w-[1280px] px-6">
        <div className="grid grid-cols-2 gap-y-10 sm:grid-cols-4">
          {STATS.map((s, i) => (
            <div
              key={s.label}
              className={`px-2 text-center sm:px-6 ${i !== 0 ? 'sm:border-l border-ink-900/[0.08]' : ''}`}
            >
              <div className="font-display text-5xl font-bold text-ink-900 sm:text-6xl">
                {s.num}
              </div>
              <div className="mt-2 text-sm font-semibold text-ink-700">{s.label}</div>
              <div className="text-xs text-ink-400">{s.sub}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
