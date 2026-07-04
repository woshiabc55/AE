import type { Decoration } from '@/types';

// 店铺装饰
export const DECORATIONS: Decoration[] = [
  { id: 'wood-table', name: '原木方桌', emoji: '🪑', category: 'table', ambience: 5, cost: 0, desc: '基础款原木桌椅' },
  { id: 'velvet-chair', name: '丝绒软椅', emoji: '🛋️', category: 'table', ambience: 12, cost: 200, desc: '柔软丝绒软包椅' },
  { id: 'royal-table', name: '皇室圆桌', emoji: '🍽️', category: 'table', ambience: 25, cost: 600, desc: '雕花皇室圆桌' },
  { id: 'sakura-wallpaper', name: '樱花壁纸', emoji: '🌸', category: 'wall', ambience: 10, cost: 0, desc: '默认樱花图案壁纸' },
  { id: 'star-wallpaper', name: '星空壁纸', emoji: '✨', category: 'wall', ambience: 20, cost: 350, desc: '夜晚星空图案壁纸' },
  { id: 'festival-lantern', name: '祭典灯笼', emoji: '🏮', category: 'wall', ambience: 30, cost: 800, desc: '日式祭典红灯笼' },
  { id: 'oak-floor', name: '橡木地板', emoji: '🟫', category: 'floor', ambience: 8, cost: 0, desc: '温暖橡木地板' },
  { id: 'marble-floor', name: '云纹大理石', emoji: '⬜', category: 'floor', ambience: 22, cost: 500, desc: '高级云纹大理石' },
  { id: 'chandelier', name: '水晶吊灯', emoji: '💡', category: 'accent', ambience: 18, cost: 400, desc: '璀璨水晶吊灯' },
  { id: 'piano', name: '三角钢琴', emoji: '🎹', category: 'accent', ambience: 35, cost: 1000, desc: '现场演奏三角钢琴' },
  { id: 'aquarium', name: '观赏水族箱', emoji: '🐠', category: 'accent', ambience: 28, cost: 700, desc: '梦幻水族箱' },
  { id: 'fireplace', name: '壁炉', emoji: '🔥', category: 'accent', ambience: 25, cost: 600, desc: '温暖古典壁炉' },
];

export function getDecoration(id: string): Decoration | undefined {
  return DECORATIONS.find(d => d.id === id);
}
