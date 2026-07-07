// component-library.js
//
// 可复用 3D 组件库：每个组件返回一组物体（box 场景）
// 组件可单独保存、加载、复用、组合
//
// 组件类型：
//   建筑：skyscraper / midrise / lowrise / brick / modern / house / factory
//   设施：streetlamp / bench / trashcan / traffic_light / hydrant / bus_stop
//   植被：tree / bush / flower_bed
//   道路：road_segment / crosswalk / sidewalk
//   地标：fountain / monument / tower
//
// 每个组件支持 LOD（近显清晰 / 远显低面）：
//   LOD0（近）: 全部细节
//   LOD1（中）: 中等细节（去除窗户条纹）
//   LOD2（远）: 仅主体（去除装饰）
//
// 运行：被 build-city-v2.js 导入使用

// ============ 组件库定义 ============
// 每个组件是函数 (x, z, opts) => Promise<物体名数组>

export const COMPONENTS = {
  // -------- 建筑 --------
  async skyscraper(x, z, opts = {}) {
    const h = opts.h || 30;
    const w = opts.w || 6;
    const d = opts.d || 6;
    const glass = opts.glass || "#3a5a8a";
    const lod = opts.lod ?? 0;
    const name = opts.name || `sky_${x.toFixed(0)}_${z.toFixed(0)}`;
    const objects = [];
    const base = { group: "building", metalness: 0.4, roughness: 0.5 };

    // 主体
    objects.push({ type: "box", name: `${name}_body`, position: [x, h / 2, z],
      scale: [w, h, d], color: glass, texture: { type: "stripes", color1: glass, color2: "#1a2a3a", scale: 8, repeat: 4 },
      ...base });

    // 屋顶
    objects.push({ type: "box", name: `${name}_roof`, position: [x, h + 0.1, z],
      scale: [w + 0.2, 0.2, d + 0.2], color: "#3a3a3a", ...base });

    // LOD0/1: 窗户条纹
    if (lod <= 1) {
      const floors = Math.floor(h / 3);
      for (let f = 1; f < floors; f++) {
        const fy = f * 3;
        for (let side = 0; side < 4; side++) {
          const isNS = side % 2 === 0;
          const sign = side < 2 ? 1 : -1;
          const px = isNS ? x : x + sign * (w / 2 + 0.01);
          const pz = isNS ? z + sign * (d / 2 + 0.01) : z;
          objects.push({ type: "box", name: `${name}_win_${f}_${side}`, position: [px, fy, pz],
            scale: isNS ? [w * 0.9, 1.2, 0.02] : [0.02, 1.2, d * 0.9],
            color: "#ffe8a0", emissive: "#ffd060", emissiveIntensity: 0.4,
            metalness: 0.3, roughness: 0.3, group: "building" });
        }
      }
    }

    // LOD0: 屋顶设备
    if (lod === 0) {
      objects.push({ type: "box", name: `${name}_roomb`, position: [x + 1, h + 0.8, z + 1],
        scale: [1.5, 1.5, 1.5], color: "#3a3a3a", ...base });
      objects.push({ type: "cylinder", name: `${name}_ant`, position: [x, h + 2, z],
        scale: [0.05, 2, 0.05], color: "#3a3a3a", metalness: 0.8, roughness: 0.4, size: [1, 1, 1], group: "building" });
      objects.push({ type: "sphere", name: `${name}_ant_l`, position: [x, h + 4.1, z],
        scale: [0.1, 0.1, 0.1], color: "#ff2828", emissive: "#ff2828", emissiveIntensity: 2,
        metalness: 0, roughness: 0.2, size: 0.1, group: "building",
        anim: { type: "light_pulse", speed: 1.0, amp: 1.0 } });
    }
    return objects;
  },

  async midrise(x, z, opts = {}) {
    const h = opts.h || 15;
    const w = opts.w || 8;
    const d = opts.d || 8;
    const color = opts.color || "#5a6a7a";
    const lod = opts.lod ?? 0;
    const name = opts.name || `mid_${x.toFixed(0)}_${z.toFixed(0)}`;
    const objects = [];
    const base = { group: "building", metalness: 0.4, roughness: 0.5 };

    objects.push({ type: "box", name: `${name}_body`, position: [x, h / 2, z],
      scale: [w, h, d], color, texture: { type: "stripes", color1: color, color2: "#2a3a4a", scale: 8, repeat: 3 },
      ...base });
    objects.push({ type: "box", name: `${name}_roof`, position: [x, h + 0.1, z],
      scale: [w + 0.2, 0.2, d + 0.2], color: "#3a3a3a", ...base });

    if (lod <= 1) {
      const floors = Math.floor(h / 3);
      for (let f = 1; f < floors; f++) {
        objects.push({ type: "box", name: `${name}_win_${f}`, position: [x, f * 3, z + d / 2 + 0.01],
          scale: [w * 0.9, 1.2, 0.02], color: "#ffe8a0", emissive: "#ffd060", emissiveIntensity: 0.3,
          metalness: 0.3, roughness: 0.3, group: "building" });
      }
    }
    return objects;
  },

  async lowrise(x, z, opts = {}) {
    const h = opts.h || 8;
    const w = opts.w || 10;
    const d = opts.d || 10;
    const color = opts.color || "#a8a89a";
    const lod = opts.lod ?? 0;
    const name = opts.name || `low_${x.toFixed(0)}_${z.toFixed(0)}`;
    const objects = [];
    const base = { group: "building", metalness: 0.3, roughness: 0.7 };

    objects.push({ type: "box", name: `${name}_body`, position: [x, h / 2, z],
      scale: [w, h, d], color, texture: { type: "noise", color1: color, color2: "#78786a", scale: 3, repeat: 2 },
      ...base });
    objects.push({ type: "box", name: `${name}_roof`, position: [x, h + 0.1, z],
      scale: [w + 0.2, 0.2, d + 0.2], color: "#3a3a3a", ...base });

    if (lod === 0) {
      // 入口
      objects.push({ type: "box", name: `${name}_door`, position: [x, 1, z + d / 2 + 0.05],
        scale: [1.2, 2, 0.05], color: "#3a3a3a", ...base });
    }
    return objects;
  },

  async house(x, z, opts = {}) {
    const h = opts.h || 5;
    const w = opts.w || 6;
    const d = opts.d || 6;
    const color = opts.color || "#d8c8a8";
    const roofColor = opts.roofColor || "#7a3a2a";
    const lod = opts.lod ?? 0;
    const name = opts.name || `house_${x.toFixed(0)}_${z.toFixed(0)}`;
    const objects = [];
    const base = { group: "building", metalness: 0.2, roughness: 0.8 };

    objects.push({ type: "box", name: `${name}_body`, position: [x, h / 2, z],
      scale: [w, h, d], color, ...base });
    // 坡屋顶
    objects.push({ type: "cone", name: `${name}_roof`, position: [x, h + h * 0.3, z],
      scale: [w * 0.8, h * 0.6, d * 0.8], color: roofColor, metalness: 0.3, roughness: 0.7,
      size: [w * 0.8, h * 0.6], group: "building" });

    if (lod === 0) {
      objects.push({ type: "box", name: `${name}_door`, position: [x, 1, z + d / 2 + 0.05],
        scale: [0.8, 2, 0.05], color: "#5a3a1a", ...base });
      objects.push({ type: "box", name: `${name}_win`, position: [x - 1.5, 1.5, z + d / 2 + 0.05],
        scale: [0.8, 0.8, 0.05], color: "#3a5a8a", emissive: "#3a5a8a", emissiveIntensity: 0.3,
        metalness: 0.3, roughness: 0.2, group: "building" });
    }
    return objects;
  },

  async factory(x, z, opts = {}) {
    const h = opts.h || 8;
    const w = opts.w || 15;
    const d = opts.d || 12;
    const lod = opts.lod ?? 0;
    const name = opts.name || `fac_${x.toFixed(0)}_${z.toFixed(0)}`;
    const objects = [];
    const base = { group: "building", metalness: 0.5, roughness: 0.6 };

    objects.push({ type: "box", name: `${name}_body`, position: [x, h / 2, z],
      scale: [w, h, d], color: "#78786a", texture: { type: "noise", color1: "#78786a", color2: "#5a5a4a", scale: 4, repeat: 2 },
      ...base });
    // 锯齿屋顶
    for (let i = 0; i < 3; i++) {
      const px = x - w / 2 + 3 + i * (w - 6) / 2;
      objects.push({ type: "box", name: `${name}_roof_${i}`, position: [px, h + 1, z],
        rotation: [0.5, 0, 0], scale: [3, 2, d], color: "#5a5a4a", ...base });
    }
    if (lod === 0) {
      // 烟囱
      objects.push({ type: "cylinder", name: `${name}_stack`, position: [x + w / 2 - 1, h + 4, z + d / 2 - 1],
        scale: [0.6, 4, 0.6], color: "#5a3a2a", metalness: 0.4, roughness: 0.7, size: [1, 1, 1], group: "building" });
      objects.push({ type: "sphere", name: `${name}_smoke`, position: [x + w / 2 - 1, h + 6.5, z + d / 2 - 1],
        scale: [1, 1, 1], color: "#a8a8a8", opacity: 0.5, transparent: true, metalness: 0, roughness: 1,
        size: 1, group: "building" });
    }
    return objects;
  },

  // -------- 街道设施 --------
  async streetlamp(x, z, opts = {}) {
    const lod = opts.lod ?? 0;
    const name = opts.name || `lamp_${x.toFixed(0)}_${z.toFixed(0)}`;
    const objects = [];
    const base = { group: "furniture", metalness: 0.8, roughness: 0.4 };

    objects.push({ type: "cylinder", name: `${name}_pole`, position: [x, 3, z],
      scale: [0.1, 3, 0.1], color: "#3a3a3a", ...base, size: [1, 1, 1] });
    if (lod === 0) {
      objects.push({ type: "box", name: `${name}_arm`, position: [x - 0.3, 5.8, z],
        scale: [0.6, 0.1, 0.1], color: "#3a3a3a", ...base });
    }
    objects.push({ type: "sphere", name: `${name}_head`, position: [x - 0.5, 5.8, z],
      scale: [0.25, 0.15, 0.25], color: "#ffd060", emissive: "#ffd060", emissiveIntensity: 1.5,
      metalness: 0.2, roughness: 0.3, size: 0.2, group: "furniture",
      anim: { type: "light_pulse", speed: 0.3, amp: 0.2 } });
    return objects;
  },

  async bench(x, z, opts = {}) {
    const name = opts.name || `bench_${x.toFixed(0)}_${z.toFixed(0)}`;
    const objects = [];
    const base = { group: "furniture", metalness: 0.3, roughness: 0.7, color: "#6a4a2a" };
    objects.push({ type: "box", name: `${name}_seat`, position: [x, 0.5, z],
      scale: [1.8, 0.08, 0.5], ...base });
    objects.push({ type: "box", name: `${name}_back`, position: [x, 0.8, z - 0.2],
      scale: [1.8, 0.5, 0.08], ...base });
    return objects;
  },

  async tree(x, z, opts = {}) {
    const h = opts.h || 3;
    const lod = opts.lod ?? 0;
    const name = opts.name || `tree_${x.toFixed(0)}_${z.toFixed(0)}`;
    const objects = [];
    objects.push({ type: "cylinder", name: `${name}_trunk`, position: [x, h / 2, z],
      scale: [0.2, h / 2, 0.2], color: "#5a3a1a", metalness: 0.1, roughness: 0.9, size: [1, 1, 1], group: "vegetation" });
    const crown = "#3a6a2a";
    if (lod === 0) {
      // 3 层球
      objects.push({ type: "sphere", name: `${name}_c1`, position: [x, h + 0.5, z],
        scale: [1.2, 1.2, 1.2], color: crown, metalness: 0, roughness: 1, size: 1.2, group: "vegetation" });
      objects.push({ type: "sphere", name: `${name}_c2`, position: [x + 0.3, h + 1, z + 0.2],
        scale: [0.9, 0.9, 0.9], color: crown, metalness: 0, roughness: 1, size: 0.9, group: "vegetation" });
      objects.push({ type: "sphere", name: `${name}_c3`, position: [x - 0.3, h + 0.8, z - 0.2],
        scale: [0.8, 0.8, 0.8], color: crown, metalness: 0, roughness: 1, size: 0.8, group: "vegetation" });
    } else {
      // LOD1/2: 单球
      objects.push({ type: "sphere", name: `${name}_crown`, position: [x, h + 0.7, z],
        scale: [1.3, 1.3, 1.3], color: crown, metalness: 0, roughness: 1, size: 1.3, group: "vegetation" });
    }
    return objects;
  },

  async fountain(x, z, opts = {}) {
    const name = opts.name || `fountain_${x.toFixed(0)}_${z.toFixed(0)}`;
    const objects = [];
    const base = { group: "park", metalness: 0.3, roughness: 0.8 };
    objects.push({ type: "cylinder", name: `${name}_base`, position: [x, 0.2, z],
      scale: [3, 0.4, 3], color: "#8a8278", ...base, size: [1, 1, 1] });
    objects.push({ type: "cylinder", name: `${name}_water`, position: [x, 0.45, z],
      scale: [2.7, 0.05, 2.7], color: "#3a5a8a", metalness: 0.8, roughness: 0.1,
      opacity: 0.7, transparent: true, size: [1, 1, 1], group: "park" });
    objects.push({ type: "cylinder", name: `${name}_center`, position: [x, 1, z],
      scale: [0.3, 1, 0.3], color: "#8a8278", ...base, size: [1, 1, 1] });
    objects.push({ type: "cylinder", name: `${name}_spray`, position: [x, 2, z],
      scale: [0.05, 1.5, 0.05], color: "#a0c8e0", opacity: 0.5, transparent: true,
      metalness: 0.5, roughness: 0.2, size: [1, 1, 1], group: "park" });
    return objects;
  },

  // ============ v3 扩展：交通系统 ============

  // 汽车（轿车）
  async car(x, z, opts = {}) {
    const color = opts.color || "#c8c8d0";
    const lod = opts.lod ?? 0;
    const name = opts.name || `car_${x.toFixed(0)}_${z.toFixed(0)}`;
    const rot = opts.rotation || 0;
    const objects = [];
    const base = { group: "vehicle", metalness: 0.6, roughness: 0.3 };
    // 车身
    objects.push({ type: "box", name: `${name}_body`, position: [x, 0.4, z],
      rotation: [0, rot, 0], scale: [1.8, 0.5, 0.9], color, ...base });
    // 车顶
    objects.push({ type: "box", name: `${name}_top`, position: [x - 0.1, 0.85, z],
      rotation: [0, rot, 0], scale: [1.0, 0.4, 0.8], color, ...base });
    if (lod === 0) {
      // 4 个轮子
      const wp = [[0.6, 0.4], [0.6, -0.4], [-0.6, 0.4], [-0.6, -0.4]];
      for (let i = 0; i < 4; i++) {
        objects.push({ type: "cylinder", name: `${name}_wheel_${i}`,
          position: [x + wp[i][0] * Math.cos(rot), 0.15, z + wp[i][1] * Math.cos(rot)],
          rotation: [0, 0, Math.PI / 2], scale: [0.15, 0.25, 0.15],
          color: "#1a1a1a", metalness: 0.3, roughness: 0.8, size: [1, 1, 1], group: "vehicle" });
      }
      // 车灯
      objects.push({ type: "sphere", name: `${name}_headlight`, position: [x + 0.9 * Math.cos(rot), 0.4, z],
        scale: [0.08, 0.08, 0.08], color: "#fff8a0", emissive: "#fff8a0", emissiveIntensity: 1.5,
        metalness: 0, roughness: 0.2, size: 0.08, group: "vehicle" });
    }
    return objects;
  },

  // 公交车
  async bus(x, z, opts = {}) {
    const color = opts.color || "#f0a020";
    const lod = opts.lod ?? 0;
    const name = opts.name || `bus_${x.toFixed(0)}_${z.toFixed(0)}`;
    const rot = opts.rotation || 0;
    const objects = [];
    const base = { group: "vehicle", metalness: 0.4, roughness: 0.5 };
    objects.push({ type: "box", name: `${name}_body`, position: [x, 1.2, z],
      rotation: [0, rot, 0], scale: [4, 1.8, 1.0], color, ...base });
    if (lod <= 1) {
      // 窗户条
      for (let i = 0; i < 4; i++) {
        objects.push({ type: "box", name: `${name}_win_${i}`, position: [x - 1.5 + i * 1.0, 1.5, z + 0.51 * Math.cos(rot)],
          scale: [0.7, 0.5, 0.02], color: "#3a5a8a", emissive: "#3a5a8a", emissiveIntensity: 0.2,
          metalness: 0.5, roughness: 0.2, group: "vehicle" });
      }
    }
    if (lod === 0) {
      // 6 个轮子
      for (let i = 0; i < 3; i++) {
        for (let s = -1; s <= 1; s += 2) {
          objects.push({ type: "cylinder", name: `${name}_wheel_${i}_${s}`,
            position: [x - 1.5 + i * 1.5, 0.25, z + s * 0.5], rotation: [0, 0, Math.PI / 2],
            scale: [0.2, 0.3, 0.2], color: "#1a1a1a", metalness: 0.3, roughness: 0.8,
            size: [1, 1, 1], group: "vehicle" });
        }
      }
    }
    return objects;
  },

  // 桥梁
  async bridge(x, z, opts = {}) {
    const len = opts.len || 20;
    const w = opts.w || 8;
    const lod = opts.lod ?? 0;
    const name = opts.name || `bridge_${x.toFixed(0)}_${z.toFixed(0)}`;
    const rot = opts.rotation || 0;
    const objects = [];
    const base = { group: "infrastructure", metalness: 0.5, roughness: 0.6 };
    // 桥面
    objects.push({ type: "box", name: `${name}_deck`, position: [x, 3, z],
      rotation: [0, rot, 0], scale: [len, 0.4, w], color: "#5a5a5a", ...base });
    // 2 个桥墩
    for (let s = -1; s <= 1; s += 2) {
      objects.push({ type: "box", name: `${name}_pier_${s}`, position: [x + s * len / 3, 1.5, z],
        scale: [1.5, 3, w - 1], color: "#787878", ...base });
    }
    if (lod === 0) {
      // 桥栏
      for (let s = -1; s <= 1; s += 2) {
        objects.push({ type: "box", name: `${name}_rail_${s}`, position: [x, 3.4, z + s * (w / 2 - 0.1)],
          scale: [len, 0.6, 0.1], color: "#3a3a3a", ...base });
        // 栏杆柱
        for (let i = 0; i < 5; i++) {
          objects.push({ type: "box", name: `${name}_post_${s}_${i}`,
            position: [x - len / 2 + i * len / 4, 3.7, z + s * (w / 2 - 0.1)],
            scale: [0.1, 1.2, 0.1], color: "#3a3a3a", ...base });
        }
      }
    }
    return objects;
  },

  // 隧道入口
  async tunnel(x, z, opts = {}) {
    const lod = opts.lod ?? 0;
    const name = opts.name || `tunnel_${x.toFixed(0)}_${z.toFixed(0)}`;
    const rot = opts.rotation || 0;
    const objects = [];
    const base = { group: "infrastructure", metalness: 0.4, roughness: 0.7 };
    // 主体（拱形用 box 近似）
    objects.push({ type: "box", name: `${name}_arch`, position: [x, 3, z],
      rotation: [0, rot, 0], scale: [0.6, 6, 8], color: "#5a5a4a", ...base });
    // 隧道洞
    objects.push({ type: "box", name: `${name}_hole`, position: [x, 2.5, z],
      rotation: [0, rot, 0], scale: [0.7, 5, 6], color: "#0a0a0a",
      metalness: 0, roughness: 1, group: "infrastructure" });
    if (lod === 0) {
      // 顶部装饰灯
      objects.push({ type: "sphere", name: `${name}_light`, position: [x - 0.3, 5, z],
        scale: [0.2, 0.2, 0.2], color: "#ffd060", emissive: "#ffd060", emissiveIntensity: 1.5,
        metalness: 0.2, roughness: 0.3, size: 0.2, group: "infrastructure",
        anim: { type: "light_pulse", speed: 0.5, amp: 0.3 } });
    }
    return objects;
  },

  // 停车场
  async parking(x, z, opts = {}) {
    const w = opts.w || 12;
    const d = opts.d || 8;
    const lod = opts.lod ?? 0;
    const name = opts.name || `parking_${x.toFixed(0)}_${z.toFixed(0)}`;
    const objects = [];
    // 沥青地面
    objects.push({ type: "plane", name: `${name}_ground`, position: [x, 0.06, z],
      rotation: [-Math.PI / 2, 0, 0], scale: [w, d, 1], color: "#2a2a2a",
      metalness: 0.2, roughness: 0.9, size: [w, d], group: "infrastructure" });
    if (lod <= 1) {
      // 停车位标线
      const spots = Math.floor(d / 2.5);
      for (let i = 0; i < spots; i++) {
        const sz = z - d / 2 + 1.25 + i * 2.5;
        objects.push({ type: "box", name: `${name}_line_${i}`, position: [x - w / 2 + 0.5, 0.07, sz],
          scale: [0.1, 0.01, 2], color: "#f0f0f0", metalness: 0.3, roughness: 0.5, group: "infrastructure" });
        objects.push({ type: "box", name: `${name}_line_${i}_r`, position: [x + w / 2 - 0.5, 0.07, sz],
          scale: [0.1, 0.01, 2], color: "#f0f0f0", metalness: 0.3, roughness: 0.5, group: "infrastructure" });
      }
    }
    return objects;
  },

  // 公交站
  async busStop(x, z, opts = {}) {
    const lod = opts.lod ?? 0;
    const name = opts.name || `busstop_${x.toFixed(0)}_${z.toFixed(0)}`;
    const objects = [];
    const base = { group: "furniture", metalness: 0.5, roughness: 0.5 };
    // 站台
    objects.push({ type: "box", name: `${name}_platform`, position: [x, 0.15, z],
      scale: [4, 0.3, 1.5], color: "#8a8278", ...base });
    // 顶棚
    objects.push({ type: "box", name: `${name}_roof`, position: [x, 2.5, z],
      scale: [4.2, 0.1, 2.0], color: "#3a5a8a", opacity: 0.6, transparent: true,
      metalness: 0.3, roughness: 0.4, group: "furniture" });
    // 4 根柱子
    for (let i = 0; i < 4; i++) {
      const sx = x - 1.8 + i * 1.2;
      objects.push({ type: "cylinder", name: `${name}_post_${i}`, position: [sx, 1.25, z + 0.6],
        scale: [0.08, 1.25, 0.08], color: "#3a3a3a", ...base, size: [1, 1, 1] });
    }
    if (lod === 0) {
      // 站牌
      objects.push({ type: "box", name: `${name}_sign`, position: [x + 2, 1.8, z],
        scale: [0.05, 0.6, 0.4], color: "#f0a020", emissive: "#f0a020", emissiveIntensity: 0.3,
        metalness: 0.3, roughness: 0.4, group: "furniture" });
    }
    return objects;
  },

  // 地铁入口
  async metroEntrance(x, z, opts = {}) {
    const lod = opts.lod ?? 0;
    const name = opts.name || `metro_${x.toFixed(0)}_${z.toFixed(0)}`;
    const objects = [];
    const base = { group: "infrastructure", metalness: 0.4, roughness: 0.6 };
    // 主体
    objects.push({ type: "box", name: `${name}_body`, position: [x, 1, z],
      scale: [4, 2, 3], color: "#5a6a7a", ...base });
    // 入口洞
    objects.push({ type: "box", name: `${name}_entry`, position: [x, 1, z + 1.51],
      scale: [2.5, 1.6, 0.05], color: "#0a0a0a", metalness: 0, roughness: 1, group: "infrastructure" });
    // M 标志
    objects.push({ type: "torus", name: `${name}_logo`, position: [x, 2.5, z + 1.52],
      scale: [0.4, 0.4, 0.4], color: "#ff5028", emissive: "#ff5028", emissiveIntensity: 1.0,
      metalness: 0.3, roughness: 0.3, size: [0.4, 0.1], group: "infrastructure",
      anim: { type: "light_pulse", speed: 1.0, amp: 0.4 } });
    if (lod === 0) {
      // 顶棚
      objects.push({ type: "box", name: `${name}_canopy`, position: [x, 2.2, z + 0.5],
        scale: [4.5, 0.1, 2.5], color: "#3a5a8a", opacity: 0.5, transparent: true,
        metalness: 0.3, roughness: 0.3, group: "infrastructure" });
    }
    return objects;
  },

  // 交通信号灯（独立组件，更复杂）
  async trafficLight(x, z, opts = {}) {
    const lod = opts.lod ?? 0;
    const name = opts.name || `tl_${x.toFixed(0)}_${z.toFixed(0)}`;
    const objects = [];
    const base = { group: "furniture", metalness: 0.8, roughness: 0.4 };
    // 杆
    objects.push({ type: "cylinder", name: `${name}_pole`, position: [x, 2.5, z],
      scale: [0.08, 2.5, 0.08], color: "#2a2a2a", ...base, size: [1, 1, 1] });
    // 横臂
    objects.push({ type: "box", name: `${name}_arm`, position: [x, 5, z],
      scale: [1.5, 0.08, 0.08], color: "#2a2a2a", ...base });
    // 灯箱
    objects.push({ type: "box", name: `${name}_box`, position: [x + 1.5, 4.5, z],
      scale: [0.2, 0.9, 0.3], color: "#2a2a2a", ...base });
    // 3 个灯
    const colors = [["#ff2828", 1.5], ["#ffd060", 0.5], ["#28ff60", 0.3]];
    for (let i = 0; i < 3; i++) {
      objects.push({ type: "sphere", name: `${name}_l_${i}`, position: [x + 1.6, 4.8 - i * 0.3, z],
        scale: [0.1, 0.1, 0.1], color: colors[i][0], emissive: colors[i][0],
        emissiveIntensity: colors[i][1], metalness: 0, roughness: 0.2, size: 0.1, group: "furniture",
        anim: i === 0 ? { type: "light_pulse", speed: 0.5, amp: 0.8 } : null });
    }
    return objects;
  },

  // ============ v3 扩展：地标建筑 ============

  // 体育场
  async stadium(x, z, opts = {}) {
    const r = opts.r || 20;
    const lod = opts.lod ?? 0;
    const name = opts.name || `stadium_${x.toFixed(0)}_${z.toFixed(0)}`;
    const objects = [];
    const base = { group: "landmark", metalness: 0.3, roughness: 0.6 };
    // 椭圆碗形（用 torus 近似）
    objects.push({ type: "torus", name: `${name}_bowl`, position: [x, 4, z],
      scale: [r * 1.2, r * 1.2, 4], color: "#a8a89a", ...base, size: [r, 4] });
    // 内场草地
    objects.push({ type: "cylinder", name: `${name}_field`, position: [x, 0.1, z],
      scale: [r * 0.9, 0.1, r * 0.6], color: "#3a8a3a", metalness: 0, roughness: 1,
      size: [r * 0.9, 0.1, 1], group: "landmark" });
    if (lod === 0) {
      // 灯柱（4 个角）
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const lx = x + Math.cos(a) * r * 1.3;
        const lz = z + Math.sin(a) * r * 1.3;
        objects.push({ type: "cylinder", name: `${name}_lamp_${i}`, position: [lx, 8, lz],
          scale: [0.2, 8, 0.2], color: "#3a3a3a", metalness: 0.6, roughness: 0.4, size: [1, 1, 1], group: "landmark" });
        objects.push({ type: "box", name: `${name}_lamp_top_${i}`, position: [lx, 16, lz],
          scale: [1, 0.5, 1], color: "#ffe8a0", emissive: "#ffe8a0", emissiveIntensity: 1.5,
          metalness: 0.2, roughness: 0.3, group: "landmark" });
      }
    }
    return objects;
  },

  // 医院
  async hospital(x, z, opts = {}) {
    const h = opts.h || 20;
    const w = opts.w || 15;
    const d = opts.d || 12;
    const lod = opts.lod ?? 0;
    const name = opts.name || `hospital_${x.toFixed(0)}_${z.toFixed(0)}`;
    const objects = [];
    const base = { group: "landmark", metalness: 0.3, roughness: 0.6 };
    objects.push({ type: "box", name: `${name}_body`, position: [x, h / 2, z],
      scale: [w, h, d], color: "#f0f0f0", texture: { type: "noise", color1: "#f0f0f0", color2: "#d0d0d0", scale: 3, repeat: 2 },
      ...base });
    objects.push({ type: "box", name: `${name}_roof`, position: [x, h + 0.1, z],
      scale: [w + 0.2, 0.2, d + 0.2], color: "#3a3a3a", ...base });
    // 红十字
    objects.push({ type: "box", name: `${name}_cross_v`, position: [x, h - 2, z + d / 2 + 0.1],
      scale: [0.2, 1.5, 0.05], color: "#ff2828", emissive: "#ff2828", emissiveIntensity: 0.8,
      metalness: 0.2, roughness: 0.3, group: "landmark" });
    objects.push({ type: "box", name: `${name}_cross_h`, position: [x, h - 2, z + d / 2 + 0.1],
      scale: [1.5, 0.2, 0.05], color: "#ff2828", emissive: "#ff2828", emissiveIntensity: 0.8,
      metalness: 0.2, roughness: 0.3, group: "landmark" });
    if (lod === 0) {
      // 入口
      objects.push({ type: "box", name: `${name}_door`, position: [x, 1.2, z + d / 2 + 0.05],
        scale: [3, 2.4, 0.1], color: "#3a5a8a", opacity: 0.7, transparent: true,
        metalness: 0.5, roughness: 0.2, group: "landmark" });
    }
    return objects;
  },

  // 教堂
  async church(x, z, opts = {}) {
    const lod = opts.lod ?? 0;
    const name = opts.name || `church_${x.toFixed(0)}_${z.toFixed(0)}`;
    const objects = [];
    const base = { group: "landmark", metalness: 0.3, roughness: 0.7 };
    // 主殿
    objects.push({ type: "box", name: `${name}_nave`, position: [x, 4, z],
      scale: [10, 8, 16], color: "#e8e0d0", ...base });
    // 屋顶（坡）
    objects.push({ type: "cone", name: `${name}_roof`, position: [x, 9, z],
      scale: [7, 3, 14], color: "#5a3a2a", metalness: 0.2, roughness: 0.8,
      size: [7, 3], group: "landmark" });
    // 钟楼
    objects.push({ type: "box", name: `${name}_tower`, position: [x, 12, z + 8],
      scale: [3, 24, 3], color: "#e8e0d0", ...base });
    objects.push({ type: "cone", name: `${name}_spire`, position: [x, 25, z + 8],
      scale: [1.5, 5, 1.5], color: "#5a3a2a", metalness: 0.3, roughness: 0.7,
      size: [1.5, 5], group: "landmark" });
    if (lod === 0) {
      // 钟
      objects.push({ type: "torus", name: `${name}_bell`, position: [x, 12, z + 8.51],
        scale: [0.5, 0.5, 0.5], color: "#a87a3a", metalness: 0.7, roughness: 0.4,
        size: [0.5, 0.15], group: "landmark" });
      // 十字架
      objects.push({ type: "box", name: `${name}_cross_v`, position: [x, 28, z + 8],
        scale: [0.1, 1.2, 0.1], color: "#ffd700", emissive: "#ffd700", emissiveIntensity: 0.5,
        metalness: 0.7, roughness: 0.3, group: "landmark" });
      objects.push({ type: "box", name: `${name}_cross_h`, position: [x, 28.2, z + 8],
        scale: [0.6, 0.1, 0.1], color: "#ffd700", emissive: "#ffd700", emissiveIntensity: 0.5,
        metalness: 0.7, roughness: 0.3, group: "landmark" });
    }
    return objects;
  },

  // 商场
  async mall(x, z, opts = {}) {
    const h = opts.h || 12;
    const w = opts.w || 20;
    const d = opts.d || 18;
    const lod = opts.lod ?? 0;
    const name = opts.name || `mall_${x.toFixed(0)}_${z.toFixed(0)}`;
    const objects = [];
    const base = { group: "landmark", metalness: 0.5, roughness: 0.4 };
    objects.push({ type: "box", name: `${name}_body`, position: [x, h / 2, z],
      scale: [w, h, d], color: "#c8d8e8", texture: { type: "checker", color1: "#c8d8e8", color2: "#a8c8d8", scale: 4, repeat: 4 },
      ...base });
    objects.push({ type: "box", name: `${name}_roof`, position: [x, h + 0.1, z],
      scale: [w + 0.2, 0.2, d + 0.2], color: "#3a3a3a", ...base });
    if (lod <= 1) {
      // 玻璃幕墙（4 个面）
      for (let s = 0; s < 4; s++) {
        const isNS = s % 2 === 0;
        const sign = s < 2 ? 1 : -1;
        const px = isNS ? x : x + sign * (w / 2 + 0.05);
        const pz = isNS ? z + sign * (d / 2 + 0.05) : z;
        objects.push({ type: "box", name: `${name}_glass_${s}`, position: [px, h / 2, pz],
          scale: isNS ? [w * 0.9, h * 0.8, 0.05] : [0.05, h * 0.8, d * 0.9],
          color: "#3a8aca", opacity: 0.5, transparent: true,
          emissive: "#3a8aca", emissiveIntensity: 0.3, metalness: 0.5, roughness: 0.1, group: "landmark" });
      }
    }
    if (lod === 0) {
      // 招牌
      objects.push({ type: "box", name: `${name}_sign`, position: [x, h + 1, z + d / 2 + 0.1],
        scale: [3, 0.8, 0.1], color: "#ff2828", emissive: "#ff2828", emissiveIntensity: 1.2,
        metalness: 0.3, roughness: 0.3, group: "landmark",
        anim: { type: "light_pulse", speed: 0.8, amp: 0.5 } });
    }
    return objects;
  },

  // 学校
  async school(x, z, opts = {}) {
    const lod = opts.lod ?? 0;
    const name = opts.name || `school_${x.toFixed(0)}_${z.toFixed(0)}`;
    const objects = [];
    const base = { group: "landmark", metalness: 0.3, roughness: 0.7 };
    // 主楼
    objects.push({ type: "box", name: `${name}_main`, position: [x, 4, z],
      scale: [16, 8, 10], color: "#d8c8a8", ...base });
    objects.push({ type: "box", name: `${name}_roof`, position: [x, 8.1, z],
      scale: [16.2, 0.2, 10.2], color: "#5a3a2a", ...base });
    // 钟楼
    objects.push({ type: "box", name: `${name}_tower`, position: [x, 11, z - 4],
      scale: [2.5, 6, 2.5], color: "#d8c8a8", ...base });
    objects.push({ type: "cone", name: `${name}_tower_roof`, position: [x, 14.5, z - 4],
      scale: [1.8, 2, 1.8], color: "#5a3a2a", metalness: 0.2, roughness: 0.8,
      size: [1.8, 2], group: "landmark" });
    if (lod === 0) {
      // 国旗杆
      objects.push({ type: "cylinder", name: `${name}_flagpole`, position: [x + 7, 5, z + 4],
        scale: [0.05, 5, 0.05], color: "#3a3a3a", metalness: 0.8, roughness: 0.3, size: [1, 1, 1], group: "landmark" });
      objects.push({ type: "box", name: `${name}_flag`, position: [x + 7.5, 8.5, z + 4],
        scale: [1, 0.6, 0.02], color: "#ff2828", emissive: "#ff2828", emissiveIntensity: 0.2,
        metalness: 0.3, roughness: 0.5, group: "landmark" });
    }
    return objects;
  },

  // 警察局
  async policeStation(x, z, opts = {}) {
    const lod = opts.lod ?? 0;
    const name = opts.name || `police_${x.toFixed(0)}_${z.toFixed(0)}`;
    const objects = [];
    const base = { group: "landmark", metalness: 0.4, roughness: 0.5 };
    objects.push({ type: "box", name: `${name}_body`, position: [x, 4, z],
      scale: [12, 8, 10], color: "#3a5a8a", ...base });
    objects.push({ type: "box", name: `${name}_roof`, position: [x, 8.1, z],
      scale: [12.2, 0.2, 10.2], color: "#1a3a5a", ...base });
    // 警徽
    objects.push({ type: "sphere", name: `${name}_badge`, position: [x, 7, z + 5.1],
      scale: [0.5, 0.5, 0.1], color: "#ffd700", emissive: "#ffd700", emissiveIntensity: 0.6,
      metalness: 0.7, roughness: 0.3, size: 0.5, group: "landmark" });
    if (lod === 0) {
      // 警灯
      objects.push({ type: "box", name: `${name}_light`, position: [x, 8.5, z],
        scale: [1, 0.2, 0.5], color: "#3a5a8a", metalness: 0.5, roughness: 0.4, group: "landmark" });
      objects.push({ type: "sphere", name: `${name}_light_r`, position: [x - 0.3, 8.6, z],
        scale: [0.15, 0.15, 0.15], color: "#ff2828", emissive: "#ff2828", emissiveIntensity: 2,
        metalness: 0, roughness: 0.2, size: 0.15, group: "landmark",
        anim: { type: "light_pulse", speed: 2, amp: 1 } });
      objects.push({ type: "sphere", name: `${name}_light_b`, position: [x + 0.3, 8.6, z],
        scale: [0.15, 0.15, 0.15], color: "#2860ff", emissive: "#2860ff", emissiveIntensity: 2,
        metalness: 0, roughness: 0.2, size: 0.15, group: "landmark",
        anim: { type: "light_pulse", speed: 2, amp: 1, phase: Math.PI } });
    }
    return objects;
  },

  // ============ v3 扩展：自然景观 ============

  // 河流（平面 + 流动动画）
  async river(x, z, opts = {}) {
    const len = opts.len || 50;
    const w = opts.w || 8;
    const name = opts.name || `river_${x.toFixed(0)}_${z.toFixed(0)}`;
    const rot = opts.rotation || 0;
    const objects = [];
    objects.push({ type: "plane", name: `${name}_water`, position: [x, 0.04, z],
      rotation: [-Math.PI / 2, 0, rot], scale: [len, w, 1],
      color: "#3a6a9a", opacity: 0.85, transparent: true, metalness: 0.7, roughness: 0.15,
      texture: { type: "noise", color1: "#3a6a9a", color2: "#2a5a8a", scale: 6, repeat: 3 },
      size: [len, w], group: "nature" });
    return objects;
  },

  // 湖泊
  async lake(x, z, opts = {}) {
    const r = opts.r || 12;
    const lod = opts.lod ?? 0;
    const name = opts.name || `lake_${x.toFixed(0)}_${z.toFixed(0)}`;
    const objects = [];
    objects.push({ type: "cylinder", name: `${name}_water`, position: [x, 0.05, z],
      scale: [r, 0.1, r], color: "#3a6a9a", opacity: 0.85, transparent: true,
      metalness: 0.8, roughness: 0.1, size: [r, 0.1, 1], group: "nature" });
    // 沙滩边缘
    objects.push({ type: "torus", name: `${name}_beach`, position: [x, 0.06, z],
      scale: [r, r, 0.2], color: "#c8b888", metalness: 0.1, roughness: 0.9,
      size: [r, 0.2], group: "nature" });
    if (lod === 0) {
      // 荷叶
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        objects.push({ type: "cylinder", name: `${name}_lily_${i}`,
          position: [x + Math.cos(a) * r * 0.5, 0.12, z + Math.sin(a) * r * 0.5],
          scale: [0.5, 0.05, 0.5], color: "#3a8a3a", metalness: 0, roughness: 0.9,
          size: [0.5, 0.05, 1], group: "nature" });
      }
    }
    return objects;
  },

  // 山丘
  async hill(x, z, opts = {}) {
    const r = opts.r || 15;
    const h = opts.h || 8;
    const lod = opts.lod ?? 0;
    const name = opts.name || `hill_${x.toFixed(0)}_${z.toFixed(0)}`;
    const objects = [];
    // 主体
    objects.push({ type: "cone", name: `${name}_body`, position: [x, h / 2, z],
      scale: [r, h, r], color: "#5a6a3a", metalness: 0, roughness: 1,
      texture: { type: "noise", color1: "#5a6a3a", color2: "#3a4a2a", scale: 5, repeat: 2 },
      size: [r, h], group: "nature" });
    if (lod === 0) {
      // 山顶岩石
      objects.push({ type: "dodecahedron", name: `${name}_rock`, position: [x, h - 0.5, z],
        scale: [1.5, 1.5, 1.5], color: "#787878", metalness: 0.2, roughness: 0.9,
        size: 1.5, group: "nature" });
      // 几棵树
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        objects.push({ type: "cylinder", name: `${name}_tree_${i}_trunk`,
          position: [x + Math.cos(a) * r * 0.4, h * 0.5, z + Math.sin(a) * r * 0.4],
          scale: [0.2, 1.5, 0.2], color: "#5a3a1a", metalness: 0.1, roughness: 0.9,
          size: [1, 1, 1], group: "nature" });
        objects.push({ type: "sphere", name: `${name}_tree_${i}_crown`,
          position: [x + Math.cos(a) * r * 0.4, h * 0.5 + 1.5, z + Math.sin(a) * r * 0.4],
          scale: [1, 1, 1], color: "#3a6a2a", metalness: 0, roughness: 1, size: 1, group: "nature" });
      }
    }
    return objects;
  },

  // 灌木丛
  async bush(x, z, opts = {}) {
    const lod = opts.lod ?? 0;
    const name = opts.name || `bush_${x.toFixed(0)}_${z.toFixed(0)}`;
    const objects = [];
    const base = { group: "vegetation", metalness: 0, roughness: 1 };
    if (lod === 0) {
      // 3 个小球组成
      objects.push({ type: "sphere", name: `${name}_c1`, position: [x, 0.5, z],
        scale: [0.6, 0.6, 0.6], color: "#3a6a2a", ...base, size: 0.6 });
      objects.push({ type: "sphere", name: `${name}_c2`, position: [x + 0.4, 0.4, z + 0.2],
        scale: [0.5, 0.5, 0.5], color: "#3a6a2a", ...base, size: 0.5 });
      objects.push({ type: "sphere", name: `${name}_c3`, position: [x - 0.3, 0.45, z - 0.2],
        scale: [0.55, 0.55, 0.55], color: "#2a5a1a", ...base, size: 0.55 });
    } else {
      objects.push({ type: "sphere", name: `${name}_body`, position: [x, 0.5, z],
        scale: [0.8, 0.6, 0.8], color: "#3a6a2a", ...base, size: 0.7 });
    }
    return objects;
  },

  // 花坛
  async flowerBed(x, z, opts = {}) {
    const lod = opts.lod ?? 0;
    const name = opts.name || `flower_${x.toFixed(0)}_${z.toFixed(0)}`;
    const objects = [];
    const base = { group: "vegetation", metalness: 0.1, roughness: 0.9 };
    // 花坛边框
    objects.push({ type: "box", name: `${name}_box`, position: [x, 0.3, z],
      scale: [3, 0.6, 2], color: "#787868", ...base });
    // 土
    objects.push({ type: "box", name: `${name}_soil`, position: [x, 0.4, z],
      scale: [2.8, 0.1, 1.8], color: "#5a3a1a", ...base });
    if (lod === 0) {
      // 花
      const flowerColors = ["#ff5050", "#ffd060", "#ff80c0", "#a060ff"];
      for (let i = 0; i < 8; i++) {
        const fx = x - 1.2 + (i % 4) * 0.8;
        const fz = z + (i < 4 ? -0.4 : 0.4);
        objects.push({ type: "cylinder", name: `${name}_stem_${i}`, position: [fx, 0.7, fz],
          scale: [0.03, 0.3, 0.03], color: "#3a8a3a", metalness: 0, roughness: 1,
          size: [1, 1, 1], group: "vegetation" });
        objects.push({ type: "sphere", name: `${name}_bloom_${i}`, position: [fx, 0.95, fz],
          scale: [0.15, 0.15, 0.15], color: flowerColors[i % 4],
          emissive: flowerColors[i % 4], emissiveIntensity: 0.5,
          metalness: 0, roughness: 0.5, size: 0.15, group: "vegetation" });
      }
    }
    return objects;
  },

  // 交通标志
  async trafficSign(x, z, opts = {}) {
    const lod = opts.lod ?? 0;
    const name = opts.name || `sign_${x.toFixed(0)}_${z.toFixed(0)}`;
    const signColor = opts.color || "#ff5028";
    const objects = [];
    const base = { group: "furniture", metalness: 0.6, roughness: 0.4 };
    // 杆
    objects.push({ type: "cylinder", name: `${name}_pole`, position: [x, 1.5, z],
      scale: [0.05, 1.5, 0.05], color: "#5a5a5a", ...base, size: [1, 1, 1] });
    // 标牌
    objects.push({ type: "box", name: `${name}_plate`, position: [x, 2.8, z],
      scale: [0.6, 0.6, 0.03], color: signColor, emissive: signColor, emissiveIntensity: 0.3,
      ...base });
    if (lod === 0) {
      // 反光条
      objects.push({ type: "box", name: `${name}_strip`, position: [x, 2.8, z + 0.02],
        scale: [0.62, 0.05, 0.01], color: "#f0f0f0", emissive: "#f0f0f0", emissiveIntensity: 0.2,
        metalness: 0.8, roughness: 0.2, group: "furniture" });
    }
    return objects;
  },
};

