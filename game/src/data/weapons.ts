// 武器数据表
import type { WeaponDef, WeaponId } from "@/types";

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  pistol: {
    id: "pistol",
    name: "M9 手枪",
    damage: 26,
    fireRate: 320,
    magSize: 12,
    spread: 0.012,
    auto: false,
    reloadTime: 900,
    range: 16,
  },
  rifle: {
    id: "rifle",
    name: "AK 步枪",
    damage: 18,
    fireRate: 110,
    magSize: 30,
    spread: 0.035,
    auto: true,
    reloadTime: 1500,
    range: 22,
  },
  shotgun: {
    id: "shotgun",
    name: "M870 霰弹",
    damage: 13,
    fireRate: 800,
    magSize: 6,
    spread: 0.13,
    auto: false,
    pellets: 6,
    reloadTime: 1700,
    range: 9,
  },
};

export const WEAPON_ORDER: WeaponId[] = ["pistol", "rifle", "shotgun"];

/** 起始弹药配置 */
export const START_AMMO: Record<WeaponId, number> = {
  pistol: 48,
  rifle: 90,
  shotgun: 18,
};

export const START_MAG: Record<WeaponId, number> = {
  pistol: 12,
  rifle: 30,
  shotgun: 6,
};
