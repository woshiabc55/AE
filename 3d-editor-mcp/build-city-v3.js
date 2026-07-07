// build-city-v3.js
//
// 城市 v3 — 在 v2 基础上扩展：
//   1) 交通系统：汽车 / 公交车 / 桥梁 / 隧道 / 停车场 / 公交站 / 地铁入口 / 信号灯 / 交通标志
//   2) 地标建筑：体育场 / 医院 / 教堂 / 商场 / 学校 / 警察局
//   3) 自然景观：河流 / 湖泊 / 山丘 / 灌木 / 花坛
//   4) 25 轮强化优化（v2 的 20 轮 + v3 新增 5 类）
//   5) 全部组件支持 LOD 三级（近显清晰，远显低面）
//   6) 扩大城市到 200m × 200m，10×10 道路网格
//
// 运行：node build-city-v3.js

import WebSocket from "ws";
import { COMPONENTS, COMPONENT_CATALOG, serializeComponent } from "./component-library.js";

const WS_URL = process.env.WS_URL || "ws://localhost:8787/ws";

// ============ WebSocket 通信层 ============
const ws = new WebSocket(WS_URL);
let ready = false;
let opCount = 0;

ws.on("open", () => { ready = true; console.log(`[WS] 已连接 ${WS_URL}`); });
ws.on("error", (e) => console.error("[WS] 错误:", e.message));
ws.on("close", () => console.log("[WS] 已关闭"));

function send(obj) {
  return new Promise((resolve, reject) => {
    if (ws.readyState !== 1) {
      setTimeout(() => ws.send(JSON.stringify(obj), (e) => (e ? reject(e) : resolve())), 5);
    } else {
      ws.send(JSON.stringify(obj), (e) => (e ? reject(e) : resolve()));
    }
  });
}

async function op(opName, params) { await send({ type: "op", op: opName, ...params }); opCount++; }

async function create(type, opts = {}) {
  const params = {
    type, name: opts.name,
    position: opts.position || [0, 0, 0],
    rotation: opts.rotation || [0, 0, 0],
    scale: opts.scale || [1, 1, 1],
    color: opts.color || "#4a4a4a",
    size: opts.size,
    material: opts.material || "standard",
    metalness: opts.metalness ?? 0.3,
    roughness: opts.roughness ?? 0.6,
  };
  if (opts.emissive !== undefined) params.emissive = opts.emissive;
  if (opts.emissiveIntensity !== undefined) params.emissiveIntensity = opts.emissiveIntensity;
  if (opts.opacity !== undefined) params.opacity = opts.opacity;
  if (opts.transparent !== undefined) params.transparent = opts.transparent;
  if (opts.texture) params.texture = opts.texture;
  if (opts.group) params.group = opts.group;
  if (opts.anim) params.anim = opts.anim;
  await op("create", { params });
  return opts.name;
}

async function environment(env) { await op("environment", env); }

// 创建组件（从组件库）
async function createComponent(componentName, x, z, opts = {}) {
  const comp = COMPONENTS[componentName];
  if (!comp) throw new Error(`未知组件: ${componentName}`);
  const objects = await comp(x, z, opts);
  for (const o of objects) {
    await create(o.type, o);
  }
  return objects.length;
}

// ============ 城市参数（v3 扩大）============
const CITY = {
  size: 200,            // v2=160 → v3=200 更广阔
  gridCount: 10,        // v2=8 → v3=10 道路网格
  roadWidth: 10,
  // 区域定义（6 个区域，新增滨水区）
  districts: {
    cbd: { name: "CBD商业区", xMin: -30, xMax: 30, zMin: -30, zMax: 30, color: "#5a6a7a" },
    residential: { name: "住宅区", xMin: 30, xMax: 90, zMin: -60, zMax: 60, color: "#d8c8a8" },
    industrial: { name: "工业区", xMin: -90, xMax: -35, zMin: -60, zMax: -10, color: "#78786a" },
    park: { name: "公园区", xMin: -90, xMax: -35, zMin: 10, zMax: 60, color: "#3a5a2a" },
    education: { name: "文教区", xMin: 30, xMax: 90, zMin: -90, zMax: -60, color: "#a8a89a" },
    waterfront: { name: "滨水区", xMin: 30, xMax: 90, zMin: 60, zMax: 90, color: "#3a6a9a" },
  },
};

// 随机种子（可重现）
let seed = 42;
function rand() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
function range(min, max) { return min + rand() * (max - min); }
function pick(arr) { return arr[Math.floor(rand() * arr.length)]; }
function chance(p) { return rand() < p; }

// 获取区域（基于位置）
function getDistrict(x, z) {
  for (const [key, d] of Object.entries(CITY.districts)) {
    if (x >= d.xMin && x <= d.xMax && z >= d.zMin && z <= d.zMax) return key;
  }
  return null;
}

