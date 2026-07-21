import * as THREE from "three";
import type { AnimatronicId } from "@/types";

// ===== 共享材质工厂 =====
function fur(color: number, rough = 0.85): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: rough,
    metalness: 0.05,
    flatShading: true,
  });
}

function metal(color = 0x2a2a30): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.35,
    metalness: 0.9,
    flatShading: true,
  });
}

function glow(color: number, intensity = 1.6): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: intensity,
    roughness: 0.4,
  });
}

// 空洞眼眶（黑色凹陷）
function socket(): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color: 0x050505,
    roughness: 1,
    metalness: 0,
  });
}

// ===== 基础图元快捷方法 =====
function part(
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  x = 0,
  y = 0,
  z = 0,
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  return m;
}

// 暴露的金属内骨架（关节球 + 杆）
function endoJoint(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  r = 0.08,
): THREE.Mesh {
  const j = part(new THREE.SphereGeometry(r, 10, 8), metal(), x, y, z);
  parent.add(j);
  return j;
}

// 锋利牙齿排
function teethRow(
  parent: THREE.Group,
  count: number,
  cx: number,
  cy: number,
  cz: number,
  width: number,
  flip = false,
): void {
  const mat = new THREE.MeshStandardMaterial({
    color: 0xf0ead6,
    roughness: 0.4,
  });
  const step = width / (count - 1);
  for (let i = 0; i < count; i++) {
    const t = part(
      new THREE.ConeGeometry(0.05, 0.14, 4),
      mat,
      cx - width / 2 + i * step,
      cy + (flip ? 0.07 : -0.07),
      cz,
    );
    t.rotation.x = flip ? Math.PI : 0;
    parent.add(t);
  }
}

// 共通：眼睛（空洞 + 发光瞳）
function eyes(group: THREE.Group, color: number, y = 0.55, z = 0.62, sep = 0.28): void {
  group.add(part(new THREE.SphereGeometry(0.13, 14, 12), socket(), -sep, y, z));
  group.add(part(new THREE.SphereGeometry(0.13, 14, 12), socket(), sep, y, z));
  // 发光瞳
  group.add(part(new THREE.SphereGeometry(0.045, 10, 8), glow(color), -sep, y, z + 0.1));
  group.add(part(new THREE.SphereGeometry(0.045, 10, 8), glow(color), sep, y, z + 0.1));
}

