// 残响 II · SELRAF PROTOCOL — 共享类型定义
// 第二代核心类型：服务于 PvE 战役 / 战斗深化 / 内容生态三大方向

// ============ 基础枚举 ============

export type OperatorClass = "assault" | "recon" | "support" | "medic" | "engineer";
export type FactionId = "protocol" | "heretic" | "civic" | "void";
export type WeaponType = "ar" | "dmr" | "lmg" | "smg" | "sniper" | "shotgun" | "pistol" | "special";
export type DamageType = "kinetic" | "explosive" | "energy" | "incendiary" | "cryo";
export type AmmoType = "light" | "heavy" | "shotgun" | "pistol" | "special" | "energy";
export type Tier = 1 | 2 | 3 | 4 | 5;

// ============ 武器系统 ============

export interface WeaponDef {
  id: string;
  name: string;
  weaponType: WeaponType;
  tier: Tier;
  ammoType: AmmoType;
  damageType: DamageType;
  magSize: number;
  reserveAmmo: number;
  fireDelay: number;
  damage: number;
  damageFalloff: { range: number; mult: number }[]; // 距离衰减曲线
  baseSpread: number;
  bloom: number;
  bloomMax: number;
  bloomRecover: number;
  recoil: number;
  recoilRecover: number;
  recoilYaw: number;
  swayBase: number;
  adsFov: number;
  adsSpreadMult: number;
  moveSpreadMult: number;
  headMult: number;
  range: number;
  reloadTime: number;
  // 第二代新增：投射物模式（榴弹/能量）
  projectile?: "hit" | "travel" | "arc";
  projectileSpeed?: number; // travel/arc 模式
  projectileRadius?: number; // 溅射半径
  // 配件槽位
  attachmentSlots: AttachmentSlot[];
  desc: string;
  // PvE 解锁条件
  unlockCondition?: string;
}

export type AttachmentSlot = "scope" | "magazine" | "barrel" | "grip" | "stock" | "muzzle" | "laser" | "underbarrel";

export interface AttachmentDef {
  id: string;
  name: string;
  slot: AttachmentSlot;
  tier: Tier;
  price: number;
  // 词条属性：可正可负
  stats: Partial<WeaponStats>;
  desc: string;
}

export interface WeaponStats {
  damage: number;
  fireDelay: number;
  magSize: number;
  reserveAmmo: number;
  baseSpread: number;
  bloom: number;
  bloomMax: number;
  bloomRecover: number;
  recoil: number;
  recoilRecover: number;
  recoilYaw: number;
  adsFov: number;
  adsSpeed: number;
  adsSpreadMult: number;
  moveSpreadMult: number;
  reloadTime: number;
  range: number;
  swayBase: number;
  headMult: number;
}

// ============ 干员 + 技能系统 ============

export interface SkillDef {
  id: string;
  name: string;
  type: "active" | "passive" | "ultimate";
  cooldown: number; // 秒
  duration: number; // 持续时间(主动)
  desc: string;
  // 主动技能效果（执行函数在 SkillLibrary 中映射）
  effect: SkillEffectId;
}

export type SkillEffectId =
  | "heal_self"
  | "heal_aoe"
  | "ammo_resupply"
  | "shield_deploy"
  | "scan_pulse"
  | "cloak"
  | "sprint_boost"
  | "rage_mode"
  | "turret_deploy"
  | "drone_scout"
  | "emp_blast"
  | "smoke_screen";

export interface OperatorDef {
  id: OperatorClass;
  name: string;
  role: string;
  faction: FactionId;
  maxHp: number;
  armor: number;
  armorPoints: number;
  speed: number;
  spread: number;
  color: string;
  desc: string;
  // 第二代：技能系统（被动 + 主动 + 终极）
  passive: SkillDef;
  active: SkillDef;
  ultimate: SkillDef;
  // 天赋树 ID
  talentTreeId: string;
  defaultWeaponId: string;
}

// ============ 天赋树 ============

export interface TalentNode {
  id: string;
  name: string;
  desc: string;
  tier: number; // 0-4（5 层）
  branch: "combat" | "survival" | "utility";
  // 加成效果（应用到玩家属性）
  bonuses: Partial<PlayerBonuses>;
  prerequisites: string[]; // 前置节点 ID
  cost: number; // 天赋点消耗
}

export interface PlayerBonuses {
  maxHp: number;
  maxArmor: number;
  speed: number;
  damageMult: number;
  reloadSpeedMult: number;
  spreadMult: number;
  recoilMult: number;
  ammoMult: number;
  xpMult: number;
  currencyMult: number;
  critChance: number;
  critMult: number;
}

