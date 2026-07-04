import type { OutfitItem } from '@/types';

// 换装部件
export const OUTFITS: OutfitItem[] = [
  // 服装
  { id: 'classic-pink', slot: 'dress', name: '经典粉色女仆装', rarity: 'common', color: '#FFB7C5', accent: '#FFFCFD', desc: '樱见咖啡厅的标准制服', cost: 0 },
  { id: 'silver-blue', slot: 'dress', name: '银蓝礼女装', rarity: 'rare', color: '#A8C8E8', accent: '#E6ECF5', desc: '大小姐风的优雅款', cost: 0 },
  { id: 'peach-apron', slot: 'dress', name: '蜜桃围裙', rarity: 'common', color: '#FFC8A8', accent: '#FF8FA8', desc: '甜点师专用围裙', cost: 0 },
  { id: 'mint-ruffle', slot: 'dress', name: '薄荷荷叶边', rarity: 'common', color: '#B5E6D8', accent: '#FFFCFD', desc: '清新薄荷色褶裙', cost: 0 },
  { id: 'sakura-festival', slot: 'dress', name: '樱花祭和服', rarity: 'epic', color: '#FF8FA8', accent: '#F4C95D', desc: '春日祭典限定和服', cost: 800 },
  { id: 'gothic-loli', slot: 'dress', name: '哥特萝莉装', rarity: 'epic', color: '#5C1B2E', accent: '#C8A2C8', desc: '暗黑哥特风女仆装', cost: 1000 },
  { id: 'strawberry-bunny', slot: 'dress', name: '草莓兔女郎', rarity: 'rare', color: '#FF6B8E', accent: '#FFFCFD', desc: '可爱草莓兔耳款', cost: 500 },
  // 头饰/发型
  { id: 'twin-ribbon', slot: 'hair', name: '双马尾缎带', rarity: 'common', color: '#FF6B8E', accent: '#FFFCFD', desc: '粉色双马尾丝带', cost: 0 },
  { id: 'long-straight', slot: 'hair', name: '银色长直发', rarity: 'common', color: '#E6ECF5', accent: '#7BA7D9', desc: '瀑布般银色长直发', cost: 0 },
  { id: 'side-tail', slot: 'hair', name: '侧马尾', rarity: 'common', color: '#FFC8A8', accent: '#C03A5F', desc: '俏皮侧马尾', cost: 0 },
  { id: 'bob-bangs', slot: 'hair', name: '齐刘海短波波', rarity: 'common', color: '#B5E6D8', accent: '#FFFCFD', desc: '乖巧短发波波头', cost: 0 },
  { id: 'flower-crown', slot: 'hair', name: '花冠头饰', rarity: 'rare', color: '#FFB7C5', accent: '#F4C95D', desc: '樱花编织花冠', cost: 300 },
  // 配件
  { id: 'sakura-pin', slot: 'accessory', name: '樱花胸针', rarity: 'common', color: '#FFB7C5', accent: '#F4C95D', desc: '胸前小樱花', cost: 0 },
  { id: 'snow-tiara', slot: 'accessory', name: '雪花头冠', rarity: 'rare', color: '#A8C8E8', accent: '#FFFCFD', desc: '冰晶雪花头冠', cost: 0 },
  { id: 'whisk', slot: 'accessory', name: '甜点师打蛋器', rarity: 'common', color: '#C03A5F', accent: '#FFFCFD', desc: '专业甜点师配件', cost: 0 },
  { id: 'bell-collar', slot: 'accessory', name: '铃铛颈圈', rarity: 'common', color: '#F4C95D', accent: '#FFB7C5', desc: '叮当响的可爱颈圈', cost: 0 },
  { id: 'magic-wand', slot: 'accessory', name: '魔法少女杖', rarity: 'epic', color: '#C8A2C8', accent: '#F4C95D', desc: '魔法少女限定', cost: 600 },
];

export function getOutfit(id: string): OutfitItem | undefined {
  return OUTFITS.find(o => o.id === id);
}

export function getOutfitsBySlot(slot: OutfitItem['slot']): OutfitItem[] {
  return OUTFITS.filter(o => o.slot === slot);
}