// ===== Teddy 棕熊 =====
function buildTeddy(): THREE.Group {
  const g = new THREE.Group();
  const brown = fur(0x8b5a2b);
  const dark = fur(0x5a3a1a, 0.95);

  // 头
  const head = part(new THREE.SphereGeometry(0.7, 18, 16), brown, 0, 1.5, 0);
  g.add(head);
  // 耳朵
  g.add(part(new THREE.SphereGeometry(0.2, 12, 10), brown, -0.55, 2.05, 0));
  g.add(part(new THREE.SphereGeometry(0.2, 12, 10), brown, 0.55, 2.05, 0));
  g.add(part(new THREE.SphereGeometry(0.11, 10, 8), dark, -0.55, 2.05, 0.02));
  g.add(part(new THREE.SphereGeometry(0.11, 10, 8), dark, 0.55, 2.05, 0.02));
  // 礼帽
  g.add(part(new THREE.CylinderGeometry(0.55, 0.55, 0.12, 18), fur(0x1a1a1f, 1), 0, 2.2, 0));
  g.add(part(new THREE.CylinderGeometry(0.4, 0.4, 0.42, 18), fur(0x1a1a1f, 1), 0, 2.45, 0));
  // 眼睛 + 鼻 + 嘴
  eyes(g, 0xc41e3a, 1.55, 0.58);
  g.add(part(new THREE.SphereGeometry(0.11, 12, 10), dark, 0, 1.32, 0.6));
  // 口部凸起
  g.add(part(new THREE.SphereGeometry(0.22, 12, 10), fur(0xc9a06a, 0.9), 0, 1.18, 0.55));
  teethRow(g, 5, 0, 1.12, 0.72, 0.34);
  // 身体
  g.add(part(new THREE.SphereGeometry(0.62, 16, 14), brown, 0, 0.55, 0));
  g.add(part(new THREE.CylinderGeometry(0.34, 0.42, 0.8, 14), brown, 0, 0.1, 0));
  // 胸口暴露骨架
  g.add(part(new THREE.BoxGeometry(0.22, 0.3, 0.1), metal(), 0, 0.5, 0.5));
  endoJoint(g, 0, 0.55, 0.55, 0.1);
  // 礼服下摆
  g.add(part(new THREE.CylinderGeometry(0.5, 0.55, 0.5, 14), fur(0x2a2a35, 1), 0, -0.35, 0));
  // 蝴蝶领结
  const bow = part(new THREE.BoxGeometry(0.28, 0.14, 0.08), fur(0xc41e3a, 0.8), 0, 0.95, 0.6);
  g.add(bow);
  // 手臂
  g.add(part(new THREE.CapsuleGeometry(0.14, 0.5, 6, 10), brown, -0.62, 0.4, 0));
  g.add(part(new THREE.CapsuleGeometry(0.14, 0.5, 6, 10), brown, 0.62, 0.4, 0));
  // 麦克风
  g.add(part(new THREE.CylinderGeometry(0.04, 0.04, 0.4, 8), metal(0x888888), 0.85, -0.15, 0.15));
  g.add(part(new THREE.SphereGeometry(0.13, 12, 10), metal(0x666666), 0.85, 0.1, 0.15));
  return g;
}

// ===== Bunny 兔 =====
function buildBunny(): THREE.Group {
  const g = new THREE.Group();
  const purple = fur(0x6a4c93);
  const darkPurple = fur(0x4a3270, 0.95);

  // 头
  g.add(part(new THREE.SphereGeometry(0.68, 18, 16), purple, 0, 1.5, 0));
  // 长耳朵
  const earL = part(new THREE.CapsuleGeometry(0.12, 0.7, 6, 10), purple, -0.28, 2.5, 0);
  earL.rotation.z = 0.18;
  g.add(earL);
  const earR = part(new THREE.CapsuleGeometry(0.12, 0.7, 6, 10), purple, 0.28, 2.5, 0);
  earR.rotation.z = -0.18;
  g.add(earR);
  g.add(part(new THREE.CapsuleGeometry(0.07, 0.55, 6, 8), darkPurple, -0.28, 2.5, 0.02));
  g.add(part(new THREE.CapsuleGeometry(0.07, 0.55, 6, 8), darkPurple, 0.28, 2.5, 0.02));
  // 眼睛 + 鼻
  eyes(g, 0xffb627, 1.55, 0.56, 0.3);
  g.add(part(new THREE.SphereGeometry(0.1, 12, 10), darkPurple, 0, 1.32, 0.58));
  g.add(part(new THREE.SphereGeometry(0.2, 12, 10), fur(0xd8c8e8, 0.9), 0, 1.18, 0.52));
  teethRow(g, 4, 0, 1.12, 0.7, 0.3);
  // 红色领结
  g.add(part(new THREE.BoxGeometry(0.3, 0.16, 0.08), fur(0xc41e3a, 0.7), 0, 0.98, 0.58));
  // 身体
  g.add(part(new THREE.SphereGeometry(0.6, 16, 14), purple, 0, 0.55, 0));
  g.add(part(new THREE.CylinderGeometry(0.32, 0.4, 0.8, 14), purple, 0, 0.1, 0));
  // 胸口骨架
  g.add(part(new THREE.BoxGeometry(0.2, 0.28, 0.1), metal(), 0, 0.5, 0.5));
  endoJoint(g, 0, 0.5, 0.55, 0.1);
  // 手臂
  g.add(part(new THREE.CapsuleGeometry(0.13, 0.5, 6, 10), purple, -0.6, 0.4, 0));
  g.add(part(new THREE.CapsuleGeometry(0.13, 0.5, 6, 10), purple, 0.6, 0.4, 0));
  // 吉他
  const guitar = new THREE.Group();
  guitar.add(part(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 16), fur(0x7a3b1d, 0.7), 0, 0, 0));
  guitar.add(part(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 12), fur(0x7a3b1d, 0.7), 0.35, -0.1, 0));
  guitar.add(part(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 8), metal(0x444444), 0.6, 0.15, 0));
  guitar.rotation.z = 0.5;
  guitar.position.set(0.55, 0.25, 0.3);
  g.add(guitar);
  return g;
}

