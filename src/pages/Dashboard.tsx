import { useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, Zap, BookOpen, Flame, Target, TrendingUp, Calendar } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useProgressStore } from '@/store/useProgressStore';
import { useAchievementStore } from '@/store/useAchievementStore';
import { COURSES } from '@/data/courses';
import { LANGUAGE_LIST, LEVELS } from '@/data/languages';
import { LESSON_TYPE_META } from '@/data/languages';
import { LANG_HEX, LANG_ACCENT_SOFT_BG, LANG_ACCENT_TEXT } from '@/lib/langStyles';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { Heatmap } from '@/components/dashboard/Heatmap';
import { ProgressRings } from '@/components/dashboard/ProgressRings';
import { Modal } from '@/components/common/Modal';
import { DynamicIcon } from '@/components/common/DynamicIcon';
import type { Course, Lesson } from '@/types';

// 找到该用户的下一个未完成课时（按目标语言优先级）
function pickNextLessons(records: { lessonId: string; status: string }[], langs: string[]): { course: Course; lesson: Lesson }[] {
  const done = new Set(records.filter((r) => r.status === 'completed').map((r) => r.lessonId));
  const out: { course: Course; lesson: Lesson }[] = [];
  for (const lang of langs) {
    const courses = COURSES.filter((c) => c.language === lang).sort((a, b) => LEVELS.findIndex(l => l.code === a.level) - LEVELS.findIndex(l => l.code === b.level));
    for (const course of courses) {
      const next = course.lessons.find((l) => !done.has(l.id));
      if (next) {
        out.push({ course, lesson: next });
        if (out.length >= 3) return out;
      }
    }
  }
  // 兜底：随便挑几节
  if (out.length === 0) {
    for (const c of COURSES.slice(0, 3)) {
      out.push({ course: c, lesson: c.lessons[0] });
    }
  }
  return out.slice(0, 3);
}

