// 像素骑士 II：圣痕纪元 — 章节数据表
// 6 个主线章节：graveyard → swamp → frost → volcano → void → throne
// 每章 rooms 数组按序推进，最后房间为 boss；waves.enemies 引用 enemies.ts 中的 id 字符串
// boss 字段引用 bosses.ts 中的 id；数值梯度随章节递增
// 类型严格对齐 src/data/types.ts 的 ChapterDef / RoomDef / WaveDef

import type { ChapterDef } from "./types";

export const CHAPTERS: ChapterDef[] = [
  // ===== 第 1 章：亡者墓地（新手引导，2 combat + boss） =====
  {
    id: 1,
    name: "亡者墓地",
    subtitle: "Graveyard of the Fallen",
    theme: "graveyard",
    rooms: [
      {
        type: "combat",
        label: "墓园小径",
        waves: [
          { count: 4, interval: 1.0, enemies: ["skeleton_scout"], label: "斥候游荡" },
        ],
      },
      {
        type: "combat",
        label: "骸骨哨站",
        waves: [
          { count: 2, interval: 1.2, enemies: ["skeleton_archer"], label: "弓手列阵" },
          { count: 2, interval: 1.5, enemies: ["zombie", "skeleton_heavy"], label: "腐卫压境" },
        ],
      },
      {
        type: "boss",
        label: "Kael · 骸骨将军",
      },
    ],
    boss: "kael",
    unlockShards: 50,
  },

  // ===== 第 2 章：腐沼深渊（combat / treasure / combat + boss） =====
  {
    id: 2,
    name: "腐沼深渊",
    subtitle: "Abyss of Rotmarsh",
    theme: "swamp",
    rooms: [
      {
        type: "combat",
        label: "腐沼入口",
        waves: [
          { count: 3, interval: 1.1, enemies: ["ghoul", "boar"], label: "沼泽伏击" },
        ],
      },
      {
        type: "treasure",
        label: "遗落宝匣",
      },
      {
        type: "combat",
        label: "毒雾深处",
        waves: [
          { count: 2, interval: 1.3, enemies: ["poison_witch"], label: "巫师低语" },
          { count: 3, interval: 1.0, enemies: ["poison_bee", "swamp_crawler"], label: "虫潮涌动" },
        ],
      },
      {
        type: "boss",
        label: "Bilefang · 沼泽巨魔",
      },
    ],
    boss: "bilefang",
    unlockShards: 70,
  },

  // ===== 第 3 章：寒霜要塞（combat / shop / combat + boss） =====
  {
    id: 3,
    name: "寒霜要塞",
    subtitle: "Citadel of Frostsworn",
    theme: "frost",
    rooms: [
      {
        type: "combat",
        label: "霜冻回廊",
        waves: [
          { count: 3, interval: 1.1, enemies: ["frost_wolf", "ice_wisp"], label: "寒霜哨兵" },
        ],
      },
      {
        type: "shop",
        label: "流浪商队",
      },
      {
        type: "combat",
        label: "冰封大厅",
        waves: [
          { count: 2, interval: 1.3, enemies: ["frost_shaman", "death_knight"], label: "霜誓守卫" },
          { count: 1, interval: 1.5, enemies: ["frost_warden"], label: "冰封之卫" },
        ],
      },
      {
        type: "boss",
        label: "Veyra · 霜誓骑士",
      },
    ],
    boss: "veyra",
    unlockShards: 100,
  },

  // ===== 第 4 章：熔火深渊（elite / combat / treasure + boss） =====
  {
    id: 4,
    name: "熔火深渊",
    subtitle: "Magma Hollows",
    theme: "volcano",
    rooms: [
      {
        type: "elite",
        label: "熔岩哨卫",
        waves: [
          { count: 2, interval: 1.4, enemies: ["stone_colossus", "magma_beast"], label: "熔岩试炼" },
        ],
      },
      {
        type: "combat",
        label: "焦土回廊",
        waves: [
          { count: 3, interval: 1.1, enemies: ["magma_beast", "bone_mage"], label: "焦土游荡" },
        ],
      },
      {
        type: "treasure",
        label: "熔铸宝库",
      },
      {
        type: "boss",
        label: "Pyroth · 熔岩领主",
      },
    ],
    boss: "pyroth",
    unlockShards: 130,
  },

  // ===== 第 5 章：暗影裂隙（combat / elite / shop + boss） =====
  {
    id: 5,
    name: "暗影裂隙",
    subtitle: "Rift of Shadows",
    theme: "void",
    rooms: [
      {
        type: "combat",
        label: "裂隙边缘",
        waves: [
          { count: 3, interval: 1.0, enemies: ["shadow_bat", "shadow_panther"], label: "影中潜伏" },
        ],
      },
      {
        type: "elite",
        label: "暗影祭坛",
        waves: [
          { count: 2, interval: 1.4, enemies: ["shadow_knight", "shadow_warlock"], label: "暗影裁决" },
        ],
      },
      {
        type: "shop",
        label: "虚空行商",
      },
      {
        type: "boss",
        label: "Shade · 影刃",
      },
    ],
    boss: "shade",
    unlockShards: 160,
  },

  // ===== 第 6 章：永夜王座（终章，combat / elite / combat + boss） =====
  {
    id: 6,
    name: "永夜王座",
    subtitle: "Throne of Eternal Night",
    theme: "throne",
    rooms: [
      {
        type: "combat",
        label: "永夜前厅",
        waves: [
          { count: 3, interval: 1.0, enemies: ["rot_warrior", "bone_mage"], label: "永夜先锋" },
        ],
      },
      {
        type: "elite",
        label: "王座守卫",
        waves: [
          { count: 2, interval: 1.4, enemies: ["shadow_knight", "stone_colossus"], label: "王座铁壁" },
        ],
      },
      {
        type: "combat",
        label: "崩坏回廊",
        waves: [
          { count: 3, interval: 0.9, enemies: ["necromancer", "rot_warrior"], label: "终焉序曲" },
        ],
      },
      {
        type: "boss",
        label: "Morgrim · 永夜之主",
      },
    ],
    boss: "morgrim",
    unlockShards: 200,
  },
];

export const TOTAL_CHAPTERS = CHAPTERS.length;
