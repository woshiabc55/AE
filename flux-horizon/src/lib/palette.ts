import type { ChapterDef } from '../types';

export const TOTAL_DURATION = 1800;

export const CHAPTERS: ChapterDef[] = [
  { id: 'genesis', name: '源起', nameEn: 'Genesis', start: 0, end: 120, color: '#ff4d00' },
  { id: 'pulse', name: '脉动', nameEn: 'Pulse', start: 120, end: 300, color: '#00d2ff' },
  { id: 'fission', name: '裂解', nameEn: 'Fission', start: 300, end: 540, color: '#bd00ff' },
  { id: 'tides', name: '潮汐', nameEn: 'Tides', start: 540, end: 840, color: '#00ffb3' },
  { id: 'crystallization', name: '结晶', nameEn: 'Crystallization', start: 840, end: 1200, color: '#ffe600' },
  { id: 'dissolution', name: '消融', nameEn: 'Dissolution', start: 1200, end: 1560, color: '#ff5e98' },
  { id: 'return', name: '归零', nameEn: 'Return to Zero', start: 1560, end: 1800, color: '#ffffff' },
];

export const CROSSFADE = 10;

export function formatTime(seconds: number): string {
  const clamped = Math.max(0, Math.min(seconds, TOTAL_DURATION));
  const m = Math.floor(clamped / 60);
  const s = Math.floor(clamped % 60);
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export function getChapterAt(time: number): ChapterDef {
  for (const chapter of CHAPTERS) {
    if (time < chapter.end) return chapter;
  }
  return CHAPTERS[CHAPTERS.length - 1];
}

export function getPreviousChapter(chapter: ChapterDef): ChapterDef | null {
  const idx = CHAPTERS.findIndex((c) => c.id === chapter.id);
  return idx > 0 ? CHAPTERS[idx - 1] : null;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const bigint = parseInt(clean, 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255,
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
}

export function lerpColor(a: string, b: string, t: number): string {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return rgbToHex(
    ca.r + (cb.r - ca.r) * t,
    ca.g + (cb.g - ca.g) * t,
    ca.b + (cb.b - ca.b) * t
  );
}

export function alphaColor(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
