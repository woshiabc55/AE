// 干员职业定义：突击 / 侦察 / 支援

export type OperatorClass = "assault" | "recon" | "support";
export type Team = "alpha" | "bravo"; // alpha=友军(蓝) bravo=敌军(红)
export type WeaponType = "ar" | "dmr" | "lmg" | "smg" | "sniper" | "shotgun" | "pistol";

// —— 武器库定义（可序列化 ID，供仓库/联机引用）——
export interface WeaponDef {
  id: string; // 序列化 ID（联机同步用）
  name: string;
  weaponType: WeaponType;
  tier: 1 | 2 | 3; // 等级（仓库解锁/价值）
  magSize: number;
  reserveAmmo: number;
  fireDelay: number; // 射击间隔(秒)
  damage: number;
  baseSpread: number;
  bloom: number;
  bloomMax: number;
  bloomRecover: number;
  recoil: number;
  recoilRecover: number;
  recoilYaw: number; // 水平后坐力幅度(弧度，左右随机偏移)
  swayBase: number; // 静止呼吸晃动幅度(弧度)
  adsFov: number;
  adsSpreadMult: number;
  moveSpreadMult: number;
  headMult: number;
  range: number;
  reloadTime: number; // 装弹时间(秒)
  desc: string;
}

// 武器库：每类干员有 2 把可选武器（默认 + 解锁）
export const WEAPONS: Record<string, WeaponDef> = {
  // —— 突击步枪 AR ——
  ar_vk12: {
    id: "ar_vk12", name: "VK-12 突击步枪", weaponType: "ar", tier: 1,
    magSize: 30, reserveAmmo: 120, fireDelay: 0.11, damage: 22,
    baseSpread: 0.010, bloom: 0.0045, bloomMax: 0.065, bloomRecover: 0.20,
    recoil: 0.0060, recoilRecover: 0.10, recoilYaw: 0.0018, swayBase: 0.004,
    adsFov: 55, adsSpreadMult: 0.30,
    moveSpreadMult: 2.0, headMult: 2.0, range: 55, reloadTime: 2.0,
    desc: "均衡型突击步枪，中距稳定输出。",
  },
  ar_rx9: {
    id: "ar_rx9", name: "RX-9 短突", weaponType: "ar", tier: 2,
    magSize: 25, reserveAmmo: 100, fireDelay: 0.085, damage: 18,
    baseSpread: 0.014, bloom: 0.0050, bloomMax: 0.075, bloomRecover: 0.22,
    recoil: 0.0050, recoilRecover: 0.11, recoilYaw: 0.0022, swayBase: 0.005,
    adsFov: 58, adsSpreadMult: 0.35,
    moveSpreadMult: 1.6, headMult: 1.8, range: 42, reloadTime: 1.8,
    desc: "高射速近战型，机动性佳，远距衰减明显。",
  },
  // —— 战术步枪 / 精确射手 DMR ——
  dmr_sr7: {
    id: "dmr_sr7", name: "SR-7 战术步枪", weaponType: "dmr", tier: 1,
    magSize: 20, reserveAmmo: 90, fireDelay: 0.16, damage: 34,
    baseSpread: 0.005, bloom: 0.0020, bloomMax: 0.030, bloomRecover: 0.13,
    recoil: 0.0120, recoilRecover: 0.07, recoilYaw: 0.0010, swayBase: 0.0025,
    adsFov: 40, adsSpreadMult: 0.18,
    moveSpreadMult: 3.0, headMult: 2.5, range: 72, reloadTime: 2.2,
    desc: "高单发伤害，配瞄准镜，侧翼穿插利器。",
  },
  dmr_km4: {
    id: "dmr_km4", name: "KM-4 半自动", weaponType: "dmr", tier: 2,
    magSize: 15, reserveAmmo: 75, fireDelay: 0.13, damage: 40,
    baseSpread: 0.006, bloom: 0.0030, bloomMax: 0.040, bloomRecover: 0.14,
    recoil: 0.0140, recoilRecover: 0.06, recoilYaw: 0.0014, swayBase: 0.0028,
    adsFov: 38, adsSpreadMult: 0.20,
    moveSpreadMult: 3.2, headMult: 2.4, range: 78, reloadTime: 2.4,
    desc: "更高单发伤害，射速略快，后坐力更强。",
  },
  // —— 轻机枪 LMG ——
  lmg_mgx: {
    id: "lmg_mgx", name: "MG-X 轻机枪", weaponType: "lmg", tier: 1,
    magSize: 50, reserveAmmo: 200, fireDelay: 0.09, damage: 16,
    baseSpread: 0.020, bloom: 0.0070, bloomMax: 0.095, bloomRecover: 0.24,
    recoil: 0.0050, recoilRecover: 0.12, recoilYaw: 0.0028, swayBase: 0.006,
    adsFov: 62, adsSpreadMult: 0.45,
    moveSpreadMult: 2.8, headMult: 1.5, range: 45, reloadTime: 3.0,
    desc: "大弹匣火力压制，机动慢，担任前线据点。",
  },
  lmg_k24: {
    id: "lmg_k24", name: "K-24 重管", weaponType: "lmg", tier: 2,
    magSize: 75, reserveAmmo: 225, fireDelay: 0.10, damage: 18,
    baseSpread: 0.018, bloom: 0.0060, bloomMax: 0.080, bloomRecover: 0.20,
    recoil: 0.0055, recoilRecover: 0.10, recoilYaw: 0.0032, swayBase: 0.0065,
    adsFov: 60, adsSpreadMult: 0.42,
    moveSpreadMult: 3.0, headMult: 1.5, range: 50, reloadTime: 3.4,
    desc: "超大弹匣持续压制，单发略强，最慢机动。",
  },
  // —— 冲锋枪 SMG（撤离模式拾取/解锁）——
  smg_vex: {
    id: "smg_vex", name: "VEX 微冲", weaponType: "smg", tier: 1,
    magSize: 35, reserveAmmo: 140, fireDelay: 0.07, damage: 14,
    baseSpread: 0.016, bloom: 0.0050, bloomMax: 0.080, bloomRecover: 0.26,
    recoil: 0.0040, recoilRecover: 0.12, recoilYaw: 0.0016, swayBase: 0.0045,
    adsFov: 60, adsSpreadMult: 0.40,
    moveSpreadMult: 1.4, headMult: 1.8, range: 32, reloadTime: 1.6,
    desc: "极高射速近战，移动散布小，室内清扫利器。",
  },
  // —— 狙击枪（撤离模式高价值拾取）——
  sniper_lrx: {
    id: "sniper_lrx", name: "LRX 狙击枪", weaponType: "sniper", tier: 3,
    magSize: 5, reserveAmmo: 25, fireDelay: 1.2, damage: 95,
    baseSpread: 0.0008, bloom: 0.0010, bloomMax: 0.010, bloomRecover: 0.08,
    recoil: 0.0400, recoilRecover: 0.04, recoilYaw: 0.0006, swayBase: 0.0015,
    adsFov: 22, adsSpreadMult: 0.05,
    moveSpreadMult: 6.0, headMult: 2.5, range: 120, reloadTime: 3.2,
    desc: "一击致命，必须开镜，极度依赖站位。",
  },
  sniper_km50: {
    id: "sniper_km50", name: "KM-50 反器材", weaponType: "sniper", tier: 3,
    magSize: 7, reserveAmmo: 35, fireDelay: 1.4, damage: 120,
    baseSpread: 0.0006, bloom: 0.0008, bloomMax: 0.008, bloomRecover: 0.07,
    recoil: 0.0550, recoilRecover: 0.035, recoilYaw: 0.0008, swayBase: 0.0012,
    adsFov: 18, adsSpreadMult: 0.04,
    moveSpreadMult: 7.0, headMult: 2.8, range: 140, reloadTime: 3.6,
    desc: "反器材重狙，单发毁伤极高，后坐力猛烈。",
  },
  // —— 霰弹枪 SHOTGUN ——
  shotgun_ks12: {
    id: "shotgun_ks12", name: "KS-12 战术霰弹枪", weaponType: "shotgun", tier: 1,
    magSize: 7, reserveAmmo: 42, fireDelay: 0.55, damage: 60,
    baseSpread: 0.045, bloom: 0.010, bloomMax: 0.085, bloomRecover: 0.18,
    recoil: 0.0220, recoilRecover: 0.08, recoilYaw: 0.0040, swayBase: 0.005,
    adsFov: 65, adsSpreadMult: 0.70,
    moveSpreadMult: 1.2, headMult: 1.3, range: 22, reloadTime: 2.6,
    desc: "近距一发致命，泵动式射速慢，室内清场利器。",
  },
  shotgun_r8: {
    id: "shotgun_r8", name: "R8 自动霰弹枪", weaponType: "shotgun", tier: 2,
    magSize: 10, reserveAmmo: 50, fireDelay: 0.32, damage: 42,
    baseSpread: 0.052, bloom: 0.014, bloomMax: 0.105, bloomRecover: 0.22,
    recoil: 0.0180, recoilRecover: 0.09, recoilYaw: 0.0050, swayBase: 0.0055,
    adsFov: 68, adsSpreadMult: 0.75,
    moveSpreadMult: 1.4, headMult: 1.2, range: 18, reloadTime: 3.0,
    desc: "半自动霰弹，持续火力猛，散布更大。",
  },
  // —— 副武器：手枪 PISTOL ——
  pistol_p9: {
    id: "pistol_p9", name: "P-9 战术手枪", weaponType: "pistol", tier: 1,
    magSize: 15, reserveAmmo: 75, fireDelay: 0.18, damage: 26,
    baseSpread: 0.012, bloom: 0.0035, bloomMax: 0.055, bloomRecover: 0.18,
    recoil: 0.0045, recoilRecover: 0.10, recoilYaw: 0.0010, swayBase: 0.005,
    adsFov: 60, adsSpreadMult: 0.30,
    moveSpreadMult: 1.3, headMult: 2.0, range: 38, reloadTime: 1.4,
    desc: "标准副武器，半自动手枪，近距补枪。",
  },
  pistol_m45: {
    id: "pistol_m45", name: "M-45 重型手枪", weaponType: "pistol", tier: 2,
    magSize: 8, reserveAmmo: 48, fireDelay: 0.28, damage: 48,
    baseSpread: 0.010, bloom: 0.0030, bloomMax: 0.045, bloomRecover: 0.16,
    recoil: 0.0080, recoilRecover: 0.08, recoilYaw: 0.0014, swayBase: 0.0045,
    adsFov: 55, adsSpreadMult: 0.25,
    moveSpreadMult: 1.5, headMult: 2.2, range: 45, reloadTime: 1.7,
    desc: ".45 大口径手枪，单发高伤，弹匣小。",
  },
  pistol_machine: {
    id: "pistol_machine", name: "全自动手枪", weaponType: "pistol", tier: 2,
    magSize: 20, reserveAmmo: 80, fireDelay: 0.09, damage: 18,
    baseSpread: 0.018, bloom: 0.0050, bloomMax: 0.080, bloomRecover: 0.24,
    recoil: 0.0040, recoilRecover: 0.11, recoilYaw: 0.0016, swayBase: 0.0055,
    adsFov: 62, adsSpreadMult: 0.40,
    moveSpreadMult: 1.4, headMult: 1.8, range: 30, reloadTime: 1.5,
    desc: "可全自动射击的手枪，近战泼水利器。",
  },
  // —— 扩展武器：多样化玩法风格 ——
  // MK-7 重型步枪（战斗步枪）：高单发伤害、慢射速、强后坐力，中远距精准压制
  ar_mk7: {
    id: "ar_mk7", name: "MK-7 重型步枪", weaponType: "ar", tier: 3,
    magSize: 20, reserveAmmo: 100, fireDelay: 0.16, damage: 34,
    baseSpread: 0.007, bloom: 0.0050, bloomMax: 0.060, bloomRecover: 0.18,
    recoil: 0.0110, recoilRecover: 0.08, recoilYaw: 0.0024, swayBase: 0.0045,
    adsFov: 50, adsSpreadMult: 0.25,
    moveSpreadMult: 2.4, headMult: 2.2, range: 68, reloadTime: 2.3,
    desc: "大口径战斗步枪，单发高伤，射速慢、后坐力强，中远距压制利器。",
  },
  // 黄蜂微冲：极致射速、超小弹匣、极致机动，近战爆发
  smg_wasp: {
    id: "smg_wasp", name: "黄蜂微冲", weaponType: "smg", tier: 2,
    magSize: 18, reserveAmmo: 108, fireDelay: 0.045, damage: 11,
    baseSpread: 0.020, bloom: 0.0060, bloomMax: 0.090, bloomRecover: 0.30,
    recoil: 0.0030, recoilRecover: 0.14, recoilYaw: 0.0014, swayBase: 0.004,
    adsFov: 62, adsSpreadMult: 0.45,
    moveSpreadMult: 1.2, headMult: 1.7, range: 26, reloadTime: 1.4,
    desc: "极限射速近战微冲，弹匣极小，机动性顶尖，贴脸爆发王者。",
  },
  // 幻影精准：极致精度、快换弹、低伤害，纯靠爆头
  dmr_phantom: {
    id: "dmr_phantom", name: "幻影精准", weaponType: "dmr", tier: 3,
    magSize: 25, reserveAmmo: 100, fireDelay: 0.14, damage: 28,
    baseSpread: 0.0025, bloom: 0.0015, bloomMax: 0.022, bloomRecover: 0.15,
    recoil: 0.0090, recoilRecover: 0.09, recoilYaw: 0.0008, swayBase: 0.002,
    adsFov: 36, adsSpreadMult: 0.12,
    moveSpreadMult: 2.6, headMult: 3.0, range: 80, reloadTime: 1.9,
    desc: "高精度低后坐力精准步枪，单发伤害低但爆头倍率极高，技巧型武器。",
  },
  // 重型左轮：.50 口径手枪，单发毁灭性，射速极慢
  pistol_revolver: {
    id: "pistol_revolver", name: "重型左轮", weaponType: "pistol", tier: 3,
    magSize: 6, reserveAmmo: 36, fireDelay: 0.36, damage: 72,
    baseSpread: 0.008, bloom: 0.0040, bloomMax: 0.050, bloomRecover: 0.14,
    recoil: 0.0140, recoilRecover: 0.06, recoilYaw: 0.0020, swayBase: 0.005,
    adsFov: 52, adsSpreadMult: 0.22,
    moveSpreadMult: 1.6, headMult: 2.5, range: 55, reloadTime: 2.2,
    desc: ".50 大口径左轮，单发近乎致命，弹匣仅 6 发、射速极慢，硬核副武器。",
  },
  // 暗影狙击：机动型狙击，更快射速、更低伤害、更短开镜
  sniper_shadow: {
    id: "sniper_shadow", name: "暗影狙击", weaponType: "sniper", tier: 2,
    magSize: 8, reserveAmmo: 40, fireDelay: 0.85, damage: 70,
    baseSpread: 0.0012, bloom: 0.0015, bloomMax: 0.012, bloomRecover: 0.10,
    recoil: 0.0300, recoilRecover: 0.06, recoilYaw: 0.0008, swayBase: 0.0018,
    adsFov: 28, adsSpreadMult: 0.08,
    moveSpreadMult: 5.0, headMult: 2.2, range: 100, reloadTime: 2.6,
    desc: "机动型狙击枪，射速更快、开镜更宽，单发略低，适合游走狙。",
  },
  // 双管破门者：双管霰弹，2 发弹容，单发毁灭性近距杀伤
  shotgun_db: {
    id: "shotgun_db", name: "双管破门者", weaponType: "shotgun", tier: 3,
    magSize: 2, reserveAmmo: 24, fireDelay: 0.22, damage: 95,
    baseSpread: 0.038, bloom: 0.006, bloomMax: 0.060, bloomRecover: 0.14,
    recoil: 0.0300, recoilRecover: 0.06, recoilYaw: 0.0050, swayBase: 0.005,
    adsFov: 62, adsSpreadMult: 0.65,
    moveSpreadMult: 1.1, headMult: 1.2, range: 20, reloadTime: 2.4,
    desc: "双管霰弹枪，仅 2 发但每发近距致命，射速快、换弹慢，决死近战神器。",
  },
};

