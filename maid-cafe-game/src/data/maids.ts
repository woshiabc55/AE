import type { Maid } from '@/types';

// 4 位初始女仆
export const MAIDS: Maid[] = [
  {
    id: 'sakura',
    name: '小樱',
    nameJp: 'さくら',
    tagline: '元气满满的看板娘，永远带着樱花般的笑容',
    personality: 'deredere',
    baseStats: { service: 4, cooking: 3, social: 5, cute: 5, charm: 4 },
    growth: { service: 3, cooking: 2, social: 4, cute: 4, charm: 3 },
    defaultOutfit: { dress: 'classic-pink', hair: 'twin-ribbon', accessory: 'sakura-pin' },
    voicePitch: 1.3,
    hairColor: '#FFB7C5',
    eyeColor: '#E85278',
    themeColor: '#FFB7C5',
    storyIds: ['sakura-1', 'sakura-2', 'sakura-3', 'sakura-4'],
  },
  {
    id: 'yuki',
    name: '雪乃',
    nameJp: 'ゆきの',
    tagline: '冷静优雅的银发大小姐，话不多但温柔体贴',
    personality: 'kuudere',
    baseStats: { service: 5, cooking: 4, social: 2, cute: 3, charm: 5 },
    growth: { service: 4, cooking: 3, social: 2, cute: 2, charm: 4 },
    defaultOutfit: { dress: 'silver-blue', hair: 'long-straight', accessory: 'snow-tiara' },
    voicePitch: 0.9,
    hairColor: '#E6ECF5',
    eyeColor: '#7BA7D9',
    themeColor: '#A8C8E8',
    storyIds: ['yuki-1', 'yuki-2', 'yuki-3', 'yuki-4'],
  },
  {
    id: 'momo',
    name: '桃华',
    nameJp: 'ももか',
    tagline: '傲娇的甜点师，嘴硬心软的小恶魔',
    personality: 'tsundere',
    baseStats: { service: 3, cooking: 5, social: 3, cute: 4, charm: 4 },
    growth: { service: 2, cooking: 5, social: 3, cute: 3, charm: 3 },
    defaultOutfit: { dress: 'peach-apron', hair: 'side-tail', accessory: 'whisk' },
    voicePitch: 1.15,
    hairColor: '#FFC8A8',
    eyeColor: '#C03A5F',
    themeColor: '#FF8FA8',
    storyIds: ['momo-1', 'momo-2', 'momo-3', 'momo-4'],
  },
  {
    id: 'rin',
    name: '铃音',
    nameJp: 'りんね',
    tagline: '害羞的新人女仆，紧张时会结巴但很努力',
    personality: 'shy',
    baseStats: { service: 3, cooking: 3, social: 3, cute: 5, charm: 3 },
    growth: { service: 3, cooking: 3, social: 3, cute: 5, charm: 4 },
    defaultOutfit: { dress: 'mint-ruffle', hair: 'bob-bangs', accessory: 'bell-collar' },
    voicePitch: 1.4,
    hairColor: '#B5E6D8',
    eyeColor: '#8FD4BF',
    themeColor: '#B5E6D8',
    storyIds: ['rin-1', 'rin-2', 'rin-3', 'rin-4'],
  },
];

export function getMaid(id: string): Maid | undefined {
  return MAIDS.find(m => m.id === id);
}