// 根据区域选择建筑类型
function getBuildingTypeForDistrict(district) {
  switch (district) {
    case "cbd": return pick(["skyscraper", "skyscraper", "midrise", "lowrise"]);
    case "residential": return pick(["house", "house", "lowrise", "midrise"]);
    case "industrial": return pick(["factory", "factory", "lowrise"]);
    case "park": return null;
    case "education": return pick(["midrise", "lowrise", "skyscraper"]);
    case "waterfront": return pick(["midrise", "lowrise", "house"]);
    default: return "lowrise";
  }
}

// 根据 LOD 距离选择细节级别
function getLOD(distance) {
  if (distance < 40) return 0;
  if (distance < 100) return 1;
  return 2;
}

let createdCount = 0;
let roundStart = 0;
const roundLog = [];
const savedComponents = [];

// ============ Phase 0: 地面 + 道路网格 ============
async function buildGround() {
  await create("plane", { name: "ground_grass", position: [0, 0, 0],
    rotation: [-Math.PI / 2, 0, 0], scale: [CITY.size, CITY.size, 1],
    color: "#3a5a2a", metalness: 0, roughness: 1,
    texture: { type: "noise", color1: "#3a5a2a", color2: "#2a4a1a", scale: 4, repeat: 4 },
    size: [CITY.size, CITY.size], group: "ground" });
  createdCount++;
}

async function buildRoads() {
  const half = CITY.size / 2;
  const step = CITY.size / (CITY.gridCount - 1);
  // 横向道路
  for (let i = 0; i < CITY.gridCount; i++) {
    const z = -half + i * step;
    await create("plane", { name: `road_h_${i}`, position: [0, 0.02, z],
      rotation: [-Math.PI / 2, 0, 0], scale: [CITY.size, CITY.roadWidth, 1],
      color: "#2a2a2a", metalness: 0.2, roughness: 0.9,
      texture: { type: "noise", color1: "#2a2a2a", color2: "#1a1a1a", scale: 8, repeat: 2 },
      size: [CITY.size, CITY.roadWidth], group: "road" });
    createdCount++;
    await create("box", { name: `road_h_line_${i}`, position: [0, 0.03, z],
      scale: [CITY.size, 0.01, 0.15], color: "#ffd700", emissive: "#ffd700", emissiveIntensity: 0.2,
      metalness: 0.3, roughness: 0.5, group: "road" });
    createdCount++;
  }
  // 纵向道路
  for (let i = 0; i < CITY.gridCount; i++) {
    const x = -half + i * step;
    await create("plane", { name: `road_v_${i}`, position: [x, 0.02, 0],
      rotation: [-Math.PI / 2, 0, 0], scale: [CITY.roadWidth, CITY.size, 1],
      color: "#2a2a2a", metalness: 0.2, roughness: 0.9,
      texture: { type: "noise", color1: "#2a2a2a", color2: "#1a1a1a", scale: 8, repeat: 2 },
      size: [CITY.size, CITY.roadWidth], group: "road" });
    createdCount++;
    await create("box", { name: `road_v_line_${i}`, position: [x, 0.03, 0],
      scale: [0.15, 0.01, CITY.size], color: "#ffd700", emissive: "#ffd700", emissiveIntensity: 0.2,
      metalness: 0.3, roughness: 0.5, group: "road" });
    createdCount++;
  }
}

// ============ 25 轮强化优化 ============

function roundBegin(num, name) {
  roundStart = createdCount;
  console.log(`  [R${num.toString().padStart(2, "0")}] ${name}`);
}

function roundEnd(num, name) {
  const added = createdCount - roundStart;
  roundLog.push({ num, name, added, total: createdCount });
  console.log(`        +${added} 物体（累计 ${createdCount}）`);
}

// R01: CBD 商业区摩天大楼
async function r01_cbdSkyscrapers() {
  const d = CITY.districts.cbd;
  for (let i = 0; i < 18; i++) {
    const x = range(d.xMin + 3, d.xMax - 3);
    const z = range(d.zMin + 3, d.zMax - 3);
    const dist = Math.sqrt(x * x + z * z);
    const lod = getLOD(dist);
    const h = range(30, 60);
    const glass = pick(["#3a5a8a", "#3a8a6a", "#5a6a7a", "#8a7a5a", "#5a8a8a"]);
    const count = await createComponent("skyscraper", x, z, { h, w: 6, d: 6, glass, lod, name: `cbd_sky_${i}` });
    createdCount += count;
    savedComponents.push(serializeComponent(`cbd_sky_${i}`, []));
  }
}

// R02: 住宅区房屋
async function r02_residentialHouses() {
  const d = CITY.districts.residential;
  for (let i = 0; i < 40; i++) {
    const x = range(d.xMin + 2, d.xMax - 2);
    const z = range(d.zMin + 2, d.zMax - 2);
    const dist = Math.sqrt(x * x + z * z);
    const lod = getLOD(dist);
    const h = range(4, 8);
    const color = pick(["#d8c8a8", "#c8a878", "#a8a89a", "#e8e8e8", "#d8b888"]);
    const roofColor = pick(["#7a3a2a", "#3a5a3a", "#3a3a3a", "#5a3a2a"]);
    const count = await createComponent("house", x, z, { h, w: 6, d: 6, color, roofColor, lod, name: `res_${i}` });
    createdCount += count;
  }
}

