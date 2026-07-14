// 玩家：第一人称控制、AABB 碰撞、方块拾取/放置
import * as THREE from "three";
import { World } from "./World";
import { CHUNK_SIZE, CHUNK_HEIGHT } from "./Chunk";
import { BlockType, isSolid, getBlock } from "./Blocks";

const PLAYER_HEIGHT = 1.7;
const PLAYER_EYE = 1.55;
const PLAYER_HALF = 0.3; // 半宽
const GRAVITY = 26;
const JUMP_SPEED = 8.5;
const WALK_SPEED = 4.6;
const SPRINT_SPEED = 7.2;
const FLY_SPEED = 10;
const SWIM_SPEED = 2.8;
const TERMINAL_VEL = -40;

export interface RaycastHit {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
}

export class Player {
  position = new THREE.Vector3(0, 40, 0);
  velocity = new THREE.Vector3();
  camera: THREE.PerspectiveCamera;
  world: World;

  yaw = 0;
  pitch = 0;
  onGround = false;
  flying = false;
  inWater = false;

  // 输入状态
  keys: Record<string, boolean> = {};
  // 当前选中方块
  selectedBlock: number = BlockType.GRASS;

  // 高亮选中框
  highlight: THREE.LineSegments;
  // 当前命中
  private hit: RaycastHit | null = null;

  // 回调
  onSelectChange?: (hit: RaycastHit | null) => void;

