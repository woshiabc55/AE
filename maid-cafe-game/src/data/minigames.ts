import type { MiniGame } from '@/types';

export const MINI_GAMES: MiniGame[] = [
  {
    id: 'brew',
    name: '樱花拉花节奏',
    emoji: '☕',
    desc: '跟随节拍点击完成拉花艺术',
    duration: 30,
    baseReward: 50,
    bestKey: 'maidcafe.best.brew',
  },
  {
    id: 'dessert',
    name: '甜点连线',
    emoji: '🍰',
    desc: '连接三个以上同款甜点消除',
    duration: 60,
    baseReward: 80,
    bestKey: 'maidcafe.best.dessert',
  },
  {
    id: 'memory',
    name: '记忆点单',
    emoji: '📝',
    desc: '记住顾客点单并准确复述',
    duration: 45,
    baseReward: 70,
    bestKey: 'maidcafe.best.memory',
  },
  {
    id: 'latte',
    name: '拉花绘画',
    emoji: '🎨',
    desc: '在奶泡上绘制指定图案',
    duration: 40,
    baseReward: 60,
    bestKey: 'maidcafe.best.latte',
  },
];

export function getMiniGame(id: string): MiniGame | undefined {
  return MINI_GAMES.find(g => g.id === id);
}