// ===== Chickie 鸡 =====
function buildChickie(): THREE.Group {
  const g = new THREE.Group();
  const yellow = fur(0xffb627);
  const orange = fur(0xd87a1a, 0.9);

  // 头
  g.add(part(new THREE.SphereGeometry(0.66, 18, 16), yellow, 0, 1.5, 0));
  // 鸡冠
  g.add(part(new THREE.SphereGeometry(0.12, 10, 8), orange, -0.15, 2.1, 0));
  g.add(part(new THREE.SphereGeometry(0.14, 10, 8), orange, 0, 2.15, 0));
  g.add(part(new THREE.SphereGeometry(0.12, 10, 8), orange, 0.15, 2.1, 0));
  // 眼睛
  eyes(g, 0xc41e3a, 1.55, 0.56, 0.3);
  // 橙色喙
  const beak = part(new THREE.ConeGeometry(0.16, 0.3, 8), orange, 0, 1.28, 0.62);
  beak.rotation.x = Math.PI / 2;
  g.add(beak);
  const beakBot = part(new THREE.ConeGeometry(0.14, 0.2, 8), orange, 0, 1.18, 0.6);
  beakBot.rotation.x = -Math.PI / 2;
  g.add(beakBot);
  // 身体
  g.add(part(new THREE.SphereGeometry(0.62, 16, 14), yellow, 0, 0.55, 0));
  g.add(part(new THREE.CylinderGeometry(0.34, 0.42, 0.8, 14), yellow, 0, 0.1, 0));
  // 围嘴 "LET'S PARTY"
  const bib = part(new THREE.CylinderGeometry(0.3, 0.32, 0.04, 16), fur(0xf5f5f0, 0.9), 0, 0.65, 0.45);
  bib.scale.y = 1.4;
  g.add(bib);
  // 胸口骨架
  g.add(part(new THREE.BoxGeometry(0.2, 0.26, 0.1), metal(), 0, 0.35, 0.5));
  endoJoint(g, 0, 0.35, 0.55, 0.1);
  // 手臂
  g.add(part(new THREE.CapsuleGeometry(0.13, 0.5, 6, 10), yellow, -0.6, 0.4, 0));
  g.add(part(new THREE.CapsuleGeometry(0.13, 0.5, 6, 10), yellow, 0.6, 0.4, 0));
  // 纸杯蛋糕（左手）
  const cake = new THREE.Group();
  cake.add(part(new THREE.CylinderGeometry(0.16, 0.12, 0.22, 12), fur(0x6a4c93, 0.8), 0, 0, 0));
  cake.add(part(new THREE.SphereGeometry(0.16, 12, 10), fur(0xff6b9d, 0.8), 0, 0.16, 0));
  cake.add(part(new THREE.CylinderGeometry(0.03, 0.03, 0.1, 8), fur(0xc41e3a, 0.8), 0, 0.27, 0));
  cake.position.set(-0.78, 0.05, 0.25);
  g.add(cake);
  return g;
}

