// 世界管理：区块加载/卸载、地形生成（7层结构 + 生物群系 + 地理节点）
import * as THREE from "three";
import { Noise } from "./Noise";
import {
  CHUNK_SIZE,
  CHUNK_HEIGHT,
  Chunk,
  buildChunkGeometry,
  NeighborLookup,
} from "./Chunk";
import {
  BlockType,
  getBlock,
  getAtlasTexture,
} from "./Blocks";

export const SEA_LEVEL = 24;
const RENDER_DISTANCE = 5; // 区块半径

// 生物群系
type Biome = "plains" | "desert" | "mountains" | "snowy" | "ocean" | "alloy_wastes";

// 地理节点（10个）：环带设定中的地标，放置聚变堆芯/合金塔
const GEO_NODES: { x: number; z: number; name: string }[] = [
  { x: 0, z: 0, name: "原点枢纽" },
  { x: 80, z: 40, name: "北轴聚变站" },
  { x: -96, z: 64, name: "晨曦环脊" },
  { x: 160, z: -128, name: "钛晶高原" },
  { x: -160, z: -112, name: "黄昏港" },
  { x: 240, z: 96, name: "南极转轴" },
  { x: -240, z: 144, name: "熔流裂谷" },
  { x: 320, z: -240, name: "晶簇穹顶" },
  { x: -320, z: -200, name: "寂静回廊" },
  { x: 400, z: 320, name: "终末之柱" },
];

export class World implements NeighborLookup {
  noise: Noise;
  biomeNoise: Noise;
  oreNoise: Noise;
  chunks = new Map<string, Chunk>();
  scene: THREE.Scene;
  // 材质
  opaqueMaterial: THREE.Material;
  transparentMaterial: THREE.Material;
  emissiveMaterial: THREE.Material;

  // 待生成队列
  private buildQueue: { cx: number; cz: number }[] = [];