export const WEAPON_LIST = Object.values(WEAPONS);

// 干员可使用的武器 ID（按职业）—— 每职业含主武器 + 副武器(手枪)
// 扩展武器按职业特性分配：突击获重型步枪+黄蜂微冲+左轮；侦察获幻影精准+暗影狙击+双管；支援获重型步枪+双管+左轮
export const OPERATOR_WEAPONS: Record<OperatorClass, string[]> = {
  assault: ["ar_vk12", "ar_rx9", "ar_mk7", "smg_vex", "smg_wasp", "shotgun_ks12", "shotgun_r8", "pistol_p9", "pistol_m45", "pistol_machine", "pistol_revolver"],
  recon: ["dmr_sr7", "dmr_km4", "dmr_phantom", "sniper_lrx", "sniper_km50", "sniper_shadow", "smg_vex", "smg_wasp", "pistol_p9", "pistol_m45", "pistol_revolver"],
  support: ["lmg_mgx", "lmg_k24", "ar_mk7", "shotgun_ks12", "shotgun_r8", "shotgun_db", "pistol_p9", "pistol_m45", "pistol_revolver"],
};

export interface OperatorDef {
  id: OperatorClass;
  name: string;
  role: string;
  maxHp: number;
  armor: number; // 0~1 减伤
  speed: number; // 移动速度
  spread: number; // AI 命中精度(0~1, 越高越准)
  color: string; // 阵营/职业强调色(CSS)
  desc: string;
  defaultWeaponId: string; // 默认装备武器 ID
}

export const OPERATORS: Record<OperatorClass, OperatorDef> = {
  assault: {
    id: "assault",
    name: "突击兵",
    role: "ASSAULT",
    maxHp: 100,
    armor: 0.25,
    speed: 4.6,
    spread: 0.78,
    color: "#4fd6c2",
    desc: "均衡型，中距稳定输出，适合大多数交战场景。",
    defaultWeaponId: "ar_vk12",
  },
  recon: {
    id: "recon",
    name: "侦察兵",
    role: "RECON",
    maxHp: 80,
    armor: 0.12,
    speed: 5.4,
    spread: 0.9,
    color: "#3a8cff",
    desc: "高机动、高单发伤害，血量较低，侧翼穿插利器。",
    defaultWeaponId: "dmr_sr7",
  },
  support: {
    id: "support",
    name: "支援兵",
    role: "SUPPORT",
    maxHp: 120,
    armor: 0.38,
    speed: 3.9,
    spread: 0.66,
    color: "#ff8a3d",
    desc: "高血量厚甲、火力压制，机动最慢，担任前线据点。",
    defaultWeaponId: "lmg_mgx",
  },
};

export const OPERATOR_LIST = Object.values(OPERATORS);
