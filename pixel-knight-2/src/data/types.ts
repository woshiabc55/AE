// ===== 像素骑士 II：圣痕纪元 — 全局类型 =====

// 稀有度
export type Rarity = "common" | "rare" | "epic" | "legendary";

// 词缀相关
export type StatKey =
  | "damage"
  | "attackSpeed"
  | "critRate"
  | "critDamage"
  | "moveSpeed"
  | "maxHp"
  | "focusRegen"
  | "focusMax"
  | "dashCooldown"
  | "armor"
  | "lifesteal"
  | "knockback"
  | "jumpVel";

export type AffixOp = "add" | "mul";
export type AffixMod = { stat: StatKey; op: AffixOp; value: number };

// 词缀触发器（机制类词缀）
export type AffixTriggerKind =
  | "onHit" // 命中敌人
  | "onCrit" // 暴击时
  | "onKill" // 击杀时
  | "onHurt" // 受击时
  | "onDash" // 冲刺时
  | "onCast" // 释放技能时
  | "aura"; // 光环（持续）

export type AffixTrigger = {
  kind: AffixTriggerKind;
  effect: TriggerEffect;
  chance?: number; // 触发概率
  cooldown?: number; // 触发冷却
};

export type TriggerEffect =
  | { type: "spawnProjectile"; kind: ProjectileKind; count: number; angle?: number }
  | { type: "heal"; amount: number }
  | { type: "shield"; amount: number; duration: number }
  | { type: "aoeDamage"; radius: number; damage: number }
  | { type: "buff"; stat: StatKey; op: AffixOp; value: number; duration: number }
  | { type: "thorns"; multiplier: number };

export type AffixId = string;
export interface AffixDef {
  id: AffixId;
  name: string;
  rarity: Rarity;
  tier: 1 | 2 | 3;
  mods: AffixMod[];
  trigger?: AffixTrigger;
  desc: string;
}

export interface AffixInstance {
  defId: AffixId;
  tier: number;
}

// 技能
export type SkillTree = "holy" | "umbra" | "berserk";
export type SkillId = string;
export interface SkillDef {
  id: SkillId;
  name: string;
  tree: SkillTree;
  cost: number; // 专注消耗
  cooldown: number;
  castTime: number;
  damage: number;
  type: "melee" | "projectile" | "aoe" | "buff" | "dash" | "summon";
  range?: number;
  radius?: number;
  desc: string;
  color: string;
  key: string; // 触发键
}

// 敌人
export type EnemyKind = string;
export interface EnemyDef {
  id: EnemyKind;
  name: string;
  baseHp: number;
  damage: number;
  speed: number;
  width: number;
  height: number;
  attackRange: number;
  detectRange: number;
  attackWindup: number;
  attackActive: number;
  scoreValue: number;
  shardValue: number;
  ai: "melee" | "ranged" | "flyer" | "charger" | "tank";
  sprite: string; // 精灵 id
  theme: string;
}

// Boss
export type BossId = string;
export interface BossPhaseDef {
  hpThreshold: number; // 进入此阶段的 hp 比例
  speedMul: number;
  damageMul: number;
  patterns: string[]; // 可用模式
}
export interface BossDef {
  id: BossId;
  name: string;
  title: string;
  maxHp: number;
  width: number;
  height: number;
  damage: number;
  speed: number;
  phases: BossPhaseDef[];
  shardValue: number;
  sprite: string;
  themeColor: string;
  isHidden?: boolean;
}

// 装备
export type EquipSlot = "weapon" | "armor" | "relic";
export type EquipId = string;
// 武器类型：决定攻击模式与伤害修正
export type WeaponType = "sword" | "axe" | "spear" | "staff";

export interface WeaponTypeProps {
  /** 伤害倍率（乘到最终伤害） */
  damageMult: number;
  /** 攻速倍率 */
  speedMult: number;
  /** 攻击范围修正（命中盒宽度倍率） */
  reachMult: number;
  /** 击退倍率 */
  knockbackMult: number;
  /** 暴击率加成 */
  critBonus: number;
  /** 攻击段数（连击中实际挥砍次数，每段独立命中检测） */
  hits: number;
  /** 是否横扫（命中盒变高，可斩到跳跃中的敌人） */
  cleave: boolean;
  /** 类型描述 */
  label: string;
  desc: string;
}

export interface EquipDef {
  id: EquipId;
  name: string;
  slot: EquipSlot;
  rarity: Rarity;
  baseStats: Partial<Record<StatKey, number>>;
  affixSlots: number; // 词缀插槽数
  desc: string;
  sprite: string;
  weaponType?: WeaponType; // 仅 weapon 槽位有
}

