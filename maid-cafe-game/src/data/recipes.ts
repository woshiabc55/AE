import type { Recipe } from '@/types';

// 12 道菜品
export const RECIPES: Recipe[] = [
  // 咖啡类
  { id: 'latte', name: '樱花拿铁', emoji: '☕', category: 'coffee', price: 28, cookTime: 8, unlockCost: 0, desc: '招牌咖啡，撒有樱花花瓣粉' },
  { id: 'espresso', name: '意式浓缩', emoji: '☕', category: 'coffee', price: 18, cookTime: 4, unlockCost: 0, desc: '醇厚浓郁的双份浓缩' },
  { id: 'cappuccino', name: '卡布奇诺', emoji: '☕', category: 'coffee', price: 24, cookTime: 6, unlockCost: 0, desc: '绵密奶泡与肉桂粉' },
  { id: 'mocha', name: '摩卡可可', emoji: '☕', category: 'coffee', price: 30, cookTime: 7, unlockCost: 200, desc: '巧克力与浓缩的甜蜜邂逅' },
  // 茶类
  { id: 'sakura-tea', name: '樱花煎茶', emoji: '🍵', category: 'tea', price: 22, cookTime: 5, unlockCost: 0, desc: '春日限定的樱花香煎茶' },
  { id: 'berry-tea', name: '莓果花茶', emoji: '🫖', category: 'tea', price: 26, cookTime: 5, unlockCost: 150, desc: '缤纷莓果的酸甜花茶' },
  { id: 'matcha', name: '抹茶拿铁', emoji: '🍵', category: 'tea', price: 28, cookTime: 7, unlockCost: 300, desc: '宇治抹茶与温牛奶' },
  // 甜点
  { id: 'castella', name: '蜂蜜长崎蛋糕', emoji: '🍰', category: 'dessert', price: 32, cookTime: 6, unlockCost: 0, desc: '绵软湿润的蜂蜜蛋糕' },
  { id: 'parfait', name: '草莓芭菲', emoji: '🍨', category: 'dessert', price: 38, cookTime: 8, unlockCost: 250, desc: '层层叠加的草莓天堂' },
  { id: 'taiyaki', name: '鲷鱼烧', emoji: '🐟', category: 'dessert', price: 20, cookTime: 5, unlockCost: 0, desc: '热腾腾的红豆鲷鱼烧' },
  // 主食
  { id: 'sandwich', name: '三明治拼盘', emoji: '🥪', category: 'meal', price: 35, cookTime: 7, unlockCost: 0, desc: '缤纷蔬菜三明治组合' },
  { id: 'pancake', name: '云朵松饼', emoji: '🥞', category: 'meal', price: 42, cookTime: 9, unlockCost: 400, desc: '入口即化的 soufflé 松饼' },
];

export function getRecipe(id: string): Recipe | undefined {
  return RECIPES.find(r => r.id === id);
}
