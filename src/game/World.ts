import * as THREE from "three";
import { CELL, WALL_H, PLATFORM_HEIGHT, parseMap, MAPS, type MapId, type ParsedMap } from "./maps";
import {
  makeGroundTexture,
  makeWallTexture,
  makeCaptureBeacon,
  makeExtractionBeacon,
  makeLootTexture,
  makeSkyTexture,
  makeArmorTexture,
} from "./textures";

export interface LootSpawn {
  x: number;
  z: number;
  tier: 1 | 2 | 3;
  value: number;
}

// 护甲包出生点
export interface ArmorSpawn {
  x: number;
  z: number;
  amount: number; // 补充护甲值
}

// 撤离点定义
export interface ExtractionZone {
  x: number;
  z: number;
  r: number;
}

export class World {
  group = new THREE.Group();
  grid: number[][];
  cols: number;
  rows: number;
  parsed: ParsedMap;
  fog: THREE.FogExp2;
  extraction: ExtractionZone;
  lootSpawns: LootSpawn[];
  private captureBeacon: THREE.Sprite;
  private captureMat: THREE.SpriteMaterial;
  private captureRing: THREE.Mesh;
  private captureVisible = true;
  private wallTex: THREE.Texture;

  // 撤离点视觉
  private extractionBeacon: THREE.Sprite;
  private extractionMat: THREE.SpriteMaterial;
  private extractionRing: THREE.Mesh;
  private extractionRingMat: THREE.MeshBasicMaterial;
  private extractionActive = false;
  // 物资箱 sprite（与 lootSpawns 一一对应）
  lootCrates: THREE.Sprite[] = [];
  private lootMats: THREE.SpriteMaterial[] = [];
  // 护甲包
  armorSpawns: ArmorSpawn[] = [];
  armorCrates: THREE.Sprite[] = [];
  private armorMats: THREE.SpriteMaterial[] = [];
  private armorCollected: boolean[] = [];
  // 高台（高低差地形）：世界坐标集合，用于快速查询
  private platformSet: Set<string> = new Set();
  // 战术点光（用于打光增强）
  private accentLights: THREE.PointLight[] = [];
  private flickerLight: THREE.PointLight;
  private flickerPhase = 0;

  playerLight: THREE.PointLight;

