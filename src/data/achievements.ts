import type { Achievement } from '@/types';

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-lesson', name: '启程者', description: '完成第一节课',
    icon: 'Sparkles', tier: 'bronze', goal: 1, metric: 'lessonsCompleted',
  },
  {
    id: 'lessons-10', name: '勤学之人', description: '累计完成 10 节课',
    icon: 'BookMarked', tier: 'silver', goal: 10, metric: 'lessonsCompleted',
  },
  {
    id: 'lessons-30', name: '学识积累', description: '累计完成 30 节课',
    icon: 'GraduationCap', tier: 'gold', goal: 30, metric: 'lessonsCompleted',
  },
  {
    id: 'streak-3', name: '三日不辍', description: '连续学习 3 天',
    icon: 'Flame', tier: 'bronze', goal: 3, metric: 'streakDays',
  },
  {
    id: 'streak-7', name: '一周坚守', description: '连续学习 7 天',
    icon: 'Flame', tier: 'silver', goal: 7, metric: 'streakDays',
  },
  {
    id: 'streak-30', name: '月光行者', description: '连续学习 30 天',
    icon: 'Crown', tier: 'gold', goal: 30, metric: 'streakDays',
  },
  {
    id: 'xp-100', name: '初露锋芒', description: '累计获得 100 经验值',
    icon: 'Star', tier: 'bronze', goal: 100, metric: 'xpTotal',
  },
  {
    id: 'xp-500', name: '经验丰盈', description: '累计获得 500 经验值',
    icon: 'Award', tier: 'silver', goal: 500, metric: 'xpTotal',
  },
  {
    id: 'xp-2000', name: '语言大师', description: '累计获得 2000 经验值',
    icon: 'Trophy', tier: 'platinum', goal: 2000, metric: 'xpTotal',
  },
  {
    id: 'lang-2', name: '双修之士', description: '学习 2 种语言',
    icon: 'Languages', tier: 'silver', goal: 2, metric: 'languagesStudied',
  },
  {
    id: 'lang-3', name: '三语通才', description: '学习 3 种语言',
    icon: 'Globe2', tier: 'platinum', goal: 3, metric: 'languagesStudied',
  },
  {
    id: 'min-120', name: '沉浸两小时', description: '累计学习 120 分钟',
    icon: 'Hourglass', tier: 'silver', goal: 120, metric: 'minutesTotal',
  },
];

export const TIER_META: Record<string, { label: string; color: string; ring: string }> = {
  bronze: { label: '铜', color: '#B17C54', ring: 'rgba(177,124,84,0.3)' },
  silver: { label: '银', color: '#9A989F', ring: 'rgba(154,152,159,0.3)' },
  gold: { label: '金', color: '#C8956D', ring: 'rgba(200,149,109,0.4)' },
  platinum: { label: '铂', color: '#8E7CC3', ring: 'rgba(142,124,195,0.4)' },
};