// R03: 工业区工厂
async function r03_industrialFactories() {
  const d = CITY.districts.industrial;
  for (let i = 0; i < 10; i++) {
    const x = range(d.xMin + 5, d.xMax - 5);
    const z = range(d.zMin + 5, d.zMax - 5);
    const dist = Math.sqrt(x * x + z * z);
    const lod = getLOD(dist);
    const count = await createComponent("factory", x, z, { h: 8, w: 16, d: 12, lod, name: `ind_${i}` });
    createdCount += count;
  }
}

// R04: 公园区喷泉 + 树木 + 湖泊
async function r04_parkArea() {
  const d = CITY.districts.park;
  // 公园地面
  await create("plane", { name: "park_ground", position: [(d.xMin + d.xMax) / 2, 0.05, (d.zMin + d.zMax) / 2],
    rotation: [-Math.PI / 2, 0, 0], scale: [d.xMax - d.xMin, d.zMax - d.zMin, 1],
    color: "#3a5a2a", metalness: 0, roughness: 1,
    texture: { type: "noise", color1: "#3a5a2a", color2: "#2a4a1a", scale: 4, repeat: 4 },
    size: [d.xMax - d.xMin, d.zMax - d.zMin], group: "park" });
  createdCount++;
  // 中央喷泉
  const cx = (d.xMin + d.xMax) / 2;
  const cz = (d.zMin + d.zMax) / 2;
  const count = await createComponent("fountain", cx, cz, { name: "park_fountain" });
  createdCount += count;
  // 周围 30 棵树
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2;
    const r = range(8, 22);
    const tx = cx + Math.cos(a) * r;
    const tz = cz + Math.sin(a) * r;
    const dist = Math.sqrt(tx * tx + tz * tz);
    const lod = getLOD(dist);
    const c = await createComponent("tree", tx, tz, { h: range(2.5, 4.5), lod, name: `park_tree_${i}` });
    createdCount += c;
  }
  // 小型湖泊
  const lx = cx + 15;
  const lz = cz - 10;
  const lc = await createComponent("lake", lx, lz, { r: 8, lod: 0, name: "park_lake" });
  createdCount += lc;
}

// R05: 文教区建筑
async function r05_educationArea() {
  const d = CITY.districts.education;
  // 中型建筑
  for (let i = 0; i < 12; i++) {
    const x = range(d.xMin + 3, d.xMax - 3);
    const z = range(d.zMin + 2, d.zMax - 2);
    const dist = Math.sqrt(x * x + z * z);
    const lod = getLOD(dist);
    const type = pick(["midrise", "lowrise", "skyscraper"]);
    const count = await createComponent(type, x, z, { h: range(8, 20), w: 8, d: 8, lod, name: `edu_${i}` });
    createdCount += count;
  }
  // 一所学校
  const sx = (d.xMin + d.xMax) / 2;
  const sz = (d.zMin + d.zMax) / 2;
  const sc = await createComponent("school", sx, sz, { lod: 0, name: "edu_school" });
  createdCount += sc;
}

// R06: 街道路灯
async function r06_streetLamps() {
  const half = CITY.size / 2;
  const step = CITY.size / (CITY.gridCount - 1);
  for (let i = 0; i < CITY.gridCount; i++) {
    for (let j = 0; j < CITY.gridCount - 1; j++) {
      const x = -half + i * step + 5;
      const z = -half + (j + 0.5) * step;
      const dist = Math.sqrt(x * x + z * z);
      const lod = getLOD(dist);
      const c = await createComponent("streetlamp", x, z, { lod, name: `lamp_${i}_${j}` });
      createdCount += c;
    }
  }
}

// R07: 行道树
async function r07_streetTrees() {
  const half = CITY.size / 2;
  const step = CITY.size / (CITY.gridCount - 1);
  for (let i = 0; i < CITY.gridCount; i++) {
    for (let j = 0; j < CITY.gridCount - 1; j++) {
      if (chance(0.6)) {
        const x = -half + i * step - 5;
        const z = -half + (j + 0.5) * step;
        const dist = Math.sqrt(x * x + z * z);
        const lod = getLOD(dist);
        const c = await createComponent("tree", x, z, { h: range(2.5, 4.5), lod, name: `stree_${i}_${j}` });
        createdCount += c;
      }
    }
  }
}

// R08: 人行道
async function r08_sidewalks() {
  const half = CITY.size / 2;
  const step = CITY.size / (CITY.gridCount - 1);
  for (let i = 0; i < CITY.gridCount - 1; i++) {
    for (let j = 0; j < CITY.gridCount - 1; j++) {
      const cx = -half + (i + 0.5) * step;
      const cz = -half + (j + 0.5) * step;
      const dist = Math.sqrt(cx * cx + cz * cz);
      if (dist > 120) continue;
      for (let k = 0; k < 4; k++) {
        const isNS = k % 2 === 0;
        const sign = k < 2 ? 1 : -1;
        const px = isNS ? cx + sign * 4 : cx;
        const pz = isNS ? cz : cz + sign * 4;
        await create("box", { name: `sw_${i}_${j}_${k}`, position: [px, 0.08, pz],
          scale: [1.5, 0.16, step - CITY.roadWidth - 3], color: "#8a8278", metalness: 0.1, roughness: 0.9,
          texture: { type: "checker", color1: "#a8a89a", color2: "#888878", scale: 4, repeat: 4 },
          group: "sidewalk" });
        createdCount++;
      }
    }
  }
}

