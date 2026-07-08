import { useEffect, useRef, useState } from 'react';
import { Volume2, Mic, ArrowRight, Check, RotateCw } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { speak, scoreSpeaking } from '@/lib/speech';
import type { LanguageCode, LearnItem } from '@/types';
import { cn } from '@/lib/utils';

interface Props {
  item: LearnItem;
  lang: LanguageCode;
  onResolve: (correct: boolean) => void;
}

// 简易音量波形（基于随机抖动模拟）
function useFakeWave(active: boolean) {
  const [bars, setBars] = useState<number[]>(new Array(24).fill(0));
  useEffect(() => {
    if (!active) {
      setBars(new Array(24).fill(0));
      return;
    }
    const t = setInterval(() => {
      setBars(Array.from({ length: 24 }, () => Math.random()));
    }, 90);
    return () => clearInterval(t);
  }, [active]);
  return bars;
}

export function SpeakingModule({ item, lang, onResolve }: Props) {
  const target = item.answer;
  const [phase, setPhase] = useState<'listen' | 'record' | 'result'>('listen');
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [score, setScore] = useState<number | null>(null);
  const recRef = useRef<any>(null);
  const wave = useFakeWave(recording);

  const play = () => speak(target, lang, 0.85);

  const startRecord = () => {
    setTranscript('');
    setScore(null);
    // 尝试使用 Web Speech Recognition
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SR) {
      try {
        const rec = new SR();
        rec.lang = lang === 'en' ? 'en-US' : lang === 'ja' ? 'ja-JP' : 'ko-KR';
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        rec.onstart = () => setRecording(true);
        rec.onerror = () => { setRecording(false); setTranscript(''); };
        rec.onend = () => setRecording(false);
        rec.onresult = (e: any) => {
          const text = e.results[0]?.[0]?.transcript ?? '';
          setTranscript(text);
          finish(text);
        };
        recRef.current = rec;
        rec.start();
        return;
      } catch {
        // 降级到手动输入
      }
    }
    // 降级：模拟录音，提示用户可手动输入
    setRecording(true);
    setTimeout(() => {
      setRecording(false);
      setPhase('result');
      setScore(null);
    }, 2000);
  };

  const stopRecord = () => {
    if (recRef.current) {
      try { recRef.current.stop(); } catch { /* noop */ }
    }
    setRecording(false);
  };

  const finish = (text: string) => {
    const sc = scoreSpeaking(text, target);
    setScore(sc);
    setPhase('result');
  };

  const manualSubmit = (text: string) => {
    setTranscript(text);
    finish(text);
  };

  if (phase === 'listen') {
    return (
      <div className="mx-auto max-w-xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">口语跟读 · 先听标准发音</p>
        <div className="mt-5 rounded-2xl bg-ink-900 p-8 text-ivory-100">
          <button onClick={play} className="mx-auto flex items-center gap-2 text-amber-400 hover:text-amber-300">
            <Volume2 size={20} /> 播放标准发音
          </button>
          <p className={cn('mt-4 font-display text-3xl font-semibold', lang === 'ja' ? 'font-jp' : lang === 'ko' ? 'font-kr' : '')}>
            {target}
          </p>
          <p className="mt-2 text-sm text-ink-300">{item.translation}</p>
        </div>
        <Button className="mt-6" onClick={() => setPhase('record')}>
          我听清楚了，开始跟读 <ArrowRight size={16} />
        </Button>
      </div>
    );
  }

  if (phase === 'record') {
    return (
      <div className="mx-auto max-w-xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">大声跟读这句话</p>
        <p className={cn('mt-3 font-display text-2xl font-semibold text-ink-900', lang === 'ja' ? 'font-jp' : lang === 'ko' ? 'font-kr' : '')}>{target}</p>

        {/* 波形 */}
        <div className="mt-8 flex h-20 items-center justify-center gap-1">
          {wave.map((v, i) => (
            <span
              key={i}
              className="w-1.5 rounded-full bg-coral-500 transition-all duration-100"
              style={{ height: `${Math.max(4, v * 64)}px`, opacity: recording ? 1 : 0.2 }}
            />
          ))}
        </div>

        {recording ? (
          <Button variant="danger" className="mt-6" onClick={stopRecord}>
            <span className="rec-dot h-2 w-2 rounded-full bg-white" /> 停止录音
          </Button>
        ) : (
          <Button className="mt-6" onClick={startRecord}>
            <Mic size={16} /> 点击开始录音
          </Button>
        )}

        {/* 手动输入兜底 */}
        <div className="mt-6 rounded-xl bg-ivory-50 p-3 text-left ring-1 ring-ink-900/[0.06]">
          <p className="text-[11px] text-ink-500">若浏览器不支持语音识别，可手动输入你跟读的内容：</p>
          <ManualInput lang={lang} onSubmit={manualSubmit} />
        </div>
      </div>
    );
  }

  // result
  const correct = (score ?? 0) >= 70;
  return (
    <div className="mx-auto max-w-xl text-center">
      <div className={cn('mx-auto grid h-16 w-16 place-items-center rounded-2xl', correct ? 'bg-mint-500/15 text-mint-500' : 'bg-cinnabar-500/15 text-cinnabar-500')}>
        {correct ? <Check size={30} /> : <RotateCw size={28} />}
      </div>
      <p className={cn('mt-3 font-display text-2xl font-semibold', correct ? 'text-mint-500' : 'text-cinnabar-500')}>
        {score !== null ? `发音评分 ${score} 分` : '未识别到语音'}
      </p>
      <div className="mt-4 space-y-2 rounded-2xl bg-ivory-50 p-4 text-left ring-1 ring-ink-900/[0.06]">
        <div>
          <span className="text-[11px] text-ink-400">你的发音</span>
          <p className={cn('font-display text-lg text-ink-900', lang === 'ja' ? 'font-jp' : lang === 'ko' ? 'font-kr' : '')}>{transcript || '—'}</p>
        </div>
        <div className="border-t border-ink-900/[0.06] pt-2">
          <span className="text-[11px] text-ink-400">标准原文</span>
          <p className={cn('font-display text-lg text-amber-600', lang === 'ja' ? 'font-jp' : lang === 'ko' ? 'font-kr' : '')}>{target}</p>
        </div>
      </div>
      <div className="mt-5 flex justify-center gap-3">
        <Button variant="secondary" onClick={() => { setPhase('listen'); setScore(null); setTranscript(''); }}>
          再读一次
        </Button>
        <Button onClick={() => onResolve(correct)}>
          下一题 <ArrowRight size={16} />
        </Button>
      </div>
    </div>
  );
}

function ManualInput({ lang, onSubmit }: { lang: LanguageCode; onSubmit: (text: string) => void }) {
  const [v, setV] = useState('');
  return (
    <div className="mt-1.5 flex gap-2">
      <input
        value={v}
        onChange={(e) => setV(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && v.trim()) onSubmit(v); }}
        placeholder="输入你跟读的内容…"
        className={cn('h-10 flex-1 rounded-lg bg-white px-3 text-sm text-ink-900 ring-1 ring-ink-900/[0.08] focus:outline-none focus:ring-2 focus:ring-amber-500/40', lang === 'ja' ? 'font-jp' : lang === 'ko' ? 'font-kr' : '')}
      />
      <Button size="sm" disabled={!v.trim()} onClick={() => onSubmit(v)}>评分</Button>
    </div>
  );
}
