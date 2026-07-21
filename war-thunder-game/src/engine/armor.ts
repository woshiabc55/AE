// engine/armor.ts
// 装甲穿透判定：等效装甲、跳弹、过穿

import { AmmoDef, ArmorFace, Ray, Vec3 } from './types';
import { ARMOR, PENETRATION } from './constants';
import { degToRad, dot, normalize, sub } from './vec3';

export interface PenetrationResult {
  penetrated: boolean;
  ricochet: boolean;
  overmatch: boolean;
  entryPoint?: Vec3;
  exitPoint?: Vec3;
  residualEnergy: number; // 剩余穿深 mm
  hitAngleDeg: number;
  losThickness: number;
}

// 计算等效装甲（LOS）
export function lineOfSightThickness(thickness: number, hitAngleDeg: number): number {
  const a = Math.abs(hitAngleDeg);
  if (a >= 89) return Number.MAX_SAFE_INTEGER;
  return thickness / Math.cos(degToRad(a));
}

// 射线与装甲面（凸多边形）求交
// 返回相交点（世界坐标）或 null
export function rayHitFace(ray: Ray, face: ArmorFace, position: Vec3, heading: number): Vec3 | null {
  // 将射线变换到装甲面局部坐标（简化：把射线起点平移到 face 中心 + 旋转）
  // 这里采用近似：把 face 视为顶点列表 + 一个法向量
  // 法向量 = (v1-v0) × (v2-v0)，归一化
  if (face.vertices.length < 3) return null;
  const v0 = face.vertices[0];
  const v1 = face.vertices[1];
  const v2 = face.vertices[2];
  // 在 face 局部计算法向量
  const e1 = { x: v1.x - v0.x, y: v1.y - v0.y, z: v1.z - v0.z };
  const e2 = { x: v2.x - v0.x, y: v2.y - v0.y, z: v2.z - v0.z };
  let normal = {
    x: e1.y * e2.z - e1.z * e2.y,
    y: e1.z * e2.x - e1.x * e2.z,
    z: e1.x * e2.y - e1.y * e2.x,
  };
  const nlen = Math.hypot(normal.x, normal.y, normal.z);
  if (nlen < 1e-9) return null;
  normal = { x: normal.x / nlen, y: normal.y / nlen, z: normal.z / nlen };

  // 把法向量旋转到世界坐标（绕 Y 轴 heading）
  const r = degToRad(heading);
  const c = Math.cos(r);
  const s = Math.sin(r);
  const worldNormal = {
    x: normal.x * c + normal.z * s,
    y: normal.y,
    z: -normal.x * s + normal.z * c,
  };

  // 平面方程：(P - faceCenter) · worldNormal = 0
  // faceCenter 局部坐标 = vertices 平均
  let cx = 0, cy = 0, cz = 0;
  for (const v of face.vertices) {
    cx += v.x; cy += v.y; cz += v.z;
  }
  cx /= face.vertices.length;
  cy /= face.vertices.length;
  cz /= face.vertices.length;
  // faceCenter 世界坐标（仅水平旋转，y 不变）
  const worldCenter = {
    x: cx * c + cz * s + position.x,
    y: cy + position.y,
    z: -cx * s + cz * c + position.z,
  };

  // 射线与平面相交
  const denom = dot(ray.dir, worldNormal);
  if (Math.abs(denom) < 1e-9) return null; // 平行
  const t = dot(sub(worldCenter, ray.origin), worldNormal) / denom;
  if (t < 0) return null; // 背向

  const hitPoint = {
    x: ray.origin.x + ray.dir.x * t,
    y: ray.origin.y + ray.dir.y * t,
    z: ray.origin.z + ray.dir.z * t,
  };

  // 点是否在多边形内（投影到局部平面，2D 凸多边形包含测试）
  // 把 hitPoint 反变换回 face 局部坐标
  const dx = hitPoint.x - worldCenter.x;
  const dz = hitPoint.z - worldCenter.z;
  const localX = dx * c - dz * s;
  const localZ = dx * s + dz * c;
  // 检查 (localX, localZ) 是否在 face.vertices 投影的多边形内
  if (pointInPolygonXY(face.vertices, localX + cx, localZ + cz)) {
    return hitPoint;
  }
  return null;
}

