import { useState } from 'react';
import { Check, X, ArrowRight, BookOpen } from 'lucide-react';
import { Button } from '@/components/common/Button';
import type { LearnItem } from '@/types';
import { cn } from '@/lib/utils';

interface Props {
  item: LearnItem;
  onResolve: (correct: boolean) => void;
}

export function GrammarModule({ item, onResolve }: Props) {
  const [picked, setPicked] = useState<string | null>(null);
  const resolved = picked !== null;
  const correct = picked === item.answer;
  const options = item.options ?? [item.answer];

  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">语法练习 · 选择正确答案</p>

      <div className="mt-5 rounded-2xl bg-ivory-50 p-6 text-center ring-1 ring-ink-900/[0.06]">
        <p className="font-display text-2xl font-medium leading-relaxed text-ink-900 sm:text-3xl">
          {item.prompt}
        </p>
        <p className="mt-2 text-xs text-ink-400">选出填入空格的正确形式</p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {options.map((opt) => {
          const isCorrect = opt === item.answer;
          const isPicked = picked === opt;
          return (
            <button
              key={opt}
              disabled={resolved}
              onClick={() => setPicked(opt)}
              className={cn(
                'flex items-center justify-between rounded-xl px-5 py-4 text-left font-display text-lg font-semibold transition-all',
                !resolved && 'bg-ivory-50 text-ink-900 ring-1 ring-ink-900/[0.08] hover:ring-ink-900/25 hover:shadow-card',
                resolved && isCorrect && 'bg-mint-500/15 text-mint-500 ring-1 ring-mint-500/30',
                resolved && isPicked && !isCorrect && 'bg-cinnabar-500/15 text-cinnabar-500 ring-1 ring-cinnabar-500/30',
                resolved && !isCorrect && !isPicked && 'bg-ivory-50 text-ink-400 ring-1 ring-ink-900/[0.05] opacity-60',
              )}
            >
              <span>{opt}</span>
              {resolved && isCorrect && <Check size={18} />}
              {resolved && isPicked && !isCorrect && <X size={18} />}
            </button>
          );
        })}
      </div>

      {resolved && (
        <div className="mt-5 animate-fade-up rounded-2xl bg-ink-900/[0.03] p-4">
          <div className="flex items-start gap-2">
            <BookOpen size={16} className="mt-0.5 shrink-0 text-amber-600" />
            <div>
              <p className={cn('text-sm font-semibold', correct ? 'text-mint-500' : 'text-cinnabar-500')}>
                {correct ? '回答正确' : `正确答案：${item.answer}`}
              </p>
              <p className="mt-1 text-sm text-ink-600">{item.explanation ?? item.translation}</p>
            </div>
          </div>
        </div>
      )}

      <div className="mt-5 flex justify-end">
        <Button disabled={!resolved} onClick={() => onResolve(correct)}>
          下一题 <ArrowRight size={16} />
        </Button>
      </div>
    </div>
  );
}
