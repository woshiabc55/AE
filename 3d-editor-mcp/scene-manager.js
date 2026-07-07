// scene-manager.js
// 场景管理器：维护服务端权威的 3D 场景状态
// 所有操作（来自前端对话 / WebSocket / MCP 工具）都经过这里，再广播给所有客户端

import { randomUUID } from "crypto";

// 支持的几何体类型
const GEOMETRY_TYPES = [
  "box",
  "sphere",
  "cylinder",
  "cone",
  "torus",
  "plane",
  "dodecahedron",
  "icosahedron",
  "octahedron",
  "tetrahedron",
  "torusknot",
];

class SceneManager {
  constructor() {
    /** @type {Map<string, Object>} id -> 物体描述 */
    this.objects = new Map();
    /** @type {Array<(event:Object)=>void>} 订阅者 */
    this.subscribers = [];
    this.history = []; // 操作历史，用于撤销
  }

  // ---- 订阅 / 广播 ----
  subscribe(fn) {
    this.subscribers.push(fn);
    return () => {
      this.subscribers = this.subscribers.filter((f) => f !== fn);
    };
  }

  emit(event) {
    event.timestamp = Date.now();
    this.history.push(event);
    if (this.history.length > 500) this.history.shift();
    for (const fn of this.subscribers) fn(event);
  }

  // ---- 创建物体 ----
  createObject({
    type = "box",
    name,
    position = [0, 0, 0],
    rotation = [0, 0, 0],
    scale = [1, 1, 1],
    color = "#4cc9f0",
    size,
    material = "standard",
    metalness = 0.2,
    roughness = 0.5,
    // v5 扩展 PBR
    emissive = "#000000",
    emissiveIntensity = 0,
    opacity = 1.0,
    transparent = false,
    castShadow = true,
    receiveShadow = true,
    // v5 纹理
    texture = null,
    // v5 分组
    group = null,
    // v5.2 动画
    anim = null,
  } = {}) {
    if (!GEOMETRY_TYPES.includes(type)) {
      throw new Error(`未知几何体类型: ${type}。支持: ${GEOMETRY_TYPES.join(", ")}`);
    }
    const id = randomUUID();
    const obj = {
      id,
      type,
      name: name || `${type}_${this.objects.size + 1}`,
      position,
      rotation,
      scale,
      color,
      size: size || this.defaultSize(type),
      material,
      metalness,
      roughness,
      emissive,
      emissiveIntensity,
      opacity,
      transparent,
      castShadow,
      receiveShadow,
      texture: texture ? this.normalizeTexture(texture) : null,
      group,
      anim: anim ? this.normalizeAnim(anim) : null,
      visible: true,
      createdAt: Date.now(),
    };
    this.objects.set(id, obj);
    this.emit({ action: "create", object: obj });
    return obj;
  }

  // 规范化纹理
  normalizeTexture(t) {
    if (typeof t === "string") {
      return { type: t, color1: "#ffffff", color2: "#000000", scale: 1, repeat: 1, rotation: 0 };
    }
    return {
      type: t.type || "checker",
      color1: t.color1 || "#ffffff",
      color2: t.color2 || "#000000",
      scale: t.scale ?? 1,
      repeat: t.repeat ?? 1,
      rotation: t.rotation ?? 0,
    };
  }

  // v5.2 规范化动画
  normalizeAnim(a) {
    if (typeof a === "string") {
      return { type: a, speed: 1, amp: 1, phase: 0, pivot: null };
    }
    return {
      type: a.type || "light_pulse",
      speed: a.speed ?? 1,
      amp: a.amp ?? 1,
      phase: a.phase ?? 0,
      pivot: Array.isArray(a.pivot) ? a.pivot : null,
    };
  }

  // v5.2 设置动画
  setAnim(idOrName, anim) {
    const obj = this.find(idOrName);
    if (!obj) throw new Error(`物体不存在: ${idOrName}`);
    obj.anim = anim ? this.normalizeAnim(anim) : null;
    this.emit({ action: "update", id: obj.id, after: { ...obj } });
    return obj;
  }

  // v5 保存场景
  saveScene(name) {
    return {
      version: "5.0",
      name: name || "untitled",
      timestamp: Date.now(),
      objects: Array.from(this.objects.values()),
      count: this.objects.size,
    };
  }

  // v5 加载场景
  loadScene(data) {
    if (!data || !Array.isArray(data.objects)) throw new Error("无效的场景数据");
    this.clear();
    for (const obj of data.objects) {
      const newId = randomUUID();
      this.objects.set(newId, { ...obj, id: newId });
    }
    this.emit({ action: "refresh", snapshot: this.snapshot() });
    return this.objects.size;
  }

  defaultSize(type) {
    switch (type) {
      case "box":
        return [1, 1, 1];
      case "sphere":
        return 0.6;
      case "cylinder":
        return [0.5, 0.5, 1];
      case "cone":
        return [0.5, 1];
      case "torus":
        return [0.5, 0.18];
      case "plane":
        return [2, 2];
      case "dodecahedron":
      case "icosahedron":
      case "octahedron":
      case "tetrahedron":
        return 0.7;
      case "torusknot":
        return [0.5, 0.15];
      default:
        return 1;
    }
  }