// 2D 凸多边形包含测试（XZ 平面）
function pointInPolygonXY(verts: Vec3[], px: number, pz: number): boolean {
  let inside = false;
  for (let i = 0, j = verts.length - 1; i < verts.length; j = i++) {
    const xi = verts[i].x, zi = verts[i].z;
    const xj = verts[j].x, zj = verts[j].z;
    const intersect =
      zi > pz !== zj > pz && px < ((xj - xi) * (pz - zi)) / (zj - zi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

// 计算入射角（弹道方向与装甲法线的夹角）
export function computeHitAngle(rayDir: Vec3, faceNormalLocal: Vec3, heading: number): number {
  // 把 faceNormalLocal 旋转到世界坐标
  const r = degToRad(heading);
  const c = Math.cos(r);
  const s = Math.sin(r);
  const worldNormal = {
    x: faceNormalLocal.x * c + faceNormalLocal.z * s,
    y: faceNormalLocal.y,
    z: -faceNormalLocal.x * s + faceNormalLocal.z * c,
  };
  // 入射角 = 90° - 弹道与法线夹角
  const cosA = -dot(rayDir, worldNormal); // 弹道反向与法线
  const angleFromNormal = Math.acos(Math.max(-1, Math.min(1, cosA))) * (180 / Math.PI);
  return angleFromNormal; // 0=垂直命中, 90=平行擦过
}

// 主：判定穿透结果
export function resolvePenetration(
  ray: Ray,
  face: ArmorFace,
  ammo: AmmoDef,
  speed: number,
  hitAngleDeg: number
): PenetrationResult {
  // 1. 跳弹判定
  const ricochetAngle = ammo.ricochetAngle;
  let ricochet = false;
  if (hitAngleDeg > ricochetAngle) {
    ricochet = true;
    return {
      penetrated: false,
      ricochet: true,
      overmatch: false,
      residualEnergy: 0,
      hitAngleDeg,
      losThickness: 0,
    };
  }

  // 2. 过穿判定
  const caliber = ammo.caliber ?? 0;
  const overmatch =
    ammo.type === 'AP' ||
    ammo.type === 'APC' ||
    ammo.type === 'APCBC' ||
    ammo.type === 'APCR' ||
    ammo.type === 'APDS'
      ? caliber > ARMOR.OVERMATCH_CALIBER_RATIO * face.thickness &&
        hitAngleDeg < ARMOR.OVERMATCH_MAX_ANGLE
      : false;

  // 3. 等效装甲
  const los = lineOfSightThickness(face.thickness, hitAngleDeg);

  // 4. 当前穿深（随速度衰减）
  const speedRatio = speed / Math.max(ammo.muzzleVelocity, 1);
  // HEAT 不随距离衰减
  let pen: number;
  if (ammo.type === 'HEAT' || ammo.type === 'HE') {
    pen = ammo.basePenetration;
  } else {
    pen = ammo.basePenetration * Math.pow(Math.max(0.1, speedRatio), PENETRATION.SPEED_DECAY_EXP);
  }

  // 5. 穿透判定
  const penetrated = overmatch || pen > los;
  const residual = penetrated ? Math.max(0, pen - los) : 0;

  return {
    penetrated,
    ricochet: false,
    overmatch,
    residualEnergy: residual,
    hitAngleDeg,
    losThickness: los,
  };
}

// 计算装甲面的局部法向量（依据顶点顺序）
export function faceLocalNormal(face: ArmorFace): Vec3 {
  const v0 = face.vertices[0];
  const v1 = face.vertices[1];
  const v2 = face.vertices[2];
  const e1 = { x: v1.x - v0.x, y: v1.y - v0.y, z: v1.z - v0.z };
  const e2 = { x: v2.x - v0.x, y: v2.y - v0.y, z: v2.z - v0.z };
  const n = {
    x: e1.y * e2.z - e1.z * e2.y,
    y: e1.z * e2.x - e1.x * e2.z,
    z: e1.x * e2.y - e1.y * e2.x,
  };
  return normalize(n);
}

// 反射方向（跳弹后弹丸偏转）
export function deflectDirection(rayDir: Vec3, faceNormal: Vec3): Vec3 {
  // 简化：偏转 30-60°
  const reflected = {
    x: rayDir.x - 2 * dot(rayDir, faceNormal) * faceNormal.x,
    y: rayDir.y - 2 * dot(rayDir, faceNormal) * faceNormal.y,
    z: rayDir.z - 2 * dot(rayDir, faceNormal) * faceNormal.z,
  };
  return normalize(reflected);
}