// R09: 长椅
async function r09_benches() {
  for (let i = 0; i < 50; i++) {
    const x = range(-90, 90);
    const z = range(-90, 90);
    const dist = Math.sqrt(x * x + z * z);
    if (dist > 80) continue;
    const c = await createComponent("bench", x, z, { name: `bench_${i}` });
    createdCount += c;
  }
}

// R10: 人行横道
async function r10_crosswalks() {
  const half = CITY.size / 2;
  const step = CITY.size / (CITY.gridCount - 1);
  let idx = 0;
  for (let i = 0; i < CITY.gridCount; i++) {
    for (let j = 0; j < CITY.gridCount - 1; j++) {
      const x = -half + i * step;
      const z = -half + (j + 0.5) * step;
      const dist = Math.sqrt(x * x + z * z);
      if (dist > 110) continue;
      for (let s = 0; s < 5; s++) {
        const sx = x - 2 + s * 1;
        await create("box", { name: `cross_${idx}_${s}`, position: [sx, 0.04, z],
          scale: [0.6, 0.01, 3], color: "#f0f0f0", metalness: 0.3, roughness: 0.5, group: "road_detail" });
        createdCount++;
      }
      idx++;
    }
  }
}

// R11: 中央广场 + 地标塔
async function r11_centralPlaza() {
  await create("plane", { name: "plaza_ground", position: [0, 0.06, 0],
    rotation: [-Math.PI / 2, 0, 0], scale: [30, 30, 1],
    color: "#a8a89a", metalness: 0.2, roughness: 0.8,
    texture: { type: "checker", color1: "#a8a89a", color2: "#888878", scale: 4, repeat: 8 },
    size: [30, 30], group: "plaza" });
  createdCount++;
  // 地标塔
  const x = -CITY.size / 2 + 25;
  const z = CITY.size / 2 - 25;
  for (let i = 0; i < 5; i++) {
    const y = 2 + i * 7;
    const w = 5 - i * 0.7;
    await create("box", { name: `landmark_body_${i}`, position: [x, y + 3.5, z],
      scale: [w, 7, w], color: "#e8e8e8", metalness: 0.3, roughness: 0.4,
      texture: { type: "noise", color1: "#e8e8e8", color2: "#a8a8a8", scale: 3, repeat: 2 }, group: "landmark" });
    createdCount++;
  }
  // 尖顶
  await create("cone", { name: "landmark_spire", position: [x, 37, z],
    scale: [0.6, 5, 0.6], color: "#ffd700", metalness: 0.8, roughness: 0.2,
    emissive: "#ffd700", emissiveIntensity: 0.3, size: [0.6, 5], group: "landmark" });
  createdCount++;
  // 警示灯
  await create("sphere", { name: "landmark_light", position: [x, 42.5, z],
    scale: [0.4, 0.4, 0.4], color: "#ff2828", emissive: "#ff2828", emissiveIntensity: 2,
    metalness: 0, roughness: 0.2, size: 0.4, group: "landmark",
    anim: { type: "light_pulse", speed: 1.5, amp: 1.0 } });
  createdCount++;
}

// R12: 井盖 + 消防栓
async function r12_streetDetails() {
  for (let i = 0; i < 40; i++) {
    const x = range(-90, 90);
    const z = range(-90, 90);
    const dist = Math.sqrt(x * x + z * z);
    if (dist > 100) continue;
    await create("cylinder", { name: `manhole_${i}`, position: [x, 0.05, z],
      rotation: [Math.PI / 2, 0, 0], scale: [0.5, 0.02, 0.5],
      color: "#3a3a3a", metalness: 0.8, roughness: 0.5, size: [1, 1, 1], group: "road_detail" });
    createdCount++;
  }
  for (let i = 0; i < 25; i++) {
    const x = range(-80, 80);
    const z = range(-80, 80);
    const dist = Math.sqrt(x * x + z * z);
    if (dist > 80) continue;
    await create("cylinder", { name: `hydrant_${i}_body`, position: [x, 0.4, z],
      scale: [0.15, 0.4, 0.15], color: "#ff2828", emissive: "#ff2828", emissiveIntensity: 0.1,
      metalness: 0.5, roughness: 0.5, size: [1, 1, 1], group: "furniture" });
    createdCount++;
    await create("sphere", { name: `hydrant_${i}_top`, position: [x, 0.85, z],
      scale: [0.18, 0.1, 0.18], color: "#ff2828", metalness: 0.5, roughness: 0.5, size: 0.15, group: "furniture" });
    createdCount++;
  }
}