// ===== Foxy 狐（破损） =====
function buildFoxy(): THREE.Group {
  const g = new THREE.Group();
  const red = fur(0x7a3b1d, 0.95);
  const torn = fur(0x4a2010, 1);

  // 头
  g.add(part(new THREE.SphereGeometry(0.62, 16, 14), red, 0, 1.5, 0));
  // 尖耳
  const earL = part(new THREE.ConeGeometry(0.18, 0.4, 8), red, -0.4, 2.05, 0);
  earL.rotation.z = 0.3;
  g.add(earL);
  const earR = part(new THREE.ConeGeometry(0.18, 0.4, 8), red, 0.4, 2.05, 0);
  earR.rotation.z = -0.3;
  g.add(earR);
  // 长尖吻
  const snout = part(new THREE.ConeGeometry(0.28, 0.7, 10), red, 0, 1.4, 0.5);
  snout.rotation.x = Math.PI / 2;
  g.add(snout);
  g.add(part(new THREE.SphereGeometry(0.09, 10, 8), torn, 0, 1.5, 0.85));
  // 眼睛（左眼眼罩）
  g.add(part(new THREE.SphereGeometry(0.12, 12, 10), socket(), -0.25, 1.6, 0.42));
  g.add(part(new THREE.SphereGeometry(0.12, 12, 10), socket(), 0.25, 1.6, 0.42));
  g.add(part(new THREE.SphereGeometry(0.04, 8, 6), glow(0xffd700), 0.25, 1.6, 0.52));
  // 黑色眼罩
  const patch = part(new THREE.BoxGeometry(0.24, 0.18, 0.06), fur(0x0a0a0a, 1), -0.25, 1.6, 0.5);
  g.add(patch);
  // 锋利牙齿（上下两排，金色尖牙）
  teethRow(g, 6, 0, 1.2, 0.7, 0.4);
  teethRow(g, 6, 0, 1.32, 0.7, 0.4, true);
  // 身体（破损，露出骨架）
  g.add(part(new THREE.SphereGeometry(0.58, 14, 12), red, 0, 0.55, 0));
  // 大面积暴露骨架
  g.add(part(new THREE.BoxGeometry(0.3, 0.4, 0.15), metal(), 0, 0.5, 0.45));
  endoJoint(g, 0, 0.65, 0.5, 0.12);
  endoJoint(g, 0, 0.4, 0.5, 0.12);
  endoJoint(g, -0.12, 0.52, 0.5, 0.08);
  endoJoint(g, 0.12, 0.52, 0.5, 0.08);
  // 破损下身
  g.add(part(new THREE.CylinderGeometry(0.3, 0.38, 0.7, 12), torn, 0, 0.05, 0));
  // 手臂（左：露出骨架，右：铁钩）
  g.add(part(new THREE.CapsuleGeometry(0.1, 0.45, 6, 8), torn, -0.58, 0.4, 0));
  endoJoint(g, -0.58, 0.15, 0, 0.09);
  // 右臂 + 铁钩
  g.add(part(new THREE.CapsuleGeometry(0.11, 0.45, 6, 8), red, 0.58, 0.4, 0));
  const hook = part(new THREE.TorusGeometry(0.12, 0.04, 8, 12, Math.PI * 1.2), metal(0xaaaaaa), 0.58, 0.05, 0);
  hook.rotation.x = Math.PI / 2;
  g.add(hook);
  // 海盗裤
  g.add(part(new THREE.CylinderGeometry(0.42, 0.46, 0.4, 12), fur(0x5a4020, 0.95), 0, -0.3, 0));
  return g;
}

const BUILDERS: Record<AnimatronicId, () => THREE.Group> = {
  teddy: buildTeddy,
  bunny: buildBunny,
  chickie: buildChickie,
  foxy: buildFoxy,
};

export function buildAnimatronic(id: AnimatronicId): THREE.Group {
  const group = BUILDERS[id]();
  group.userData.id = id;
  return group;
}