  // ---- 修改物体 ----
  updateObject(id, updates) {
    const obj = this.objects.get(id);
    if (!obj) throw new Error(`物体不存在: ${id}`);
    const before = { ...obj };
    Object.assign(obj, updates);
    this.emit({ action: "update", id, before, after: { ...obj } });
    return obj;
  }

  // ---- 变换 ----
  translate(id, delta) {
    const obj = this.objects.get(id);
    if (!obj) throw new Error(`物体不存在: ${id}`);
    obj.position = [
      obj.position[0] + (delta[0] || 0),
      obj.position[1] + (delta[1] || 0),
      obj.position[2] + (delta[2] || 0),
    ];
    this.emit({ action: "update", id, after: { ...obj } });
    return obj;
  }

  rotate(id, delta) {
    const obj = this.objects.get(id);
    if (!obj) throw new Error(`物体不存在: ${id}`);
    obj.rotation = [
      obj.rotation[0] + (delta[0] || 0),
      obj.rotation[1] + (delta[1] || 0),
      obj.rotation[2] + (delta[2] || 0),
    ];
    this.emit({ action: "update", id, after: { ...obj } });
    return obj;
  }

  scaleObject(id, factor) {
    const obj = this.objects.get(id);
    if (!obj) throw new Error(`物体不存在: ${id}`);
    if (typeof factor === "number") {
      factor = [factor, factor, factor];
    }
    obj.scale = [
      obj.scale[0] * (factor[0] ?? 1),
      obj.scale[1] * (factor[1] ?? 1),
      obj.scale[2] * (factor[2] ?? 1),
    ];
    this.emit({ action: "update", id, after: { ...obj } });
    return obj;
  }

  setColor(id, color) {
    const obj = this.objects.get(id);
    if (!obj) throw new Error(`物体不存在: ${id}`);
    obj.color = color;
    this.emit({ action: "update", id, after: { ...obj } });
    return obj;
  }

  setVisible(id, visible) {
    const obj = this.objects.get(id);
    if (!obj) throw new Error(`物体不存在: ${id}`);
    obj.visible = visible;
    this.emit({ action: "update", id, after: { ...obj } });
    return obj;
  }

  // ---- 删除 ----
  deleteObject(id) {
    const obj = this.objects.get(id);
    if (!obj) throw new Error(`物体不存在: ${id}`);
    this.objects.delete(id);
    this.emit({ action: "delete", id, name: obj.name });
    return obj;
  }

  // ---- 复制 ----
  duplicate(id, offset = [1.5, 0, 0]) {
    const obj = this.objects.get(id);
    if (!obj) throw new Error(`物体不存在: ${id}`);
    const copy = this.createObject({
      type: obj.type,
      position: [
        obj.position[0] + offset[0],
        obj.position[1] + offset[1],
        obj.position[2] + offset[2],
      ],
      rotation: [...obj.rotation],
      scale: [...obj.scale],
      color: obj.color,
      size: Array.isArray(obj.size) ? [...obj.size] : obj.size,
      material: obj.material,
      metalness: obj.metalness,
      roughness: obj.roughness,
    });
    return copy;
  }

  // ---- 按名称查找 ----
  findByName(name) {
    for (const obj of this.objects.values()) {
      if (obj.name === name) return obj;
    }
    return null;
  }

  find(idOrName) {
    return this.objects.get(idOrName) || this.findByName(idOrName);
  }

  // ---- 清空 ----
  clear() {
    const count = this.objects.size;
    this.objects.clear();
    this.emit({ action: "clear" });
    return count;
  }

  // ---- 快照 ----
  snapshot() {
    return {
      objects: Array.from(this.objects.values()),
      count: this.objects.size,
    };
  }

  // ---- 撤销 ----
  undo() {
    if (this.history.length === 0) return null;
    const event = this.history.pop();
    switch (event.action) {
      case "create":
        this.objects.delete(event.object.id);
        break;
      case "update":
        if (event.before) {
          this.objects.set(event.before.id, event.before);
        }
        break;
      case "delete":
        // 无法完全恢复，跳过
        break;
      case "clear":
        break;
    }
    // 重新广播一个 refresh 事件
    this.emit({ action: "refresh", snapshot: this.snapshot() });
    return event;
  }

  // ---- 批量：创建网格阵列 ----
  createGrid({ type = "box", rows = 3, cols = 3, spacing = 1.5, color } = {}) {
    const created = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const obj = this.createObject({
          type,
          position: [
            (c - (cols - 1) / 2) * spacing,
            0,
            (r - (rows - 1) / 2) * spacing,
          ],
          color: color || this.hslColor((r * cols + c) / (rows * cols)),
        });
        created.push(obj);
      }
    }
    return created;
  }

  hslColor(t) {
    const h = Math.round(t * 360);
    return hslToHex(h, 70, 55);
  }
}

function hslToHex(h, s, l) {
  l /= 100;
  const a = (s * Math.min(l, 1 - l)) / 100;
  const f = (n) => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

export { SceneManager, GEOMETRY_TYPES };