export interface TalentTree {
  id: string;
  operatorId: OperatorClass;
  nodes: TalentNode[];
}

// ============ PvE 战役系统 ============

export interface CampaignChapter {
  id: string;
  index: number;
  title: string;
  subtitle: string;
  briefing: string; // 任务简报
  mapId: string;
  missions: MissionDef[];
  // 解锁条件：前置章节完成
  requires?: string[];
  reward: ChapterReward;
}

export interface MissionDef {
  id: string;
  title: string;
  type: MissionType;
  objectives: ObjectiveDef[];
  // 推荐配置
  recommendedLevel: number;
  recommendedPower: number;
  // 失败条件
  failCondition?: FailCondition;
  // 警戒度系统：玩家被发现时累积
  alertEnabled: boolean;
  alertThreshold?: number;
}

export type MissionType =
  | "elimination"   // 歼灭
  | "extraction"    // 撤离
  | "sabotage"      // 破坏
  | "defense"       // 防御
  | "escort"        // 护送
  | "boss"          // Boss 战
  | "stealth";      // 潜行

export interface ObjectiveDef {
  id: string;
  text: string;
  type: "kill" | "reach" | "interact" | "defend" | "collect" | "survive" | "extract" | "escort";
  target: number;
  // 触发器（位置/区域）
  triggerZone?: { x: number; z: number; r: number };
  hidden?: boolean; // 隐藏目标
  optional?: boolean;
}

export type FailCondition = "playerDeath" | "timer" | "alertMax" | "objectiveDestroyed";

export interface ChapterReward {
  xp: number;
  currency: number;
  unlocks?: string[]; // 解锁武器/干员/配件 ID
  talentPoints: number;
}

// ============ 剧情/对话 ============

export interface DialogueLine {
  speaker: string;
  portrait?: string;
  text: string;
  // 触发时机
  trigger: DialogueTrigger;
}

export interface DialogueTrigger {
  type: "missionStart" | "objectiveComplete" | "alert" | "playerDown" | "missionEnd" | "proximity";
  targetId?: string; // 关联目标/区域 ID
}

export interface NarrativeBeat {
  id: string;
  chapterId: string;
  dialogue: DialogueLine[];
  // 旁白字幕
  narration?: string;
  // 触发条件
  trigger: NarrativeTrigger;
}

export interface NarrativeTrigger {
  type: "chapterStart" | "chapterEnd" | "objective" | "alert" | "timer" | "killStreak";
  value?: string | number;
}

// ============ 地图 ============

export interface MapDef {
  id: string;
  name: string;
  biome: "urban" | "industrial" | "frost" | "desert" | "jungle" | "void" | "facility";
  rows: string[];
  fogColor: string;
  ambientColor: string;
  // 第二代：地图特性
  features: MapFeature[];
  size: "small" | "medium" | "large" | "vast";
  desc: string;
}

export type MapFeature = "highGround" | "destructible" | "vertical" | "dynamic" | "fog" | "night" | "radiation";

// ============ 敌人 AI（PvE）============

export interface EnemyDef {
  id: string;
  name: string;
  faction: FactionId;
  type: EnemyType;
  maxHp: number;
  armor: number;
  damage: number;
  speed: number;
  // AI 行为
  behavior: EnemyBehavior;
  // 掉落
  drops?: DropTable[];
  // 警戒度贡献
  alertContribution: number;
  color: string;
  desc: string;
}

export type EnemyType =
  | "grunt"      // 杂兵
  | "elite"      // 精英
  | "sniper"     // 狙击手
  | "heavy"      // 重装
  | "medic"      // 医疗兵
  | "engineer"   // 工程兵
  | "boss"       // Boss
  | "turret"     // 固定炮塔
  | "drone";     // 无人机

export type EnemyBehavior =
  | "aggressive"    // 主动冲锋
  | "tactical"      // 战术推进
  | "defensive"     // 防守
  | "ambush"        // 伏击
  | "support"       // 后排支援
  | "patrol"        // 巡逻
  | "sniper";       // 远距狙杀

export interface DropTable {
  itemId: string;
  chance: number;
  amount?: number;
}

// ============ 阵营 ============

export interface FactionDef {
  id: FactionId;
  name: string;
  shortName: string;
  color: string;
  ideology: string;
  // 阵营关系（敌对/中立/友方）
  relations: Record<FactionId, "hostile" | "neutral" | "ally">;
  desc: string;
}

