import { useState } from 'react';
import { Volume2, ArrowRight, Check, Eye, RotateCw } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { speak } from '@/lib/speech';
import type { LanguageCode, LearnItem } from '@/types';
import { cn } from '@/lib/utils';

interface Props {
  item: LearnItem;
  lang: LanguageCode;
  onResolve: (correct: boolean) => void;
}

// 听写：去标点、空格归一比较
function normalize(s: string): string {
  return s.toLowerCase().replace(/[。.，,！!？?、\s]/g, '');
}

export function ListeningModule({ item, lang, onResolve }: Props) {
  const target = item.answer;
  const [input, setInput] = useState('');
  const [phase, setPhase] = useState<'listen' | 'result'>('listen');
  const [revealed, setRevealed] = useState(false);
  const [playCount, setPlayCount] = useState(0);

  const play = () => { speak(target, lang, 0.8); setPlayCount((c) => c + 1); };

  const submit = () => {
    setPhase('result');
  };

  const correct = normalize(input) === normalize(target);

  if (phase === 'listen') {
    return (
      <div className="mx-auto max-w-xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">听力训练 · 听写句子</p>

        <div className="mt-5 rounded-2xl bg-ink-900 p-8">
          <button onClick={play} className="mx-auto flex flex-col items-center gap-2 text-amber-400 hover:text-amber-300">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-amber-500/20">
              <Volume2 size={26} />
            </span>
            <span className="text-sm">{playCount > 0 ? '再听一遍' : '点击播放音频'}</span>
          </button>
          <p className="mt-3 text-xs text-ink-400">已播放 {playCount} 次 · 可重复收听</p>
        </div>

        <p className="mt-5 text-left text-xs text-ink-500">请写下你听到的内容：</p>
        <textarea
          autoFocus
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submit(); }}
          rows={3}
          placeholder="在这里输入听到的句子…"
          className={cn('mt-2 w-full resize-none rounded-xl bg-ivory-50 p-4 text-center font-display text-xl font-medium text-ink-900 ring-1 ring-ink-900/[0.1] placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50', lang === 'ja' ? 'font-jp' : lang === 'ko' ? 'font-kr' : '')}
        />

        <div className="mt-4 flex items-center justify-between">
          <button
            onClick={() => setRevealed(true)}
            className="inline-flex items-center gap-1.5 text-xs text-ink-500 hover:text-amber-600"
          >
            <Eye size={14} /> 看一眼原文
          </button>
          <Button disabled={!input.trim()} onClick={submit}>
            提交 <ArrowRight size={16} />
          </Button>
        </div>

        {revealed && (
          <div className="mt-4 rounded-xl bg-amber-500/10 p-3 text-sm text-amber-600">
            原文：<span className={cn('font-display font-semibold', lang === 'ja' ? 'font-jp' : lang === 'ko' ? 'font-kr' : '')}>{target}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl text-center">
      <div className={cn('mx-auto grid h-16 w-16 place-items-center rounded-2xl', correct ? 'bg-mint-500/15 text-mint-500' : 'bg-cinnabar-500/15 text-cinnabar-500')}>
        {correct ? <Check size={30} /> : <RotateCw size={28} />}
      </div>
      <p className={cn('mt-3 font-display text-2xl font-semibold', correct ? 'text-mint-500' : 'text-cinnabar-500')}>
        {correct ? '完全正确！' : '对照原文再练一次'}
      </p>

      <div className="mt-4 space-y-2 rounded-2xl bg-ivory-50 p-4 text-left ring-1 ring-ink-900/[0.06]">
        <div>
          <span className="text-[11px] text-ink-400">你的听写</span>
          <p className={cn('font-display text-lg text-ink-900', lang === 'ja' ? 'font-jp' : lang === 'ko' ? 'font-kr' : '')}>{input || '—'}</p>
        </div>
        <div className="border-t border-ink-900/[0.06] pt-2">
          <span className="text-[11px] text-ink-400">原文</span>
          <p className={cn('font-display text-lg text-amber-600', lang === 'ja' ? 'font-jp' : lang === 'ko' ? 'font-kr' : '')}>{target}</p>
        </div>
        <div className="border-t border-ink-900/[0.06] pt-2">
          <span className="text-[11px] text-ink-400">中文释义</span>
          <p className="text-sm text-ink-600">{item.translation}</p>
        </div>
      </div>

      <div className="mt-5 flex justify-center gap-3">
        <Button variant="secondary" onClick={() => { setPhase('listen'); setInput(''); setRevealed(false); }}>
          重新听写
        </Button>
        <Button onClick={() => onResolve(correct)}>
          下一题 <ArrowRight size={16} />
        </Button>
      </div>
    </div>
  );
}