// R13: 交通信号灯
async function r13_trafficLights() {
  const half = CITY.size / 2;
  const step = CITY.size / (CITY.gridCount - 1);
  let idx = 0;
  for (let i = 1; i < CITY.gridCount - 1; i++) {
    for (let j = 1; j < CITY.gridCount - 1; j++) {
      if (chance(0.4)) continue;
      const x = -half + i * step;
      const z = -half + j * step;
      const dist = Math.sqrt(x * x + z * z);
      if (dist > 90) continue;
      const c = await createComponent("trafficLight", x + 5, z + 5, { lod: 0, name: `tl_comp_${idx}` });
      createdCount += c;
      idx++;
    }
  }
}

// R14: 垃圾桶
async function r14_trashcans() {
  for (let i = 0; i < 30; i++) {
    const x = range(-85, 85);
    const z = range(-85, 85);
    const dist = Math.sqrt(x * x + z * z);
    if (dist > 80) continue;
    await create("cylinder", { name: `trash_${i}`, position: [x, 0.6, z],
      scale: [0.4, 0.6, 0.4], color: "#3a4a3a", metalness: 0.5, roughness: 0.6, size: [1, 1, 1], group: "furniture" });
    createdCount++;
    await create("cylinder", { name: `trash_${i}_lid`, position: [x, 1.2, z],
      scale: [0.42, 0.05, 0.42], color: "#3a3a3a", metalness: 0.6, roughness: 0.5, size: [1, 1, 1], group: "furniture" });
    createdCount++;
  }
}

// R15: CBD 中型建筑补充
async function r15_cbdMidrises() {
  const d = CITY.districts.cbd;
  for (let i = 0; i < 12; i++) {
    const x = range(d.xMin + 2, d.xMax - 2);
    const z = range(d.zMin + 2, d.zMax - 2);
    const dist = Math.sqrt(x * x + z * z);
    const lod = getLOD(dist);
    const count = await createComponent("midrise", x, z, { h: range(15, 28), w: 7, d: 7, lod, name: `cbd_mid_${i}` });
    createdCount += count;
  }
}

// R16: 住宅区低层补充
async function r16_residentialLowrises() {
  const d = CITY.districts.residential;
  for (let i = 0; i < 18; i++) {
    const x = range(d.xMin + 2, d.xMax - 2);
    const z = range(d.zMin + 2, d.zMax - 2);
    const dist = Math.sqrt(x * x + z * z);
    const lod = getLOD(dist);
    const count = await createComponent("lowrise", x, z, { h: range(6, 12), w: 8, d: 8, lod, name: `res_low_${i}` });
    createdCount += count;
  }
}

// R17: 公园长椅 + 灌木 + 花坛
async function r17_parkDetails() {
  const d = CITY.districts.park;
  const cx = (d.xMin + d.xMax) / 2;
  const cz = (d.zMin + d.zMax) / 2;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + Math.PI / 6;
    const r = 5;
    const x = cx + Math.cos(a) * r;
    const z = cz + Math.sin(a) * r;
    const c = await createComponent("bench", x, z, { name: `park_bench_${i}` });
    createdCount += c;
  }
  // 灌木
  for (let i = 0; i < 20; i++) {
    const x = cx + range(-20, 20);
    const z = cz + range(-20, 20);
    const c = await createComponent("bush", x, z, { lod: 0, name: `park_bush_${i}` });
    createdCount += c;
  }
  // 花坛
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const r = 12;
    const x = cx + Math.cos(a) * r;
    const z = cz + Math.sin(a) * r;
    const c = await createComponent("flowerBed", x, z, { lod: 0, name: `park_flower_${i}` });
    createdCount += c;
  }
}

// R18: 工业区烟囱
async function r18_industrialStacks() {
  const d = CITY.districts.industrial;
  for (let i = 0; i < 8; i++) {
    const x = range(d.xMin + 3, d.xMax - 3);
    const z = range(d.zMin + 3, d.zMax - 3);
    const dist = Math.sqrt(x * x + z * z);
    if (dist > 110) continue;
    await create("cylinder", { name: `stack_${i}`, position: [x, 6, z],
      scale: [0.5, 6, 0.5], color: "#5a3a2a", metalness: 0.4, roughness: 0.7, size: [1, 1, 1], group: "building" });
    createdCount++;
    await create("sphere", { name: `stack_${i}_smoke`, position: [x, 9, z],
      scale: [1.2, 1.2, 1.2], color: "#a8a8a8", opacity: 0.4, transparent: true,
      metalness: 0, roughness: 1, size: 1.2, group: "building" });
    createdCount++;
  }
}

// R19: 道路边缘装饰
async function r19_roadEdges() {
  const half = CITY.size / 2;
  const step = CITY.size / (CITY.gridCount - 1);
  for (let i = 0; i < CITY.gridCount; i++) {
    const z = -half + i * step;
    await create("box", { name: `curb_h_${i}_l`, position: [-CITY.roadWidth / 2 - 0.1, 0.1, z],
      scale: [0.2, 0.2, CITY.size], color: "#5a5248", metalness: 0.3, roughness: 0.8, group: "road" });
    createdCount++;
    await create("box", { name: `curb_h_${i}_r`, position: [CITY.roadWidth / 2 + 0.1, 0.1, z],
      scale: [0.2, 0.2, CITY.size], color: "#5a5248", metalness: 0.3, roughness: 0.8, group: "road" });
    createdCount++;
  }
}