export function Dashboard() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { records, load, stats, loaded } = useProgressStore();
  const { newlyUnlocked, dismissNew, load: loadAch } = useAchievementStore();

  useEffect(() => {
    if (user) {
      load(user.id);
      loadAch(user.id);
    }
  }, [user, load, loadAch]);

  const s = stats(user?.id ?? '');
  const nextLessons = useMemo(() => pickNextLessons(records, user?.targetLanguages ?? ['en', 'ja', 'ko']), [records, user]);

  if (!user) return null;

  const primaryLang = user.targetLanguages[0] ?? 'en';
  const primaryMeta = LANGUAGE_LIST.find((l) => l.code === primaryLang)!;
  const totalLessons = COURSES.reduce((sum, c) => sum + c.lessons.length, 0);
  const overallPct = totalLessons === 0 ? 0 : (s.completed / totalLessons) * 100;

  return (
    <div className="space-y-6">
      {/* 欢迎横幅 */}
      <Card className="relative overflow-hidden p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full blur-3xl" style={{ background: `${LANG_HEX[primaryLang]}22` }} />
        <div className="relative flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-500">
              {new Date().toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' })}
            </div>
            <h1 className="mt-2 font-display text-3xl font-semibold text-ink-900 sm:text-4xl">
              你好，<span className="text-gradient-amber italic">{user.username}</span>
            </h1>
            <p className="mt-2 text-sm text-ink-600">
              继续你的<span className={LANG_ACCENT_TEXT[primaryLang]} style={{ color: LANG_HEX[primaryLang] }}> {primaryMeta.name} </span>
              之旅，今日推荐 {nextLessons.length} 节课。
            </p>
          </div>
          <div className="flex gap-3">
            <Stat icon={Flame} value={s.streak} label="连续天数" color="#E8826B" />
            <Stat icon={Zap} value={s.xpTotal} label="累计经验" color="#C8956D" />
            <Stat icon={Clock} value={Math.round(s.minutesTotal)} label="学习分钟" color="#7FB069" />
          </div>
        </div>

        {/* 总进度条 */}
        <div className="relative mt-6">
          <div className="flex items-center justify-between text-xs text-ink-500">
            <span>整体学习进度</span>
            <span className="font-semibold text-ink-900">{s.completed} / {totalLessons} 课时 · {Math.round(overallPct)}%</span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-ink-900/[0.08]">
            <div className="h-full rounded-full bg-gradient-to-r from-amber-600 via-amber-500 to-amber-400 transition-all duration-700" style={{ width: `${overallPct}%` }} />
          </div>
        </div>
      </Card>

      {/* 今日计划 */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar size={18} className="text-amber-600" />
            <h2 className="font-display text-xl font-semibold text-ink-900">今日学习计划</h2>
          </div>
          <Link to="/courses" className="text-sm font-semibold text-ink-600 hover:text-amber-600">
            全部课程 →
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {nextLessons.map(({ course, lesson }) => {
            const meta = LESSON_TYPE_META[lesson.type];
            return (
              <Card key={lesson.id} hover className="flex flex-col p-5">
                <div className="flex items-center justify-between">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${LANG_ACCENT_SOFT_BG[course.language]}`} style={{ color: LANG_HEX[course.language] }}>
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: LANG_HEX[course.language] }} />
                    {LANGUAGE_LIST.find(l => l.code === course.language)!.name} · {course.level}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-ink-400">{meta.label}</span>
                </div>
                <h3 className="mt-3 font-display text-lg font-semibold text-ink-900">{lesson.title}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-ink-600">{lesson.description}</p>
                <div className="mt-4 flex items-center justify-between border-t border-ink-900/[0.06] pt-3 text-xs text-ink-500">
                  <span className="inline-flex items-center gap-1"><BookOpen size={12} /> {course.title.split(' · ')[0]}</span>
                  <span className="inline-flex items-center gap-1"><Clock size={12} /> ~{lesson.items.length * 2} 分钟</span>
                </div>
                <Button className="mt-4 w-full" size="sm" onClick={() => navigate(`/learn/${course.id}/${lesson.id}`)}>
                  开始学习 <ArrowRight size={15} />
                </Button>
              </Card>
            );
          })}
        </div>
      </section>

      {/* 热力图 + 进度环 */}
      <section className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <Heatmap />
        </div>
        <div className="lg:col-span-2">
          <ProgressRings />
        </div>
      </section>

      {/* 个性化推荐路径 */}
      <RecommendedPath />

      {/* 成就解锁提示 */}
      <Modal open={!!newlyUnlocked} onClose={dismissNew} closeOnBackdrop={false}>
        {newlyUnlocked && (
          <div className="text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-amber-500/15 text-amber-600">
              <DynamicIcon name={newlyUnlocked.icon} size={28} />
            </div>
            <div className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-amber-600">成就解锁</div>
            <h3 className="mt-1 font-display text-2xl font-semibold text-ink-900">{newlyUnlocked.name}</h3>
            <p className="mt-2 text-sm text-ink-600">{newlyUnlocked.description}</p>
            <Button className="mt-5 w-full" onClick={dismissNew}>太棒了，继续学习</Button>
          </div>
        )}
      </Modal>
    </div>
  );
}

function Stat({ icon: Icon, value, label, color }: { icon: typeof Flame; value: number; label: string; color: string }) {
  return (
    <div className="rounded-xl bg-ink-900/[0.03] px-4 py-3 text-center">
      <Icon size={18} className="mx-auto" style={{ color }} />
      <div className="mt-1 font-display text-xl font-bold text-ink-900 tabular-nums">{value}</div>
      <div className="text-[10px] text-ink-500">{label}</div>
    </div>
  );
}

function RecommendedPath() {
  const user = useAuthStore((s) => s.user);
  const records = useProgressStore((s) => s.records);
  const langs = user?.targetLanguages ?? [];

  // 为每个目标语言生成推荐下一课程
  const recs = langs.map((lang) => {
    const meta = LANGUAGE_LIST.find((l) => l.code === lang)!;
    const placement = user?.placement?.[lang] ?? 'A1';
    const langCourses = COURSES.filter((c) => c.language === lang);
    // 找到第一个还有未完成课时的课程
    const done = new Set(records.filter((r) => r.language === lang && r.status === 'completed').map((r) => r.lessonId));
    const target = langCourses
      .sort((a, b) => LEVELS.findIndex(l => l.code === a.level) - LEVELS.findIndex(l => l.code === b.level))
      .find((c) => c.lessons.some((l) => !done.has(l.id))) ?? langCourses[0];
    const completedInCourse = target ? target.lessons.filter((l) => done.has(l.id)).length : 0;
    return { meta, placement, course: target, completedInCourse };
  }).filter((r) => r.course);

  return (
    <section>
      <div className="mb-3 flex items-center gap-2">
        <Target size={18} className="text-amber-600" />
        <h2 className="font-display text-xl font-semibold text-ink-900">个性化学习路径</h2>
        <span className="rounded-full bg-violet-500/12 px-2 py-0.5 text-[10px] font-semibold text-violet-500">AI 推荐</span>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {recs.map(({ meta, placement, course, completedInCourse }) => {
          const pct = course ? (completedInCourse / course.lessons.length) * 100 : 0;
          return (
            <Card key={meta.code} hover className="p-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: LANG_HEX[meta.code] }} />
                  <span className="font-display text-lg font-semibold" style={{ color: LANG_HEX[meta.code] }}>{meta.nativeName}</span>
                </div>
                <span className="rounded-md bg-ink-900/[0.05] px-2 py-0.5 text-[10px] font-semibold text-ink-600">当前 {placement}</span>
              </div>
              <p className="mt-3 text-xs text-ink-500">推荐下一课程</p>
              <Link to={`/courses/${course.id}`} className="mt-1 block">
                <h3 className="font-display text-base font-semibold text-ink-900 hover:text-amber-600">{course.title}</h3>
                <p className="text-xs text-ink-500">{course.level} · {course.subtitle}</p>
              </Link>
              <div className="mt-3">
                <div className="flex justify-between text-[11px] text-ink-500">
                  <span>已完成 {completedInCourse}/{course.lessons.length}</span>
                  <span>{Math.round(pct)}%</span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-ink-900/[0.08]">
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: LANG_HEX[meta.code] }} />
                </div>
              </div>
              <div className="mt-3 flex items-center gap-1 text-[11px] text-ink-500">
                <TrendingUp size={12} /> 完成后可解锁 {course.level} 进阶内容
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
