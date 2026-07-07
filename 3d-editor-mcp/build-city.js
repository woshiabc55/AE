// build-city.js
//
// 程序化城市建模：道路网格 + 多种建筑 + 街道设施 + 植被 + 地标
//
// 坐标系：+X 东 / -X 西 / +Z 北 / -Z 南 / +Y 上
// 城市范围：120m × 120m
// 运行：node build-city.js

import WebSocket from "ws";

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

// ============ 城市参数 ============
const CITY = {
  size: 120,            // 城市边长
  blockSize: 20,        // 街区大小
  roadWidth: 8,         // 道路宽度
  gridCount: 6,         // 道路网格数（每方向 6 条）
  buildingsPerBlock: 4, // 每街区建筑数
};

// ============ 颜色 ============
const C = {
  // 道路
  asphalt: "#2a2a2a", asphaltDark: "#1a1a1a", roadLine: "#f0f0f0", roadLineYellow: "#ffd700",
  sidewalk: "#8a8278", curb: "#5a5248",
  // 建筑（玻璃幕墙）
  glassBlue: "#3a5a8a", glassGreen: "#3a8a6a", glassGray: "#5a6a7a", glassBronze: "#8a7a5a",
  // 建筑墙体
  concrete: "#a8a89a", concreteDark: "#78786a", brick: "#8a4a3a", brickDark: "#5a2a1a",
  white: "#e8e8e8", beige: "#d8c8a8", sand: "#c8a878", gray: "#888888",
  // 屋顶
  roofDark: "#3a3a3a", roofRed: "#7a3a2a", roofGreen: "#3a5a3a",
  // 植被
  grass: "#3a5a2a", grassDark: "#2a4a1a", treeTrunk: "#5a3a1a", leaves: "#3a6a2a", leavesDark: "#2a4a1a",
  // 街道设施
  lamp: "#3a3a3a", lampLight: "#ffd060", bench: "#6a4a2a", trash: "#3a4a3a",
  signalRed: "#ff2828", signalGreen: "#28ff60", signalYellow: "#ffd700", signalBody: "#2a2a2a",
  // 地标
  marble: "#e8e8e8", gold: "#ffd700", copper: "#b87333", stone: "#8a8278",
};

// ============ 纹理 ============
const TX = {
  asphalt: (c1 = "#2a2a2a", c2 = "#1a1a1a") => ({ type: "noise", color1: c1, color2: c2, scale: 8, repeat: 2 }),
  sidewalk: (c1 = "#a8a89a", c2 = "#888878") => ({ type: "checker", color1: c1, color2: c2, scale: 4, repeat: 4 }),
  glassWindow: (c1, c2) => ({ type: "stripes", color1: c1 || "#3a5a8a", color2: c2 || "#1a2a3a", scale: 8, repeat: 4 }),
  brick: (c1 = "#8a4a3a", c2 = "#5a2a1a") => ({ type: "brick", color1: c1, color2: c2, scale: 4, repeat: 4 }),
  concrete: (c1 = "#a8a89a", c2 = "#78786a") => ({ type: "noise", color1: c1, color2: c2, scale: 3, repeat: 2 }),
  grass: (c1 = "#3a5a2a", c2 = "#2a4a1a") => ({ type: "noise", color1: c1, color2: c2, scale: 4, repeat: 4 }),
  roadLine: (c1 = "#f0f0f0", c2 = "#2a2a2a") => ({ type: "stripes", color1: c1, color2: c2, scale: 20, repeat: 1 }),
};

let createdCount = 0;
async function C2(type, opts) { await create(type, opts); createdCount++; }

// 随机种子（可重现）
let seed = 42;
function rand() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
function range(min, max) { return min + rand() * (max - min); }
function pick(arr) { return arr[Math.floor(rand() * arr.length)]; }

