// 世界：地图解析 + 墙/掩体/高台渲染 + 拾取物 + 撤离点
import * as THREE from "three";
import { CELL, WALL_H, PLATFORM_HEIGHT, parseMap, MAPS, type ParsedMap } from "@/content/maps";
import { makeGroundTexture, makeWallTexture, makePickupTexture } from "@/core/textures";

export interface PickupSpawn {
  x: number;
  z: number;
  type: "ammo" | "armor" | "heal" | "currency";
  amount: number;
  collected: boolean;
}

export class World {
  readonly group = new THREE.Group();
  readonly parsed: ParsedMap;
  readonly mapId: string;
  fog: THREE.Fog;
  groundTex: THREE.Texture;
  wallTex: THREE.Texture;
  // 可破坏掩体：r,c → 剩余 HP
  coverHp = new Map<string, number>();
  coverMeshes = new Map<string, THREE.Mesh>();
  // 高台格子集合（用于跳跃物理查询）
  platformSet = new Set<string>();
  // 拾取物
  pickups: PickupSpawn[] = [];
  private pickupMeshes: THREE.Mesh[] = [];
  private pickupTexs: Record<string, THREE.Texture> = {};
  // 撤离点
  private extractionMesh: THREE.Mesh | null = null;

  constructor(mapId: string, fogDensity: number) {
    this.mapId = mapId;
    const def = MAPS[mapId];
    this.parsed = parseMap(mapId);
    this.fog = new THREE.Fog(def.fogColor, 8, 60 / fogDensity);
    this.groundTex = makeGroundTexture(def.fogColor);
    this.wallTex = makeWallTexture();

    this.buildGeometry();
    this.buildPickups();
    this.buildExtraction();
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

    // 环境光
    const ambient = new THREE.AmbientLight(0xffffff, 0.5);
    this.group.add(ambient);
    const dir = new THREE.DirectionalLight(0xffffff, 0.6);
    dir.position.set(10, 20, 10);
    this.group.add(dir);
  }

  private buildPickups() {
    this.pickupTexs = {
      ammo: makePickupTexture("ammo"),
      armor: makePickupTexture("armor"),
      heal: makePickupTexture("heal"),
      currency: makePickupTexture("currency"),
    };
    // 从地图拾取点生成
    for (const p of this.parsed.pickups) {
      const types: PickupSpawn["type"][] = ["ammo", "armor", "heal"];
      const type = types[Math.floor(Math.random() * types.length)];
      const amount = type === "ammo" ? 60 : type === "armor" ? 50 : type === "heal" ? 40 : 30;
      this.pickups.push({ x: p.x, z: p.z, type, amount, collected: false });
    }
    this.pickupMeshes = this.pickups.map((p) => {
      const tex = this.pickupTexs[p.type];
      const mat = new THREE.SpriteMaterial({ map: tex, fog: true });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(p.x, 0.6, p.z);
      sprite.scale.set(0.8, 0.8, 0.8);
      this.group.add(sprite);
      return sprite as unknown as THREE.Mesh;
    });
  }

  private buildExtraction() {
    if (this.parsed.extraction.length === 0) return;
    const ex = this.parsed.extraction[0];
    const geo = new THREE.RingGeometry(1.5, 2, 16);
    const mat = new THREE.MeshBasicMaterial({ color: 0x4fd6c2, side: THREE.DoubleSide, transparent: true, opacity: 0.6 });
    this.extractionMesh = new THREE.Mesh(geo, mat);
    this.extractionMesh.position.set(ex.x, 0.05, ex.z);
    this.extractionMesh.rotation.x = -Math.PI / 2;
    this.group.add(this.extractionMesh);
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

  // 射线 vs 墙体碰撞检测，返回最近距离
  raycastWalls(origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number): number {
    let nearest = maxDist;
    for (const w of this.parsed.walls) {
      const wx = (w.c - this.parsed.cols / 2 + 0.5) * CELL;
      const wz = (w.r - this.parsed.rows / 2 + 0.5) * CELL;
      // 简化 AABB 射线检测
      const d = rayAABB(origin, dir, wx - CELL / 2, 0, wz - CELL / 2, wx + CELL / 2, WALL_H, wz + CELL / 2);
      if (d > 0 && d < nearest) nearest = d;
    }
    // 掩体也参与碰撞
    for (const [key] of this.coverMeshes) {
      const [r, c] = key.split(",").map(Number);
      const wx = (c - this.parsed.cols / 2 + 0.5) * CELL;
      const wz = (r - this.parsed.rows / 2 + 0.5) * CELL;
      const d = rayAABB(origin, dir, wx - CELL / 2, 0, wz - CELL / 2, wx + CELL / 2, WALL_H * 0.6, wz + CELL / 2);
      if (d > 0 && d < nearest) nearest = d;
    }
    return nearest;
  }

  // 玩家碰撞：检测目标位置是否被墙阻挡（圆形 vs AABB）
  collide(x: number, z: number, radius: number): { x: number; z: number } {
    let nx = x, nz = z;
    for (const w of this.parsed.walls) {
      const wx = (w.c - this.parsed.cols / 2 + 0.5) * CELL;
      const wz = (w.r - this.parsed.rows / 2 + 0.5) * CELL;
      const dx = nx - wx;
      const dz = nz - wz;
      const half = CELL / 2 + radius;
      if (Math.abs(dx) < half && Math.abs(dz) < half) {
        // 推开
        if (Math.abs(dx) > Math.abs(dz)) {
          nx = wx + Math.sign(dx) * half;
        } else {
          nz = wz + Math.sign(dz) * half;
        }
      }
    }
    return { x: nx, z: nz };
  }

  // 掩体受击：减少 HP，归零时移除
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
      return true; // 已破坏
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

  // 撤离点检测
  isInExtraction(x: number, z: number): boolean {
    if (this.parsed.extraction.length === 0) return false;
    const ex = this.parsed.extraction[0];
    const dx = x - ex.x;
    const dz = z - ex.z;
    return dx * dx + dz * dz < 9;
  }

  resetPickups() {
    this.pickups.forEach((p) => {
      p.collected = false;
    });
    this.pickupMeshes.forEach((m) => { m.visible = true; });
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