// ============ 游戏模式 ============

export interface ModeDef {
  id: string;
  name: string;
  code: string;
  type: "pve" | "pvp" | "training";
  // PvE 模式特性
  isCampaign?: boolean;
  hasAlert?: boolean;       // 警戒度
  hasNarrative?: boolean;   // 剧情
  respawn: boolean;
  // PvE：敌人波次配置
  waveConfig?: WaveConfig;
  desc: string;
}

export interface WaveConfig {
  spawnInterval: number;
  scaleWithPlayers: boolean;
  bossWaves: number[]; // 第几波出现 Boss
}

// ============ 可破坏物 / 掩体 ============

export interface DestructibleDef {
  id: string;
  name: string;
  maxHp: number;
  // 掩体保护等级（0=无保护, 1=半身, 2=全身）
  coverLevel: 0 | 1 | 2;
  // 破坏后掉落
  dropChance: number;
  drops?: string[];
  // 材质类型（影响弹孔/破坏效果）
  material: "wood" | "concrete" | "metal" | "glass";
  desc: string;
}

// ============ 玩家档案 ============

export interface PlayerProfile {
  version: 2;
  playerId: string;
  displayName: string;
  level: number;
  xp: number;
  currency: number;
  // 战役进度
  campaignProgress: Record<string, ChapterProgress>;
  // 干员养成
  operatorProgress: Record<OperatorClass, OperatorProgress>;
  // 当前选中的干员
  activeOperator: OperatorClass;
  // 装备配置
  loadout: Record<OperatorClass, string>;
  weaponAttachments: Record<string, Partial<Record<AttachmentSlot, string>>>;
  unlockedWeapons: string[];
  unlockedAttachments: string[];
  unlockedOperators: OperatorClass[];
  // 天赋点分配
  talentAllocations: Record<OperatorClass, Record<string, number>>;
  talentPoints: Record<OperatorClass, number>;
  // 商城
  unlockedSkins: string[];
  unlockedEffects: string[];
  equippedSkin: string;
  equippedEffect: string;
  // 统计
  stats: PvEStats;
  // 设置
  cheatMode: boolean;
}

export interface ChapterProgress {
  status: "locked" | "available" | "inProgress" | "completed";
  bestRank?: "S" | "A" | "B" | "C";
  objectivesCompleted: string[];
  playTime: number;
  attempts: number;
}

export interface OperatorProgress {
  level: number;
  xp: number;
  mastery: number; // 精通等级
}

export interface PvEStats {
  totalKills: number;
  totalMissions: number;
  missionsSucceeded: number;
  missionsFailed: number;
  bestKillStreak: number;
  totalPlayTime: number;
  bossKills: number;
  headshots: number;
  stealthKills: number;
}

// ============ 实时战斗状态 ============

export interface CombatState {
  hp: number;
  maxHp: number;
  armor: number;
  armorPoints: number;
  maxArmor: number;
  ammo: number;
  magSize: number;
  reserveAmmo: number;
  reloading: boolean;
  // 第二代新增
  alertLevel: number; // 0-100 警戒度
  alertState: "clear" | "suspicious" | "detected" | "hunted";
  killStreak: number;
  skillCooldowns: Record<string, number>; // skillId -> 剩余秒
  activeBuffs: ActiveBuff[];
  alive: boolean;
}

export interface ActiveBuff {
  id: string;
  name: string;
  remaining: number;
  duration: number;
  type: "heal" | "shield" | "speed" | "damage" | "cloak" | "rage";
}

// ============ 触发器系统 ============

export interface TriggerDef {
  id: string;
  type: "area" | "kill" | "interact" | "timer" | "item" | "alert";
  // 区域触发器
  zone?: { x: number; z: number; r: number };
  // 击杀触发器
  targetId?: string;
  targetCount?: number;
  // 计时器
  delay?: number;
  // 触发后执行的事件链
  actions: TriggerAction[];
  // 单次触发
  once: boolean;
}

export interface TriggerAction {
  type: "spawn" | "dialogue" | "objective" | "alert" | "buff" | "win" | "lose" | "camera" | "sound";
  payload: TriggerActionPayload;
}

export type TriggerActionPayload =
  | { enemyId: string; count: number; x: number; z: number }
  | { dialogueId: string }
  | { objectiveId: string; state: "activate" | "complete" | "fail" }
  | { level: number }
  | { buffId: string; duration: number }
  | { winner: "player" | "enemy" }
  | { cameraTarget: string }
  | { soundId: string };
