import type { LanguageCode } from '@/types';

// 语言主题色映射，便于动态类名拼接
export const LANG_ACCENT_BG: Record<LanguageCode, string> = {
  en: 'bg-cambridge-500',
  ja: 'bg-cinnabar-500',
  ko: 'bg-indigo-500',
};

export const LANG_ACCENT_TEXT: Record<LanguageCode, string> = {
  en: 'text-cambridge-500',
  ja: 'text-cinnabar-500',
  ko: 'text-indigo-500',
};

export const LANG_ACCENT_SOFT_BG: Record<LanguageCode, string> = {
  en: 'bg-cambridge-500/10',
  ja: 'bg-cinnabar-500/10',
  ko: 'bg-indigo-500/10',
};

export const LANG_ACCENT_DOT: Record<LanguageCode, string> = {
  en: 'bg-cambridge-500',
  ja: 'bg-cinnabar-500',
  ko: 'bg-indigo-500',
};

export const LANG_HEX: Record<LanguageCode, string> = {
  en: '#2C4A7C',
  ja: '#C5483F',
  ko: '#3D5A80',
};