// ============ Phase 0: 地面 + 道路网格 ============
async function buildGround() {
  // 草地基础
  await C2("plane", { name: "ground_grass", position: [0, 0, 0],
    rotation: [-Math.PI / 2, 0, 0], scale: [CITY.size, CITY.size, 1],
    color: C.grass, metalness: 0, roughness: 1,
    texture: TX.grass(), size: [CITY.size, CITY.size], group: "ground" });

  // 城市边界
  for (let i = 0; i < 4; i++) {
    const sign = i < 2 ? 1 : -1;
    const isNS = i % 2 === 0;
    await C2("box", { name: `border_${i}`,
      position: isNS ? [0, 0.05, sign * CITY.size / 2] : [sign * CITY.size / 2, 0.05, 0],
      scale: isNS ? [CITY.size, 0.1, 0.2] : [0.2, 0.1, CITY.size],
      color: C.curb, metalness: 0.3, roughness: 0.8, group: "ground" });
  }
}

async function buildRoads() {
  const half = CITY.size / 2;
  const step = CITY.size / (CITY.gridCount - 1);
  // 横向道路（沿 X 方向延伸，Z 固定）
  for (let i = 0; i < CITY.gridCount; i++) {
    const z = -half + i * step;
    await C2("plane", { name: `road_h_${i}`, position: [0, 0.02, z],
      rotation: [-Math.PI / 2, 0, 0], scale: [CITY.size, CITY.roadWidth, 1],
      color: C.asphalt, metalness: 0.2, roughness: 0.9,
      texture: TX.asphalt(), size: [CITY.size, CITY.roadWidth], group: "road" });
    // 中心黄线
    await C2("box", { name: `road_h_line_${i}`, position: [0, 0.03, z],
      scale: [CITY.size, 0.01, 0.15], color: C.roadLineYellow, emissive: C.roadLineYellow, emissiveIntensity: 0.2,
      metalness: 0.3, roughness: 0.5, group: "road" });
  }
  // 纵向道路（沿 Z 方向延伸，X 固定）
  for (let i = 0; i < CITY.gridCount; i++) {
    const x = -half + i * step;
    await C2("plane", { name: `road_v_${i}`, position: [x, 0.02, 0],
      rotation: [-Math.PI / 2, 0, 0], scale: [CITY.roadWidth, CITY.size, 1],
      color: C.asphalt, metalness: 0.2, roughness: 0.9,
      texture: TX.asphalt(), size: [CITY.size, CITY.roadWidth], group: "road" });
    await C2("box", { name: `road_v_line_${i}`, position: [x, 0.03, 0],
      scale: [0.15, 0.01, CITY.size], color: C.roadLineYellow, emissive: C.roadLineYellow, emissiveIntensity: 0.2,
      metalness: 0.3, roughness: 0.5, group: "road" });
  }

  // 人行道（每个街区四周）
  const blockStep = step;
  for (let i = 0; i < CITY.gridCount - 1; i++) {
    for (let j = 0; j < CITY.gridCount - 1; j++) {
      const cx = -half + (i + 0.5) * blockStep;
      const cz = -half + (j + 0.5) * blockStep;
      const halfBlock = (blockStep - CITY.roadWidth) / 2;
      // 4 条人行道
      for (let k = 0; k < 4; k++) {
        const isNS = k % 2 === 0;
        const sign = k < 2 ? 1 : -1;
        const px = isNS ? cx + sign * halfBlock : cx;
        const pz = isNS ? cz : cz + sign * halfBlock;
        const sx = isNS ? 1.5 : blockStep - CITY.roadWidth - 3;
        const sz = isNS ? blockStep - CITY.roadWidth - 3 : 1.5;
        await C2("box", { name: `sw_${i}_${j}_${k}`, position: [px, 0.08, pz],
          scale: [sx, 0.16, sz], color: C.sidewalk, metalness: 0.1, roughness: 0.9,
          texture: TX.sidewalk(), group: "sidewalk" });
      }
    }
  }
}