// 章节
export interface WaveDef { count: number; interval: number; enemies: EnemyKind[]; label: string; }
export interface RoomDef {
  type: "combat" | "elite" | "treasure" | "shop" | "boss" | "rest";
  waves?: WaveDef[];
  label: string;
}
export interface ChapterDef {
  id: number;
  name: string;
  subtitle: string;
  theme: "graveyard" | "swamp" | "frost" | "throne" | "volcano" | "void";
  rooms: RoomDef[];
  boss: BossId;
  unlockShards: number;
}

// 永久天赋
export type PermaId = string;
export interface PermaNode {
  id: PermaId;
  name: string;
  desc: string;
  cost: number;
  mods: AffixMod[];
  requires?: PermaId[];
}

// ===== ECS 组件类型 =====
export interface TransformC {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  grounded: boolean;
}
export interface HealthC {
  hp: number;
  maxHp: number;
  flash: number;
  dead: boolean;
  deadTime: number;
  removeMe: boolean;
  invincible: number;
}
export interface CombatC {
  damage: number;
  knockback: number;
  critRate: number;
  critDamage: number;
  attackState: "idle" | "windup" | "active" | "recover";
  attackProgress: number;
  attackCooldown: number;
  attackTimer: number;
  attackIndex: number;
}
export interface AIC {
  kind: string;
  state: string;
  stateTime: number;
  pattern: string;
  patternTimer: number;
  target: number | null;
  patrolDir: 1 | -1;
  spawnX: number;
  isBoss: boolean;
}
export interface AffixesC { list: AffixInstance[]; }
export interface RenderableC {
  sprite: string;
  stateTime: number;
  runPhase: number;
  flash: number;
  scale: number;
}
export interface ProjectileC {
  kind: ProjectileKind;
  x: number;
  y: number;
  life: number;
  maxLife: number;
  radius: number;
  damage: number;
  pierce: boolean;
  hitSet: Set<number>;
  vx: number;
  vy: number;
  fromPlayer: boolean;
  // 落雷专用
  landed?: boolean;
  landTimer?: number;
  targetX?: number;
  targetY?: number;
}
export interface PlayerCtrlC {
  input: InputState;
  focus: number;
  maxFocus: number;
  cooldowns: Record<string, number>;
  castTimer: number;
  castTotal: number;
  casting: string | null;
  jumpsLeft: number;
  dashCooldown: number;
  comboCount: number;
  comboTimer: number;
  bloodlustTimer: number;
}
export interface ColliderC { w: number; h: number; }

export type ProjectileKind = "holyBolt" | "lightning" | "poisonBall" | "iceSpike" | "shadowBolt" | "fireball" | "holyWave";

// ===== 粒子 =====
export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
  kind: "blood" | "spark" | "dust" | "ember";
}

// ===== 输入 =====
export interface InputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jumpHeld: boolean;
  attackHeld: boolean;
  dashHeld: boolean;
  jumpPressed: boolean;
  attackPressed: boolean;
  dashPressed: boolean;
  skillPressed: Record<string, boolean>;
  interactPressed: boolean;
}

// ===== 游戏状态 =====
export type GamePhase =
  | "title"
  | "sanctuary"
  | "codex"
  | "runIntro"
  | "roomIntro"
  | "playing"
  | "paused"
  | "altar"
  | "shop"
  | "camp"
  | "bossIntro"
  | "bossDefeated"
  | "death"
  | "victory";

export type RoomType = "combat" | "elite" | "treasure" | "shop" | "boss" | "rest";

// ===== 引擎快照（推给 UI）=====
export interface EngineSnapshot {
  phase: GamePhase;
  hp: number;
  maxHp: number;
  focus: number;
  maxFocus: number;
  combo: number;
  score: number;
  shards: number;
  chapter: number;
  room: number;
  totalRooms: number;
  roomType: RoomType;
  roomLabel: string;
  enemiesLeft: number;
  cooldowns: Record<string, number>;
  playerAffixes: AffixInstance[];
  equipment: { weapon: string | null; armor: string | null; relic: string | null };
  bossActive: boolean;
  bossName: string;
  bossHp: number;
  bossMaxHp: number;
  bossPhase: number;
  bossTitle: string;
  altarChoices: AffixDef[];
  shopItems: EquipDef[];
  transitionText: string;
  stats: FinalStats;
  activeSkills: (string | null)[];
}

export interface FinalStats {
  damage: number;
  attackSpeed: number;
  critRate: number;
  critDamage: number;
  moveSpeed: number;
  maxHp: number;
  focusMax: number;
  focusRegen: number;
  dashCooldown: number;
  armor: number;
  lifesteal: number;
  knockback: number;
}

// ===== 存档 =====
export interface SaveData {
  stigmataShards: number;
  unlockedPermas: PermaId[];
  codex: { affixes: AffixId[]; enemies: EnemyKind[]; bosses: BossId[] };
  bestRun: { chapter: number; kills: number; combo: number };
}
