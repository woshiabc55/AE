// 区块数据结构 + 面剔除网格构建
import * as THREE from "three";
import {
  BlockType,
  getBlock,
  isTransparent,
  getTileUV,
} from "./Blocks";

export const CHUNK_SIZE = 16;   // X, Z 方向
export const CHUNK_HEIGHT = 64;  // Y 方向

// 六个面方向：右、左、上、下、前、后
const FACES = [
  { dir: [1, 0, 0], corners: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], normal: [1, 0, 0], side: "side" },
  { dir: [-1, 0, 0], corners: [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]], normal: [-1, 0, 0], side: "side" },
  { dir: [0, 1, 0], corners: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], normal: [0, 1, 0], side: "top" },
  { dir: [0, -1, 0], corners: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], normal: [0, -1, 0], side: "bottom" },
  { dir: [0, 0, 1], corners: [[1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1]], normal: [0, 0, 1], side: "side" },
  { dir: [0, 0, -1], corners: [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]], normal: [0, 0, -1], side: "side" },
] as const;

export class Chunk {
  cx: number;
  cz: number;
  blocks: Uint8Array;
  // 用于判断是否需要重建网格
  dirty = true;
  // solid / opaque 网格
  mesh: THREE.Mesh | null = null;
  // 透明网格（水、玻璃、树叶）
  transparentMesh: THREE.Mesh | null = null;
  // 发光网格
  emissiveMesh: THREE.Mesh | null = null;

  constructor(cx: number, cz: number) {
    this.cx = cx;
    this.cz = cz;
    this.blocks = new Uint8Array(CHUNK_SIZE * CHUNK_HEIGHT * CHUNK_SIZE);
  }

  private idx(x: number, y: number, z: number): number {
    return (y * CHUNK_SIZE + z) * CHUNK_SIZE + x;
  }

  get(x: number, y: number, z: number): number {
    if (x < 0 || x >= CHUNK_SIZE || y < 0 || y >= CHUNK_HEIGHT || z < 0 || z >= CHUNK_SIZE) {
      return BlockType.AIR;
    }
    return this.blocks[this.idx(x, y, z)];
  }

  set(x: number, y: number, z: number, id: number) {
    if (x < 0 || x >= CHUNK_SIZE || y < 0 || y >= CHUNK_HEIGHT || z < 0 || z >= CHUNK_SIZE) return;
    this.blocks[this.idx(x, y, z)] = id;
    this.dirty = true;
  }
}

// 获取世界坐标对应方块（跨区块），由 World 提供 neighbor 查询
export interface NeighborLookup {
  getBlockWorld(wx: number, wy: number, wz: number): number;
}

interface MeshData {
  positions: number[];
  normals: number[];
  uvs: number[];
  colors: number[];
  indices: number[];
}

function newMeshData(): MeshData {
  return { positions: [], normals: [], uvs: [], colors: [], indices: [] };
}

// 面的简化 AO 系数（基于相邻方块遮挡）
function faceShade(selfId: number, side: string): number {
  // 顶面亮、底面暗、侧面中等
  if (side === "top") return 1.0;
  if (side === "bottom") return 0.5;
  return 0.78;
}

// 构建一个区块的几何体
export function buildChunkGeometry(
  chunk: Chunk,
  lookup: NeighborLookup
): { opaque: THREE.BufferGeometry; transparent: THREE.BufferGeometry; emissive: THREE.BufferGeometry } {
  const opaque = newMeshData();
  const transparent = newMeshData();
  const emissive = newMeshData();

  const baseX = chunk.cx * CHUNK_SIZE;
  const baseZ = chunk.cz * CHUNK_SIZE;

  for (let y = 0; y < CHUNK_HEIGHT; y++) {
    for (let z = 0; z < CHUNK_SIZE; z++) {
      for (let x = 0; x < CHUNK_SIZE; x++) {
        const id = chunk.get(x, y, z);
        if (id === BlockType.AIR) continue;
        const def = getBlock(id);

        for (let f = 0; f < FACES.length; f++) {
          const face = FACES[f];
          const nx = x + face.dir[0];
          const ny = y + face.dir[1];
          const nz = z + face.dir[2];

          let neighborId: number;
          if (nx >= 0 && nx < CHUNK_SIZE && ny >= 0 && ny < CHUNK_HEIGHT && nz >= 0 && nz < CHUNK_SIZE) {
            neighborId = chunk.get(nx, ny, nz);
          } else {
            neighborId = lookup.getBlockWorld(baseX + nx, ny, baseZ + nz);
          }

          const neighborDef = getBlock(neighborId);
          // 判断该面是否可见
          // 规则：邻居是空气 → 可见
          //      邻居透明且与自身不同 → 可见（如水边石头）
          //      自身透明且邻居透明相同类型 → 不可见（避免水内部面）
          let visible = false;
          if (neighborId === BlockType.AIR) {
            visible = true;
          } else if (neighborDef.transparent) {
            if (def.transparent) {
              // 同类透明方块之间不画面（水面内部）
              visible = neighborId !== id;
            } else {
              visible = true;
            }
          } else {
            visible = false;
          }
          if (!visible) continue;

          // 选择目标缓冲
          let target: MeshData;
          if (def.emissive >= 0.4) {
            target = emissive;
          } else if (def.transparent) {
            target = transparent;
          } else {
            target = opaque;
          }

          // 选择贴图瓦片
          let tileIndex: number;
          if (face.side === "top") tileIndex = def.tiles[0];
          else if (face.side === "bottom") tileIndex = def.tiles[1];
          else tileIndex = def.tiles[2];
          const [u0, v0, u1, v1] = getTileUV(tileIndex);

          const start = target.positions.length / 3;
          const shade = faceShade(id, face.side);
          // 发光方块不受光照影响
          const lightMul = def.emissive >= 0.4 ? 1.0 : shade;

          // 四个角
          const corners = face.corners;
          // UV 映射顺序：与 corners 对应
          const uvCorners = [
            [u0, v0],
            [u0, v1],
            [u1, v1],
            [u1, v0],
          ];
          for (let c = 0; c < 4; c++) {
            const cx = corners[c][0];
            const cy = corners[c][1];
            const cz = corners[c][2];
            target.positions.push(x + cx, y + cy, z + cz);
            target.normals.push(face.normal[0], face.normal[1], face.normal[2]);
            target.uvs.push(uvCorners[c][0], uvCorners[c][1]);
            target.colors.push(lightMul, lightMul, lightMul);
          }
          // 两个三角形
          target.indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
        }
      }
    }
  }

  const toGeometry = (md: MeshData): THREE.BufferGeometry => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(md.positions, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(md.normals, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(md.uvs, 2));
    g.setAttribute("color", new THREE.Float32BufferAttribute(md.colors, 3));
    g.setIndex(md.indices);
    return g;
  };

  const og = toGeometry(opaque);
  const tg = toGeometry(transparent);
  const eg = toGeometry(emissive);
  og.computeBoundingSphere();
  tg.computeBoundingSphere();
  eg.computeBoundingSphere();
  return { opaque: og, transparent: tg, emissive: eg };
}
