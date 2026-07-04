import type { Customer, Recipe } from '@/types';
import { RECIPES } from './recipes';

const CUSTOMER_NAMES = [
  '佐藤先生', '田中太太', '铃木同学', '高桥老师', '渡边小姐',
  '伊藤君', '山本先生', '中村太太', '小林同学', '加藤先生',
  '吉田小姐', '山田太太', '松本君', '井上同学', '木村小姐',
];

const CUSTOMER_AVATARS = ['🧑', '👩', '👨', '👵', '👴', '🧓', '👱‍♀️', '👨‍🦰', '👩‍🦰', '🧑‍🎓'];

const MODIFIERS = ['加糖', '去冰', '少冰', '温热', '加奶', '不加奶', '加肉桂', '加奶油'];

let counter = 0;

export function generateCustomer(unlockedRecipes: Recipe[] = RECIPES): Customer {
  counter += 1;
  const name = CUSTOMER_NAMES[Math.floor(Math.random() * CUSTOMER_NAMES.length)];
  const avatar = CUSTOMER_AVATARS[Math.floor(Math.random() * CUSTOMER_AVATARS.length)];
  const recipe = unlockedRecipes[Math.floor(Math.random() * unlockedRecipes.length)];
  const modCount = Math.floor(Math.random() * 3);
  const mods: string[] = [];
  for (let i = 0; i < modCount; i += 1) {
    const m = MODIFIERS[Math.floor(Math.random() * MODIFIERS.length)];
    if (!mods.includes(m)) mods.push(m);
  }
  return {
    id: `c-${Date.now()}-${counter}`,
    name,
    avatar,
    patience: 18 + Math.floor(Math.random() * 8),
    orderRecipeId: recipe.id,
    modifiers: mods,
    tipMultiplier: 0.8 + Math.random() * 0.6,
  };
}

export function generateCustomerBatch(count: number, unlockedRecipes: Recipe[] = RECIPES): Customer[] {
  return Array.from({ length: count }, () => generateCustomer(unlockedRecipes));
}
