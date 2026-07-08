import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, BookOpen, CheckCircle2, Circle, ArrowRight } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useProgressStore } from '@/store/useProgressStore';
import { COURSES, coursesByLanguage } from '@/data/courses';
import { LANGUAGE_LIST, LEVELS } from '@/data/languages';
import { LANG_HEX, LANG_ACCENT_SOFT_BG } from '@/lib/langStyles';
import { Card } from '@/components/common/Card';
import { ProgressBar } from '@/components/common/ProgressBar';
import { cn } from '@/lib/utils';
import type { LanguageCode } from '@/types';

export function Courses() {
  const user = useAuthStore((s) => s.user);
  const records = useProgressStore((s) => s.records);
  const [lang, setLang] = useState<LanguageCode>(user?.targetLanguages[0] ?? 'en');

  const list = coursesByLanguage(lang);
  const langMeta = LANGUAGE_LIST.find((l) => l.code === lang)!;

  const courseStats = (courseId: string) => {
    const courseRecords = records.filter((r) => r.courseId === courseId);
    const completed = courseRecords.filter((r) => r.status === 'completed').length;
    return { completed };
  };

  return (
    <div className="space-y-6">
      {/* 标题 */}
      <div>
        <div className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-600">课程中心</div>
        <h1 className="mt-2 font-display text-3xl font-semibold text-ink-900 sm:text-4xl">
          分级课程体系
        </h1>
        <p className="mt-2 text-sm text-ink-600">依据 CEFR 国际标准，从入门到精通，循序渐进。</p>
      </div>

      {/* 语言 Tab */}
      <div className="flex flex-wrap gap-2">
        {LANGUAGE_LIST.map((l) => {
          const active = l.code === lang;
          return (
            <button
              key={l.code}
              onClick={() => setLang(l.code)}
              className={cn(
                'group flex items-center gap-2.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all',
                active ? 'bg-ink-900 text-ivory-100 shadow-card' : 'bg-ivory-50 text-ink-600 ring-1 ring-ink-900/[0.08] hover:ring-ink-900/20',
              )}
            >
              <span className="h-2.5 w-2.5 rounded-full transition-colors" style={{ background: LANG_HEX[l.code] }} />
              <span className={l.code === 'ja' ? 'font-jp' : l.code === 'ko' ? 'font-kr' : ''}>{l.nativeName}</span>
              <span className={cn('text-xs', active ? 'text-ink-300' : 'text-ink-400')}>{l.name}</span>
            </button>
          );
        })}
      </div>

      {/* 等级横向时间轴 */}
      <Card className="p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-ink-900">CEFR 等级体系</h2>
          <span className="text-xs text-ink-500">{langMeta.name} · 当前查看</span>
        </div>
        <div className="mt-5 flex items-center gap-1 overflow-x-auto pb-2">
          {LEVELS.map((lv, i) => {
            const hasCourse = COURSES.some((c) => c.language === lang && c.level === lv.code);
            return (
              <div key={lv.code} className="flex items-center">
                <div
                  className={cn(
                    'flex min-w-[110px] flex-col rounded-xl border px-3 py-2.5 transition-all',
                    hasCourse ? 'border-ink-900/15 bg-ivory-50' : 'border-dashed border-ink-900/10 bg-transparent opacity-60',
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold" style={{ color: hasCourse ? LANG_HEX[lang] : '#9A989F' }}>{lv.code}</span>
                    <span className="text-[10px] text-ink-500">{lv.name}</span>
                  </div>
                  <span className="mt-0.5 text-[10px] text-ink-400">
                    {hasCourse ? `${COURSES.filter(c => c.language === lang && c.level === lv.code).length} 门课程` : '敬请期待'}
                  </span>
                </div>
                {i < LEVELS.length - 1 && <div className="mx-1 h-px w-4 bg-ink-900/15" />}
              </div>
            );
          })}
        </div>
      </Card>

      {/* 课程网格 */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {list.map((course) => {
          const { completed } = courseStats(course.id);
          const pct = (completed / course.lessons.length) * 100;
          const done = completed === course.lessons.length;
          return (
            <Card key={course.id} hover className="flex flex-col overflow-hidden">
              <Link to={`/courses/${course.id}`} className="relative block h-36" style={{ background: course.cover }}>
                <span className="absolute right-4 top-4 rounded-full bg-white/20 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-sm">
                  {course.level}
                </span>
                <span className="absolute bottom-3 left-4 font-display text-4xl font-bold text-white/90">
                  {langMeta.characters[0]}
                </span>
                {done && (
                  <span className="absolute bottom-3 right-4 inline-flex items-center gap-1 rounded-full bg-mint-500 px-2 py-1 text-[10px] font-bold text-white">
                    <CheckCircle2 size={12} /> 已完成
                  </span>
                )}
              </Link>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center gap-2 text-xs text-ink-500">
                  <span className="h-2 w-2 rounded-full" style={{ background: LANG_HEX[course.language] }} />
                  {langMeta.name} · {course.level}
                </div>
                <Link to={`/courses/${course.id}`}>
                  <h3 className="mt-2 font-display text-lg font-semibold text-ink-900 hover:text-amber-600">{course.title}</h3>
                </Link>
                <p className="mt-1 line-clamp-2 text-sm text-ink-600">{course.subtitle}</p>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-[11px] text-ink-500">
                    <span>进度 {completed}/{course.lessons.length}</span>
                    <span>{Math.round(pct)}%</span>
                  </div>
                  <ProgressBar className="mt-1" value={pct} barClassName={cn('bg-ink-900/[0.6]')} />
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-ink-900/[0.06] pt-3 text-xs text-ink-500">
                  <span className="inline-flex items-center gap-1"><Clock size={12} /> {course.estimatedHours} 小时</span>
                  <span className="inline-flex items-center gap-1"><BookOpen size={12} /> {course.lessons.length} 节课</span>
                </div>
                <Link
                  to={`/courses/${course.id}`}
                  className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-[10px] bg-ink-900/[0.04] py-2.5 text-sm font-semibold text-ink-900 transition-colors hover:bg-ink-900 hover:text-ivory-100"
                >
                  {pct > 0 ? '继续学习' : '查看详情'} <ArrowRight size={15} />
                </Link>
              </div>
            </Card>
          );
        })}
      </div>

      {/* 课时类型图例 */}
      <Card className="p-5">
        <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-500">每门课程包含四大互动模块</h3>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {([
            { label: '单词记忆', color: 'bg-cambridge-500', desc: '卡片翻面 + 拼写' },
            { label: '语法练习', color: 'bg-amber-500', desc: '选择 + 填空' },
            { label: '口语跟读', color: 'bg-coral-500', desc: '录音 + 评分' },
            { label: '听力训练', color: 'bg-mint-500', desc: '听写 + 对照' },
          ]).map((m) => (
            <div key={m.label} className={cn('rounded-xl p-3', LANG_ACCENT_SOFT_BG[lang])}>
              <div className="flex items-center gap-2">
                <span className={cn('h-2 w-2 rounded-full', m.color)} />
                <span className="text-sm font-semibold text-ink-900">{m.label}</span>
              </div>
              <p className="mt-1 text-[11px] text-ink-500">{m.desc}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
