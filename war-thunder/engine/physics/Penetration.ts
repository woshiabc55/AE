/**
 * 穿深公式实现
 *
 * 官方公式来源：
 * - DeMarr 公式：AP / APC / APBC / APCBC / APCR
 *   https://warthunder.com/ko/news/6010-development-improved-calculation-of-armour-penetration
 * - Lanz-Odermatt 公式：APFSDS
 *   http://www.longrods.ch/perfcalc.php
 * - 化学能弹：固定穿深，与速度无关
 *
 * 公式注记：
 * DeMarr 经典形式：P = K · d · (m·v² / d³)^α
 *   其中 K、α 为经验常数（约 0.5 与 0.71875）
 *   d=口径(m), m=弹重(kg), v=着速(m/s)
 */

import type { ShellDefinition, PenetrationPoint } from '../types';
import { clamp, lerp } from '../core/Vector2';

// ============================================================
// DeMarr 公式（动能穿甲弹）
// ============================================================

/**
 * DeMarr 穿深估算（mm）
 * 简化形式，参数取经验值
 * @param caliber 口径 mm
 * @param mass 弹重 kg
 * @param velocity 着速 m/s
 */
export function demarrPenetration(caliber: number, mass: number, velocity: number): number {
  // 转 SI 单位
  const d = caliber / 1000; // m
  // P = 0.5 · d · (m·v² / d³)^0.71875 × 1000 (转 mm)
  const term = (mass * velocity * velocity) / (d * d * d);
  const p_m = 0.5 * d * Math.pow(term, 0.71875);
  return p_m * 1000;
}

/**
 * APCR 亚口径修正：使用硬芯参数，×1.1
 */
export function demarrApcr(
  coreCaliber: number,
  coreMass: number,
  velocity: number,
): number {
  return demarrPenetration(coreCaliber, coreMass, velocity) * 1.1;
}

// ============================================================
// Lanz-Odermatt 公式（APFSDS）
// ============================================================

/**
 * Lanz-Odermatt 穿深估算（mm）
 * P/D = a · (L/D)^b · (v/√(ρ_t/ρ_p))^c
 * 简化版：使用杆长杆径与着速
 * @param rodLength 杆长 mm
 * @param rodDiameter 杆径 mm
 * @param densityRatio 弹材密度/靶材密度（钨≈17.5 / 钢≈7.85 ≈ 2.23）
 * @param velocity 着速 m/s
 */
export function lanzOdermatt(
  rodLength: number,
  rodDiameter: number,
  densityRatio: number,
  velocity: number,
): number {
  const L_D = rodLength / rodDiameter;
  // v/√(ρ_t/ρ_p)
  const vTerm = velocity / Math.sqrt(1 / densityRatio);
  // P/D = a · (L/D)^0.6 · (vTerm)^0.8 （经验系数）
  const pOverD = 0.0008 * Math.pow(L_D, 0.6) * Math.pow(vTerm, 0.8);
  return pOverD * rodDiameter;
}

// ============================================================
// 化学能弹穿深（与速度无关）
// ============================================================

/**
 * HEAT 金属射流穿深 ≈ 1.7 × 口径（标准装药）
 * 串联 HEAT 可破 ERA
 */
export function heatPenetration(caliber: number, explosiveMass: number): number {
  const base = 1.7 * caliber;
  // 装药量修正
  const massFactor = Math.pow(explosiveMass / (caliber / 10), 0.3);
  return base * clamp(massFactor, 0.8, 1.3);
}

/**
 * HE 榴弹穿深 ≈ 口径 × 0.5（仅对薄甲有效）
 */
export function hePenetration(caliber: number): number {
  return caliber * 0.5;
}

/**
 * HESH 碎甲：装甲厚度 ≤ 1.2 × 口径 → 崩落
 */
export function heshCanSpall(caliber: number, plateThickness: number): boolean {
  return plateThickness <= 1.2 * caliber;
}

// ============================================================
// 综合穿深查询
// ============================================================

/**
 * 根据弹药类型与着速计算穿深 mm
 */
export function computePenetration(shell: ShellDefinition, velocity: number): number {
  switch (shell.type) {
    case 'ap':
    case 'apc':
    case 'apbc':
    case 'aphe':
    case 'aphebc':
      return demarrPenetration(shell.caliber, shell.mass, velocity);
    case 'apcr':
      // 亚口径硬芯，假设芯径为口径的 0.4，芯重为弹重 0.5
      return demarrApcr(shell.caliber * 0.4, shell.mass * 0.5, velocity);
    case 'apds':
      return demarrApcr(shell.caliber * 0.5, shell.mass * 0.6, velocity) * 0.95;
    case 'apfsds':
      // 假设杆长 = 口径×20，杆径 = 口径×0.3，钨芯密度比 2.23
      return lanzOdermatt(shell.caliber * 20, shell.caliber * 0.3, 2.23, velocity);
    case 'heat':
    case 'heat_fs':
      return heatPenetration(shell.caliber, shell.explosiveMass);
    case 'he':
      return hePenetration(shell.caliber);
    case 'hesh':
      return shell.caliber * 0.8;
    case 'atgm':
      return heatPenetration(shell.caliber, shell.explosiveMass);
    default:
      return 0;
  }
}

/**
 * 从穿深表插值获取某距离的穿深
 * 用于显示与默认计算
 */
export function penetrationAtDistance(
  table: PenetrationPoint[],
  distance: number,
): number {
  if (table.length === 0) return 0;
  if (distance <= table[0].distance) return table[0].pen;
  if (distance >= table[table.length - 1].distance) {
    return table[table.length - 1].pen;
  }
  for (let i = 0; i < table.length - 1; i++) {
    const a = table[i];
    const b = table[i + 1];
    if (distance >= a.distance && distance <= b.distance) {
      const t = (distance - a.distance) / (b.distance - a.distance);
      return lerp(a.pen, b.pen, t);
    }
  }
  return table[0].pen;
}

/**
 * 判定击穿
 * @returns true 表示穿深足够
 */
export function canPenetrate(penetration: number, losThickness: number): boolean {
  return penetration >= losThickness;
}
