/**
 * 改装件系统 — 每辆载具的改装升级
 *
 * 四类改装件：火力 / 机动 / 防护 / 通用
 * 每类 4-6 件，需累积该载具 RP 解锁
 * 改装件影响载具运行时性能
 */

import type { MobilitySpec } from '../types';

export type ModificationCategory = 'firepower' | 'mobility' | 'armor' | 'utility';

export interface Modification {
  id: string;
  name: string;
  category: ModificationCategory;
  /** 解锁所需该载具 RP */
  costRp: number;
  /** 效果描述 */
  description: string;
  /** 应用后的数值修正 */
  effect: ModificationEffect;
}

export interface ModificationEffect {
  /** 装填倍率 */
  reloadMultiplier?: number;
  /** 马力倍率 */
  horsepowerMultiplier?: number;
  /** 最大速度倍率 */
  maxSpeedMultiplier?: number;
  /** 转向倍率 */
  traverseMultiplier?: number;
  /** 装甲附加 mm */
  armorBonus?: number;
  /** 灭火速度倍率 */
  fireSuppression?: number;
  /** 解锁的弹药 id */
  unlockShell?: string;
  /** 视野倍率 */
  visionMultiplier?: number;
}

/** 通用改装件模板（按类别） */
export function defaultModifications(): Modification[] {
  return [
    // 火力
    mods('firepower', [
      ['ammo_ap', '穿甲弹', 1500, { reloadMultiplier: 1 }],
      ['ammo_apcr', '次口径穿甲弹', 2500, { reloadMultiplier: 1 }],
      ['fire_control', '火控系统', 3000, { reloadMultiplier: 0.9 }],
      ['reload_drill', '装填训练', 2000, { reloadMultiplier: 0.85 }],
      ['vertical_stab', '垂直稳定器', 4000, {}],
    ]),
    // 机动
    mods('mobility', [
      ['engine', '发动机升级', 2500, { horsepowerMultiplier: 1.15 }],
      ['tracks', '履带升级', 1800, { traverseMultiplier: 1.1 }],
      ['transmission', '变速箱', 2200, { maxSpeedMultiplier: 1.05 }],
      ['filters', '滤清器', 1200, {}],
    ]),
    // 防护
    mods('armor', [
      ['armor_add', '附加装甲', 2800, { armorBonus: 10 }],
      ['extinguisher', '灭火器', 1500, { fireSuppression: 2 }],
      ['fire_system', '灭火系统', 3500, { fireSuppression: 3 }],
      ['era', '反应装甲', 5000, { armorBonus: 30 }],
    ]),
    // 通用
    mods('utility', [
      ['repair', '战场修理', 1500, {}],
      ['crew_train', '乘员培训', 3000, {}],
      ['optic', '瞄准镜升级', 2500, { visionMultiplier: 1.3 }],
      ['radio', '电台升级', 1200, {}],
    ]),
  ].flat();
}

function mods(
  category: ModificationCategory,
  defs: Array<[string, string, number, ModificationEffect]>,
): Modification[] {
  return defs.map(([id, name, costRp, effect]) => ({
    id,
    name,
    category,
    costRp,
    description: getDesc(id),
    effect,
  }));
}

function getDesc(id: string): string {
  const map: Record<string, string> = {
    ammo_ap: '解锁穿甲弹',
    ammo_apcr: '解锁次口径穿甲弹',
    fire_control: '提升火控精度，缩短装填',
    reload_drill: '装填手训练，装填速度 +15%',
    vertical_stab: '行进间射击更稳定',
    engine: '发动机升级，马力 +15%',
    tracks: '履带升级，转向 +10%',
    transmission: '变速箱升级，极速 +5%',
    filters: '滤清器，沙尘环境适应',
    armor_add: '附加装甲 +10mm',
    extinguisher: '装备灭火器',
    fire_system: '自动灭火系统',
    era: '反应装甲，抗化学能弹',
    repair: '加速战场修理',
    crew_train: '乘员培训，全技能 +10',
    optic: '瞄准镜升级，视野 +30%',
    radio: '电台升级，标记更准',
  };
  return map[id] ?? '';
}

/**
 * 应用改装件到机动参数
 */
export function applyMobilityMods(
  base: MobilitySpec,
  mods: Modification[],
  unlocked: Set<string>,
): MobilitySpec {
  let hp = base.horsepower;
  let speed = base.maxSpeed;
  let turret = base.turretTraverse;
  let hull = base.hullTraverse;

  for (const m of mods) {
    if (!unlocked.has(m.id)) continue;
    const e = m.effect;
    if (e.horsepowerMultiplier) hp *= e.horsepowerMultiplier;
    if (e.maxSpeedMultiplier) speed *= e.maxSpeedMultiplier;
    if (e.traverseMultiplier) {
      turret *= e.traverseMultiplier;
      hull *= e.traverseMultiplier;
    }
  }

  return {
    maxSpeed: speed,
    horsepower: hp,
    powerToWeight: hp / 50, // 简化
    turretTraverse: turret,
    hullTraverse: hull,
  };
}

/**
 * 计算改装进度（0-1）
 */
export function modificationProgress(
  mods: Modification[],
  unlocked: Set<string>,
): number {
  if (mods.length === 0) return 1;
  return unlocked.size / mods.length;
}

/**
 * 全改装的 RP 需求
 */
export function totalModRp(mods: Modification[]): number {
  return mods.reduce((s, m) => s + m.costRp, 0);
}