// 组件库元数据（可保存为 JSON 清单）
export const COMPONENT_CATALOG = {
  buildings: ["skyscraper", "midrise", "lowrise", "house", "factory"],
  furniture: ["streetlamp", "bench", "tree", "fountain", "bush", "flowerBed", "trafficSign"],
  // v3 扩展：交通系统
  transport: ["car", "bus", "bridge", "tunnel", "parking", "busStop", "metroEntrance", "trafficLight"],
  // v3 扩展：地标建筑
  landmarks: ["stadium", "hospital", "church", "mall", "school", "policeStation"],
  // v3 扩展：自然景观
  nature: ["river", "lake", "hill"],
  // 每个组件的 LOD 配置（近 LOD0 全细节 / 中 LOD1 中等 / 远 LOD2 仅主体）
  lodConfig: {
    skyscraper: { near: 50, mid: 150, far: 400 },
    midrise: { near: 40, mid: 120, far: 300 },
    lowrise: { near: 30, mid: 80, far: 200 },
    house: { near: 20, mid: 60, far: 150 },
    factory: { near: 40, mid: 100, far: 250 },
    streetlamp: { near: 15, mid: 40, far: 100 },
    bench: { near: 10, mid: 30, far: 80 },
    tree: { near: 20, mid: 60, far: 150 },
    fountain: { near: 30, mid: 80, far: 200 },
    // 交通
    car: { near: 20, mid: 60, far: 150 },
    bus: { near: 25, mid: 70, far: 180 },
    bridge: { near: 60, mid: 180, far: 500 },
    tunnel: { near: 50, mid: 150, far: 400 },
    parking: { near: 30, mid: 80, far: 200 },
    busStop: { near: 20, mid: 60, far: 150 },
    metroEntrance: { near: 30, mid: 90, far: 220 },
    trafficLight: { near: 20, mid: 60, far: 150 },
    // 地标
    stadium: { near: 80, mid: 200, far: 600 },
    hospital: { near: 50, mid: 140, far: 350 },
    church: { near: 50, mid: 130, far: 320 },
    mall: { near: 60, mid: 160, far: 400 },
    school: { near: 40, mid: 110, far: 280 },
    policeStation: { near: 40, mid: 110, far: 280 },
    // 自然
    river: { near: 0, mid: 0, far: 0 }, // 平面，不分 LOD
    lake: { near: 40, mid: 120, far: 300 },
    hill: { near: 50, mid: 140, far: 400 },
    bush: { near: 15, mid: 40, far: 100 },
    flowerBed: { near: 15, mid: 40, far: 100 },
    trafficSign: { near: 15, mid: 40, far: 100 },
  },
  // v3 新增分组
  groups: ["building", "furniture", "vegetation", "vehicle", "infrastructure", "landmark", "nature", "park", "road", "ground"],
};

// 保存组件为 box 场景文件
export function serializeComponent(name, objects) {
  return { type: "component", name, objects, count: objects.length, timestamp: Date.now() };
}
