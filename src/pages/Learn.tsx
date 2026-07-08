import { useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, X, Flame, CheckCircle2, Trophy, ArrowRight } from 'lucide-react';
import { getLesson } from '@/data/courses';
import { LANGUAGE_LIST, LESSON_TYPE_META } from '@/data/languages';
import { LANG_HEX } from '@/lib/langStyles';
import { useAuthStore } from '@/store/useAuthStore';
import { useProgressStore } from '@/store/useProgressStore';
import { useAchievementStore } from '@/store/useAchievementStore';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { ProgressBar } from '@/components/common/ProgressBar';
import { Modal } from '@/components/common/Modal';
import { DynamicIcon } from '@/components/common/DynamicIcon';
import { VocabularyModule } from '@/components/learn/VocabularyModule';
import { GrammarModule } from '@/components/learn/GrammarModule';
import { SpeakingModule } from '@/components/learn/SpeakingModule';
import { ListeningModule } from '@/components/learn/ListeningModule';
import { clamp } from '@/lib/utils';
import { languagesStudied } from '@/db/progressRepo';
import type { Achievement } from '@/types';

export function Learn() {
  const { courseId, lessonId } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { completeLesson, stats } = useProgressStore();
  const { checkAndUnlock, dismissNew } = useAchievementStore();

  const data = useMemo(() => getLesson(courseId ?? '', lessonId ?? ''), [courseId, lessonId]);

  const [idx, setIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [finished, setFinished] = useState(false);
  const [summary, setSummary] = useState<{ accuracy: number; xp: number; minutes: number } | null>(null);
  const [newAch, setNewAch] = useState<Achievement | null>(null);

  if (!data) {
    return (
      <div className="grid place-items-center py-20 text-center">
        <p className="text-ink-500">课时不存在</p>
        <Link to="/courses" className="mt-3 text-amber-600 hover:underline">返回课程中心</Link>
      </div>
    );
  }

  const { course, lesson } = data;
  const langMeta = LANGUAGE_LIST.find((l) => l.code === course.language)!;
  const meta = LESSON_TYPE_META[lesson.type];
  const total = lesson.items.length;
  const current = lesson.items[idx];
  const progress = (idx / total) * 100;

  const handleResolve = async (correct: boolean) => {
    const newCorrect = correctCount + (correct ? 1 : 0);
    const newCombo = correct ? combo + 1 : 0;
    setCorrectCount(newCorrect);
    setCombo(newCombo);
    setMaxCombo((m) => Math.max(m, newCombo));

    if (idx + 1 < total) {
      setIdx(idx + 1);
    } else {
      // 完成
      const accuracy = Math.round((newCorrect / total) * 100);
      const xp = Math.round(10 * total + (accuracy / 100) * 20 + maxCombo * 2);
      const minutes = clamp(total * 2, 5, 60);
      setSummary({ accuracy, xp, minutes });
      setFinished(true);

      if (user) {
        await completeLesson(
          user.id,
          { id: lesson.id, courseId: course.id, language: course.language },
          accuracy,
          xp,
          minutes,
        );
        const st = stats(user.id);
        const newly = await checkAndUnlock(user.id, {
          lessonsCompleted: st.completed,
          streakDays: st.streak,
          xpTotal: st.xpTotal,
          languagesStudied: await languagesStudied(user.id),
          minutesTotal: st.minutesTotal,
        });
        if (newly.length > 0) setNewAch(newly[0]);
      }
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] -mt-6 lg:-mt-6">
      {/* 工作台顶栏 */}
      <div className="sticky top-16 z-30 -mx-4 mb-6 border-b border-ink-900/[0.07] bg-ivory-100/90 px-4 py-3 backdrop-blur-md sm:-mx-6 lg:-mx-10 lg:px-10">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(`/courses/${course.id}`)}
            className="inline-flex items-center gap-1 text-sm text-ink-500 hover:text-ink-900"
          >
            <ArrowLeft size={16} /> <span className="hidden sm:inline">返回课程</span>
          </button>
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className="hidden shrink-0 items-center gap-1.5 text-xs font-semibold sm:flex" style={{ color: LANG_HEX[course.language] }}>
              <span className="h-2 w-2 rounded-full" style={{ background: LANG_HEX[course.language] }} />
              {langMeta.name} · {course.level}
            </span>
            <div className="flex-1">
              <div className="flex justify-between text-[11px] text-ink-500">
                <span className="truncate font-medium text-ink-700">{meta.label} · {lesson.title}</span>
                <span className="shrink-0">{idx + (finished ? 0 : 1)} / {total}</span>
              </div>
              <ProgressBar className="mt-1" value={finished ? 100 : progress + (100 / total)} />
            </div>
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-coral-500/10 px-2.5 py-1 text-xs font-bold text-coral-500">
            <Flame size={13} /> <span className="tabular-nums">{combo}</span>
          </div>
          <button
            onClick={() => navigate(`/courses/${course.id}`)}
            className="grid h-8 w-8 place-items-center rounded-full text-ink-400 hover:bg-ink-900/[0.06] hover:text-ink-700"
            aria-label="退出"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* 内容区 */}
      {!finished ? (
        <div className="py-6 lg:py-10">
          {lesson.type === 'vocabulary' && (
            <VocabularyModule key={current.id} item={current} lang={course.language} onResolve={handleResolve} />
          )}
          {lesson.type === 'grammar' && (
            <GrammarModule key={current.id} item={current} onResolve={handleResolve} />
          )}
          {lesson.type === 'speaking' && (
            <SpeakingModule key={current.id} item={current} lang={course.language} onResolve={handleResolve} />
          )}
          {lesson.type === 'listening' && (
            <ListeningModule key={current.id} item={current} lang={course.language} onResolve={handleResolve} />
          )}
        </div>
      ) : (
        <CompletedView
          summary={summary!}
          lessonTitle={lesson.title}
          hasNext={!!course.lessons.find((l) => l.order === lesson.order + 1)}
          onBack={() => navigate(`/courses/${course.id}`)}
          onNext={() => {
            const next = course.lessons.find((l) => l.order === lesson.order + 1);
            if (next) {
              setIdx(0); setCorrectCount(0); setCombo(0); setMaxCombo(0); setFinished(false); setSummary(null);
              navigate(`/learn/${course.id}/${next.id}`, { replace: true });
            } else {
              navigate(`/courses/${course.id}`);
            }
          }}
        />
      )}

      {/* 成就解锁弹窗 */}
      <Modal open={!!newAch} onClose={() => { setNewAch(null); dismissNew(); }}>
        {newAch && (
          <div className="text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-amber-500/15 text-amber-600">
              <DynamicIcon name={newAch.icon} size={28} />
            </div>
            <div className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-amber-600">新成就解锁</div>
            <h3 className="mt-1 font-display text-2xl font-semibold text-ink-900">{newAch.name}</h3>
            <p className="mt-2 text-sm text-ink-600">{newAch.description}</p>
            <Button className="mt-5 w-full" onClick={() => { setNewAch(null); dismissNew(); }}>收下徽章</Button>
          </div>
        )}
      </Modal>
    </div>
  );
}

