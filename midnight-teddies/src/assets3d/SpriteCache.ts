import * as THREE from "three";
import type { AnimatronicId } from "@/types";
import { buildAnimatronic } from "./builders";

// 精灵图视角类型
export type SpriteView = "stage" | "hall" | "door" | "jumpscare" | "cove";

interface RenderConfig {
  // 摄像机位置（相对模型）
  camPos: [number, number, number];
  camLook: [number, number, number];
  fov: number;
  // 输出画布尺寸
  width: number;
  height: number;
}

const VIEW_CONFIGS: Record<SpriteView, RenderConfig> = {
  // 舞台/房间远景：全身正面
  stage: {
    camPos: [0, 1.1, 4.2],
    camLook: [0, 1.0, 0],
    fov: 38,
    width: 320,
    height: 420,
  },
  // 走廊侧视
  hall: {
    camPos: [1.6, 1.1, 3.4],
    camLook: [0, 1.0, 0],
    fov: 42,
    width: 320,
    height: 420,
  },
  // 门口特写：半身正面（门灯所见）
  door: {
    camPos: [0, 1.2, 2.4],
    camLook: [0, 1.25, 0],
    fov: 36,
    width: 360,
    height: 360,
  },
  // 跳跃惊吓：脸部极度特写
  jumpscare: {
    camPos: [0, 1.5, 1.15],
    camLook: [0, 1.45, 0],
    fov: 55,
    width: 540,
    height: 540,
  },
  // 海盗窟幕布后（露出半身）
  cove: {
    camPos: [0.4, 1.1, 3.0],
    camLook: [0, 0.9, 0],
    fov: 40,
    width: 320,
    height: 420,
  },
};

let renderer: THREE.WebGLRenderer | null = null;

function getRenderer(): THREE.WebGLRenderer {
  if (!renderer) {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = false;
  }
  return renderer;
}

// 渲染单个模型视角到 HTMLCanvasElement
export function renderSprite(
  id: AnimatronicId,
  view: SpriteView,
): HTMLCanvasElement {
  const cfg = VIEW_CONFIGS[view];
  const r = getRenderer();
  r.setSize(cfg.width, cfg.height, false);

  const scene = new THREE.Scene();

  // 灯光：主光 + 暗色补光，营造阴森感
  const key = new THREE.DirectionalLight(0xfff0d8, 1.4);
  key.position.set(2, 4, 4);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x4a3a6a, 0.5);
  fill.position.set(-3, 2, 2);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xc41e3a, 0.6);
  rim.position.set(-1, 3, -3);
  scene.add(rim);
  scene.add(new THREE.AmbientLight(0x2a2a35, 0.6));

  const model = buildAnimatronic(id);
  scene.add(model);

  const camera = new THREE.PerspectiveCamera(
    cfg.fov,
    cfg.width / cfg.height,
    0.1,
    100,
  );
  camera.position.set(...cfg.camPos);
  camera.lookAt(new THREE.Vector3(...cfg.camLook));

  r.render(scene, camera);

  // 拷贝到独立画布
  const canvas = document.createElement("canvas");
  canvas.width = cfg.width;
  canvas.height = cfg.height;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(r.domElement, 0, 0, cfg.width, cfg.height);

  // 释放场景资源
  scene.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    if (Array.isArray(mesh.material)) {
      mesh.material.forEach((m) => m.dispose());
    } else if (mesh.material) {
      (mesh.material as THREE.Material).dispose();
    }
  });

  return canvas;
}

// ===== 缓存层 =====
const cache = new Map<string, HTMLCanvasElement>();
const urlCache = new Map<string, string>();

function key(id: AnimatronicId, view: SpriteView): string {
  return `${id}:${view}`;
}

export function getSprite(id: AnimatronicId, view: SpriteView): HTMLCanvasElement {
  const k = key(id, view);
  let c = cache.get(k);
  if (!c) {
    c = renderSprite(id, view);
    cache.set(k, c);
  }
  return c;
}

// 获取缓存的数据 URL 字符串（避免每帧 toDataURL）
export function getSpriteURL(id: AnimatronicId, view: SpriteView): string {
  const k = key(id, view);
  let url = urlCache.get(k);
  if (!url) {
    url = getSprite(id, view).toDataURL();
    urlCache.set(k, url);
  }
  return url;
}

// 预生成所有玩偶的核心精灵图
export function preloadAllSprites(): Promise<void> {
  return new Promise((resolve) => {
    const ids: AnimatronicId[] = ["teddy", "bunny", "chickie", "foxy"];
    const views: SpriteView[] = ["stage", "hall", "door", "jumpscare"];
    ids.forEach((id) => {
      views.forEach((v) => {
        if (!cache.has(key(id, v))) cache.set(key(id, v), renderSprite(id, v));
      });
    });
    // Foxy 海盗窟视角
    if (!cache.has(key("foxy", "cove"))) {
      cache.set(key("foxy", "cove"), renderSprite("foxy", "cove"));
    }
    resolve();
  });
}

// 释放渲染器（页面卸载时调用）
export function disposeRenderer(): void {
  if (renderer) {
    renderer.dispose();
    renderer.forceContextLoss();
    renderer = null;
  }
  cache.clear();
}