  constructor(fogDensity: number, mapId: MapId = "alpha") {
    const mapDef = MAPS[mapId];
    const parsed = parseMap(mapId);
    this.parsed = parsed;
    this.grid = parsed.grid;
    this.cols = parsed.cols;
    this.rows = parsed.rows;

    // 雾：按地图色调 + 地图特性倍率(低能见度地图雾更浓)
    this.fog = new THREE.FogExp2(mapDef.fogColor, fogDensity * mapDef.fogDensityMult);

    // 地面（按地图色调染色）
    const groundTex = makeGroundTexture(mapDef.groundTint);
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(parsed.cols * CELL, parsed.rows * CELL),
      new THREE.MeshLambertMaterial({ map: groundTex }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0;
    this.group.add(ground);

    // 天空盒(大球内壁，按地图色调)
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(160, 16, 12),
      new THREE.MeshBasicMaterial({
        map: makeSkyTexture(mapDef.skyTop, mapDef.skyMid, mapDef.skyBot),
        side: THREE.BackSide,
        fog: false,
      }),
    );
    this.group.add(sky);

    // 墙/建筑：用 InstancedMesh 合并所有墙格
    this.wallTex = makeWallTexture();
    const wallGeo = new THREE.BoxGeometry(CELL, WALL_H, CELL);
    const wallMat = new THREE.MeshLambertMaterial({ map: this.wallTex });
    const wallCells: { x: number; z: number }[] = [];
    for (let r = 0; r < parsed.rows; r++) {
      for (let c = 0; c < parsed.cols; c++) {
        if (parsed.grid[r][c] === 1) {
          const w = this.cellToWorld(r, c);
          wallCells.push(w);
        }
      }
    }
    const walls = new THREE.InstancedMesh(wallGeo, wallMat, wallCells.length);
    const m = new THREE.Matrix4();
    wallCells.forEach((w, i) => {
      m.makeTranslation(w.x, WALL_H / 2, w.z);
      walls.setMatrixAt(i, m);
    });
    walls.instanceMatrix.needsUpdate = true;
    this.group.add(walls);

    // 中央据点光柱
    this.captureMat = new THREE.SpriteMaterial({
      map: makeCaptureBeacon(),
      transparent: true,
      blending: THREE.AdditiveBlending,
      fog: true,
      depthWrite: false,
    });
    this.captureBeacon = new THREE.Sprite(this.captureMat);
    this.captureBeacon.scale.set(6, 10, 1);
    this.captureBeacon.position.set(parsed.capture.x, 5, parsed.capture.z);
    this.group.add(this.captureBeacon);

    // 据点地面标记圆环(线框)
    const ringGeo = new THREE.RingGeometry(parsed.capture.r - 0.3, parsed.capture.r, 24);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffd86b,
      transparent: true,
      opacity: 0.5,
      side: THREE.DoubleSide,
      fog: true,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(parsed.capture.x, 0.05, parsed.capture.z);
    this.group.add(ring);
    this.captureRing = ring;

    // —— 撤离点 ——（右上角战术区域，远离 alpha 出生点）
    // 按地图尺寸自适应：取右上角内侧
    const exC = Math.max(2, Math.floor(this.cols * 0.9));
    const exR = 1;
    const ex = this.cellToWorld(exR, exC);
    this.extraction = { x: ex.x, z: ex.z, r: CELL * 1.8 };
    this.extractionMat = new THREE.SpriteMaterial({
      map: makeExtractionBeacon(),
      transparent: true,
      blending: THREE.AdditiveBlending,
      fog: true,
      depthWrite: false,
      opacity: 0.0, // 未激活时不可见
    });
    this.extractionBeacon = new THREE.Sprite(this.extractionMat);
    this.extractionBeacon.scale.set(6, 10, 1);
    this.extractionBeacon.position.set(this.extraction.x, 5, this.extraction.z);
    this.group.add(this.extractionBeacon);
    // 撤离点地面圆环（青）
    this.extractionRingMat = new THREE.MeshBasicMaterial({
      color: 0x4fd6c2,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      fog: true,
    });
    const exRingGeo = new THREE.RingGeometry(this.extraction.r - 0.3, this.extraction.r, 28);
    this.extractionRing = new THREE.Mesh(exRingGeo, this.extractionRingMat);
    this.extractionRing.rotation.x = -Math.PI / 2;
    this.extractionRing.position.set(this.extraction.x, 0.06, this.extraction.z);
    this.group.add(this.extractionRing);

    // —— 物资箱出生点（散布全图，避开墙与据点）——
    this.lootSpawns = this.buildLootSpawns();
    this.lootSpawns.forEach((ls) => {
      const mat = new THREE.SpriteMaterial({
        map: makeLootTexture(ls.tier),
        transparent: true,
        fog: true,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(mat);
      sp.scale.set(1.6, 1.6, 1);
      sp.position.set(ls.x, 0.8, ls.z);
      this.group.add(sp);
      this.lootCrates.push(sp);
      this.lootMats.push(mat);
    });

    // —— 护甲包出生点（散布，补充护甲值）——
    this.armorSpawns = this.buildArmorSpawns();
    this.armorSpawns.forEach((as) => {
      const mat = new THREE.SpriteMaterial({
        map: makeArmorTexture(),
        transparent: true,
        fog: true,
        depthWrite: false,
      });
      const sp = new THREE.Sprite(mat);
      sp.scale.set(1.4, 1.4, 1);
      sp.position.set(as.x, 0.7, as.z);
      this.group.add(sp);
      this.armorCrates.push(sp);
      this.armorMats.push(mat);
      this.armorCollected.push(false);
    });

    // —— 高台（高低差地形）：用 InstancedMesh 渲染可站立的高台板块 ——
    const platformGeo = new THREE.BoxGeometry(CELL, PLATFORM_HEIGHT, CELL);
    const platformMat = new THREE.MeshLambertMaterial({ map: this.wallTex, color: 0x9aa89a });
    const platformCells = parsed.platforms.map((p) => this.cellToWorld(p.r, p.c));
    if (platformCells.length > 0) {
      const platforms = new THREE.InstancedMesh(platformGeo, platformMat, platformCells.length);
      const pm = new THREE.Matrix4();
      platformCells.forEach((w, i) => {
        pm.makeTranslation(w.x, PLATFORM_HEIGHT / 2, w.z);
        platforms.setMatrixAt(i, pm);
      });
      platforms.instanceMatrix.needsUpdate = true;
      this.group.add(platforms);
    }
    // 缓存高台世界坐标集合（用于 isOnPlatform 快速查询）
    this.platformSet = new Set(platformCells.map((w) => `${w.x.toFixed(1)},${w.z.toFixed(1)}`));

    // —— 场景打光：战术暮色氛围（按地图特性调整）——
    // 环境光：夜战地图更暗，色调按地图 ambientTint
    const ambientIntensity = mapDef.isNight ? 0.32 : 0.55;
    const ambient = new THREE.AmbientLight(mapDef.ambientTint, ambientIntensity);
    this.group.add(ambient);
    // 主方向光（月光，侧顶角；夜战更冷更弱）
    const dirColor = mapDef.isNight ? 0x8fa8c0 : 0xc8d8e0;
    const dirIntensity = mapDef.isNight ? 0.5 : 0.85;
    const dir = new THREE.DirectionalLight(dirColor, dirIntensity);
    dir.position.set(-30, 50, 20);
    this.group.add(dir);
    // 半球光（天冷地暖）
    const hemi = new THREE.HemisphereLight(0x6a8a98, 0x141008, 0.45);
    this.group.add(hemi);
    // 玩家辅助光（跟随相机由 GameScene 更新位置；夜战更亮以补能见度）
    const playerLight = new THREE.PointLight(0x8fc4e8, mapDef.isNight ? 1.4 : 1.0, 24, 1.6);
    playerLight.position.set(0, 3, 0);
    this.group.add(playerLight);
    this.playerLight = playerLight;

    // 战术点光：地图四角 + 据点 + 撤离点，营造明暗对比
    const cornerA = this.cellToWorld(1, 1); // 左上(alpha)
    const cornerB = this.cellToWorld(1, this.cols - 2); // 右上(撤离侧)
    const cornerC = this.cellToWorld(this.rows - 2, 1); // 左下
    const cornerD = this.cellToWorld(this.rows - 2, this.cols - 2); // 右下
    const accentDefs: { x: number; z: number; color: number; intensity: number; dist: number }[] = [
      { x: cornerA.x, z: cornerA.z, color: 0x4a7aff, intensity: 0.7, dist: 18 }, // 蓝调(友军侧)
      { x: cornerB.x, z: cornerB.z, color: 0x4fd6c2, intensity: 0.6, dist: 18 }, // 青调(撤离侧)
      { x: cornerC.x, z: cornerC.z, color: 0xff8a3d, intensity: 0.55, dist: 16 }, // 暖橙
      { x: cornerD.x, z: cornerD.z, color: 0xff3b5c, intensity: 0.5, dist: 16 }, // 红(敌方侧)
      { x: parsed.capture.x, z: parsed.capture.z, color: 0xffd86b, intensity: 0.8, dist: 14 }, // 据点金光
    ];
    for (const def of accentDefs) {
      const pl = new THREE.PointLight(def.color, def.intensity, def.dist, 1.8);
      pl.position.set(def.x, 3.2, def.z);
      this.group.add(pl);
      this.accentLights.push(pl);
    }
    // 闪烁应急灯（撤离点上方，激活时更明显）
    this.flickerLight = new THREE.PointLight(0x4fd6c2, 0.0, 16, 1.5);
    this.flickerLight.position.set(this.extraction.x, 4, this.extraction.z);
    this.group.add(this.flickerLight);

    void this.cellToWorld; // keep ref
  }

  // 构造物资点：按地图尺寸比例散布，覆盖三档价值
  private buildLootSpawns(): LootSpawn[] {
    const R = this.rows;
    const C = this.cols;
    // 按比例计算坐标（避免硬编码地图尺寸）
    const cells: { rF: number; cF: number; tier: 1 | 2 | 3 }[] = [
      { rF: 0.1, cF: 0.2, tier: 1 }, // alpha 侧弹药
      { rF: 0.15, cF: 0.75, tier: 2 }, // 右上情报
      { rF: 0.35, cF: 0.12, tier: 1 }, // 左下弹药
      { rF: 0.42, cF: 0.32, tier: 1 }, // 据点左弹药
      { rF: 0.42, cF: 0.65, tier: 2 }, // 据点右情报
      { rF: 0.55, cF: 0.78, tier: 3 }, // 右下高价值
      { rF: 0.65, cF: 0.22, tier: 2 }, // 左下情报
      { rF: 0.78, cF: 0.55, tier: 1 }, // bravo 侧弹药
      // 工业区(大图)追加额外物资点
      ...(C > 30
        ? ([
            { rF: 0.25, cF: 0.5, tier: 2 },
            { rF: 0.75, cF: 0.45, tier: 3 },
            { rF: 0.5, cF: 0.85, tier: 1 },
          ] as { rF: number; cF: number; tier: 1 | 2 | 3 }[])
        : []),
    ];
    return cells.map((c) => {
      const r = Math.floor(c.rF * R);
      const col = Math.floor(c.cF * C);
      const w = this.cellToWorld(r, col);
      const value = c.tier === 3 ? 40 : c.tier === 2 ? 25 : 12;
      return { x: w.x, z: w.z, tier: c.tier, value };
    });
  }

  // 构建护甲包出生点：散布于地图，每包补充 40 护甲
  private buildArmorSpawns(): ArmorSpawn[] {
    const R = this.rows;
    const C = this.cols;
    const cells = [
      { rF: 0.2, cF: 0.5 },
      { rF: 0.5, cF: 0.2 },
      { rF: 0.5, cF: 0.8 },
      { rF: 0.8, cF: 0.5 },
      ...(C > 30 ? [{ rF: 0.35, cF: 0.65 }, { rF: 0.65, cF: 0.35 }] : []),
    ];
    return cells.map((c) => {
      const r = Math.floor(c.rF * R);
      const col = Math.floor(c.cF * C);
      const w = this.cellToWorld(r, col);
      return { x: w.x, z: w.z, amount: 40 };
    });
  }

  // 标记护甲包已拾取
  collectArmor(index: number) {
    if (this.armorCollected[index]) return false;
    this.armorCollected[index] = true;
    this.armorCrates[index].visible = false;
    return true;
  }

  // 重置护甲包（回合重置）
  resetArmor() {
    this.armorCollected.fill(false);
    for (const sp of this.armorCrates) sp.visible = true;
  }

  // 网格坐标 -> 世界坐标(居中)
  cellToWorld(r: number, c: number) {
    return {
      x: (c - this.cols / 2 + 0.5) * CELL,
      z: (r - this.rows / 2 + 0.5) * CELL,
    };
  }

  // 圆形碰撞检测：检查 (x,z) 半径 r 是否撞墙
  collides(x: number, z: number, r: number): boolean {
    const c = Math.floor(x / CELL + this.cols / 2);
    const rr = Math.floor(z / CELL + this.rows / 2);
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const nr = rr + dr;
        const nc = c + dc;
        if (nr < 0 || nc < 0 || nr >= this.rows || nc >= this.cols) continue;
        if (this.grid[nr][nc] !== 1) continue;
        const wx = (nc - this.cols / 2 + 0.5) * CELL;
        const wz = (nr - this.rows / 2 + 0.5) * CELL;
        const dx = Math.max(Math.abs(x - wx) - CELL / 2, 0);
        const dz = Math.max(Math.abs(z - wz) - CELL / 2, 0);
        if (dx * dx + dz * dz < r * r) return true;
      }
    }
    return false;
  }