// ============ Phase 1: 建筑物 ============
async function buildBuilding(blockX, blockZ, idx, type) {
  const halfStep = CITY.size / (CITY.gridCount - 1);
  const blockHalf = (halfStep - CITY.roadWidth) / 2 - 1;
  // 建筑在街区内随机位置
  const offsetX = range(-blockHalf * 0.6, blockHalf * 0.6);
  const offsetZ = range(-blockHalf * 0.6, blockHalf * 0.6);
  const x = blockX + offsetX;
  const z = blockZ + offsetZ;

  let h, w, d, color, glassColor, texture, roofColor, floors;

  switch (type) {
    case "skyscraper":
      h = range(20, 45); w = range(5, 8); d = range(5, 8);
      glassColor = pick([C.glassBlue, C.glassGreen, C.glassGray, C.glassBronze]);
      color = glassColor; texture = TX.glassWindow(glassColor, "#1a2a3a");
      roofColor = C.roofDark; floors = Math.floor(h / 3);
      break;
    case "midrise":
      h = range(10, 20); w = range(6, 10); d = range(6, 10);
      glassColor = pick([C.glassBlue, C.glassGray, C.glassBronze]);
      color = glassColor; texture = TX.glassWindow(glassColor, "#2a3a4a");
      roofColor = C.roofDark; floors = Math.floor(h / 3);
      break;
    case "lowrise":
      h = range(5, 10); w = range(7, 12); d = range(7, 12);
      color = pick([C.concrete, C.beige, C.sand, C.gray]);
      texture = TX.concrete(); roofColor = C.roofDark; floors = Math.floor(h / 3);
      break;
    case "brick":
      h = range(6, 12); w = range(7, 10); d = range(7, 10);
      color = pick([C.brick, C.brickDark]);
      texture = TX.brick(); roofColor = C.roofRed; floors = Math.floor(h / 3);
      break;
    case "modern":
      h = range(15, 30); w = range(6, 9); d = range(6, 9);
      color = C.white; texture = TX.concrete("#e8e8e8", "#a8a8a8");
      roofColor = C.roofDark; floors = Math.floor(h / 3);
      break;
    default:
      h = 8; w = 8; d = 8; color = C.concrete; texture = TX.concrete(); roofColor = C.roofDark; floors = 3;
  }

  // 建筑主体
  await C2("box", { name: `bld_${idx}_body`, position: [x, h / 2, z],
    scale: [w, h, d], color, metalness: 0.4, roughness: 0.5,
    texture, group: "building" });

  // 屋顶
  await C2("box", { name: `bld_${idx}_roof`, position: [x, h + 0.1, z],
    scale: [w + 0.2, 0.2, d + 0.2], color: roofColor, metalness: 0.5, roughness: 0.6, group: "building" });

  // 楼层窗户条纹（对于高层）
  if (h > 8) {
    for (let f = 1; f < floors; f++) {
      const fy = f * 3;
      await C2("box", { name: `bld_${idx}_win_${f}`, position: [x, fy, z + d / 2 + 0.01],
        scale: [w * 0.9, 1.2, 0.02],
        color: "#ffe8a0", emissive: "#ffd060", emissiveIntensity: range(0.2, 0.6),
        metalness: 0.3, roughness: 0.3, group: "building" });
      await C2("box", { name: `bld_${idx}_win2_${f}`, position: [x, fy, z - d / 2 - 0.01],
        scale: [w * 0.9, 1.2, 0.02],
        color: "#ffe8a0", emissive: "#ffd060", emissiveIntensity: range(0.2, 0.6),
        metalness: 0.3, roughness: 0.3, group: "building" });
      await C2("box", { name: `bld_${idx}_win3_${f}`, position: [x + w / 2 + 0.01, fy, z],
        scale: [0.02, 1.2, d * 0.9],
        color: "#ffe8a0", emissive: "#ffd060", emissiveIntensity: range(0.2, 0.6),
        metalness: 0.3, roughness: 0.3, group: "building" });
      await C2("box", { name: `bld_${idx}_win4_${f}`, position: [x - w / 2 - 0.01, fy, z],
        scale: [0.02, 1.2, d * 0.9],
        color: "#ffe8a0", emissive: "#ffd060", emissiveIntensity: range(0.2, 0.6),
        metalness: 0.3, roughness: 0.3, group: "building" });
    }
  }

  // 屋顶设备（空调、天线）
  if (h > 12) {
    // 屋顶小屋
    await C2("box", { name: `bld_${idx}_roomb`, position: [x + range(-1, 1), h + 0.8, z + range(-1, 1)],
      scale: [1.5, 1.5, 1.5], color: C.roofDark, metalness: 0.4, roughness: 0.7, group: "building" });
    // 天线
    if (rand() > 0.5) {
      await C2("cylinder", { name: `bld_${idx}_ant`, position: [x, h + 2, z],
        scale: [0.05, 2, 0.05], color: C.lamp, metalness: 0.8, roughness: 0.4,
        size: [1, 1, 1], group: "building" });
      await C2("box", { name: `bld_${idx}_ant_t`, position: [x, h + 4, z],
        scale: [0.5, 0.05, 0.05], color: C.lamp, metalness: 0.8, roughness: 0.4, group: "building" });
      // 红色警示灯
      await C2("sphere", { name: `bld_${idx}_ant_l`, position: [x, h + 4.1, z],
        scale: [0.1, 0.1, 0.1], color: C.signalRed, emissive: C.signalRed, emissiveIntensity: 2,
        metalness: 0, roughness: 0.2, size: 0.1, group: "building",
        anim: { type: "light_pulse", speed: 1.0, amp: 1.0 } });
    }
    // 空调机组
    for (let a = 0; a < 2; a++) {
      await C2("box", { name: `bld_${idx}_ac_${a}`,
        position: [x + range(-w/2+1, w/2-1), h + 0.3, z + range(-d/2+1, d/2-1)],
        scale: [1, 0.4, 1], color: C.lamp, metalness: 0.7, roughness: 0.5, group: "building" });
    }
  }

  // 入口
  await C2("box", { name: `bld_${idx}_door`, position: [x, 1, z + d / 2 + 0.05],
    scale: [1.2, 2, 0.05], color: C.roofDark, metalness: 0.5, roughness: 0.5, group: "building" });
}

