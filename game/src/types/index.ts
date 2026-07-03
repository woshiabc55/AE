// 全局类型定义 · 像素特遣队 PIXEL STRIKE

/** 2D 向量（地图坐标系，单位为格） */
export interface Vec2 {
  x: number;
  y: number;
}

/** 武器 ID */
export type WeaponId = "pistol" | "rifle" | "shotgun";

/** 敌人类型 */
export type EnemyType = "grunt" | "rifleman" | "shotgunner";

/** 敌人 AI 状态 */
export type EnemyState = "IDLE" | "ALERT" | "CHASE" | "ATTACK" | "DEAD";

/** 拾取物类型 */
export type PickupType = "ammo" | "med" | "armor";

/** 场景状态机 */
export type SceneState =
  | "MENU"
  | "LOADING"
  | "PLAYING"
  | "PAUSED"
  | "VICTORY"
  | "DEFEAT";

/** 武器静态定义 */
export interface WeaponDef {
  id: WeaponId;
  name: string;
  damage: number;
  /** 射击间隔（毫秒） */
  fireRate: number;
  magSize: number;
  /** 散布角度（弧度） */
  spread: number;
  auto: boolean;
  /** 霰弹枪弹丸数 */
  pellets?: number;
  /** 换弹时间（毫秒） */
  reloadTime: number;
  /** 射程（格） */
  range: number;
}

/** 玩家运行时状态 */
export interface Player {
  pos: Vec2;
  /** 朝向角（弧度） */
  dir: number;
  /** 俯仰角（弧度，正为仰视） */
  pitch: number;
  hp: number;
  armor: number;
  weapon: WeaponId;
  /** 每种武器的备弹量 */
  ammo: Record<WeaponId, number>;
  /** 每种武器的弹匣余量 */
  magAmmo: Record<WeaponId, number>;
  /** 已拥有的武器 */
  owned: WeaponId[];
  /** 受击红边计时 */
  hurtFlash: number;
}

/** 敌人运行时状态 */
export interface Enemy {
  id: number;
  pos: Vec2;
  dir: number;
  hp: number;
  maxHp: number;
  state: EnemyState;
  type: EnemyType;
  /** 攻击冷却（秒） */
  fireCooldown: number;
  /** 受击闪烁计时 */
  hurtFlash: number;
  /** 巡逻目标 */
  patrolTarget: Vec2 | null;
  /** 死亡动画计时 */
  deadTimer: number;
  /** 警觉计时（发现玩家后多久仍追击） */
  alertTimer: number;
  /** 步行动画相位 */
  animPhase: number;
  /** 是否已被击杀计入 */
  counted: boolean;
}

/** 拾取物运行时状态 */
export interface Pickup {
  id: number;
  pos: Vec2;
  type: PickupType;
  taken: boolean;
  /** 浮动动画相位 */
  animPhase: number;
}

/** 精灵（敌人/拾取物）渲染描述 */
export interface SpriteInstance {
  pos: Vec2;
  /** 精灵图集 key */
  texKey: string;
  /** 垂直锚点偏移（0=贴地，正值上抬） */
  vMove: number;
  /** 缩放倍率 */
  scale: number;
  /** 透明度 */
  alpha: number;
}

/** 关卡数据 */
export interface LevelData {
  name: string;
  /** 显示用副标题 */
  subtitle: string;
  /** 二维网格，0=空地，>0=墙（值为纹理 id） */
  grid: number[][];
  wallTex: number[];
  spawn: Vec2;
  spawnDir: number;
  enemies: { pos: Vec2; type: EnemyType }[];
  pickups: { pos: Vec2; type: PickupType }[];
}

/** 设置 */
export interface Settings {
  /** 鼠标灵敏度（弧度/像素，基准 0.0025） */
  sensitivity: number;
  /** 像素缩放倍数（内部分辨率 = 屏幕尺寸 / scale） */
  pixelSize: number;
  sound: boolean;
}

/** 单局战绩 */
export interface RunStats {
  kills: number;
  totalEnemies: number;
  /** 用时（秒） */
  time: number;
  /** 命中弹丸数 */
  hits: number;
  /** 发射弹丸数 */
  shots: number;
  /** 评级 */
  rank: "S" | "A" | "B" | "C";
}

/** 存档数据 */
export interface SaveData {
  bestTime: Record<string, number>;
  bestKills: Record<string, number>;
  settings: Settings;
}
