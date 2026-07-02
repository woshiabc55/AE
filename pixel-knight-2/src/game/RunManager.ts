// Roguelite 运行管理器：章节/房间推进 + PlayerBuild（词缀/装备/永久天赋）+ 祭坛/商店生成

import { CHAPTERS, TOTAL_CHAPTERS } from "@/data/chapters";
import { AFFIX_LIST } from "@/data/affixes";
import { EQUIPMENT_LIST } from "@/data/equipment";
import { PERMA_NODES } from "@/data/perma";
import { RARITY_WEIGHT } from "@/data/config";
import type {
  AffixDef, AffixInstance, AffixMod, ChapterDef, EquipDef, RoomDef,
} from "@/data/types";
import type { PlayerBuild, EquipInstance } from "@/affix/AffixSystem";

function weightedPick<T>(items: T[], weightFn: (t: T) => number): T {
  const total = items.reduce((s, it) => s + weightFn(it), 0);
  let r = Math.random() * total;
  for (const it of items) {
    r -= weightFn(it);
    if (r <= 0) return it;
  }
  return items[0];
}

export class RunManager {
  chapterIndex = 0;
  roomIndex = 0;
  build: PlayerBuild;
  altarChoices: AffixDef[] = [];
  shopItems: EquipDef[] = [];
  /** 是否已通关 */
  finished = false;

  constructor(permaMods: AffixMod[]) {
    this.build = {
      playerAffixes: [],
      equipment: { weapon: null, armor: null, relic: null },
      permaMods,
    };
  }

  getCurrentChapter(): ChapterDef { return CHAPTERS[this.chapterIndex]; }
  getCurrentRoom(): RoomDef { return this.getCurrentChapter().rooms[this.roomIndex]; }
  get totalRooms() { return this.getCurrentChapter().rooms.length; }
  get chapter() { return this.chapterIndex + 1; }
  get room() { return this.roomIndex + 1; }

  /** 推进到下一房间；返回新房间（或 null 表示章节结束进 Boss） */
  nextRoom(): RoomDef | null {
    this.roomIndex++;
    const ch = this.getCurrentChapter();
    if (this.roomIndex >= ch.rooms.length) return null;
    return ch.rooms[this.roomIndex];
  }

  /** 推进到下一章节 */
  nextChapter(): boolean {
    this.chapterIndex++;
    this.roomIndex = 0;
    if (this.chapterIndex >= TOTAL_CHAPTERS) {
      this.finished = true;
      return false;
    }
    return true;
  }

  /** 生成祭坛三选一词缀 */
  generateAltar(): AffixDef[] {
    const picks: AffixDef[] = [];
    const pool = [...AFFIX_LIST];
    for (let i = 0; i < 3; i++) {
      if (pool.length === 0) break;
      const def = weightedPick(pool, (a) => RARITY_WEIGHT[a.rarity]);
      picks.push(def);
      const idx = pool.indexOf(def);
      if (idx >= 0) pool.splice(idx, 1);
    }
    this.altarChoices = picks;
    return picks;
  }

  /** 选择词缀注入玩家 */
  chooseAffix(def: AffixDef) {
    if (this.build.playerAffixes.length >= 6) {
      // 满了则替换最旧的
      this.build.playerAffixes.shift();
    }
    this.build.playerAffixes.push({ defId: def.id, tier: def.tier });
  }

  /** 生成商店 4 件装备 */
  generateShop(): EquipDef[] {
    const picks: EquipDef[] = [];
    const pool = [...EQUIPMENT_LIST];
    for (let i = 0; i < 4; i++) {
      if (pool.length === 0) break;
      const def = weightedPick(pool, (e) => RARITY_WEIGHT[e.rarity] * 0.5);
      picks.push(def);
      const idx = pool.indexOf(def);
      if (idx >= 0) pool.splice(idx, 1);
    }
    this.shopItems = picks;
    return picks;
  }

  /** 装备一件装备（含随机词缀） */
  equip(def: EquipDef, affixes: AffixInstance[]): EquipInstance {
    const inst: EquipInstance = { defId: def.id, affixes };
    this.build.equipment[def.slot] = inst;
    return inst;
  }

  /** 生成装备的随机词缀（按插槽数） */
  rollEquipmentAffixes(slots: number): AffixInstance[] {
    const result: AffixInstance[] = [];
    for (let i = 0; i < slots; i++) {
      const def = weightedPick(AFFIX_LIST, (a) => RARITY_WEIGHT[a.rarity]);
      result.push({ defId: def.id, tier: def.tier });
    }
    return result;
  }

  /** 章节解锁奖励的永久天赋 mods */
  static getPermaMods(unlocked: string[]): AffixMod[] {
    const mods: AffixMod[] = [];
    for (const node of PERMA_NODES) {
      if (unlocked.includes(node.id)) mods.push(...node.mods);
    }
    return mods;
  }

  /** 重置 run（新一局） */
  resetForNewRun(permaMods: AffixMod[]) {
    this.chapterIndex = 0;
    this.roomIndex = 0;
    this.finished = false;
    this.build = {
      playerAffixes: [],
      equipment: { weapon: null, armor: null, relic: null },
      permaMods,
    };
    this.altarChoices = [];
    this.shopItems = [];
  }
}
