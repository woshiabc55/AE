// 游戏主控：场景、相机、循环、输入、昼夜循环
import * as THREE from "three";
import { World } from "./World";
import { Sky } from "./Sky";
import { Player } from "./Player";
import { BlockType } from "./Blocks";

export interface GameStats {
  fps: number;
  x: number;
  y: number;
  z: number;
  biome: string;
  timeOfDay: number;
  flying: boolean;
  inWater: boolean;
  onGround: boolean;
  selectedBlock: number;
}

export class Game {
  canvas: HTMLCanvasElement;
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  world: World;
  sky: Sky;
  player: Player;

  private clock = new THREE.Clock();
  private running = false;
  private rafId = 0;
  private pointerLocked = false;

  // 一天时长（秒），可加快测试
  dayLength = 240;
  private timeOfDay = 0.35; // 起始为清晨

  // 统计
  private fpsAccum = 0;
  private fpsFrames = 0;
  private fps = 60;

  // 物品栏（玩家可选方块）
  hotbar: number[] = [
    BlockType.GRASS,
    BlockType.DIRT,
    BlockType.STONE,
    BlockType.SAND,
    BlockType.WOOD,
    BlockType.LEAVES,
    BlockType.TIC7842_ALLOY,
    BlockType.FUSION_CORE,
    BlockType.GLASS,
  ];

  onStats?: (s: GameStats) => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    const fogColor = new THREE.Color(0x9fc4e8);
    this.scene.fog = new THREE.Fog(fogColor, 60, 5 * 16);

    this.camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.1, 1200);

    this.world = new World(this.scene, 20260714);
    this.sky = new Sky(this.scene);
    this.player = new Player(this.camera, this.world, this.scene);

    this.setupInput();
    window.addEventListener("resize", this.onResize);
  }

  private onKeyDown = (e: KeyboardEvent) => {
    // 数字键切换物品栏
    if (e.code.startsWith("Digit")) {
      const n = parseInt(e.code.slice(5), 10);
      if (n >= 1 && n <= this.hotbar.length) {
        this.player.setSelectedBlock(this.hotbar[n - 1]);
      }
    }
    if (e.code === "KeyF") {
      this.player.toggleFly();
    }
    this.player.setKey(e.code, true);
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.player.setKey(e.code, false);
  };

  private onMouseMove = (e: MouseEvent) => {
    if (!this.pointerLocked) return;
    this.player.onMouseMove(e.movementX, e.movementY);
  };

  private onMouseDown = (e: MouseEvent) => {
    if (!this.pointerLocked) {
      this.requestPointerLock();
      return;
    }
    if (e.button === 0) this.player.breakBlock();
    else if (e.button === 2) this.player.placeBlock();
  };

  private onWheel = (e: WheelEvent) => {
    if (!this.pointerLocked) return;
    const dir = e.deltaY > 0 ? 1 : -1;
    const cur = this.hotbar.indexOf(this.player.selectedBlock);
    const next = (cur + dir + this.hotbar.length) % this.hotbar.length;
    this.player.setSelectedBlock(this.hotbar[next]);
  };

  private onContextMenu = (e: Event) => e.preventDefault();

  private onPointerLockChange = () => {
    this.pointerLocked = document.pointerLockElement === this.canvas;
  };

  private setupInput() {
    document.addEventListener("keydown", this.onKeyDown);
    document.addEventListener("keyup", this.onKeyUp);
    document.addEventListener("mousemove", this.onMouseMove);
    this.canvas.addEventListener("mousedown", this.onMouseDown);
    this.canvas.addEventListener("wheel", this.onWheel, { passive: true });
    this.canvas.addEventListener("contextmenu", this.onContextMenu);
    document.addEventListener("pointerlockchange", this.onPointerLockChange);
  }

  requestPointerLock() {
    this.canvas.requestPointerLock();
  }

  isPointerLocked() {
    return this.pointerLocked;
  }

  private onResize = () => {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
  };

  setSelectedBlock(id: number) {
    this.player.setSelectedBlock(id);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.clock.start();
    this.loop();
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.rafId);
  }

  dispose() {
    this.stop();
    document.removeEventListener("keydown", this.onKeyDown);
    document.removeEventListener("keyup", this.onKeyUp);
    document.removeEventListener("mousemove", this.onMouseMove);
    this.canvas.removeEventListener("mousedown", this.onMouseDown);
    this.canvas.removeEventListener("wheel", this.onWheel);
    this.canvas.removeEventListener("contextmenu", this.onContextMenu);
    document.removeEventListener("pointerlockchange", this.onPointerLockChange);
    window.removeEventListener("resize", this.onResize);
    this.renderer.dispose();
  }

  // 设置时间（外部 HUD 滑块）
  setTimeOfDay(t: number) {
    this.timeOfDay = t;
  }

  private loop = () => {
    if (!this.running) return;
    this.rafId = requestAnimationFrame(this.loop);
    let dt = this.clock.getDelta();
    if (dt > 0.1) dt = 0.1; // 限制最大步长

    // 昼夜推进（仅在锁定时推进，避免切后台累积）
    if (this.pointerLocked) {
      this.timeOfDay = (this.timeOfDay + dt / this.dayLength) % 1;
    }
    this.sky.setTimeOfDay(this.timeOfDay);

    // 玩家更新
    this.player.update(dt);

    // 区块流式加载
    this.world.updateAround(this.player.position.x, this.player.position.z);

    // 天空跟随相机
    this.sky.update(this.camera.position);

    // 雾色随昼夜
    const dayF = this.sky.dayFactor;
    const fogDay = new THREE.Color(0x9fc4e8);
    const fogNight = new THREE.Color(0x0a1428);
    const fogColor = fogNight.clone().lerp(fogDay, dayF);
    (this.scene.fog as THREE.Fog).color.copy(fogColor);
    this.renderer.setClearColor(fogColor, 1);

    this.renderer.render(this.scene, this.camera);

    // 统计
    this.fpsAccum += dt;
    this.fpsFrames++;
    if (this.fpsAccum >= 0.5) {
      this.fps = Math.round(this.fpsFrames / this.fpsAccum);
      this.fpsAccum = 0;
      this.fpsFrames = 0;
      this.emitStats();
    }
  };

  private emitStats() {
    if (!this.onStats) return;
    const p = this.player.position;
    this.onStats({
      fps: this.fps,
      x: p.x,
      y: p.y,
      z: p.z,
      biome: this.guessBiome(p.x, p.z),
      timeOfDay: this.timeOfDay,
      flying: this.player.flying,
      inWater: this.player.inWater,
      onGround: this.player.onGround,
      selectedBlock: this.player.selectedBlock,
    });
  }

  private guessBiome(wx: number, wz: number): string {
    return this.world.getBiomeName(wx, wz);
  }
}