  constructor(scene: THREE.Scene, seed: number = 1337) {
    this.scene = scene;
    this.noise = new Noise(seed);
    this.biomeNoise = new Noise(seed + 777);
    this.oreNoise = new Noise(seed + 9999);

    const atlas = getAtlasTexture();
    this.opaqueMaterial = new THREE.MeshLambertMaterial({
      map: atlas,
      vertexColors: true,
      alphaTest: 0.5,
    });
    this.transparentMaterial = new THREE.MeshLambertMaterial({
      map: atlas,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.emissiveMaterial = new THREE.MeshBasicMaterial({
      map: atlas,
      vertexColors: true,
    });
  }

  private key(cx: number, cz: number): string {
    return `${cx},${cz}`;
  }

  // 由世界噪声决定生物群系
  getBiome(wx: number, wz: number): Biome {
    const b = this.biomeNoise.fbm2D(wx * 0.004, wz * 0.004, 3, 0.5, 2, 1);
    // 接近地理节点 → alloy_wastes
    for (const node of GEO_NODES) {
      const dx = wx - node.x;
      const dz = wz - node.z;
      if (dx * dx + dz * dz < 30 * 30) return "alloy_wastes";
    }
    if (b > 0.35) return "mountains";
    if (b > 0.15) return "plains";
    if (b > -0.05) return "plains";
    if (b > -0.25) return "desert";
    if (b > -0.45) return "ocean";
    return "snowy";
  }

  // 高度图
  private getHeight(wx: number, wz: number, biome: Biome): number {
    const base = this.noise.fbm2D(wx * 0.012, wz * 0.012, 4, 0.5, 2, 1); // -1..1
    let h: number;
    switch (biome) {
      case "mountains": {
        const ridge = Math.pow(Math.max(0, base), 1.5);
        h = SEA_LEVEL + 4 + ridge * 26;
        break;
      }
      case "plains":
        h = SEA_LEVEL + 2 + base * 4;
        break;
      case "desert":
        h = SEA_LEVEL + 1 + base * 3;
        break;
      case "ocean":
        h = SEA_LEVEL - 6 + base * 4;
        break;
      case "snowy":
        h = SEA_LEVEL + 6 + base * 10;
        break;
      case "alloy_wastes":
        h = SEA_LEVEL + 3 + base * 5;
        break;
      default:
        h = SEA_LEVEL + base * 5;
    }
    // 细节扰动
    const detail = this.noise.fbm2D(wx * 0.08, wz * 0.08, 2, 0.5, 2, 1);
    h += detail * 1.5;
    return Math.max(1, Math.min(CHUNK_HEIGHT - 4, Math.floor(h)));
  }

  // 生成单个区块数据
  private generateChunk(chunk: Chunk) {
    const baseX = chunk.cx * CHUNK_SIZE;
    const baseZ = chunk.cz * CHUNK_SIZE;
    for (let x = 0; x < CHUNK_SIZE; x++) {
      for (let z = 0; z < CHUNK_SIZE; z++) {
        const wx = baseX + x;
        const wz = baseZ + z;
        const biome = this.getBiome(wx, wz);
        const height = this.getHeight(wx, wz, biome);

        for (let y = 0; y <= height; y++) {
          let block: number = BlockType.STONE;
          // 第0层：基岩
          if (y === 0) {
            block = BlockType.BEDROCK;
          } else if (y < 3) {
            // 深层基岩混合
            block = this.oreNoise.noise3D(wx * 0.5, y * 0.5, wz * 0.5) > 0.2 ? BlockType.BEDROCK : BlockType.STONE;
          } else if (y < height - 4) {
            // 石头层 + 矿物
            block = this.pickOre(wx, y, wz);
          } else if (y < height) {
            // 地下层
            block = biome === "desert" ? BlockType.SANDSTONE : BlockType.DIRT;
          } else {
            // 表层
            block = this.surfaceBlock(biome, y, height, wx, wz);
          }
          chunk.set(x, y, z, block);
        }

        // 水填充
        if (height < SEA_LEVEL) {
          for (let y = height + 1; y <= SEA_LEVEL; y++) {
            chunk.set(x, y, z, BlockType.WATER);
          }
        }

        // 雪覆盖（高海拔）
        if (biome === "snowy" || (biome === "mountains" && height > SEA_LEVEL + 18)) {
          chunk.set(x, height, z, BlockType.SNOW);
        }

        // 树木 & 晶体
        this.placeFeatures(chunk, x, height, z, biome, wx, wz);
      }
    }
    // 地理节点建筑
    this.placeNodes(chunk);
    chunk.dirty = true;
  }

  private surfaceBlock(biome: Biome, y: number, height: number, wx: number, wz: number): number {
    if (y !== height) return BlockType.DIRT;
    switch (biome) {
      case "desert":
        return BlockType.SAND;
      case "snowy":
        return BlockType.SNOW;
      case "alloy_wastes":
        // 部分合金废土
        return this.oreNoise.noise2D(wx * 0.3, wz * 0.3) > 0.3 ? BlockType.TIC7842_ALLOY : BlockType.RING_GRASS;
      case "ocean":
        return height <= SEA_LEVEL ? BlockType.SAND : BlockType.GRASS;
      default:
        return BlockType.GRASS;
    }
  }

  private pickOre(wx: number, wy: number, wz: number): number {
    const n = this.oreNoise.noise3D(wx * 0.1, wy * 0.1, wz * 0.1);
    // 越深越可能有贵重矿
    const depth = wy / CHUNK_HEIGHT;
    if (n > 0.78 && depth < 0.35) return BlockType.GOLD_ORE;
    if (n > 0.72 && depth < 0.5) return BlockType.TITANIUM_ORE;
    if (n > 0.7) return BlockType.IRON_ORE;
    if (n < -0.75) return BlockType.COAL_ORE;
    if (n > 0.6 && depth < 0.3) return BlockType.TIC7842_ALLOY;
    return BlockType.STONE;
  }

  private placeFeatures(
    chunk: Chunk,
    x: number,
    height: number,
    z: number,
    biome: Biome,
    wx: number,
    wz: number
  ) {
    if (x < 2 || x > CHUNK_SIZE - 3 || z < 2 || z > CHUNK_SIZE - 3) return;
    if (height <= SEA_LEVEL) return;
    // 伪随机：基于世界坐标
    const r = this.hashNoise(wx, wz);
    if (biome === "plains" && r > 0.985) {
      this.placeTree(chunk, x, height + 1, z);
    } else if (biome === "snowy" && r > 0.99) {
      this.placeTree(chunk, x, height + 1, z, true);
    } else if (biome === "alloy_wastes" && r > 0.992) {
      // 能量晶体柱
      const cy = height + 1;
      if (cy + 2 < CHUNK_HEIGHT) {
        chunk.set(x, cy, z, BlockType.CRYSTAL);
        chunk.set(x, cy + 1, z, BlockType.CRYSTAL);
      }
    } else if (biome === "desert" && r > 0.992) {
      // 仙人掌式合金柱
      const cy = height + 1;
      if (cy + 1 < CHUNK_HEIGHT) chunk.set(x, cy, z, BlockType.METAL_PANEL);
    }
  }

  private placeTree(chunk: Chunk, x: number, baseY: number, z: number, snowy: boolean = false) {
    const trunkH = 4 + Math.floor(this.hashNoise(x * 7, z * 13) * 3);
    for (let i = 0; i < trunkH; i++) {
      if (baseY + i < CHUNK_HEIGHT) chunk.set(x, baseY + i, z, BlockType.WOOD);
    }
    const topY = baseY + trunkH;
    // 树冠
    for (let dy = -2; dy <= 1; dy++) {
      const radius = dy <= -1 ? 2 : 1;
      for (let dx = -radius; dx <= radius; dx++) {
        for (let dz = -radius; dz <= radius; dz++) {
          if (dx === 0 && dz === 0 && dy < 1) continue;
          if (Math.abs(dx) === radius && Math.abs(dz) === radius && radius > 1) continue;
          const yy = topY + dy;
          if (yy < 0 || yy >= CHUNK_HEIGHT) continue;
          const xx = x + dx;
          const zz = z + dz;
          if (xx < 0 || xx >= CHUNK_SIZE || zz < 0 || zz >= CHUNK_SIZE) continue;
          if (chunk.get(xx, yy, zz) === BlockType.AIR) {
            chunk.set(xx, yy, zz, snowy ? BlockType.SNOW : BlockType.LEAVES);
          }
        }
      }
    }
  }

  // 在地理节点处放置聚变堆塔
  private placeNodes(chunk: Chunk) {
    const baseX = chunk.cx * CHUNK_SIZE;
    const baseZ = chunk.cz * CHUNK_SIZE;
    for (const node of GEO_NODES) {
      if (node.x >= baseX && node.x < baseX + CHUNK_SIZE && node.z >= baseZ && node.z < baseZ + CHUNK_SIZE) {
        const lx = node.x - baseX;
        const lz = node.z - baseZ;
        const h = this.getHeight(node.x, node.z, "alloy_wastes");
        this.buildFusionTower(chunk, lx, h + 1, lz);
      }
    }
  }

  // 聚变堆塔：合金外壳 + 顶部聚变堆芯发光
  private buildFusionTower(chunk: Chunk, x: number, baseY: number, z: number) {
    const towerH = 8;
    for (let i = 0; i < towerH; i++) {
      const y = baseY + i;
      if (y >= CHUNK_HEIGHT) break;
      // 四角柱 + 中心堆芯
      chunk.set(x, y, z, i === towerH - 1 ? BlockType.FUSION_CORE : BlockType.TIC7842_ALLOY);
      if (x + 1 < CHUNK_SIZE) chunk.set(x + 1, y, z, BlockType.METAL_PANEL);
      if (x - 1 >= 0) chunk.set(x - 1, y, z, BlockType.METAL_PANEL);
      if (z + 1 < CHUNK_SIZE) chunk.set(x, y, z + 1, BlockType.METAL_PANEL);
      if (z - 1 >= 0) chunk.set(x, y, z - 1, BlockType.METAL_PANEL);
      // 中段嵌入堆芯
      if (i === Math.floor(towerH / 2)) {
        chunk.set(x, y, z, BlockType.FUSION_CORE);
      }
    }
    // 基座
    if (baseY - 1 >= 0) chunk.set(x, baseY - 1, z, BlockType.METAL_PANEL);
  }

  private hashNoise(x: number, z: number): number {
    let n = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
    return n - Math.floor(n);
  }

  // ---- 公开 API ----
  getChunk(cx: number, cz: number): Chunk | undefined {
    return this.chunks.get(this.key(cx, cz));
  }

  ensureChunk(cx: number, cz: number): Chunk {
    const k = this.key(cx, cz);
    let chunk = this.chunks.get(k);
    if (!chunk) {
      chunk = new Chunk(cx, cz);
      this.generateChunk(chunk);
      this.chunks.set(k, chunk);
    }
    return chunk;
  }

  getBlockWorld(wx: number, wy: number, wz: number): number {
    if (wy < 0 || wy >= CHUNK_HEIGHT) return BlockType.AIR;
    const cx = Math.floor(wx / CHUNK_SIZE);
    const cz = Math.floor(wz / CHUNK_SIZE);
    const chunk = this.getChunk(cx, cz);
    if (!chunk) return BlockType.AIR;
    const lx = wx - cx * CHUNK_SIZE;
    const lz = wz - cz * CHUNK_SIZE;
    return chunk.get(lx, wy, lz);
  }

  setBlockWorld(wx: number, wy: number, wz: number, id: number) {
    if (wy < 0 || wy >= CHUNK_HEIGHT) return;
    const cx = Math.floor(wx / CHUNK_SIZE);
    const cz = Math.floor(wz / CHUNK_SIZE);
    const chunk = this.getChunk(cx, cz);
    if (!chunk) return;
    const lx = wx - cx * CHUNK_SIZE;
    const lz = wz - cz * CHUNK_SIZE;
    chunk.set(lx, wy, lz, id);
    // 标记相邻区块为脏（边界方块改变）
    if (lx === 0) this.markDirty(cx - 1, cz);
    if (lx === CHUNK_SIZE - 1) this.markDirty(cx + 1, cz);
    if (lz === 0) this.markDirty(cx, cz - 1);
    if (lz === CHUNK_SIZE - 1) this.markDirty(cx, cz + 1);
  }

  private markDirty(cx: number, cz: number) {
    const chunk = this.getChunk(cx, cz);
    if (chunk) chunk.dirty = true;
  }

  // 玩家附近的区块更新（每帧少量，避免卡顿）
  updateAround(px: number, pz: number) {
    const pcx = Math.floor(px / CHUNK_SIZE);
    const pcz = Math.floor(pz / CHUNK_SIZE);

    // 1. 确保半径内区块生成（环形加载，由近及远）
    for (let r = 0; r <= RENDER_DISTANCE; r++) {
      for (let dx = -r; dx <= r; dx++) {
        for (let dz = -r; dz <= r; dz++) {
          if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
          const cx = pcx + dx;
          const cz = pcz + dz;
          if (!this.getChunk(cx, cz)) {
            this.ensureChunk(cx, cz);
            // 一次更新只生成少量区块，避免单帧卡顿
            return;
          }
        }
      }
    }

    // 2. 重建脏区块网格
    for (const chunk of this.chunks.values()) {
      const dx = chunk.cx - pcx;
      const dz = chunk.cz - pcz;
      if (Math.abs(dx) > RENDER_DISTANCE + 1 || Math.abs(dz) > RENDER_DISTANCE + 1) {
        // 卸载远处区块
        this.unloadChunk(chunk);
        continue;
      }
      if (chunk.dirty) {
        this.rebuildChunkMesh(chunk);
        chunk.dirty = false;
        // 每帧只重建一个脏区块
        return;
      }
    }
  }

  private unloadChunk(chunk: Chunk) {
    if (chunk.mesh) {
      this.scene.remove(chunk.mesh);
      chunk.mesh.geometry.dispose();
      chunk.mesh = null;
    }
    if (chunk.transparentMesh) {
      this.scene.remove(chunk.transparentMesh);
      chunk.transparentMesh.geometry.dispose();
      chunk.transparentMesh = null;
    }
    if (chunk.emissiveMesh) {
      this.scene.remove(chunk.emissiveMesh);
      chunk.emissiveMesh.geometry.dispose();
      chunk.emissiveMesh = null;
    }
    this.chunks.delete(this.key(chunk.cx, chunk.cz));
  }

  rebuildChunkMesh(chunk: Chunk) {
    const { opaque, transparent, emissive } = buildChunkGeometry(chunk, this);

    // opaque
    if (chunk.mesh) {
      this.scene.remove(chunk.mesh);
      chunk.mesh.geometry.dispose();
    }
    if (opaque.index && opaque.getAttribute("position").count > 0) {
      const mesh = new THREE.Mesh(opaque, this.opaqueMaterial);
      mesh.position.set(chunk.cx * CHUNK_SIZE, 0, chunk.cz * CHUNK_SIZE);
      mesh.frustumCulled = true;
      this.scene.add(mesh);
      chunk.mesh = mesh;
    } else {
      chunk.mesh = null;
    }

    // transparent
    if (chunk.transparentMesh) {
      this.scene.remove(chunk.transparentMesh);
      chunk.transparentMesh.geometry.dispose();
    }
    if (transparent.index && transparent.getAttribute("position").count > 0) {
      const mesh = new THREE.Mesh(transparent, this.transparentMaterial);
      mesh.position.set(chunk.cx * CHUNK_SIZE, 0, chunk.cz * CHUNK_SIZE);
      mesh.renderOrder = 1;
      this.scene.add(mesh);
      chunk.transparentMesh = mesh;
    } else {
      chunk.transparentMesh = null;
    }

    // emissive
    if (chunk.emissiveMesh) {
      this.scene.remove(chunk.emissiveMesh);
      chunk.emissiveMesh.geometry.dispose();
    }
    if (emissive.index && emissive.getAttribute("position").count > 0) {
      const mesh = new THREE.Mesh(emissive, this.emissiveMaterial);
      mesh.position.set(chunk.cx * CHUNK_SIZE, 0, chunk.cz * CHUNK_SIZE);
      mesh.renderOrder = 2;
      this.scene.add(mesh);
      chunk.emissiveMesh = mesh;
    } else {
      chunk.emissiveMesh = null;
    }
  }

  // 标记目标方块所在区块及相邻区块为脏，触发网格重建
  rebuildAround(wx: number, wz: number) {
    const cx = Math.floor(wx / CHUNK_SIZE);
    const cz = Math.floor(wz / CHUNK_SIZE);
    this.markDirty(cx, cz);
    this.markDirty(cx - 1, cz);
    this.markDirty(cx + 1, cz);
    this.markDirty(cx, cz - 1);
    this.markDirty(cx, cz + 1);
  }

  // 找到玩家出生点的地面高度
  getSpawnHeight(wx: number, wz: number): number {
    const biome = this.getBiome(wx, wz);
    const h = this.getHeight(wx, wz, biome);
    return Math.max(h + 1, SEA_LEVEL + 1);
  }

  getNodes() {
    return GEO_NODES;
  }

  getBiomeName(wx: number, wz: number): string {
    switch (this.getBiome(wx, wz)) {
      case "plains": return "平原";
      case "desert": return "沙漠";
      case "mountains": return "山地";
      case "snowy": return "雪原";
      case "ocean": return "海洋";
      case "alloy_wastes": return "合金废土";
      default: return "未知";
    }
  }
}