async function buildBuildings() {
  const half = CITY.size / 2;
  const step = CITY.size / (CITY.gridCount - 1);
  let idx = 0;
  const types = ["skyscraper", "midrise", "lowrise", "brick", "modern"];

  for (let i = 0; i < CITY.gridCount - 1; i++) {
    for (let j = 0; j < CITY.gridCount - 1; j++) {
      const blockX = -half + (i + 0.5) * step;
      const blockZ = -half + (j + 0.5) * step;
      // 每街区 4 个建筑
      for (let b = 0; b < CITY.buildingsPerBlock; b++) {
        const type = pick(types);
        // 偏移位置（街区四角）
        const offsetX = (b % 2 === 0 ? -1 : 1) * 3;
        const offsetZ = (b < 2 ? -1 : 1) * 3;
        await buildBuilding(blockX + offsetX, blockZ + offsetZ, idx++, type);
      }
    }
  }
}

// ============ Phase 2: 街道设施 ============
async function buildStreetLamps() {
  const half = CITY.size / 2;
  const step = CITY.size / (CITY.gridCount - 1);
  let idx = 0;
  for (let i = 0; i < CITY.gridCount; i++) {
    for (let j = 0; j < CITY.gridCount - 1; j++) {
      const x = -half + i * step;
      const z = -half + (j + 0.5) * step;
      // 灯杆
      await C2("cylinder", { name: `lamp_${idx}_pole`, position: [x + 4.5, 3, z],
        scale: [0.1, 3, 0.1], color: C.lamp, metalness: 0.8, roughness: 0.4,
        size: [1, 1, 1], group: "furniture" });
      // 灯臂
      await C2("box", { name: `lamp_${idx}_arm`, position: [x + 4.2, 5.8, z],
        scale: [0.6, 0.1, 0.1], color: C.lamp, metalness: 0.8, roughness: 0.4, group: "furniture" });
      // 灯头
      await C2("sphere", { name: `lamp_${idx}_head`, position: [x + 4, 5.8, z],
        scale: [0.25, 0.15, 0.25], color: C.lampLight, emissive: C.lampLight, emissiveIntensity: 1.5,
        metalness: 0.2, roughness: 0.3, size: 0.2, group: "furniture",
        anim: { type: "light_pulse", speed: 0.3, amp: 0.2 } });
      idx++;
    }
  }
}