// R20: 路灯补充 + 交通标志
async function r20_finalLightsAndSigns() {
  const half = CITY.size / 2;
  const step = CITY.size / (CITY.gridCount - 1);
  for (let i = 0; i < CITY.gridCount; i++) {
    for (let j = 0; j < CITY.gridCount - 1; j++) {
      if (chance(0.7)) continue;
      const x = -half + i * step - 5;
      const z = -half + (j + 0.5) * step;
      const dist = Math.sqrt(x * x + z * z);
      if (dist > 120) continue;
      const c = await createComponent("streetlamp", x, z, { lod: 1, name: `lamp2_${i}_${j}` });
      createdCount += c;
    }
  }
  // 交通标志
  for (let i = 0; i < 30; i++) {
    const x = range(-85, 85);
    const z = range(-85, 85);
    const dist = Math.sqrt(x * x + z * z);
    if (dist > 90) continue;
    const c = await createComponent("trafficSign", x, z, {
      color: pick(["#ff5028", "#3a8aff", "#ffd060", "#28c060"]),
      lod: 0, name: `sign_${i}` });
    createdCount += c;
  }
}

// ============ v3 新增 5 轮（R21-R25）============

// R21: 交通系统 - 车辆
async function r21_vehicles() {
  const half = CITY.size / 2;
  const step = CITY.size / (CITY.gridCount - 1);
  let vIdx = 0;
  // 沿道路放车辆
  for (let i = 0; i < CITY.gridCount; i++) {
    const x = -half + i * step;
    for (let k = 0; k < 6; k++) {
      const z = range(-half + 5, half - 5);
      const dist = Math.sqrt(x * x + z * z);
      if (dist > 100) continue;
      const color = pick(["#c8c8d0", "#c82828", "#2860c8", "#28c060", "#ffd060", "#1a1a1a"]);
      const isBus = chance(0.15);
      if (isBus) {
        const c = await createComponent("bus", x + 2, z, { color, lod: getLOD(dist), name: `bus_${vIdx}` });
        createdCount += c;
      } else {
        const c = await createComponent("car", x + 2, z, { color, lod: getLOD(dist), name: `car_${vIdx}` });
        createdCount += c;
      }
      vIdx++;
    }
  }
}

// R22: 交通系统 - 桥梁 + 隧道 + 停车场 + 公交站 + 地铁入口
async function r22_transportInfra() {
  // 桥梁（跨越滨水区）
  const bridgeX = 60;
  const bridgeZ = 75;
  const bc = await createComponent("bridge", bridgeX, bridgeZ, { len: 30, w: 8, lod: 0, name: "main_bridge" });
  createdCount += bc;
  // 隧道入口（地图边缘）
  const tc1 = await createComponent("tunnel", -95, -40, { lod: 0, name: "tunnel_west" });
  createdCount += tc1;
  const tc2 = await createComponent("tunnel", 95, 40, { rotation: Math.PI, lod: 0, name: "tunnel_east" });
  createdCount += tc2;
  // 停车场（CBD 边缘）
  const pc = await createComponent("parking", -25, 25, { w: 14, d: 10, lod: 0, name: "cbd_parking" });
  createdCount += pc;
  // 公交站（沿主干道）
  for (let i = 0; i < 4; i++) {
    const x = range(-80, 80);
    const z = range(-80, 80);
    const dist = Math.sqrt(x * x + z * z);
    if (dist > 90) continue;
    const c = await createComponent("busStop", x, z, { lod: 0, name: `busstop_${i}` });
    createdCount += c;
  }
  // 地铁入口（CBD 中央 + 文教区）
  const mc1 = await createComponent("metroEntrance", 0, 25, { lod: 0, name: "metro_cbd" });
  createdCount += mc1;
  const mc2 = await createComponent("metroEntrance", 60, -75, { lod: 0, name: "metro_edu" });
  createdCount += mc2;
}

// R23: 地标建筑 - 体育场 + 医院 + 教堂 + 商场 + 警察局
async function r23_landmarks() {
  // 体育场（住宅区边缘空地）
  const sc = await createComponent("stadium", 80, 0, { r: 18, lod: 0, name: "city_stadium" });
  createdCount += sc;
  // 医院（CBD 边缘）
  const hc = await createComponent("hospital", -25, -25, { h: 18, w: 14, d: 12, lod: 0, name: "city_hospital" });
  createdCount += hc;
  // 教堂（住宅区）
  const cc = await createComponent("church", 50, 30, { lod: 0, name: "city_church" });
  createdCount += cc;
  // 商场（CBD 边缘）
  const mc = await createComponent("mall", 25, -25, { h: 14, w: 18, d: 16, lod: 0, name: "city_mall" });
  createdCount += mc;
  // 警察局（CBD 边缘）
  const pc = await createComponent("policeStation", -25, 15, { lod: 0, name: "city_police" });
  createdCount += pc;
}