  // 查询 (x,z) 是否在高台上方（玩家可站上去）
  isOnPlatform(x: number, z: number): boolean {
    // 检查周围 4 个高台格子是否覆盖该点
    const c = Math.floor(x / CELL + this.cols / 2);
    const r = Math.floor(z / CELL + this.rows / 2);
    for (let dr = 0; dr <= 0; dr++) {
      for (let dc = 0; dc <= 0; dc++) {
        const nr = r + dr;
        const nc = c + dc;
        const wx = (nc - this.cols / 2 + 0.5) * CELL;
        const wz = (nr - this.rows / 2 + 0.5) * CELL;
        if (this.platformSet.has(`${wx.toFixed(1)},${wz.toFixed(1)}`)) {
          // 检查点是否在该格子范围内
          if (Math.abs(x - wx) < CELL / 2 && Math.abs(z - wz) < CELL / 2) return true;
        }
      }
    }
    return false;
  }

  // 射线 vs 墙格：返回最近命中距离(无墙返回 maxDist)
  raycastWalls(origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number): number {
    const step = 0.5;
    for (let t = 0; t < maxDist; t += step) {
      const x = origin.x + dir.x * t;
      const z = origin.z + dir.z * t;
      const c = Math.floor(x / CELL + this.cols / 2);
      const r = Math.floor(z / CELL + this.rows / 2);
      if (r < 0 || c < 0 || r >= this.rows || c >= this.cols) return t;
      if (this.grid[r][c] === 1) return t;
    }
    return maxDist;
  }

