// 词缀管线：聚合 base + 装备 baseStats + 词缀 mods → FinalStats
// 触发器：监听 EventBus，按概率触发词缀的机制 effect
// 装备词缀：聚合时包含装备实例上的词缀

import { EventBus, type GameEvent } from "@/engine/events";
import { AFFIXES } from "@/data/affixes";
import { EQUIPMENT } from "@/data/equipment";
import { PLAYER_BASE, WEAPON_TYPE } from "@/data/config";
import type {
  AffixDef, AffixInstance, AffixMod, EquipDef, FinalStats, StatKey,
} from "@/data/types";

export interface EquipInstance {
  defId: string;
  affixes: AffixInstance[];
}

export interface PlayerBuild {
  /** 骑士身上的圣痕（最多 6） */
  playerAffixes: AffixInstance[];
  /** 装备实例（含各自插槽上的词缀） */
  equipment: { weapon: EquipInstance | null; armor: EquipInstance | null; relic: EquipInstance | null };
  /** 永久天赋词缀（已解锁的节点 mods） */
  permaMods: AffixMod[];
}

/** 收集一个 build 上的所有词缀实例 */
function collectAllAffixes(build: PlayerBuild): AffixInstance[] {
  const all: AffixInstance[] = [...build.playerAffixes];
  for (const slot of ["weapon", "armor", "relic"] as const) {
    const eq = build.equipment[slot];
    if (eq) all.push(...eq.affixes);
  }
  return all;
}

/** 解析词缀实例 → 定义（含 tier 倍率） */
function resolveInstance(inst: AffixInstance): AffixDef | null {
  const def = AFFIXES[inst.defId];
  if (!def) return null;
  if (inst.tier !== def.tier) {
    // tier 不同时复制并按 tier 缩放数值
    return { ...def, tier: inst.tier as 1 | 2 | 3, mods: def.mods.map((m) => ({ ...m, value: m.value * inst.tier })) };
  }
  return def;
}

/** 聚合最终属性：base + 装备 baseStats + 词缀 mods（先 add 后 mul） */
export function aggregateStats(build: PlayerBuild): FinalStats {
  const add: Record<string, number> = {};
  const mul: Record<string, number> = {};

  const addMod = (m: AffixMod) => {
    if (m.op === "add") add[m.stat] = (add[m.stat] ?? 0) + m.value;
    else mul[m.stat] = (mul[m.stat] ?? 1) * m.value;
  };

  // 1. base
  const b = PLAYER_BASE;
  add.maxHp = b.maxHp;
  add.damage = b.attackDamage[1]; // 以中段连斩为基准伤害
  add.attackSpeed = b.baseAttackSpeed;
  add.critRate = b.baseCritRate;
  add.critDamage = b.baseCritDamage;
  add.moveSpeed = b.speed;
  add.focusMax = 100;
  add.focusRegen = 8;
  add.dashCooldown = b.dashCooldown;
  add.armor = b.baseArmor;
  add.lifesteal = b.baseLifesteal;
  add.knockback = b.baseKnockback;

  // 2. 装备 baseStats
  for (const slot of ["weapon", "armor", "relic"] as const) {
    const eq = build.equipment[slot];
    if (eq) {
      const def: EquipDef | undefined = EQUIPMENT[eq.defId];
      if (def?.baseStats) {
        for (const [k, v] of Object.entries(def.baseStats)) {
          if (v !== undefined) add[k] = (add[k] ?? 0) + v;
        }
      }
    }
  }

  // 3. 永久天赋 mods
  for (const m of build.permaMods) addMod(m);

  // 4. 词缀 mods（玩家身上 + 装备插槽）
  const allAffixes = collectAllAffixes(build);
  for (const inst of allAffixes) {
    const def = resolveInstance(inst);
    if (def) for (const m of def.mods) addMod(m);
  }

  // 合成：final = (base + add) * mul
  const final = (k: StatKey, defaultMul = 1) =>
    (add[k] ?? 0) * (mul[k] ?? defaultMul);

  // 5. 武器类型倍率：damage/attackSpeed/knockback 乘以对应倍率，critRate 加成
  const weaponDef = build.equipment.weapon ? EQUIPMENT[build.equipment.weapon.defId] : null;
  const wt = weaponDef?.weaponType ? WEAPON_TYPE[weaponDef.weaponType] : null;
  const dmgMult = wt?.damageMult ?? 1;
  const spdMult = wt?.speedMult ?? 1;
  const kbMult = wt?.knockbackMult ?? 1;
  const critBonus = wt?.critBonus ?? 0;
  // 法杖额外：专注回复 +50%，技能伤害 +20%（以 focusRegen 与 damage 体现）
  const staffFocusBonus = weaponDef?.weaponType === "staff" ? 1.5 : 1;

  return {
    damage: final("damage") * dmgMult,
    attackSpeed: final("attackSpeed") * spdMult,
    critRate: (add.critRate ?? 0) + critBonus,
    critDamage: add.critDamage ?? 0,
    moveSpeed: final("moveSpeed"),
    maxHp: final("maxHp"),
    focusMax: final("focusMax"),
    focusRegen: final("focusRegen") * staffFocusBonus,
    dashCooldown: final("dashCooldown"),
    armor: add.armor ?? 0,
    lifesteal: add.lifesteal ?? 0,
    knockback: final("knockback") * kbMult,
  };
}

/** 词缀触发器系统：监听事件总线，响应词缀触发 */
export class AffixTriggerSystem {
  private cooldowns = new Map<string, number>(); // affixId → 剩余冷却
  private player: number | null = null;
  private unsubscribers: Array<() => void> = [];

  constructor(
    private bus: EventBus,
    private getPlayerBuild: () => PlayerBuild,
  ) {}

  setPlayer(e: number) { this.player = e; }

  /** 注册监听（在游戏开始时调用一次） */
  register() {
    this.unsubscribe();
    const triggers = ["onHit", "onCrit", "onKill", "onHurt", "onDash", "onCast", "aura"];
    for (const t of triggers) {
      this.unsubscribers.push(
        this.bus.on(t, (e) => this.handle(t as AffixTriggerKind, e)),
      );
    }
  }

  /** 每帧更新冷却 */
  update(dt: number) {
    for (const [k, v] of this.cooldowns) {
      const nv = v - dt;
      if (nv <= 0) this.cooldowns.delete(k);
      else this.cooldowns.set(k, nv);
    }
  }

  private handle(kind: AffixTriggerKind, e: GameEvent) {
    const build = this.getPlayerBuild();
    const allAffixes = collectAllAffixes(build);
    for (const inst of allAffixes) {
      const def = resolveInstance(inst);
      if (!def?.trigger) continue;
      if (def.trigger.kind !== kind) continue;
      // 冷却检查
      if (def.trigger.cooldown) {
        const key = `${inst.defId}`;
        if (this.cooldowns.has(key)) continue;
        this.cooldowns.set(key, def.trigger.cooldown);
      }
      // 概率检查
      if (def.trigger.chance && Math.random() > def.trigger.chance) continue;
      // 执行 effect（实际副作用由 GameEngine 处理，这里 emit 一个 effect 事件）
      this.bus.emit({
        type: "affixEffect",
        source: this.player ?? undefined,
        target: e.target,
        x: e.x,
        y: e.y,
        payload: { affixId: inst.defId, effect: def.trigger.effect, originalEvent: e },
      });
    }
  }

  unsubscribe() {
    for (const u of this.unsubscribers) u();
    this.unsubscribers.length = 0;
  }
}

type AffixTriggerKind = "onHit" | "onCrit" | "onKill" | "onHurt" | "onDash" | "onCast" | "aura";