// R24: 自然景观 - 河流 + 山丘 + 湖泊
async function r24_nature() {
  // 河流（贯穿城市对角线）
  const rc = await createComponent("river", 0, 0, { len: 200, w: 6, rotation: Math.PI / 4, name: "main_river" });
  createdCount += rc;
  // 山丘（地图远角）
  const hc1 = await createComponent("hill", -85, 85, { r: 18, h: 12, lod: 0, name: "hill_ne" });
  createdCount += hc1;
  const hc2 = await createComponent("hill", 85, -85, { r: 15, h: 10, lod: 0, name: "hill_se" });
  createdCount += hc2;
  // 滨水区湖泊
  const wd = CITY.districts.waterfront;
  const lx = (wd.xMin + wd.xMax) / 2;
  const lz = (wd.zMin + wd.zMax) / 2;
  const lc = await createComponent("lake", lx, lz, { r: 15, lod: 0, name: "waterfront_lake" });
  createdCount += lc;
  // 滨水区周边灌木
  for (let i = 0; i < 25; i++) {
    const x = lx + range(-20, 20);
    const z = lz + range(-20, 20);
    const c = await createComponent("bush", x, z, { lod: 0, name: `wf_bush_${i}` });
    createdCount += c;
  }
  // 滨水区花坛
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const x = lx + Math.cos(a) * 18;
    const z = lz + Math.sin(a) * 18;
    const c = await createComponent("flowerBed", x, z, { lod: 0, name: `wf_flower_${i}` });
    createdCount += c;
  }
}

// R25: 滨水区建筑 + 最终验证
async function r25_waterfrontAndFinal() {
  const d = CITY.districts.waterfront;
  // 滨水区建筑（中等高度，沿湖分布）
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * Math.PI * 2;
    const r = 20 + range(-2, 2);
    const x = (d.xMin + d.xMax) / 2 + Math.cos(a) * r;
    const z = (d.zMin + d.zMax) / 2 + Math.sin(a) * r;
    if (x < d.xMin || x > d.xMax || z < d.zMin || z > d.zMax) continue;
    const dist = Math.sqrt(x * x + z * z);
    const lod = getLOD(dist);
    const type = pick(["midrise", "lowrise", "house"]);
    const count = await createComponent(type, x, z, { h: range(8, 16), w: 7, d: 7, lod, name: `wf_bld_${i}` });
    createdCount += count;
  }
  // 滨水区行道树
  for (let i = 0; i < 20; i++) {
    const x = range(d.xMin, d.xMax);
    const z = range(d.zMin, d.zMax);
    const c = await createComponent("tree", x, z, { h: range(3, 5), lod: 1, name: `wf_tree_${i}` });
    createdCount += c;
  }
}