async function buildBenches() {
  let idx = 0;
  const half = CITY.size / 2;
  const step = CITY.size / (CITY.gridCount - 1);
  for (let i = 0; i < CITY.gridCount - 1; i++) {
    for (let j = 0; j < CITY.gridCount - 1; j++) {
      if (rand() > 0.4) {
        const x = -half + (i + 0.5) * step;
        const z = -half + (j + 0.5) * step;
        const offset = 5;
        // 长椅座板
        await C2("box", { name: `bench_${idx}_seat`,
          position: [x + offset, 0.5, z], scale: [1.8, 0.08, 0.5],
          color: C.bench, metalness: 0.3, roughness: 0.7, group: "furniture" });
        // 靠背
        await C2("box", { name: `bench_${idx}_back`,
          position: [x + offset, 0.8, z - 0.2], scale: [1.8, 0.5, 0.08],
          color: C.bench, metalness: 0.3, roughness: 0.7, group: "furniture" });
        // 4 腿
        for (let l = 0; l < 4; l++) {
          const lx = x + offset + (l < 2 ? -0.8 : 0.8);
          const lz = z + (l % 2 === 0 ? -0.2 : 0.2);
          await C2("box", { name: `bench_${idx}_leg_${l}`,
            position: [lx, 0.25, lz], scale: [0.08, 0.5, 0.08],
            color: C.lamp, metalness: 0.7, roughness: 0.5, group: "furniture" });
        }
        idx++;
      }
    }
  }
}

async function buildTrashCans() {
  let idx = 0;
  const half = CITY.size / 2;
  const step = CITY.size / (CITY.gridCount - 1);
  for (let i = 0; i < CITY.gridCount - 1; i++) {
    for (let j = 0; j < CITY.gridCount - 1; j++) {
      if (rand() > 0.5) {
        const x = -half + (i + 0.5) * step;
        const z = -half + (j + 0.5) * step;
        await C2("cylinder", { name: `trash_${idx}`, position: [x + 4, 0.6, z + 4],
          scale: [0.4, 0.6, 0.4], color: C.trash, metalness: 0.5, roughness: 0.6,
          size: [1, 1, 1], group: "furniture" });
        await C2("cylinder", { name: `trash_${idx}_lid`, position: [x + 4, 1.2, z + 4],
          scale: [0.42, 0.05, 0.42], color: C.lamp, metalness: 0.6, roughness: 0.5,
          size: [1, 1, 1], group: "furniture" });
        idx++;
      }
    }
  }
}

async function buildTrafficLights() {
  let idx = 0;
  const half = CITY.size / 2;
  const step = CITY.size / (CITY.gridCount - 1);
  for (let i = 1; i < CITY.gridCount - 1; i++) {
    for (let j = 1; j < CITY.gridCount - 1; j++) {
      if (rand() > 0.5) {
        const x = -half + i * step;
        const z = -half + j * step;
        // 杆
        await C2("cylinder", { name: `tl_${idx}_pole`, position: [x + 4.5, 2.5, z + 4.5],
          scale: [0.08, 2.5, 0.08], color: C.signalBody, metalness: 0.8, roughness: 0.4,
          size: [1, 1, 1], group: "furniture" });
        // 灯箱
        await C2("box", { name: `tl_${idx}_box`, position: [x + 4.5, 5, z + 4.5],
          scale: [0.3, 0.8, 0.15], color: C.signalBody, metalness: 0.7, roughness: 0.5, group: "furniture" });
        // 红黄绿三灯
        await C2("sphere", { name: `tl_${idx}_r`, position: [x + 4.5, 5.3, z + 4.5 + 0.08],
          scale: [0.1, 0.1, 0.1], color: C.signalRed, emissive: C.signalRed, emissiveIntensity: 1.5,
          metalness: 0, roughness: 0.2, size: 0.1, group: "furniture" });
        await C2("sphere", { name: `tl_${idx}_y`, position: [x + 4.5, 5, z + 4.5 + 0.08],
          scale: [0.1, 0.1, 0.1], color: C.signalYellow, emissive: C.signalYellow, emissiveIntensity: 0.3,
          metalness: 0, roughness: 0.2, size: 0.1, group: "furniture" });
        await C2("sphere", { name: `tl_${idx}_g`, position: [x + 4.5, 4.7, z + 4.5 + 0.08],
          scale: [0.1, 0.1, 0.1], color: C.signalGreen, emissive: C.signalGreen, emissiveIntensity: 0.3,
          metalness: 0, roughness: 0.2, size: 0.1, group: "furniture" });
        idx++;
      }
    }
  }
}

