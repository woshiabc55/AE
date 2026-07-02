// 世界：地图解析 + 墙/掩体/高台/水域/树木/辐射渲染 + 写实战术光效
import * as THREE from "three";
import { CELL, WALL_H, PLATFORM_HEIGHT, parseMap, MAPS, type ParsedMap } from "@/content/maps";
import {
  makeGroundTexture, makeWallTexture, makePickupTexture,
  makeTreeSprite, makeWaterTexture, makeRadiationTexture,
} from "@/core/textures";
import type { MapFeature } from "@/types";

export interface PickupSpawn {
  x: number;
  z: number;
  type: "ammo" | "armor" | "heal" | "currency";
  amount: number;
  collected: boolean;
}

// biome 氛围光配置：写实战术风，暗调为主
interface BiomeLighting {
  ambient: number;       // 环境光强度
  hemiSky: string;       // 半球光天空色
  hemiGround: string;    // 半球光地面色
  dirColor: string;      // 主光颜色
  dirIntensity: number;  // 主光强度
  dirPos: [number, number, number];
}

const BIOME_LIGHTING: Record<string, BiomeLighting> = {
  facility: { ambient: 0.62, hemiSky: "#6a8aaa", hemiGround: "#1a2230", dirColor: "#c8d8e8", dirIntensity: 0.85, dirPos: [10, 20, 8] },
  urban:    { ambient: 0.68, hemiSky: "#7a7a7a", hemiGround: "#1a1a1a", dirColor: "#d8d0c0", dirIntensity: 0.95, dirPos: [-8, 18, 12] },
  void:     { ambient: 0.55, hemiSky: "#8a5aaa", hemiGround: "#1a0a2a", dirColor: "#c87fff", dirIntensity: 0.70, dirPos: [6, 16, -10] },
  frost:    { ambient: 0.52, hemiSky: "#6a8aaa", hemiGround: "#1a2a30", dirColor: "#aac8e8", dirIntensity: 0.75, dirPos: [12, 22, 6] },
  jungle:   { ambient: 0.65, hemiSky: "#6a8a4a", hemiGround: "#1a2a18", dirColor: "#c8e8a0", dirIntensity: 0.90, dirPos: [8, 20, 10] },
};

export class World {
  readonly group = new THREE.Group();
  readonly parsed: ParsedMap;
  readonly mapId: string;
  fog: THREE.FogExp2;
  groundTex: THREE.Texture;
  wallTex: THREE.Texture;
  // 可破坏掩体
  coverHp = new Map<string, number>();
  coverMeshes = new Map<string, THREE.Mesh>();
  // 高台格子集合
  platformSet = new Set<string>();
  // 树木位置集合（用于碰撞）
  treeSet = new Set<string>();
  // 拾取物
  pickups: PickupSpawn[] = [];
  private pickupMeshes: THREE.Mesh[] = [];
  private pickupTexs: Record<string, THREE.Texture> = {};
  // 撤离点
  private extractionMesh: THREE.Mesh | null = null;
  private extractionPillar: THREE.Mesh | null = null;
  private extractionLight: THREE.PointLight | null = null;
  // 水域/辐射
  private waterMeshes: THREE.Mesh[] = [];
  private waterTex: THREE.Texture;
  private radiationMeshes: THREE.Mesh[] = [];
  private radiationTex: THREE.Texture;
  // 应急灯（dynamic feature）
  private emergencyLights: THREE.PointLight[] = [];
  private emergencyBase: number[] = [];
  // 警报灯（由 GameScene 控制）
  alertLight: THREE.PointLight | null = null;
  private alertLevel = 0;
  // 灯光引用
  private ambientLight: THREE.AmbientLight;
  private hemiLight: THREE.HemisphereLight;
  private dirLight: THREE.DirectionalLight;
  readonly features: MapFeature[];

