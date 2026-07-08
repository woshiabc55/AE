import { useProgressStore } from '@/store/useProgressStore';
import { COURSES } from '@/data/courses';
import { LANGUAGE_LIST } from '@/data/languages';
import { LANG_HEX } from '@/lib/langStyles';
import type { LanguageCode } from '@/types';

// 单语言环形进度
function Ring({ value, color, label, sub }: { value: number; color: string; label: string; sub: string }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(100, value) / 100) * c;
  return (
    <div className="flex flex-col items-center">
      <div className="relative h-24 w-24">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 80 80">
          <circle cx="40" cy="40" r={r} fill="none" stroke="rgba(28,27,41,0.08)" strokeWidth="7" />
          <circle
            cx="40" cy="40" r={r} fill="none" stroke={color} strokeWidth="7"
            strokeLinecap="round" strokeDasharray={c} strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.22,1,0.36,1)' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-xl font-bold text-ink-900">{Math.round(value)}<span className="text-xs">%</span></span>
        </div>
      </div>
      <div className="mt-2 text-sm font-semibold text-ink-900">{label}</div>
      <div className="text-[11px] text-ink-500">{sub}</div>
    </div>
  );
}

export function ProgressRings() {
  const records = useProgressStore((s) => s.records);

  const perLang = (lang: LanguageCode) => {
    const totalLessons = COURSES.filter((c) => c.language === lang).reduce((s, c) => s + c.lessons.length, 0);
    const completed = records.filter((r) => r.language === lang && r.status === 'completed').length;
    return { total: totalLessons, completed, pct: totalLessons === 0 ? 0 : (completed / totalLessons) * 100 };
  };

  return (
    <div className="rounded-2xl bg-ivory-50 p-5 shadow-card ring-1 ring-ink-900/[0.06]">
      <h3 className="font-display text-lg font-semibold text-ink-900">各语言进度</h3>
      <p className="text-xs text-ink-500">已完成课时占比</p>
      <div className="mt-5 flex flex-wrap items-start justify-around gap-4">
        {LANGUAGE_LIST.map((lang) => {
          const d = perLang(lang.code);
          return (
            <Ring
              key={lang.code}
              value={d.pct}
              color={LANG_HEX[lang.code]}
              label={lang.name}
              sub={`${d.completed} / ${d.total} 课时`}
            />
          );
        })}
      </div>
    </div>
  );
}