function CompletedView({
  summary, lessonTitle, hasNext, onBack, onNext,
}: {
  summary: { accuracy: number; xp: number; minutes: number };
  lessonTitle: string;
  hasNext: boolean;
  onBack: () => void;
  onNext: () => void;
}) {
  return (
    <div className="mx-auto max-w-xl py-6 text-center">
      <div className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-amber-500/15 text-amber-600 animate-pop">
        <Trophy size={40} />
      </div>
      <h2 className="mt-4 font-display text-3xl font-semibold text-ink-900">课时完成！</h2>
      <p className="mt-1 text-sm text-ink-600">{lessonTitle}</p>

      <div className="mt-6 grid grid-cols-3 gap-3">
        <Card className="p-4">
          <div className="font-display text-3xl font-bold text-ink-900">{summary.accuracy}<span className="text-base">%</span></div>
          <div className="text-[11px] text-ink-500">正确率</div>
        </Card>
        <Card className="p-4">
          <div className="font-display text-3xl font-bold text-amber-600">+{summary.xp}</div>
          <div className="text-[11px] text-ink-500">获得经验</div>
        </Card>
        <Card className="p-4">
          <div className="font-display text-3xl font-bold text-mint-500">{summary.minutes}</div>
          <div className="text-[11px] text-ink-500">学习分钟</div>
        </Card>
      </div>

      <div className="mt-6 flex justify-center gap-3">
        <Button variant="secondary" onClick={onBack}>
          返回课程
        </Button>
        <Button onClick={onNext}>
          {hasNext ? '下一课时' : '完成全部'} <ArrowRight size={16} />
        </Button>
      </div>
    </div>
  );
}
