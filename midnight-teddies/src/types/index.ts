// ===== 核心类型定义 =====

export type AnimatronicId = "teddy" | "bunny" | "chickie" | "foxy";

export type LocationId =
  | "stage" // 舞台
  | "dining" // 就餐区
  | "backstage" // 后台
  | "restrooms" // 洗手间
  | "kitchen" // 厨房
  | "westHall" // 西厅
  | "westCorner" // 西厅角
  | "eastHall" // 东厅
  | "eastCorner" // 东厅角
  | "pirateCove" // 海盗窟
  | "office" // 办公室
  | "leftDoor" // 左门口
  | "rightDoor"; // 右门口

export type DoorSide = "left" | "right";

export interface AILevels {
  teddy: number; // 0-20
  bunny: number;
  chickie: number;
  foxy: number;
}

export interface GameSettings {
  masterVolume: number; // 0-1
  sfxVolume: number; // 0-1
  screenShake: boolean;
}

export interface SaveRecord {
  id: string; // 固定 "main"
  highestNight: number; // 已解锁最高夜晚 (1-7)
  nightsCompleted: number[]; // 已通关夜晚列表
  customConfig: AILevels; // 上次自定义夜配置
  settings: GameSettings;
  updatedAt: number;
}

export interface AnimatronicState {
  id: AnimatronicId;
  aiLevel: number;
  location: LocationId;
  pathIndex: number;
  isAtDoor: boolean;
  isAttacking: boolean;
  moveCooldown: number; // ms 直到下次移动检查
  // Foxy 专用：海盗窟幕布阶段 0-3
  coveStage: number;
  // Foxy 冲刺状态
  isSprinting: boolean;
}

export interface OfficeState {
  leftDoorClosed: boolean;
  rightDoorClosed: boolean;
  leftLightOn: boolean;
  rightLightOn: boolean;
  monitorUp: boolean;
}

export interface PowerState {
  percent: number; // 0-100
  outage: boolean;
  usageLevel: number; // 1-4 当前用电等级（用于 HUD 显示）
}

export interface CameraDef {
  id: string; // "1A".."7"
  name: string;
  location: LocationId;
  hasStatic: boolean;
  viewAngle: "wide" | "corner" | "hall" | "cove";
}

export type GamePhase =
  | "menu"
  | "nightIntro"
  | "playing"
  | "win"
  | "gameover"
  | "custom"
  | "gallery";

export interface GameSession {
  night: number;
  hour: number; // 0-6 (0=12AM, 6=6AM 通关)
  phase: GamePhase;
  animatronics: Record<AnimatronicId, AnimatronicState>;
  office: OfficeState;
  power: PowerState;
  currentCamera: string;
  phoneCallIndex: number;
  // 停电后 Freddy 八音盒倒计时
  outageTimer: number;
  // 跳跃惊吓的玩偶 id
  jumpscareBy: AnimatronicId | null;
}

export interface CharacterInfo {
  id: AnimatronicId;
  name: string;
  nameEn: string;
  color: string;
  species: string;
  role: string;
  description: string;
  attackSide: DoorSide | "left-sprint";
  path: LocationId[];
}
