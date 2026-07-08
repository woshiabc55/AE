import type { LanguageCode, LanguageMeta, CEFRLevel } from '@/types';

export const LANGUAGES: Record<LanguageCode, LanguageMeta> = {
  en: {
    code: 'en',
    name: '英语',
    nativeName: 'English',
    tagline: '连接世界的通用语',
    blurb: '从日常会话到商务表达，系统化提升听说读写，让英语成为你的第二母语。',
    characters: ['Aa', 'Bb', 'Hello', 'World'],
    accent: 'cambridge',
    ttsLang: 'en-US',
  },
  ja: {
    code: 'ja',
    name: '日语',
    nativeName: '日本語',
    tagline: '敬语与美学的语言',
    blurb: '假名、汉字、敬语体系一气呵成，带你走进细腻的日式表达与文化语境。',
    characters: ['あ', 'い', 'こんにちは', '日本'],
    accent: 'cinnabar',
    ttsLang: 'ja-JP',
  },
  ko: {
    code: 'ko',
    name: '韩语',
    nativeName: '한국어',
    tagline: '科学设计的表音文字',
    blurb: '从韩文字母到流利对话，掌握韩剧与 K-pop 背后的语言逻辑与生活表达。',
    characters: ['가', '나', '안녕', '한국'],
    accent: 'indigo',
    ttsLang: 'ko-KR',
  },
};

export const LANGUAGE_LIST: LanguageMeta[] = [LANGUAGES.en, LANGUAGES.ja, LANGUAGES.ko];

export const LEVELS: { code: CEFRLevel; name: string; desc: string }[] = [
  { code: 'A1', name: '入门', desc: '能理解并使用日常用语和基本句型' },
  { code: 'A2', name: '初级', desc: '能进行简单的直接信息交换' },
  { code: 'B1', name: '中级', desc: '能应对旅行、工作等多数场景' },
  { code: 'B2', name: '中高级', desc: '能与母语者流畅自然地交流' },
  { code: 'C1', name: '高级', desc: '能灵活有效地运用语言' },
  { code: 'C2', name: '精通', desc: '毫不费力地理解几乎所有内容' },
];

export const LESSON_TYPE_META: Record<
  'vocabulary' | 'grammar' | 'speaking' | 'listening',
  { label: string; icon: string; color: string; desc: string }
> = {
  vocabulary: { label: '单词记忆', icon: 'BookOpen', color: 'cambridge', desc: '卡片翻面与拼写巩固词汇' },
  grammar: { label: '语法练习', icon: 'ScrollText', color: 'amber', desc: '选择填空与例句解析' },
  speaking: { label: '口语跟读', icon: 'Mic', color: 'coral', desc: '录音跟读与发音评分' },
  listening: { label: '听力训练', icon: 'Headphones', color: 'mint', desc: '听写输入与原文对照' },
};