// ============ 主流程 ============
async function main() {
  console.log("=== 城市 v3 开始（25 轮强化 + 交通+地标+自然）===\n");
  console.log(`城市规模: ${CITY.size}m × ${CITY.size}m`);
  console.log(`道路网格: ${CITY.gridCount} × ${CITY.gridCount}`);
  console.log(`区域数: ${Object.keys(CITY.districts).length}（含滨水区）`);
  console.log(`组件库: ${Object.keys(COMPONENTS).length} 个可复用组件`);
  console.log("");

  while (!ready) await new Promise((r) => setTimeout(r, 50));

  const t0 = Date.now();

  console.log("[基础] 清空 + 地面 + 道路");
  await op("clear", {});
  await environment({
    sky: "#87a8c8", ground: "#3a5a2a",
    fog: "#87a8c8", fogDensity: 0.003,
    sun: { color: "#ffffff", intensity: 1.2, position: [60, 90, 40] },
    ambient: { color: "#6080a0", intensity: 0.5 },
  });
  await buildGround();
  await buildRoads();
  console.log(`    [累计] ${createdCount} 物体\n`);

  console.log("========== 25 轮强化优化开始 ==========\n");

  roundBegin(1, "CBD 商业区摩天大楼");
  await r01_cbdSkyscrapers();
  roundEnd(1, "CBD 摩天楼");

  roundBegin(2, "住宅区房屋");
  await r02_residentialHouses();
  roundEnd(2, "住宅区");

  roundBegin(3, "工业区工厂");
  await r03_industrialFactories();
  roundEnd(3, "工业区");

  roundBegin(4, "公园区喷泉 + 树木 + 湖泊");
  await r04_parkArea();
  roundEnd(4, "公园区");

  roundBegin(5, "文教区建筑 + 学校");
  await r05_educationArea();
  roundEnd(5, "文教区");

  roundBegin(6, "街道路灯");
  await r06_streetLamps();
  roundEnd(6, "路灯");

  roundBegin(7, "行道树");
  await r07_streetTrees();
  roundEnd(7, "行道树");

  roundBegin(8, "人行道");
  await r08_sidewalks();
  roundEnd(8, "人行道");

  roundBegin(9, "长椅");
  await r09_benches();
  roundEnd(9, "长椅");

  roundBegin(10, "人行横道");
  await r10_crosswalks();
  roundEnd(10, "人行横道");

  roundBegin(11, "中央广场 + 地标塔");
  await r11_centralPlaza();
  roundEnd(11, "中央广场");

  roundBegin(12, "井盖 + 消防栓");
  await r12_streetDetails();
  roundEnd(12, "街道细节");

  roundBegin(13, "交通信号灯");
  await r13_trafficLights();
  roundEnd(13, "信号灯");

  roundBegin(14, "垃圾桶");
  await r14_trashcans();
  roundEnd(14, "垃圾桶");

  roundBegin(15, "CBD 中型建筑补充");
  await r15_cbdMidrises();
  roundEnd(15, "CBD 补充");

  roundBegin(16, "住宅区低层补充");
  await r16_residentialLowrises();
  roundEnd(16, "住宅补充");

  roundBegin(17, "公园长椅 + 灌木 + 花坛");
  await r17_parkDetails();
  roundEnd(17, "公园细节");

  roundBegin(18, "工业区烟囱");
  await r18_industrialStacks();
  roundEnd(18, "烟囱");

  roundBegin(19, "道路边缘装饰");
  await r19_roadEdges();
  roundEnd(19, "路缘石");

  roundBegin(20, "路灯补充 + 交通标志");
  await r20_finalLightsAndSigns();
  roundEnd(20, "路灯+标志");

  console.log("\n--- v3 新增 5 轮：交通 + 地标 + 自然 ---\n");

  roundBegin(21, "交通系统 - 车辆");
  await r21_vehicles();
  roundEnd(21, "车辆");

  roundBegin(22, "交通系统 - 桥梁/隧道/停车场/公交站/地铁");
  await r22_transportInfra();
  roundEnd(22, "交通基础设施");

  roundBegin(23, "地标建筑 - 体育场/医院/教堂/商场/警察局");
  await r23_landmarks();
  roundEnd(23, "地标建筑");

  roundBegin(24, "自然景观 - 河流/山丘/湖泊");
  await r24_nature();
  roundEnd(24, "自然景观");

  roundBegin(25, "滨水区建筑 + 最终验证");
  await r25_waterfrontAndFinal();
  roundEnd(25, "滨水区");

  console.log("\n========== 25 轮强化优化完成 ==========\n");

  // ===== 验证 + 保存 =====
  console.log("[验证] 最终统计");
  const resp = await fetch("http://localhost:8787/api/scene").then((r) => r.json()).catch(() => null);
  if (resp) {
    const objs = resp.objects || [];
    const groups = {};
    for (const o of objs) {
      const g = o.group || "其他";
      groups[g] = (groups[g] || 0) + 1;
    }
    const animObjs = objs.filter((o) => o.anim);

    console.log(`\n========== 城市 v3 完成 ==========`);
    console.log(`[物体总数] ${objs.length}`);
    console.log(`[动画总数] ${animObjs.length}`);
    console.log(`[分组统计]`);
    for (const [g, n] of Object.entries(groups).sort((a, b) => b[1] - a[1])) {
      console.log(`  ${g}: ${n}`);
    }
    console.log(`\n[25 轮优化累计]`);
    for (const r of roundLog) {
      console.log(`  R${r.num.toString().padStart(2, "0")} ${r.name}: +${r.added}（累计 ${r.total}）`);
    }
    console.log(`\n[区域规划] 6 个区域`);
    for (const [k, d] of Object.entries(CITY.districts)) {
      console.log(`  ${k} (${d.name}): ${d.xMin}~${d.xMax}, ${d.zMin}~${d.zMax}`);
    }
    console.log(`\n[LOD 系统] 近<40m LOD0 / 中<100m LOD1 / 远≥100m LOD2`);
    console.log(`[组件库] ${Object.keys(COMPONENTS).length} 个可复用组件（v3 新增 17 个）`);
    console.log(`  建筑: ${COMPONENT_CATALOG.buildings.join(", ")}`);
    console.log(`  家具: ${COMPONENT_CATALOG.furniture.join(", ")}`);
    console.log(`  交通: ${COMPONENT_CATALOG.transport.join(", ")}`);
    console.log(`  地标: ${COMPONENT_CATALOG.landmarks.join(", ")}`);
    console.log(`  自然: ${COMPONENT_CATALOG.nature.join(", ")}`);
    console.log(`[耗时] ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    console.log(`====================================\n`);

    // 保存场景
    try {
      const saveResp = await fetch("http://localhost:8787/api/save", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "city-v3-25rounds" }),
      }).then((r) => r.json());
      console.log(`[场景保存] ${JSON.stringify(saveResp)}`);
    } catch (e) {
      console.error("保存失败:", e.message);
    }
  }

  ws.close();
  process.exit(0);
}

main().catch((e) => {
  console.error("主流程错误:", e);
  process.exit(1);
});
