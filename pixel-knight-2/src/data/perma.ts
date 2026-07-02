// 像素骑士 II：圣痕纪元 — 永久天赋树
// 导出 PERMA_NODES：10 个哥特风味的永久天赋节点，形成树状依赖。
// cost 从 100 递增至 800，末节点「圣痕·神格觉醒」为终极复活向天赋。
// 依赖结构：猩红洗礼(根) → 三分支 → 圣痕·苦难聚合(汇聚) → 圣痕·神格觉醒(终极)。
// mods 沿用 AffixMod 格式；"复活 cd 减半"由引擎依节点 id 特判，desc 中说明。

import type { PermaNode } from "./types";

export const PERMA_NODES: PermaNode[] = [
  {
    id: "crimson_baptism",
    name: "猩红洗礼",
    desc: "圣痕初烙，以鲜血为契。最大生命 +25。",
    cost: 100,
    mods: [{ stat: "maxHp", op: "add", value: 25 }],
  },
  {
    id: "edge_stigmata",
    name: "锋刃圣痕",
    desc: "圣痕沿剑脊延展。攻击伤害 +10%，攻击速度 +8%。",
    cost: 200,
    mods: [
      { stat: "damage", op: "mul", value: 0.1 },
      { stat: "attackSpeed", op: "mul", value: 0.08 },
    ],
    requires: ["crimson_baptism"],
  },
  {
    id: "shadow_stride",
    name: "暗影疾行",
    desc: "夜行者的步伐不可捉摸。移动速度 +10%，冲刺冷却 -10%。",
    cost: 200,
    mods: [
      { stat: "moveSpeed", op: "mul", value: 0.1 },
      { stat: "dashCooldown", op: "mul", value: -0.1 },
    ],
    requires: ["crimson_baptism"],
  },
  {
    id: "holy_meditation",
    name: "圣泉冥思",
    desc: "于圣泉畔冥想，凝神聚气。专注回复 +3/秒，专注上限 +25。",
    cost: 250,
    mods: [
      { stat: "focusRegen", op: "add", value: 3 },
      { stat: "focusMax", op: "add", value: 25 },
    ],
    requires: ["crimson_baptism"],
  },
  {
    id: "iron_martyr",
    name: "黑铁殉道者",
    desc: "以殉道者之躯承受万钧。护甲 +8，最大生命 +30。",
    cost: 300,
    mods: [
      { stat: "armor", op: "add", value: 8 },
      { stat: "maxHp", op: "add", value: 30 },
    ],
    requires: ["edge_stigmata"],
  },
  {
    id: "wither_judgment",
    name: "凋零审判",
    desc: "审判之眼洞悉要害。暴击率 +10%，暴击伤害 +30%。",
    cost: 300,
    mods: [
      { stat: "critRate", op: "add", value: 0.1 },
      { stat: "critDamage", op: "add", value: 0.3 },
    ],
    requires: ["edge_stigmata"],
  },
  {
    id: "night_walker",
    name: "幽夜行者",
    desc: "化身为暗夜幽魂。冲刺冷却 -15%，移动速度 +8%。",
    cost: 350,
    mods: [
      { stat: "dashCooldown", op: "mul", value: -0.15 },
      { stat: "moveSpeed", op: "mul", value: 0.08 },
    ],
    requires: ["shadow_stride"],
  },
  {
    id: "bloodthirst_sigil",
    name: "噬血咒印",
    desc: "咒印烙于心脏，以敌血养己身。吸血 +5%，攻击伤害 +10%。",
    cost: 400,
    mods: [
      { stat: "lifesteal", op: "add", value: 0.05 },
      { stat: "damage", op: "mul", value: 0.1 },
    ],
    requires: ["shadow_stride"],
  },
  {
    id: "stigmata_agony",
    name: "圣痕·苦难聚合",
    desc: "三脉圣痕汇于躯壳，苦难凝为神骨。最大生命 +60，护甲 +10，专注上限 +40，吸血 +3%。",
    cost: 600,
    mods: [
      { stat: "maxHp", op: "add", value: 60 },
      { stat: "armor", op: "add", value: 10 },
      { stat: "focusMax", op: "add", value: 40 },
      { stat: "lifesteal", op: "add", value: 0.03 },
    ],
    requires: ["holy_meditation", "wither_judgment", "iron_martyr"],
  },
  {
    id: "stigmata_apotheosis",
    name: "圣痕·神格觉醒",
    desc: "终极天赋：圣痕彻底觉醒，死亡不再是终点——复活冷却减半；且最大生命 +80，攻击伤害 +20%，吸血 +5%。",
    cost: 800,
    mods: [
      { stat: "maxHp", op: "add", value: 80 },
      { stat: "damage", op: "mul", value: 0.2 },
      { stat: "lifesteal", op: "add", value: 0.05 },
    ],
    requires: ["stigmata_agony"],
  },
];