// ============ Phase 3: 植被 ============
async function buildTree(x, z, idx) {
  const h = range(2.5, 4);
  // 树干
  await C2("cylinder", { name: `tree_${idx}_trunk`, position: [x, h / 2, z],
    scale: [0.2, h / 2, 0.2], color: C.treeTrunk, metalness: 0.1, roughness: 0.9,
    texture: TX.brick("#5a3a1a", "#3a2a08"), size: [1, 1, 1], group: "vegetation" });
  // 树冠（3 层球）
  const crownColor = pick([C.leaves, C.leavesDark]);
  await C2("sphere", { name: `tree_${idx}_c1`, position: [x, h + 0.5, z],
    scale: [1.2, 1.2, 1.2], color: crownColor, metalness: 0, roughness: 1,
    texture: TX.grass(crownColor, C.leavesDark), size: 1.2, group: "vegetation" });
  await C2("sphere", { name: `tree_${idx}_c2`, position: [x + 0.3, h + 1, z + 0.2],
    scale: [0.9, 0.9, 0.9], color: crownColor, metalness: 0, roughness: 1, size: 0.9, group: "vegetation" });
  await C2("sphere", { name: `tree_${idx}_c3`, position: [x - 0.3, h + 0.8, z - 0.2],
    scale: [0.8, 0.8, 0.8], color: crownColor, metalness: 0, roughness: 1, size: 0.8, group: "vegetation" });
}

async function buildVegetation() {
  let idx = 0;
  const half = CITY.size / 2;
  const step = CITY.size / (CITY.gridCount - 1);
  for (let i = 0; i < CITY.gridCount - 1; i++) {
    for (let j = 0; j < CITY.gridCount - 1; j++) {
      const blockX = -half + (i + 0.5) * step;
      const blockZ = -half + (j + 0.5) * step;
      // 每街区 2-3 棵树
      const treeCount = 2 + Math.floor(rand() * 2);
      for (let t = 0; t < treeCount; t++) {
        const x = blockX + range(-6, 6);
        const z = blockZ + range(-6, 6);
        await buildTree(x, z, idx++);
      }
    }
  }
}

// ============ Phase 4: 公园 + 地标 ============
async function buildPark() {
  // 中央公园（城市中心广场）
  await C2("plane", { name: "park_ground", position: [0, 0.05, 0],
    rotation: [-Math.PI / 2, 0, 0], scale: [15, 15, 1],
    color: C.grass, metalness: 0, roughness: 1,
    texture: TX.grass(), size: [15, 15], group: "park" });

  // 喷泉
  await C2("cylinder", { name: "fountain_base", position: [0, 0.2, 0],
    scale: [3, 0.4, 3], color: C.stone, metalness: 0.3, roughness: 0.8,
    texture: TX.concrete(C.stone, "#6a6258"), size: [1, 1, 1], group: "park" });
  await C2("cylinder", { name: "fountain_water", position: [0, 0.45, 0],
    scale: [2.7, 0.05, 2.7], color: "#3a5a8a", metalness: 0.8, roughness: 0.1,
    opacity: 0.7, transparent: true, size: [1, 1, 1], group: "park" });
  await C2("cylinder", { name: "fountain_center", position: [0, 1, 0],
    scale: [0.3, 1, 0.3], color: C.stone, metalness: 0.3, roughness: 0.8, size: [1, 1, 1], group: "park" });
  // 喷水柱
  await C2("cylinder", { name: "fountain_spray", position: [0, 2, 0],
    scale: [0.05, 1.5, 0.05], color: "#a0c8e0", metalness: 0.5, roughness: 0.2,
    opacity: 0.5, transparent: true, size: [1, 1, 1], group: "park" });

  // 喷泉周围 8 棵装饰树
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const r = 5;
    await buildTree(Math.cos(a) * r, Math.sin(a) * r, 1000 + i);
  }

  // 4 条长椅围绕喷泉
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const r = 4;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    await C2("box", { name: `park_bench_${i}_seat`, position: [x, 0.5, z],
      scale: [1.8, 0.08, 0.5], color: C.bench, metalness: 0.3, roughness: 0.7, group: "park" });
    await C2("box", { name: `park_bench_${i}_back`, position: [x, 0.8, z - 0.2],
      scale: [1.8, 0.5, 0.08], color: C.bench, metalness: 0.3, roughness: 0.7, group: "park" });
  }
}

