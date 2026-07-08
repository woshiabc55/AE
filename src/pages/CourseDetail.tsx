import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock, BookOpen, Users, Target, CheckCircle2, Play, ChevronDown } from 'lucide-react';
import { getCourse } from '@/data/courses';
import { LANGUAGE_LIST, LESSON_TYPE_META } from '@/data/languages';
import { LANG_HEX } from '@/lib/langStyles';
import { useAuthStore } from '@/store/useAuthStore';
import { useProgressStore } from '@/store/useProgressStore';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { ProgressBar } from '@/components/common/ProgressBar';
import { cn } from '@/lib/utils';
import type { LessonType } from '@/types';

const TYPE_COLOR: Record<LessonType, string> = {
  vocabulary: 'bg-cambridge-500',
  grammar: 'bg-amber-500',
  speaking: 'bg-coral-500',
  listening: 'bg-mint-500',
};

export function CourseDetail() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const records = useProgressStore((s) => s.records);
  const [openIdx, setOpenIdx] = useState(0);

  const course = getCourse(courseId ?? '');
  if (!course) {
    return (
      <div className="grid place-items-center py-20 text-center">
        <p className="text-ink-500">课程不存在</p>
        <Link to="/courses" className="mt-3 text-amber-600 hover:underline">返回课程中心</Link>
      </div>
    );
  }

  const langMeta = LANGUAGE_LIST.find((l) => l.code === course.language)!;
  const courseRecords = records.filter((r) => r.courseId === course.id);
  const completedCount = courseRecords.filter((r) => r.status === 'completed').length;
  const pct = (completedCount / course.lessons.length) * 100;

  const lessonStatus = (lessonId: string): 'completed' | 'in_progress' | 'not_started' => {
    const r = courseRecords.find((x) => x.lessonId === lessonId);
    return r?.status ?? 'not_started';
  };

  const firstIncomplete = course.lessons.find((l) => lessonStatus(l.id) !== 'completed') ?? course.lessons[0];

  return (
    <div className="space-y-6">
      <Link to="/courses" className="inline-flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-900">
        <ArrowLeft size={16} /> 课程中心
      </Link>

      {/* 课程封面横幅 */}
      <Card className="relative overflow-hidden">
        <div className="relative h-44 sm:h-52" style={{ background: course.cover }}>
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          <span className="absolute right-6 top-5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold text-white backdrop-blur-sm">
            {course.level}
          </span>
          <span className="absolute bottom-4 left-6 font-display text-6xl font-bold text-white/30">
            {langMeta.characters[0]}
          </span>
        </div>
        <div className="p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs text-ink-500">
            <span className="h-2 w-2 rounded-full" style={{ background: LANG_HEX[course.language] }} />
            {langMeta.name} · {langMeta.nativeName} · CEFR {course.level}
          </div>
          <h1 className="mt-2 font-display text-2xl font-semibold text-ink-900 sm:text-3xl">{course.title}</h1>
          <p className="mt-2 text-sm text-ink-600">{course.subtitle}</p>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <InfoChip icon={Clock} label="预估时长" value={`${course.estimatedHours} 小时`} />
            <InfoChip icon={BookOpen} label="课时数" value={`${course.lessons.length} 节`} />
            <InfoChip icon={Users} label="适合人群" value={course.audience} />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button size="lg" onClick={() => navigate(`/learn/${course.id}/${firstIncomplete.id}`)}>
              {pct > 0 ? '继续学习' : '开始第一课'} <ArrowRight size={18} />
            </Button>
            <div className="flex-1 min-w-[180px]">
              <div className="flex justify-between text-xs text-ink-500">
                <span>课程进度</span>
                <span className="font-semibold text-ink-900">{completedCount}/{course.lessons.length} · {Math.round(pct)}%</span>
              </div>
              <ProgressBar className="mt-1" value={pct} barClassName="bg-ink-900" />
            </div>
          </div>
        </div>
      </Card>

      {/* 课程目标 */}
      <Card className="p-6">
        <div className="flex items-center gap-2">
          <Target size={18} className="text-amber-600" />
          <h2 className="font-display text-lg font-semibold text-ink-900">学习目标</h2>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-ink-700">{course.goal}</p>
        <p className="mt-2 text-sm leading-relaxed text-ink-600">{course.description}</p>
      </Card>

      {/* 章节列表（手风琴） */}
      <div>
        <h2 className="mb-3 font-display text-xl font-semibold text-ink-900">课程章节</h2>
        <div className="space-y-3">
          {course.lessons.map((lesson, idx) => {
            const meta = LESSON_TYPE_META[lesson.type];
            const status = lessonStatus(lesson.id);
            const open = openIdx === idx;
            return (
              <Card key={lesson.id} className="overflow-hidden">
                <button
                  onClick={() => setOpenIdx(open ? -1 : idx)}
                  className="flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-ink-900/[0.02]"
                >
                  <div className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white', TYPE_COLOR[lesson.type])}>
                    {status === 'completed' ? <CheckCircle2 size={18} /> : <span className="font-display text-sm font-bold">{idx + 1}</span>}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate font-display text-base font-semibold text-ink-900">{lesson.title}</h3>
                      {status === 'completed' && (
                        <span className="rounded-full bg-mint-500/15 px-2 py-0.5 text-[10px] font-bold text-mint-500">已完成</span>
                      )}
                    </div>
                    <p className="truncate text-xs text-ink-500">{meta.label} · {lesson.items.length} 题 · 约 {lesson.items.length * 2} 分钟</p>
                  </div>
                  <ChevronDown size={18} className={cn('shrink-0 text-ink-400 transition-transform', open && 'rotate-180')} />
                </button>

                {open && (
                  <div className="border-t border-ink-900/[0.06] bg-ink-900/[0.015] p-4">
                    <p className="text-sm text-ink-600">{lesson.description}</p>
                    <div className="mt-3 space-y-1.5">
                      {lesson.items.map((it, i) => (
                        <div key={it.id} className="flex items-center gap-2.5 rounded-lg bg-ivory-50 px-3 py-2 text-sm">
                          <span className="font-mono text-xs text-ink-400">{String(i + 1).padStart(2, '0')}</span>
                          <span className="flex-1 truncate text-ink-700">{it.prompt}</span>
                          <span className={cn('rounded px-1.5 py-0.5 text-[10px] font-medium', `text-ink-500`)}>{it.translation}</span>
                        </div>
                      ))}
                    </div>
                    <Button
                      className="mt-4 w-full sm:w-auto"
                      size="sm"
                      variant={status === 'completed' ? 'secondary' : 'primary'}
                      onClick={() => navigate(`/learn/${course.id}/${lesson.id}`)}
                    >
                      <Play size={14} />
                      {status === 'completed' ? '再练一次' : status === 'in_progress' ? '继续练习' : '开始练习'}
                    </Button>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function InfoChip({ icon: Icon, label, value }: { icon: typeof Clock; label: string; value: string }) {
  return (
    <div className="rounded-xl bg-ink-900/[0.03] p-3">
      <div className="flex items-center gap-1.5 text-[11px] text-ink-500">
        <Icon size={12} /> {label}
      </div>
      <div className="mt-1 text-sm font-semibold text-ink-900">{value}</div>
    </div>
  );
}