  constructor(mapId: string, fogDensity: number) {
    this.mapId = mapId;
    const def = MAPS[mapId];
    this.parsed = parseMap(mapId);
    this.features = def.features;
    // FogExp2 指数雾，浓雾特性适度加密（避免完全遮蔽）
    const density = def.features.includes("fog") ? fogDensity * 1.5 : fogDensity;
    this.fog = new THREE.FogExp2(def.fogColor, density);
    this.groundTex = makeGroundTexture(def.fogColor);
    this.wallTex = makeWallTexture();
    this.waterTex = makeWaterTexture(def.biome === "void" ? "#2a1a4a" : "#1a3a5a");
    this.radiationTex = makeRadiationTexture();

    // 光照系统：按 biome 调色
    const biome = def.biome === "facility" && mapId === "bunker" ? "facility" : def.biome;
    const lit = BIOME_LIGHTING[biome] ?? BIOME_LIGHTING.facility;
    const isNight = def.features.includes("night");
    const ambIntensity = isNight ? lit.ambient * 0.7 : lit.ambient;
    this.ambientLight = new THREE.AmbientLight(0xffffff, ambIntensity);
    this.hemiLight = new THREE.HemisphereLight(lit.hemiSky, lit.hemiGround, isNight ? 0.5 : 0.7);
    this.dirLight = new THREE.DirectionalLight(lit.dirColor, isNight ? lit.dirIntensity * 0.75 : lit.dirIntensity);
    this.dirLight.position.set(...lit.dirPos);

    this.buildGeometry();
    this.buildWater();
    this.buildTrees();
    this.buildRadiation();
    this.buildPickups();
    this.buildExtraction();
    this.buildEmergencyLights();
    this.buildAlertLight();
  }

  private buildGeometry() {
    // 地面
    const groundGeo = new THREE.PlaneGeometry(200, 200);
    const groundMat = new THREE.MeshLambertMaterial({ map: this.groundTex });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    this.group.add(ground);

    // 墙：InstancedMesh
    const wallGeo = new THREE.BoxGeometry(CELL, WALL_H, CELL);
    const wallMat = new THREE.MeshLambertMaterial({ map: this.wallTex });
    if (this.parsed.walls.length > 0) {
      const walls = new THREE.InstancedMesh(wallGeo, wallMat, this.parsed.walls.length);
      const m = new THREE.Matrix4();
      this.parsed.walls.forEach((w, i) => {
        const wx = (w.c - this.parsed.cols / 2 + 0.5) * CELL;
        const wz = (w.r - this.parsed.rows / 2 + 0.5) * CELL;
        m.makeTranslation(wx, WALL_H / 2, wz);
        walls.setMatrixAt(i, m);
      });
      walls.instanceMatrix.needsUpdate = true;
      this.group.add(walls);
    }

    // 掩体（可破坏）
    const coverGeo = new THREE.BoxGeometry(CELL, WALL_H * 0.6, CELL);
    const coverMat = new THREE.MeshLambertMaterial({ map: this.wallTex, color: 0x6a5a3a });
    this.parsed.covers.forEach((cv) => {
      const wx = (cv.c - this.parsed.cols / 2 + 0.5) * CELL;
      const wz = (cv.r - this.parsed.rows / 2 + 0.5) * CELL;
      const mesh = new THREE.Mesh(coverGeo, coverMat);
      mesh.position.set(wx, WALL_H * 0.3, wz);
      this.group.add(mesh);
      const key = `${cv.r},${cv.c}`;
      this.coverHp.set(key, cv.hp);
      this.coverMeshes.set(key, mesh);
    });

    // 高台：InstancedMesh
    const platformGeo = new THREE.BoxGeometry(CELL, PLATFORM_HEIGHT, CELL);
    const platformMat = new THREE.MeshLambertMaterial({ map: this.wallTex, color: 0x4a5a6a });
    const platformCells = this.parsed.platforms;
    if (platformCells.length > 0) {
      const platforms = new THREE.InstancedMesh(platformGeo, platformMat, platformCells.length);
      const m = new THREE.Matrix4();
      platformCells.forEach((p, i) => {
        const wx = (p.c - this.parsed.cols / 2 + 0.5) * CELL;
        const wz = (p.r - this.parsed.rows / 2 + 0.5) * CELL;
        m.makeTranslation(wx, PLATFORM_HEIGHT / 2, wz);
        platforms.setMatrixAt(i, m);
        this.platformSet.add(`${wx.toFixed(1)},${wz.toFixed(1)}`);
      });
      platforms.instanceMatrix.needsUpdate = true;
      this.group.add(platforms);
    }

    // 光照（写实战术：环境光 + 半球光 + 主方向光）
    this.group.add(this.ambientLight);
    this.group.add(this.hemiLight);
    this.group.add(this.dirLight);
  }