  constructor(camera: THREE.PerspectiveCamera, world: World, scene: THREE.Scene) {
    this.camera = camera;
    this.world = world;

    // 出生点
    const sh = world.getSpawnHeight(0, 0);
    this.position.set(0.5, sh + 2, 0.5);

    // 高亮线框
    const box = new THREE.BoxGeometry(1.001, 1.001, 1.001);
    const edges = new THREE.EdgesGeometry(box);
    const mat = new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.5 });
    this.highlight = new THREE.LineSegments(edges, mat);
    this.highlight.visible = false;
    scene.add(this.highlight);
  }

  setKey(code: string, down: boolean) {
    this.keys[code] = down;
  }

  onMouseMove(dx: number, dy: number) {
    const sens = 0.0024;
    this.yaw -= dx * sens;
    this.pitch -= dy * sens;
    const lim = Math.PI / 2 - 0.01;
    this.pitch = Math.max(-lim, Math.min(lim, this.pitch));
  }

  toggleFly() {
    this.flying = !this.flying;
    this.velocity.set(0, 0, 0);
  }

  private isBlockSolid(x: number, y: number, z: number): boolean {
    const id = this.world.getBlockWorld(Math.floor(x), Math.floor(y), Math.floor(z));
    return isSolid(id);
  }

  // 检查 AABB 是否与世界方块碰撞
  private collides(px: number, py: number, pz: number): boolean {
    const minX = Math.floor(px - PLAYER_HALF);
    const maxX = Math.floor(px + PLAYER_HALF);
    const minY = Math.floor(py);
    const maxY = Math.floor(py + PLAYER_HEIGHT);
    const minZ = Math.floor(pz - PLAYER_HALF);
    const maxZ = Math.floor(pz + PLAYER_HALF);
    for (let y = minY; y <= maxY; y++) {
      for (let z = minZ; z <= maxZ; z++) {
        for (let x = minX; x <= maxX; x++) {
          if (isSolid(this.world.getBlockWorld(x, y, z))) return true;
        }
      }
    }
    return false;
  }

  // 检查脚是否在水中
  private checkInWater(): boolean {
    const fx = Math.floor(this.position.x);
    const fy = Math.floor(this.position.y + 0.5);
    const fz = Math.floor(this.position.z);
    return this.world.getBlockWorld(fx, fy, fz) === BlockType.WATER;
  }

  update(dt: number) {
    this.inWater = this.checkInWater();

    // 计算水平移动方向
    const forward = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    const move = new THREE.Vector3();
    if (this.keys["KeyW"]) move.add(forward);
    if (this.keys["KeyS"]) move.sub(forward);
    if (this.keys["KeyD"]) move.add(right);
    if (this.keys["KeyA"]) move.sub(right);
    if (move.lengthSq() > 0) move.normalize();

    const sprint = this.keys["ShiftLeft"] || this.keys["ShiftRight"];

    if (this.flying) {
      const speed = FLY_SPEED * (sprint ? 1.8 : 1);
      this.velocity.x = move.x * speed;
      this.velocity.z = move.z * speed;
      let vy = 0;
      if (this.keys["Space"]) vy += speed;
      if (this.keys["ControlLeft"] || this.keys["KeyC"]) vy -= speed;
      this.velocity.y = vy;
    } else if (this.inWater) {
      const speed = SWIM_SPEED;
      this.velocity.x = move.x * speed;
      this.velocity.z = move.z * speed;
      // 浮力 + 下潜
      if (this.keys["Space"]) this.velocity.y = 3.5;
      else if (this.keys["ControlLeft"] || this.keys["KeyC"]) this.velocity.y = -3;
      else this.velocity.y = THREE.MathUtils.lerp(this.velocity.y, 0.5, 0.1);
    } else {
      const speed = sprint ? SPRINT_SPEED : WALK_SPEED;
      this.velocity.x = move.x * speed;
      this.velocity.z = move.z * speed;
      this.velocity.y -= GRAVITY * dt;
      if (this.velocity.y < TERMINAL_VEL) this.velocity.y = TERMINAL_VEL;
      if (this.keys["Space"] && this.onGround) {
        this.velocity.y = JUMP_SPEED;
        this.onGround = false;
      }
    }

    // 分轴移动 + 碰撞
    this.onGround = false;
    const nx = this.position.x + this.velocity.x * dt;
    if (!this.collides(nx, this.position.y, this.position.z)) this.position.x = nx;

    const ny = this.position.y + this.velocity.y * dt;
    if (!this.collides(this.position.x, ny, this.position.z)) {
      this.position.y = ny;
    } else {
      if (this.velocity.y < 0) this.onGround = true;
      this.velocity.y = 0;
    }

    const nz = this.position.z + this.velocity.z * dt;
    if (!this.collides(this.position.x, this.position.y, nz)) this.position.z = nz;

    // 防止掉出世界
    if (this.position.y < -10) {
      const sh = this.world.getSpawnHeight(0, 0);
      this.position.set(0.5, sh + 2, 0.5);
      this.velocity.set(0, 0, 0);
    }

    // 更新相机
    this.camera.position.set(this.position.x, this.position.y + PLAYER_EYE, this.position.z);
    const euler = new THREE.Euler(this.pitch, this.yaw, 0, "YXZ");
    this.camera.quaternion.setFromEuler(euler);

    // 更新射线命中
    this.updateHighlight();
  }

  // DDA 体素射线检测
  raycast(maxDist: number = 6): RaycastHit | null {
    const origin = this.camera.position.clone();
    const dir = new THREE.Vector3();
    this.camera.getWorldDirection(dir);

    let x = Math.floor(origin.x);
    let y = Math.floor(origin.y);
    let z = Math.floor(origin.z);

    const stepX = Math.sign(dir.x) || 1;
    const stepY = Math.sign(dir.y) || 1;
    const stepZ = Math.sign(dir.z) || 1;

    const tDeltaX = dir.x !== 0 ? Math.abs(1 / dir.x) : Infinity;
    const tDeltaY = dir.y !== 0 ? Math.abs(1 / dir.y) : Infinity;
    const tDeltaZ = dir.z !== 0 ? Math.abs(1 / dir.z) : Infinity;

    let tMaxX = dir.x !== 0 ? ((stepX > 0 ? Math.ceil(origin.x) - origin.x : origin.x - Math.floor(origin.x)) * tDeltaX) : Infinity;
    let tMaxY = dir.y !== 0 ? ((stepY > 0 ? Math.ceil(origin.y) - origin.y : origin.y - Math.floor(origin.y)) * tDeltaY) : Infinity;
    let tMaxZ = dir.z !== 0 ? ((stepZ > 0 ? Math.ceil(origin.z) - origin.z : origin.z - Math.floor(origin.z)) * tDeltaZ) : Infinity;

    let nx = 0, ny = 0, nz = 0;
    let dist = 0;
    while (dist < maxDist) {
      const id = this.world.getBlockWorld(x, y, z);
      if (id !== BlockType.AIR && id !== BlockType.WATER) {
        return { x, y, z, nx, ny, nz };
      }
      if (tMaxX < tMaxY && tMaxX < tMaxZ) {
        x += stepX;
        dist = tMaxX;
        tMaxX += tDeltaX;
        nx = -stepX; ny = 0; nz = 0;
      } else if (tMaxY < tMaxZ) {
        y += stepY;
        dist = tMaxY;
        tMaxY += tDeltaY;
        nx = 0; ny = -stepY; nz = 0;
      } else {
        z += stepZ;
        dist = tMaxZ;
        tMaxZ += tDeltaZ;
        nx = 0; ny = 0; nz = -stepZ;
      }
    }
    return null;
  }

  private updateHighlight() {
    this.hit = this.raycast(6);
    if (this.onSelectChange) this.onSelectChange(this.hit);
    if (this.hit) {
      this.highlight.visible = true;
      this.highlight.position.set(this.hit.x + 0.5, this.hit.y + 0.5, this.hit.z + 0.5);
    } else {
      this.highlight.visible = false;
    }
  }

  // 破坏方块
  breakBlock() {
    if (!this.hit) return;
    const { x, y, z } = this.hit;
    const id = this.world.getBlockWorld(x, y, z);
    if (id === BlockType.BEDROCK) return; // 基岩不可破坏
    this.world.setBlockWorld(x, y, z, BlockType.AIR);
    this.world.rebuildAround(x, z);
  }

  // 放置方块
  placeBlock() {
    if (!this.hit) return;
    const { x, y, z, nx, ny, nz } = this.hit;
    const px = x + nx;
    const py = y + ny;
    const pz = z + nz;
    if (py < 0 || py >= CHUNK_HEIGHT) return;
    // 不能放在玩家身上
    if (isSolid(this.selectedBlock)) {
      const minX = Math.floor(this.position.x - PLAYER_HALF);
      const maxX = Math.floor(this.position.x + PLAYER_HALF);
      const minY = Math.floor(this.position.y);
      const maxY = Math.floor(this.position.y + PLAYER_HEIGHT);
      const minZ = Math.floor(this.position.z - PLAYER_HALF);
      const maxZ = Math.floor(this.position.z + PLAYER_HALF);
      if (px >= minX && px <= maxX && py >= minY && py <= maxY && pz >= minZ && pz <= maxZ) return;
    }
    if (this.world.getBlockWorld(px, py, pz) !== BlockType.AIR) return;
    this.world.setBlockWorld(px, py, pz, this.selectedBlock);
    this.world.rebuildAround(px, pz);
  }

  setSelectedBlock(id: number) {
    this.selectedBlock = id;
  }
}
