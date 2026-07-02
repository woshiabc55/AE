// 敌人定义：第二代 PvE 敌人系统，9 种敌人类型 + 4 阵营
import type { EnemyDef, EnemyType, EnemyBehavior } from "@/types";

export const ENEMIES: Record<string, EnemyDef> = {
  // ============ 异端军（主敌）============
  grunt_basic: {
    id: "grunt_basic", name: "异端步兵", faction: "heretic", type: "grunt",
    maxHp: 60, armor: 0.10, damage: 12, speed: 3.0, behavior: "aggressive",
    alertContribution: 15, color: "#a64fff",
    desc: "异端军基础步兵，装备简陋但数量众多。",
    drops: [{ itemId: "light", chance: 0.3 }],
  },
  grunt_tactical: {
    id: "grunt_tactical", name: "战术步兵", faction: "heretic", type: "grunt",
    maxHp: 80, armor: 0.20, damage: 15, speed: 3.4, behavior: "tactical",
    alertContribution: 20, color: "#8a3fd6",
    desc: "异端军战术单位，会推进与掩体交替。",
    drops: [{ itemId: "light", chance: 0.4 }, { itemId: "heavy", chance: 0.15 }],
  },
  elite_assault: {
    id: "elite_assault", name: "异端精英", faction: "heretic", type: "elite",
    maxHp: 140, armor: 0.35, damage: 22, speed: 3.8, behavior: "tactical",
    alertContribution: 30, color: "#c98aff",
    desc: "异端军精锐单位，护甲厚重火力凶猛。",
    drops: [{ itemId: "heavy", chance: 0.5 }, { itemId: "currency", chance: 0.3 }],
  },
  sniper_heretic: {
    id: "sniper_heretic", name: "异端狙击手", faction: "heretic", type: "sniper",
    maxHp: 70, armor: 0.05, damage: 45, speed: 2.6, behavior: "sniper",
    alertContribution: 40, color: "#7d2bd6",
    desc: "远距狙杀单位，发现即高危。",
    drops: [{ itemId: "heavy", chance: 0.4 }],
  },
  heavy_gunner: {
    id: "heavy_gunner", name: "重装机枪手", faction: "heretic", type: "heavy",
    maxHp: 220, armor: 0.50, damage: 18, speed: 2.2, behavior: "defensive",
    alertContribution: 35, color: "#5a1f8a",
    desc: "重装压制单位，机动差但火力持续。",
    drops: [{ itemId: "heavy", chance: 0.6 }, { itemId: "currency", chance: 0.4 }],
  },
  medic_heretic: {
    id: "medic_heretic", name: "异端医疗兵", faction: "heretic", type: "medic",
    maxHp: 90, armor: 0.15, damage: 10, speed: 3.2, behavior: "support",
    alertContribution: 25, color: "#b06aef",
    desc: "为周围友军治疗，优先击杀目标。",
    drops: [{ itemId: "heal", chance: 0.5 }],
  },
  // ============ 虚空（剧情敌对）============
  void_drone: {
    id: "void_drone", name: "虚空无人机", faction: "void", type: "drone",
    maxHp: 50, armor: 0.0, damage: 14, speed: 5.0, behavior: "aggressive",
    alertContribution: 50, color: "#ff3b5c",
    desc: "虚空释放的悬浮机械，高速突袭。",
    drops: [{ itemId: "energy", chance: 0.6 }],
  },
  void_horror: {
    id: "void_horror", name: "虚空恐兽", faction: "void", type: "elite",
    maxHp: 180, armor: 0.20, damage: 28, speed: 3.6, behavior: "aggressive",
    alertContribution: 60, color: "#ff6a82",
    desc: "虚空具象化的异形，凶猛且耐打。",
    drops: [{ itemId: "energy", chance: 0.7 }, { itemId: "currency", chance: 0.5 }],
  },
  void_turret: {
    id: "void_turret", name: "虚空炮塔", faction: "void", type: "turret",
    maxHp: 120, armor: 0.40, damage: 20, speed: 0, behavior: "defensive",
    alertContribution: 70, color: "#ff3b5c",
    desc: "虚空部署的固定炮塔，瘫痪前持续输出。",
    drops: [{ itemId: "energy", chance: 0.8 }],
  },
  // ============ Boss ============
  boss_warden: {
    id: "boss_warden", name: "典狱长 · 凯恩", faction: "heretic", type: "boss",
    maxHp: 1200, armor: 0.45, damage: 40, speed: 3.0, behavior: "tactical",
    alertContribution: 100, color: "#a64fff",
    desc: "第 1 章关底 Boss，异端军指挥官。重型护甲 + 范围攻击。",
    drops: [{ itemId: "currency", chance: 1.0, amount: 2000 }, { itemId: "weapon_ar_mk7", chance: 1.0 }],
  },
  boss_siren: {
    id: "boss_siren", name: "塞壬 · 莉莉丝", faction: "heretic", type: "boss",
    maxHp: 1800, armor: 0.30, damage: 35, speed: 4.0, behavior: "tactical",
    alertContribution: 100, color: "#c98aff",
    desc: "第 2 章关底 Boss，虚空使徒。高机动 + 召唤援军。",
    drops: [{ itemId: "currency", chance: 1.0, amount: 3500 }, { itemId: "weapon_special_gl", chance: 1.0 }],
  },
  boss_voidlord: {
    id: "boss_voidlord", name: "虚空之主", faction: "void", type: "boss",
    maxHp: 3000, armor: 0.50, damage: 55, speed: 3.5, behavior: "aggressive",
    alertContribution: 100, color: "#ff3b5c",
    desc: "第 3 章关底 Boss，残响事件元凶。最终敌对存在。",
    drops: [{ itemId: "currency", chance: 1.0, amount: 8000 }, { itemId: "weapon_special_flame", chance: 1.0 }],
  },
};

export const ENEMY_LIST = Object.values(ENEMIES);

export function enemiesByType(type: EnemyType): EnemyDef[] {
  return ENEMY_LIST.filter((e) => e.type === type);
}

export function enemiesByFaction(faction: string): EnemyDef[] {
  return ENEMY_LIST.filter((e) => e.faction === faction);
}

export const ENEMY_BEHAVIOR_NAME: Record<EnemyBehavior, string> = {
  aggressive: "主动冲锋",
  tactical: "战术推进",
  defensive: "防守",
  ambush: "伏击",
  support: "后排支援",
  patrol: "巡逻",
  sniper: "远距狙杀",
};