  updateCaptureBeacon(t: number, owner: "alpha" | "bravo" | "neutral") {
    if (!this.captureVisible) return;
    const pulse = 0.6 + Math.sin(t * 2.5) * 0.3;
    this.captureMat.opacity = pulse;
    const color = owner === "alpha" ? 0x3a8cff : owner === "bravo" ? 0xff3b5c : 0xffd86b;
    (this.captureBeacon.material as THREE.SpriteMaterial).color.setHex(color);
  }

  // 按模式显隐据点光柱与占领环
  setCaptureVisible(v: boolean) {
    this.captureVisible = v;
    this.captureBeacon.visible = v;
    this.captureRing.visible = v;
  }

  // —— 撤离点激活/未激活 ——
  setExtractionActive(active: boolean) {
    this.extractionActive = active;
  }

  // 每帧更新撤离点视觉（激活后呼吸 + 闪烁灯）
  updateExtractionBeacon(t: number, dt: number) {
    if (!this.extractionActive) {
      this.extractionMat.opacity = 0;
      this.extractionRingMat.opacity = 0;
      this.flickerLight.intensity = 0;
      return;
    }
    const pulse = 0.55 + Math.sin(t * 3.2) * 0.35;
    this.extractionMat.opacity = pulse;
    this.extractionRingMat.opacity = 0.35 + Math.sin(t * 3.2) * 0.2;
    // 应急灯闪烁
    this.flickerPhase += dt * 12;
    const flick = 0.5 + Math.abs(Math.sin(this.flickerPhase)) * 0.5;
    this.flickerLight.intensity = 1.2 * flick;
  }

  // 隐藏已拾取的物资箱
  hideLoot(index: number) {
    const sp = this.lootCrates[index];
    if (sp) sp.visible = false;
  }

  // 重置所有物资箱可见（回合重置时调用）
  resetLoot() {
    for (const sp of this.lootCrates) sp.visible = true;
  }

  // 更新玩家辅助光位置（跟随相机）
  updatePlayerLight(pos: THREE.Vector3) {
    this.playerLight.position.set(pos.x, pos.y + 2.4, pos.z);
  }

  dispose() {
    this.wallTex.dispose();
    this.captureMat.map?.dispose();
    this.captureMat.dispose();
    this.extractionMat.map?.dispose();
    this.extractionMat.dispose();
    this.extractionRingMat.dispose();
    for (const m of this.lootMats) {
      m.map?.dispose();
      m.dispose();
    }
    for (const m of this.armorMats) {
      m.map?.dispose();
      m.dispose();
    }
    this.group.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else if (mat) mat.dispose();
    });
  }
}