  // 水域：半透明平面 + UV 流动
  private buildWater() {
    const waterMat = new THREE.MeshLambertMaterial({
      map: this.waterTex,
      transparent: true,
      opacity: 0.7,
      color: 0x4a3a8a,
    });
    for (const w of this.parsed.waters) {
      const wx = (w.c - this.parsed.cols / 2 + 0.5) * CELL;
      const wz = (w.r - this.parsed.rows / 2 + 0.5) * CELL;
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(CELL, CELL), waterMat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(wx, 0.02, wz);
      this.group.add(mesh);
      this.waterMeshes.push(mesh);
    }
  }

  // 树木：billboard sprite + 碰撞标记
  private buildTrees() {
    const pineTex = makeTreeSprite("pine");
    const deadTex = makeTreeSprite("dead");
    const pineMat = new THREE.SpriteMaterial({ map: pineTex, fog: true });
    const deadMat = new THREE.SpriteMaterial({ map: deadTex, fog: true });
    for (const t of this.parsed.trees) {
      const wx = (t.c - this.parsed.cols / 2 + 0.5) * CELL;
      const wz = (t.r - this.parsed.rows / 2 + 0.5) * CELL;
      // 冰原用松树，山脊用枯树（按 biome 判断）
      const isFrost = MAPS[this.mapId].biome === "frost";
      const mat = isFrost ? pineMat : deadMat;
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(wx, 1.5, wz);
      sprite.scale.set(2.2, 3.0, 1);
      this.group.add(sprite);
      this.treeSet.add(`${wx.toFixed(1)},${wz.toFixed(1)}`);
    }
  }