async function buildLandmark() {
  // 城市一角的地标塔
  const x = -CITY.size / 2 + 15;
  const z = -CITY.size / 2 + 15;

  // 塔基
  await C2("box", { name: "landmark_base", position: [x, 1, z],
    scale: [6, 2, 6], color: C.marble, metalness: 0.2, roughness: 0.5,
    texture: TX.concrete(C.marble, "#a8a8a8"), group: "landmark" });

  // 塔身（4 段）
  for (let i = 0; i < 4; i++) {
    const y = 2 + i * 5;
    const w = 4 - i * 0.6;
    await C2("box", { name: `landmark_body_${i}`, position: [x, y + 2.5, z],
      scale: [w, 5, w], color: C.marble, metalness: 0.3, roughness: 0.4,
      texture: TX.concrete(C.marble, "#b8b8b8"), group: "landmark" });
    // 装饰柱
    for (let c = 0; c < 4; c++) {
      const ca = (c / 4) * Math.PI * 2;
      const cw = w / 2;
      await C2("cylinder", { name: `landmark_col_${i}_${c}`,
        position: [x + Math.cos(ca) * cw, y + 2.5, z + Math.sin(ca) * cw],
        scale: [0.15, 5, 0.15], color: C.marble, metalness: 0.2, roughness: 0.5,
        size: [1, 1, 1], group: "landmark" });
    }
  }

  // 塔顶观景台
  await C2("cylinder", { name: "landmark_deck", position: [x, 24, z],
    scale: [2.5, 0.5, 2.5], color: C.marble, metalness: 0.3, roughness: 0.4,
    size: [1, 1, 1], group: "landmark" });

  // 尖顶
  await C2("cone", { name: "landmark_spire", position: [x, 27, z],
    scale: [0.5, 4, 0.5], color: C.gold, metalness: 0.8, roughness: 0.2,
    emissive: C.gold, emissiveIntensity: 0.2,
    size: [0.5, 4], group: "landmark" });

  // 顶部光点
  await C2("sphere", { name: "landmark_light", position: [x, 31.5, z],
    scale: [0.3, 0.3, 0.3], color: C.signalRed, emissive: C.signalRed, emissiveIntensity: 2,
    metalness: 0, roughness: 0.2, size: 0.3, group: "landmark",
    anim: { type: "light_pulse", speed: 1.5, amp: 1.0 } });
}

