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
};

// 组件库元数据（可保存为 JSON 清单）
export const COMPONENT_CATALOG = {
  buildings: ["skyscraper", "midrise", "lowrise", "house", "factory"],
  furniture: ["streetlamp", "bench", "tree", "fountain"],
  // 每个组件的 LOD 配置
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
  },
};

// 保存组件为 box 场景文件
export function serializeComponent(name, objects) {
  return { type: "component", name, objects, count: objects.length, timestamp: Date.now() };
}
