import type { LanguageCode } from '@/types';

// Web Speech API 发音封装
let voicesCache: SpeechSynthesisVoice[] = [];

function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      resolve([]);
      return;
    }
    const existing = window.speechSynthesis.getVoices();
    if (existing.length > 0) {
      voicesCache = existing;
      resolve(existing);
      return;
    }
    const handler = () => {
      voicesCache = window.speechSynthesis.getVoices();
      resolve(voicesCache);
    };
    window.speechSynthesis.onvoiceschanged = handler;
    // 兜底
    setTimeout(() => {
      voicesCache = window.speechSynthesis.getVoices();
      resolve(voicesCache);
    }, 300);
  });
}

const LANG_MAP: Record<LanguageCode, string> = {
  en: 'en-US',
  ja: 'ja-JP',
  ko: 'ko-KR',
};

export async function speak(text: string, lang: LanguageCode, rate = 0.9): Promise<void> {
  if (typeof window === 'undefined' || !window.speechSynthesis) {
    return;
  }
  const voices = voicesCache.length > 0 ? voicesCache : await loadVoices();
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = LANG_MAP[lang];
  u.rate = rate;
  const match = voices.find((v) => v.lang === u.lang) ||
    voices.find((v) => v.lang.startsWith(lang));
  if (match) u.voice = match;
  window.speechSynthesis.speak(u);
}

export function stopSpeak(): void {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

// 简易口语评分：基于录入文本与目标文本的字符相似度（模拟）
export function scoreSpeaking(input: string, target: string): number {
  const a = input.trim().toLowerCase();
  const b = target.trim().toLowerCase();
  if (!a || !b) return 0;
  if (a === b) return 100;
  // 编辑距离相似度
  const dist = levenshtein(a, b);
  const maxLen = Math.max(a.length, b.length);
  return Math.round(Math.max(0, (1 - dist / maxLen) * 100));
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}