  // 辐射区：半透明绿色脉动平面
  private buildRadiation() {
    const radMat = new THREE.MeshBasicMaterial({
      map: this.radiationTex,
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    for (const r of this.parsed.radiations) {
      const wx = (r.c - this.parsed.cols / 2 + 0.5) * CELL;
      const wz = (r.r - this.parsed.rows / 2 + 0.5) * CELL;
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(CELL, CELL), radMat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(wx, 0.03, wz);
      this.group.add(mesh);
      this.radiationMeshes.push(mesh);
    }
  }

  private buildPickups() {
    this.pickupTexs = {
      ammo: makePickupTexture("ammo"),
      armor: makePickupTexture("armor"),
      heal: makePickupTexture("heal"),
      currency: makePickupTexture("currency"),
    };
    for (const p of this.parsed.pickups) {
      const types: PickupSpawn["type"][] = ["ammo", "armor", "heal"];
      const type = types[Math.floor(Math.random() * types.length)];
      const amount = type === "ammo" ? 60 : type === "armor" ? 50 : type === "heal" ? 40 : 30;
      this.pickups.push({ x: p.x, z: p.z, type, amount, collected: false });
    }
    this.pickupMeshes = this.pickups.map((p) => {
      const tex = this.pickupTexs[p.type];
      // additive 混合模拟自发光，拾取物在暗处可见
      const mat = new THREE.SpriteMaterial({ map: tex, fog: true, blending: THREE.AdditiveBlending, depthWrite: false });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(p.x, 0.6, p.z);
      sprite.scale.set(0.9, 0.9, 0.9);
      this.group.add(sprite);
      return sprite as unknown as THREE.Mesh;
    });
  }

  // 撤离点：发光信标柱 + 脉动光环 + 点光源
  private buildExtraction() {
    if (this.parsed.extraction.length === 0) return;
    const ex = this.parsed.extraction[0];
    // 地面光环
    const ringGeo = new THREE.RingGeometry(1.5, 2, 24);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x4fd6c2, side: THREE.DoubleSide, transparent: true, opacity: 0.7, depthWrite: false });
    this.extractionMesh = new THREE.Mesh(ringGeo, ringMat);
    this.extractionMesh.position.set(ex.x, 0.05, ex.z);
    this.extractionMesh.rotation.x = -Math.PI / 2;
    this.group.add(this.extractionMesh);
    // 发光柱
    const pillarGeo = new THREE.CylinderGeometry(0.15, 0.3, 6, 12, 1, true);
    const pillarMat = new THREE.MeshBasicMaterial({ color: 0x4fd6c2, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
    this.extractionPillar = new THREE.Mesh(pillarGeo, pillarMat);
    this.extractionPillar.position.set(ex.x, 3, ex.z);
    this.group.add(this.extractionPillar);
    // 点光源
    this.extractionLight = new THREE.PointLight(0x4fd6c2, 1.2, 12, 2);
    this.extractionLight.position.set(ex.x, 2.5, ex.z);
    this.group.add(this.extractionLight);
  }

  // 应急灯（dynamic feature）：bunker 等封闭地图的闪烁点光源（精简至 2 盏，降低 shader 成本）
  private buildEmergencyLights() {
    if (!this.features.includes("dynamic") && this.mapId !== "bunker") return;
    // 在地图对角放置 2 盏应急灯（覆盖足够，避免 4 盏的 shader 开销）
    const corners = [
      { x: -this.parsed.cols * CELL * 0.32, z: -this.parsed.rows * CELL * 0.32, color: 0x3dffc2 },
      { x: this.parsed.cols * CELL * 0.32, z: this.parsed.rows * CELL * 0.32, color: 0xff8a3d },
    ];
    for (const c of corners) {
      const light = new THREE.PointLight(c.color, 0.7, 11, 2);
      light.position.set(c.x, 2.8, c.z);
      this.group.add(light);
      this.emergencyLights.push(light);
      this.emergencyBase.push(0.7);
    }
  }

  // 警报灯：detected/hunted 时红色闪烁，跟随玩家
  private buildAlertLight() {
    this.alertLight = new THREE.PointLight(0xff1a3a, 0, 7, 2);
    this.alertLight.position.set(0, 2.2, 0);
    // 初始不可见，警戒度达标后再启用（避免空跑的 shader 开销）
    this.alertLight.visible = false;
    this.group.add(this.alertLight);
  }

  // 由 GameScene 调用：设置警戒度（0-100）
  setAlertLevel(level: number) {
    this.alertLevel = level;
  }

  // 是否在高台上
  isOnPlatform(x: number, z: number): boolean {
    const c = Math.floor(x / CELL + this.parsed.cols / 2);
    const r = Math.floor(z / CELL + this.parsed.rows / 2);
    const wx = (c - this.parsed.cols / 2 + 0.5) * CELL;
    const wz = (r - this.parsed.rows / 2 + 0.5) * CELL;
    if (this.platformSet.has(`${wx.toFixed(1)},${wz.toFixed(1)}`)) {
      if (Math.abs(x - wx) < CELL / 2 && Math.abs(z - wz) < CELL / 2) return true;
    }
    return false;
  }

  // 是否在水域（减速效果用）
  isOnWater(x: number, z: number): boolean {
    const c = Math.floor(x / CELL + this.parsed.cols / 2);
    const r = Math.floor(z / CELL + this.parsed.rows / 2);
    return this.parsed.waters.some((w) => w.r === r && w.c === c);
  }

  // 是否在辐射区（持续伤害用）
  isInRadiation(x: number, z: number): boolean {
    const c = Math.floor(x / CELL + this.parsed.cols / 2);
    const r = Math.floor(z / CELL + this.parsed.rows / 2);
    return this.parsed.radiations.some((rad) => rad.r === r && rad.c === c);
  }

  // 射线 vs 墙体 + 掩体 + 树木碰撞检测
  raycastWalls(origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number): number {
    let nearest = maxDist;
    for (const w of this.parsed.walls) {
      const wx = (w.c - this.parsed.cols / 2 + 0.5) * CELL;
      const wz = (w.r - this.parsed.rows / 2 + 0.5) * CELL;
      const d = rayAABB(origin, dir, wx - CELL / 2, 0, wz - CELL / 2, wx + CELL / 2, WALL_H, wz + CELL / 2);
      if (d > 0 && d < nearest) nearest = d;
    }
    for (const [key] of this.coverMeshes) {
      const [r, c] = key.split(",").map(Number);
      const wx = (c - this.parsed.cols / 2 + 0.5) * CELL;
      const wz = (r - this.parsed.rows / 2 + 0.5) * CELL;
      const d = rayAABB(origin, dir, wx - CELL / 2, 0, wz - CELL / 2, wx + CELL / 2, WALL_H * 0.6, wz + CELL / 2);
      if (d > 0 && d < nearest) nearest = d;
    }
    // 树木：按圆柱碰撞（简化为 AABB，高度 2.5）
    for (const t of this.parsed.trees) {
      const wx = (t.c - this.parsed.cols / 2 + 0.5) * CELL;
      const wz = (t.r - this.parsed.rows / 2 + 0.5) * CELL;
      const d = rayAABB(origin, dir, wx - 0.3, 0, wz - 0.3, wx + 0.3, 2.5, wz + 0.3);
      if (d > 0 && d < nearest) nearest = d;
    }
    return nearest;
  }

  // 玩家碰撞：墙体 + 树木
  collide(x: number, z: number, radius: number): { x: number; z: number } {
    let nx = x, nz = z;
    const resolve = (wx: number, wz: number, half: number) => {
      const dx = nx - wx;
      const dz = nz - wz;
      if (Math.abs(dx) < half && Math.abs(dz) < half) {
        if (Math.abs(dx) > Math.abs(dz)) {
          nx = wx + Math.sign(dx) * half;
        } else {
          nz = wz + Math.sign(dz) * half;
        }
      }
    };
    for (const w of this.parsed.walls) {
      const wx = (w.c - this.parsed.cols / 2 + 0.5) * CELL;
      const wz = (w.r - this.parsed.rows / 2 + 0.5) * CELL;
      resolve(wx, wz, CELL / 2 + radius);
    }
    // 树木用更小半径
    for (const t of this.parsed.trees) {
      const wx = (t.c - this.parsed.cols / 2 + 0.5) * CELL;
      const wz = (t.r - this.parsed.rows / 2 + 0.5) * CELL;
      resolve(wx, wz, 0.4 + radius);
    }
    return { x: nx, z: nz };
  }

  damageCover(r: number, c: number, dmg: number): boolean {
    const key = `${r},${c}`;
    const hp = this.coverHp.get(key);
    if (hp === undefined) return false;
    const newHp = hp - dmg;
    if (newHp <= 0) {
      this.coverHp.delete(key);
      const mesh = this.coverMeshes.get(key);
      if (mesh) {
        this.group.remove(mesh);
        (mesh.material as THREE.Material).dispose();
        mesh.geometry.dispose();
        this.coverMeshes.delete(key);
      }
      return true;
    }
    this.coverHp.set(key, newHp);
    return false;
  }

  collectPickup(index: number): PickupSpawn | null {
    const p = this.pickups[index];
    if (!p || p.collected) return null;
    p.collected = true;
    const mesh = this.pickupMeshes[index];
    if (mesh) mesh.visible = false;
    return p;
  }

  isInExtraction(x: number, z: number): boolean {
    if (this.parsed.extraction.length === 0) return false;
    const ex = this.parsed.extraction[0];
    const dx = x - ex.x;
    const dz = z - ex.z;
    return dx * dx + dz * dz < 9;
  }

  resetPickups() {
    this.pickups.forEach((p) => { p.collected = false; });
    this.pickupMeshes.forEach((m) => { m.visible = true; });
  }

  // 每帧更新：水域流动 / 辐射脉动 / 应急灯闪烁 / 警报灯 / 撤离点呼吸
  update(dt: number, time: number, playerX: number, playerZ: number) {
    // 水域 UV 流动
    this.waterTex.offset.x = (time * 0.05) % 1;
    this.waterTex.offset.y = (time * 0.03) % 1;
    // 辐射脉动
    const radPulse = 0.4 + 0.2 * Math.sin(time * 4);
    for (const m of this.radiationMeshes) {
      (m.material as THREE.MeshBasicMaterial).opacity = radPulse;
    }
    // 撤离点呼吸
    if (this.extractionMesh) {
      const s = 1 + 0.15 * Math.sin(time * 3);
      this.extractionMesh.scale.set(s, s, s);
    }
    if (this.extractionPillar) {
      (this.extractionPillar.material as THREE.MeshBasicMaterial).opacity = 0.25 + 0.15 * Math.sin(time * 2.5);
    }
    if (this.extractionLight) {
      this.extractionLight.intensity = 1.0 + 0.4 * Math.sin(time * 3);
    }
    // 应急灯闪烁（使用确定性相位，避免 Math.random 引起帧率波动）
    for (let i = 0; i < this.emergencyLights.length; i++) {
      const base = this.emergencyBase[i];
      const flicker = 0.65 + 0.35 * Math.sin(time * 7 + i * 2.3);
      this.emergencyLights[i].intensity = base * Math.max(0.2, flicker);
    }
    // 警报灯：detected(50+)启用可见，hunted(80+)强烈闪烁；否则关闭可见避免空跑
    if (this.alertLight) {
      this.alertLight.position.set(playerX, 2.2, playerZ);
      if (this.alertLevel >= 50) {
        if (!this.alertLight.visible) this.alertLight.visible = true;
        const intensity = this.alertLevel >= 80
          ? 1.5 + 1.0 * Math.sin(time * 12) // hunted: 快速强闪
          : 0.6 + 0.3 * Math.sin(time * 5); // detected: 慢闪
        this.alertLight.intensity = Math.max(0, intensity);
        this.alertLight.color.setHex(this.alertLevel >= 80 ? 0xff0a2a : 0xff5a3a);
      } else {
        if (this.alertLight.visible) {
          this.alertLight.visible = false;
          this.alertLight.intensity = 0;
        }
      }
    }
  }

  updateExtractionBeacon(t: number) {
    if (this.extractionMesh) {
      const s = 1 + 0.1 * Math.sin(t * 3);
      this.extractionMesh.scale.set(s, s, s);
    }
  }

  dispose() {
    this.groundTex.dispose();
    this.wallTex.dispose();
    this.waterTex.dispose();
    this.radiationTex.dispose();
    Object.values(this.pickupTexs).forEach((t) => t.dispose());
    this.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material?.dispose();
      }
    });
  }
}

// 射线 vs AABB（Slab 法）
function rayAABB(o: THREE.Vector3, d: THREE.Vector3, minX: number, minY: number, minZ: number, maxX: number, maxY: number, maxZ: number): number {
  let tmin = 0;
  let tmax = Infinity;
  const axes: Array<[number, number, number, number]> = [
    [o.x, d.x, minX, maxX],
    [o.y, d.y, minY, maxY],
    [o.z, d.z, minZ, maxZ],
  ];
  for (const [oc, dc, lo, hi] of axes) {
    if (Math.abs(dc) < 1e-9) {
      if (oc < lo || oc > hi) return -1;
      continue;
    }
    const inv = 1 / dc;
    let t1 = (lo - oc) * inv;
    let t2 = (hi - oc) * inv;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return -1;
  }
  return tmin > 0 ? tmin : -1;
}
