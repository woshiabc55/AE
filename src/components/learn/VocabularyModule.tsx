import { useState } from 'react';
import { Volume2, RotateCw, Check, ArrowRight } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { speak } from '@/lib/speech';
import type { LanguageCode, LearnItem } from '@/types';
import { cn } from '@/lib/utils';

interface Props {
  item: LearnItem;
  lang: LanguageCode;
  onResolve: (correct: boolean) => void;
}

// 单词记忆：先翻面学习，再拼写测试
export function VocabularyModule({ item, lang, onResolve }: Props) {
  const [phase, setPhase] = useState<'learn' | 'spell' | 'done'>('learn');
  const [flipped, setFlipped] = useState(false);
  const [input, setInput] = useState('');
  const [correct, setCorrect] = useState<boolean | null>(null);

  const play = () => speak(item.answer, lang);

  const check = () => {
    const ok = input.trim().toLowerCase() === item.answer.toLowerCase();
    setCorrect(ok);
    setPhase('done');
  };

  if (phase === 'learn') {
    return (
      <div className="mx-auto max-w-xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">学习卡片 · 点击翻面</p>
        <button
          onClick={() => { setFlipped(!flipped); if (!flipped) play(); }}
          className="mt-5 relative h-56 w-full [perspective:1200px]"
        >
          <div
            className={cn('relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d]', flipped && '[transform:rotateY(180deg)]')}
          >
            {/* 正面：中文释义 */}
            <div className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl bg-ivory-50 shadow-card ring-1 ring-ink-900/[0.06] [backface-visibility:hidden]">
              <span className="text-xs text-ink-400">中文释义</span>
              <span className="mt-3 font-display text-4xl font-semibold text-ink-900">{item.translation}</span>
              <span className="mt-4 inline-flex items-center gap-1 text-xs text-ink-400"><RotateCw size={12} /> 点击翻面</span>
            </div>
            {/* 背面：单词 */}
            <div className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl bg-ink-900 text-ivory-100 shadow-card [transform:rotateY(180deg)] [backface-visibility:hidden]">
              <span className={cn('font-display text-5xl font-bold text-amber-400', lang === 'ja' ? 'font-jp' : lang === 'ko' ? 'font-kr' : '')}>{item.answer}</span>
              <span className="mt-3 text-sm text-ink-300">{item.explanation ?? item.translation}</span>
              <button
                onClick={(e) => { e.stopPropagation(); play(); }}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs text-ivory-100 hover:bg-white/20"
              >
                <Volume2 size={14} /> 发音
              </button>
            </div>
          </div>
        </button>
        <Button className="mt-6" onClick={() => setPhase('spell')}>
          我记住了，开始拼写 <ArrowRight size={16} />
        </Button>
      </div>
    );
  }

  if (phase === 'spell') {
    return (
      <div className="mx-auto max-w-xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">拼写测试</p>
        <p className="mt-4 font-display text-3xl font-semibold text-ink-900">{item.translation}</p>
        <p className="mt-1 text-sm text-ink-500">{item.explanation}</p>
        <div className="mt-6 flex items-center gap-2.5 rounded-xl bg-ivory-50 px-4 ring-1 ring-ink-900/[0.1] focus-within:ring-2 focus-within:ring-amber-500/50">
          <input
            autoFocus
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && input.trim()) check(); }}
            placeholder={`输入 ${lang === 'en' ? '单词' : '原文'}...`}
            className={cn('h-14 flex-1 bg-transparent text-center font-display text-2xl font-semibold text-ink-900 placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:text-ink-400 focus:outline-none', lang === 'ja' ? 'font-jp' : lang === 'ko' ? 'font-kr' : '')}
          />
          <button onClick={play} className="grid h-9 w-9 place-items-center rounded-full text-ink-400 hover:bg-ink-900/[0.05] hover:text-ink-700">
            <Volume2 size={18} />
          </button>
        </div>
        <Button className="mt-5" disabled={!input.trim()} onClick={check}>
          提交答案
        </Button>
      </div>
    );
  }

  // done
  return (
    <div className="mx-auto max-w-xl text-center">
      <div className={cn('mx-auto grid h-16 w-16 place-items-center rounded-2xl', correct ? 'bg-mint-500/15 text-mint-500' : 'bg-cinnabar-500/15 text-cinnabar-500')}>
        {correct ? <Check size={30} /> : <RotateCw size={28} />}
      </div>
      <p className={cn('mt-3 font-display text-2xl font-semibold', correct ? 'text-mint-500' : 'text-cinnabar-500')}>
        {correct ? '拼写正确！' : '再接再厉'}
      </p>
      <div className="mt-4 rounded-2xl bg-ivory-50 p-4 ring-1 ring-ink-900/[0.06]">
        <span className={cn('font-display text-2xl font-bold text-ink-900', lang === 'ja' ? 'font-jp' : lang === 'ko' ? 'font-kr' : '')}>{item.answer}</span>
        <p className="mt-1 text-sm text-ink-600">{item.translation}</p>
      </div>
      <Button className="mt-5" onClick={() => onResolve(correct ?? false)}>
        下一题 <ArrowRight size={16} />
      </Button>
    </div>
  );
}