// ============ Phase 5: 装饰细节 ============
async function buildDetails() {
  // 道路标线（人行横道）
  const half = CITY.size / 2;
  const step = CITY.size / (CITY.gridCount - 1);
  let idx = 0;
  for (let i = 0; i < CITY.gridCount; i++) {
    for (let j = 0; j < CITY.gridCount - 1; j++) {
      const x = -half + i * step;
      const z = -half + (j + 0.5) * step;
      // 人行横道（5 条白线）
      for (let s = 0; s < 5; s++) {
        const sx = x - 2 + s * 1;
        await C2("box", { name: `cross_${idx}_${s}`, position: [sx, 0.04, z],
          scale: [0.6, 0.01, 3], color: C.roadLine, metalness: 0.3, roughness: 0.5,
          group: "road_detail" });
      }
      idx++;
    }
  }

  // 井盖
  for (let i = 0; i < 20; i++) {
    const x = range(-half + 5, half - 5);
    const z = range(-half + 5, half - 5);
    await C2("cylinder", { name: `manhole_${i}`, position: [x, 0.05, z],
      rotation: [Math.PI / 2, 0, 0], scale: [0.5, 0.02, 0.5],
      color: C.lamp, metalness: 0.8, roughness: 0.5, size: [1, 1, 1], group: "road_detail" });
  }

  // 路边消防栓
  for (let i = 0; i < 10; i++) {
    const x = range(-half + 8, half - 8);
    const z = range(-half + 8, half - 8);
    await C2("cylinder", { name: `hydrant_${i}_body`, position: [x, 0.4, z],
      scale: [0.15, 0.4, 0.15], color: C.signalRed, metalness: 0.5, roughness: 0.5,
      emissive: C.signalRed, emissiveIntensity: 0.1, size: [1, 1, 1], group: "furniture" });
    await C2("sphere", { name: `hydrant_${i}_top`, position: [x, 0.85, z],
      scale: [0.18, 0.1, 0.18], color: C.signalRed, metalness: 0.5, roughness: 0.5,
      size: 0.15, group: "furniture" });
  }
}

// ============ 主流程 ============
async function main() {
  console.log("=== 程序化城市建模开始 ===\n");
  console.log(`城市规模: ${CITY.size}m × ${CITY.size}m`);
  console.log(`道路网格: ${CITY.gridCount} × ${CITY.gridCount}`);
  console.log(`街区数: ${(CITY.gridCount - 1) ** 2}`);
  console.log(`每街区建筑: ${CITY.buildingsPerBlock}`);
  console.log("");

  while (!ready) await new Promise((r) => setTimeout(r, 50));

  const t0 = Date.now();

  console.log("[Phase 0] 地面 + 道路网格");
  await op("clear", {});
  await environment({
    sky: "#87a8c8", ground: "#3a5a2a",
    fog: "#87a8c8", fogDensity: 0.005,
    sun: { color: "#ffffff", intensity: 1.2, position: [50, 80, 30] },
    ambient: { color: "#6080a0", intensity: 0.5 },
  });
  await buildGround();
  await buildRoads();
  console.log(`    [累计] ${createdCount} 物体\n`);

  console.log("[Phase 1] 建筑物（5 种类型，100 栋）");
  await buildBuildings();
  console.log(`    [累计] ${createdCount} 物体\n`);

  console.log("[Phase 2] 街道设施（路灯+长椅+垃圾桶+交通灯）");
  await buildStreetLamps();
  await buildBenches();
  await buildTrashCans();
  await buildTrafficLights();
  console.log(`    [累计] ${createdCount} 物体\n`);

  console.log("[Phase 3] 植被（树木）");
  await buildVegetation();
  console.log(`    [累计] ${createdCount} 物体\n`);

  console.log("[Phase 4] 公园 + 地标塔");
  await buildPark();
  await buildLandmark();
  console.log(`    [累计] ${createdCount} 物体\n`);

  console.log("[Phase 5] 装饰细节（人行横道+井盖+消防栓）");
  await buildDetails();
  console.log(`    [累计] ${createdCount} 物体\n`);

  // 验证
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

    console.log(`\n========== 程序化城市完成 ==========`);
    console.log(`[物体总数] ${objs.length}`);
    console.log(`[动画总数] ${animObjs.length}（路灯脉冲 + 红色警示灯）`);
    console.log(`[分组统计]`);
    for (const [g, n] of Object.entries(groups).sort((a, b) => b[1] - a[1])) {
      console.log(`  ${g}: ${n}`);
    }
    console.log(`[耗时] ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    console.log(`====================================\n`);

    // 保存
    try {
      const saveResp = await fetch("http://localhost:8787/api/save", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "city-procedural" }),
      }).then((r) => r.json());
      console.log(`[保存] ${JSON.stringify(saveResp)}`);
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
