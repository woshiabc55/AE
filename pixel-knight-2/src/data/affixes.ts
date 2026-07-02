// 像素骑士 II：圣痕纪元 — 词缀数据表
// 导出 AFFIXES（按 id 索引）与 AFFIX_LIST（顺序数组）。
// 共 42 条词缀，稀有度分布：凡品 16 / 良品 12 / 珍品 8 / 神品 6。
// 数值梯度参考 PLAYER_BASE（maxHp 100 / 伤害 16-28 / 暴击 0.05 / 速度 330）：
//   凡品 +5%、良品 +10%、珍品 +15%、神品 +25% 或机制。
// op 约定："mul" 为带符号百分比修饰（base * (1 + Σmul)），"add" 为加法（base + Σadd）。
// 含 14 条机制词缀（trigger），覆盖 onHit / onCrit / onKill / onHurt / onDash / onCast / aura 全部 kind。

import type { AffixDef } from "./types";

export const AFFIX_LIST: AffixDef[] = [
  // ===================== 凡品 common（16）— 单项小数值，无 trigger =====================
  {
    id: "sharp_blade",
    name: "锋利之刃",
    rarity: "common",
    tier: 1,
    mods: [{ stat: "damage", op: "mul", value: 0.05 }],
    desc: "攻击伤害 +5%",
  },
  {
    id: "swift",
    name: "迅捷",
    rarity: "common",
    tier: 1,
    mods: [{ stat: "moveSpeed", op: "mul", value: 0.05 }],
    desc: "移动速度 +5%",
  },
  {
    id: "sturdy",
    name: "强健体魄",
    rarity: "common",
    tier: 1,
    mods: [{ stat: "maxHp", op: "add", value: 10 }],
    desc: "最大生命 +10",
  },
  {
    id: "keen_eye",
    name: "敏锐之瞳",
    rarity: "common",
    tier: 1,
    mods: [{ stat: "critRate", op: "add", value: 0.03 }],
    desc: "暴击率 +3%",
  },
  {
    id: "deadly_edge",
    name: "致命锋刃",
    rarity: "common",
    tier: 1,
    mods: [{ stat: "critDamage", op: "add", value: 0.1 }],
    desc: "暴击伤害 +10%",
  },
  {
    id: "haste",
    name: "急速之心",
    rarity: "common",
    tier: 1,
    mods: [{ stat: "attackSpeed", op: "mul", value: 0.05 }],
    desc: "攻击速度 +5%",
  },
  {
    id: "tough_hide",
    name: "坚韧皮甲",
    rarity: "common",
    tier: 1,
    mods: [{ stat: "armor", op: "add", value: 3 }],
    desc: "护甲 +3",
  },
  {
    id: "agile_step",
    name: "轻灵步法",
    rarity: "common",
    tier: 1,
    mods: [{ stat: "dashCooldown", op: "mul", value: -0.05 }],
    desc: "冲刺冷却 -5%",
  },
  {
    id: "focused_mind",
    name: "专注之心",
    rarity: "common",
    tier: 1,
    mods: [{ stat: "focusRegen", op: "add", value: 1 }],
    desc: "专注回复 +1/秒",
  },
  {
    id: "capacity",
    name: "蓄能法器",
    rarity: "common",
    tier: 1,
    mods: [{ stat: "focusMax", op: "add", value: 10 }],
    desc: "专注上限 +10",
  },
  {
    id: "push_force",
    name: "震荡推力",
    rarity: "common",
    tier: 1,
    mods: [{ stat: "knockback", op: "mul", value: 0.05 }],
    desc: "击退 +5%",
  },
  {
    id: "leap_spring",
    name: "跃动之靴",
    rarity: "common",
    tier: 1,
    mods: [{ stat: "jumpVel", op: "mul", value: 0.05 }],
    desc: "跳跃力 +5%",
  },
  {
    id: "faint_bloodlust",
    name: "嗜血微光",
    rarity: "common",
    tier: 1,
    mods: [{ stat: "lifesteal", op: "add", value: 0.01 }],
    desc: "吸血 +1%",
  },
  {
    id: "thick_plate",
    name: "厚甲片",
    rarity: "common",
    tier: 1,
    mods: [{ stat: "armor", op: "add", value: 4 }],
    desc: "护甲 +4",
  },
  {
    id: "sprinter",
    name: "疾行之风",
    rarity: "common",
    tier: 1,
    mods: [{ stat: "moveSpeed", op: "mul", value: 0.04 }],
    desc: "移动速度 +4%",
  },
  {
    id: "razor_edge",
    name: "剃刀之锋",
    rarity: "common",
    tier: 1,
    mods: [{ stat: "damage", op: "mul", value: 0.04 }],
    desc: "攻击伤害 +4%",
  },

  // ===================== 良品 rare（12）— 1-2 项数值，无 trigger =====================
  {
    id: "crit_eye",
    name: "暴击之眼",
    rarity: "rare",
    tier: 1,
    mods: [
      { stat: "critRate", op: "add", value: 0.08 },
      { stat: "critDamage", op: "add", value: 0.2 },
    ],
    desc: "暴击率 +8%，暴击伤害 +20%",
  },
  {
    id: "warrior_heart",
    name: "战士之心",
    rarity: "rare",
    tier: 1,
    mods: [
      { stat: "damage", op: "mul", value: 0.1 },
      { stat: "maxHp", op: "add", value: 15 },
    ],
    desc: "攻击伤害 +10%，最大生命 +15",
  },
  {
    id: "windwalker",
    name: "风行者",
    rarity: "rare",
    tier: 1,
    mods: [
      { stat: "moveSpeed", op: "mul", value: 0.1 },
      { stat: "dashCooldown", op: "mul", value: -0.1 },
    ],
    desc: "移动速度 +10%，冲刺冷却 -10%",
  },
  {
    id: "berserk_fury",
    name: "狂战之怒",
    rarity: "rare",
    tier: 1,
    mods: [
      { stat: "attackSpeed", op: "mul", value: 0.1 },
      { stat: "damage", op: "mul", value: 0.08 },
    ],
    desc: "攻击速度 +10%，攻击伤害 +8%",
  },
  {
    id: "iron_will",
    name: "钢铁意志",
    rarity: "rare",
    tier: 1,
    mods: [
      { stat: "armor", op: "add", value: 8 },
      { stat: "maxHp", op: "add", value: 15 },
    ],
    desc: "护甲 +8，最大生命 +15",
  },
  {
    id: "eagle_eye",
    name: "苍鹰之眼",
    rarity: "rare",
    tier: 1,
    mods: [
      { stat: "critRate", op: "add", value: 0.1 },
      { stat: "critDamage", op: "add", value: 0.25 },
    ],
    desc: "暴击率 +10%，暴击伤害 +25%",
  },
  {
    id: "focus_surge",
    name: "法力涌动",
    rarity: "rare",
    tier: 1,
    mods: [
      { stat: "focusRegen", op: "add", value: 3 },
      { stat: "focusMax", op: "add", value: 20 },
    ],
    desc: "专注回复 +3/秒，专注上限 +20",
  },
  {
    id: "heavy_strike",
    name: "重击之力",
    rarity: "rare",
    tier: 1,
    mods: [
      { stat: "damage", op: "mul", value: 0.1 },
      { stat: "knockback", op: "mul", value: 0.15 },
    ],
    desc: "攻击伤害 +10%，击退 +15%",
  },
  {
    id: "blood_pact_minor",
    name: "微弱血契",
    rarity: "rare",
    tier: 1,
    mods: [
      { stat: "lifesteal", op: "add", value: 0.03 },
      { stat: "maxHp", op: "add", value: 10 },
    ],
    desc: "吸血 +3%，最大生命 +10",
  },
  {
    id: "godspeed",
    name: "神速之靴",
    rarity: "rare",
    tier: 1,
    mods: [
      { stat: "attackSpeed", op: "mul", value: 0.12 },
      { stat: "moveSpeed", op: "mul", value: 0.06 },
    ],
    desc: "攻击速度 +12%，移动速度 +6%",
  },
  {
    id: "unyielding",
    name: "不屈之躯",
    rarity: "rare",
    tier: 1,
    mods: [
      { stat: "armor", op: "add", value: 6 },
      { stat: "lifesteal", op: "add", value: 0.02 },
    ],
    desc: "护甲 +6，吸血 +2%",
  },
  {
    id: "leap_strike",
    name: "跃击之势",
    rarity: "rare",
    tier: 1,
    mods: [
      { stat: "jumpVel", op: "mul", value: 0.12 },
      { stat: "damage", op: "mul", value: 0.06 },
    ],
    desc: "跳跃力 +12%，攻击伤害 +6%",
  },

  // ===================== 珍品 epic（8）— 数值 mods + trigger 机制 =====================
  {
    id: "crit_lightning",
    name: "暴击落雷",
    rarity: "epic",
    tier: 1,
    mods: [{ stat: "critRate", op: "add", value: 0.1 }],
    trigger: {
      kind: "onCrit",
      effect: { type: "spawnProjectile", kind: "lightning", count: 1 },
      chance: 0.3,
    },
    desc: "暴击时 30% 概率召唤落雷劈击敌阵；暴击率 +10%",
  },
  {
    id: "kill_heal",
    name: "噬魂回血",
    rarity: "epic",
    tier: 1,
    mods: [{ stat: "maxHp", op: "add", value: 20 }],
    trigger: {
      kind: "onKill",
      effect: { type: "heal", amount: 8 },
    },
    desc: "击杀敌人回复 8 点生命；最大生命 +20",
  },
  {
    id: "hurt_thorns",
    name: "荆棘反伤",
    rarity: "epic",
    tier: 1,
    mods: [{ stat: "armor", op: "add", value: 6 }],
    trigger: {
      kind: "onHurt",
      effect: { type: "thorns", multiplier: 0.5 },
    },
    desc: "受击时反弹 50% 伤害予攻击者；护甲 +6",
  },
  {
    id: "dash_fire",
    name: "冲刺火环",
    rarity: "epic",
    tier: 1,
    mods: [{ stat: "moveSpeed", op: "mul", value: 0.08 }],
    trigger: {
      kind: "onDash",
      effect: { type: "aoeDamage", radius: 80, damage: 15 },
    },
    desc: "冲刺时引爆火环，对半径 80 内敌人造成 15 伤害；移动速度 +8%",
  },
  {
    id: "cast_focus",
    name: "施法冥流",
    rarity: "epic",
    tier: 1,
    mods: [{ stat: "focusMax", op: "add", value: 20 }],
    trigger: {
      kind: "onCast",
      effect: { type: "buff", stat: "focusRegen", op: "add", value: 5, duration: 4 },
    },
    desc: "施法后 4 秒内专注回复 +5/秒；专注上限 +20",
  },
  {
    id: "hit_holy",
    name: "命中圣光",
    rarity: "epic",
    tier: 1,
    mods: [{ stat: "damage", op: "mul", value: 0.12 }],
    trigger: {
      kind: "onHit",
      effect: { type: "spawnProjectile", kind: "holyBolt", count: 1 },
      chance: 0.2,
    },
    desc: "命中时 20% 概率射出一道圣光弹；攻击伤害 +12%",
  },
  {
    id: "sacred_aura",
    name: "圣洁光环",
    rarity: "epic",
    tier: 1,
    mods: [{ stat: "critRate", op: "add", value: 0.05 }],
    trigger: {
      kind: "aura",
      effect: { type: "buff", stat: "damage", op: "mul", value: 0.1, duration: 9999 },
    },
    desc: "光环持续生效：攻击伤害 +10%；暴击率 +5%",
  },
  {
    id: "kill_frenzy",
    name: "杀戮狂热",
    rarity: "epic",
    tier: 1,
    mods: [{ stat: "attackSpeed", op: "mul", value: 0.08 }],
    trigger: {
      kind: "onKill",
      effect: { type: "buff", stat: "attackSpeed", op: "mul", value: 0.2, duration: 5 },
    },
    desc: "击杀后 5 秒内攻击速度 +20%；攻击速度 +8%",
  },

  // ===================== 神品 legendary（6）— 改变玩法的强力机制词缀 =====================
  {
    id: "bloodlust_pact",
    name: "嗜血契约",
    rarity: "legendary",
    tier: 1,
    mods: [
      { stat: "lifesteal", op: "add", value: 0.05 },
      { stat: "maxHp", op: "add", value: 40 },
    ],
    trigger: {
      kind: "onHit",
      effect: { type: "heal", amount: 5 },
      cooldown: 0.5,
    },
    desc: "每次命中汲取 5 点生命（0.5 秒冷却）；吸血 +5%，最大生命 +40",
  },
  {
    id: "thunder_wrath",
    name: "雷霆之怒",
    rarity: "legendary",
    tier: 1,
    mods: [
      { stat: "damage", op: "mul", value: 0.2 },
      { stat: "critRate", op: "add", value: 0.1 },
    ],
    trigger: {
      kind: "onHit",
      effect: { type: "spawnProjectile", kind: "lightning", count: 2 },
      chance: 0.4,
      cooldown: 0.3,
    },
    desc: "命中 40% 概率召唤双道落雷（0.3 秒冷却）；攻击伤害 +20%，暴击率 +10%",
  },
  {
    id: "eternal_shield",
    name: "不灭之盾",
    rarity: "legendary",
    tier: 1,
    mods: [
      { stat: "armor", op: "add", value: 10 },
      { stat: "maxHp", op: "add", value: 50 },
    ],
    trigger: {
      kind: "onHurt",
      effect: { type: "shield", amount: 30, duration: 4 },
      cooldown: 1.0,
    },
    desc: "受击时凝结 30 点护盾持续 4 秒（1 秒冷却）；护甲 +10，最大生命 +50",
  },
  {
    id: "holy_ring",
    name: "圣光之环",
    rarity: "legendary",
    tier: 1,
    mods: [
      { stat: "critDamage", op: "add", value: 0.4 },
      { stat: "critRate", op: "add", value: 0.1 },
    ],
    trigger: {
      kind: "aura",
      effect: { type: "buff", stat: "damage", op: "mul", value: 0.25, duration: 9999 },
    },
    desc: "光环持续生效：攻击伤害 +25%；暴击伤害 +40%，暴击率 +10%",
  },
  {
    id: "firestorm",
    name: "烈焰风暴",
    rarity: "legendary",
    tier: 1,
    mods: [
      { stat: "focusMax", op: "add", value: 30 },
      { stat: "damage", op: "mul", value: 0.15 },
    ],
    trigger: {
      kind: "onCast",
      effect: { type: "spawnProjectile", kind: "fireball", count: 3 },
    },
    desc: "施法时射出三发追踪火球；专注上限 +30，攻击伤害 +15%",
  },
  {
    id: "vengeance_spirit",
    name: "复仇之灵",
    rarity: "legendary",
    tier: 1,
    mods: [
      { stat: "critRate", op: "add", value: 0.15 },
      { stat: "critDamage", op: "add", value: 0.3 },
    ],
    trigger: {
      kind: "onCrit",
      effect: { type: "spawnProjectile", kind: "shadowBolt", count: 2 },
    },
    desc: "暴击时召唤两发暗影弹追击敌人；暴击率 +15%，暴击伤害 +30%",
  },
];

// 按 id 索引的词缀字典（祭坛抽取 / 图鉴查询用）
export const AFFIXES: Record<string, AffixDef> = Object.fromEntries(
  AFFIX_LIST.map((a) => [a.id, a]),
);
