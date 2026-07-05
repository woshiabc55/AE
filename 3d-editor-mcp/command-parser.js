// command-parser.js
// 自然语言 / 简化指令解析器
// 把用户在对话框里输入的中文/英文自然语言，转换成场景操作序列
// 例如：
//   "创建一个红色的立方体" -> create box color=#ff0000
//   "把球体向右移动2"      -> translate sphere_1 [2,0,0]
//   "删除所有"             -> clear
//   "建一个5x5的球体网格"  -> create_grid sphere 5x5

// 颜色词典（中文 / 英文 -> hex）
const COLOR_MAP = {
  红: "#ff3b30", 红色: "#ff3b30", red: "#ff3b30",
  橙: "#ff9500", 橙色: "#ff9500", orange: "#ff9500",
  黄: "#ffcc00", 黄色: "#ffcc00", yellow: "#ffcc00",
  绿: "#34c759", 绿色: "#34c759", green: "#34c759",
  青: "#5ac8fa", 青色: "#5ac8fa", cyan: "#5ac8fa",
  蓝: "#0a84ff", 蓝色: "#0a84ff", blue: "#0a84ff",
  紫: "#bf5af2", 紫色: "#bf5af2", purple: "#bf5af2",
  粉: "#ff2d55", 粉色: "#ff2d55", pink: "#ff2d55",
  白: "#ffffff", 白色: "#ffffff", white: "#ffffff",
  黑: "#1c1c1e", 黑色: "#1c1c1e", black: "#1c1c1e",
  灰: "#8e8e93", 灰色: "#8e8e93", gray: "#8e8e93", grey: "#8e8e93",
  棕: "#a2845e", 棕色: "#a2845e", brown: "#a2845e",
  金: "#ffd700", 金色: "#ffd700", gold: "#ffd700",
  银: "#c0c0c0", 银色: "#c0c0c0", silver: "#c0c0c0",
  teal: "#14b8a6", mint: "#10b981", lime: "#84cc16",
  coral: "#ff7f50", magenta: "#d946ef", navy: "#1e3a8a",
};

// 几何体同义词
const TYPE_SYNONYMS = {
  立方体: "box", 方块: "box", 正方体: "box", 盒子: "box", cube: "box", box: "box",
  球体: "sphere", 球: "sphere", 圆球: "sphere", sphere: "sphere", ball: "sphere",
  圆柱: "cylinder", 圆柱体: "cylinder", 柱子: "cylinder", cylinder: "cylinder",
  圆锥: "cone", 圆锥体: "cone", 锥体: "cone", cone: "cone",
  圆环: "torus", 环: "torus", 甜甜圈: "torus", torus: "torus", donut: "torus",
  平面: "plane", 地板: "plane", 地面: "plane", plane: "plane",
  十二面体: "dodecahedron", dodecahedron: "dodecahedron",
  二十面体: "icosahedron", icosahedron: "icosahedron",
  八面体: "octahedron", octahedron: "octahedron",
  四面体: "tetrahedron", tetrahedron: "tetrahedron",
  纽结: "torusknot", 扭结: "torusknot", torusknot: "torusknot", knot: "torusknot",
};

// 方向词
const DIR_MAP = {
  左: [-1, 0, 0], 左边: [-1, 0, 0], 左侧: [-1, 0, 0], left: [-1, 0, 0],
  右: [1, 0, 0], 右边: [1, 0, 0], 右侧: [1, 0, 0], right: [1, 0, 0],
  前: [0, 0, -1], 前面: [0, 0, -1], forward: [0, 0, -1], front: [0, 0, -1],
  后: [0, 0, 1], 后面: [0, 0, 1], back: [0, 0, 1], backward: [0, 0, 1],
  上: [0, 1, 0], 上面: [0, 1, 0], up: [0, 1, 0], top: [0, 1, 0],
  下: [0, -1, 0], 下面: [0, -1, 0], down: [0, -1, 0], bottom: [0, -1, 0],
};

function pickColor(text) {
  // 直接 hex
  const hex = text.match(/#[0-9a-fA-F]{3,8}\b/);
  if (hex) return hex[0];
  for (const [word, color] of Object.entries(COLOR_MAP)) {
    if (new RegExp(`\\b${word}\\b|${word}`).test(text)) return color;
  }
  return null;
}

function pickType(text) {
  for (const [word, type] of Object.entries(TYPE_SYNONYMS)) {
    if (text.includes(word)) return type;
  }
  return null;
}

function pickNumber(text, pattern) {
  const m = text.match(pattern);
  return m ? parseFloat(m[1]) : null;
}

function pickVec3(text) {
  // 匹配 "1,2,3" 或 "1 2 3" 或 "[1,2,3]"
  const m = text.match(/\[?\s*(-?\d+\.?\d*)\s*[,，\s]\s*(-?\d+\.?\d*)\s*[,，\s]\s*(-?\d+\.?\d*)\s*\]?/);
  if (m) return [parseFloat(m[1]), parseFloat(m[2]), parseFloat(m[3])];
  return null;
}

function pickDirection(text) {
  for (const [word, dir] of Object.entries(DIR_MAP)) {
    if (text.includes(word)) return dir;
  }
  return null;
}

// 查找目标物体：优先名称，否则最后一个物体
function resolveTarget(scene, text) {
  // 尝试匹配 "叫xxx的" / 名称
  const nameMatch = text.match(/(?:叫|名为|名字|name[=: ])\s*["']?([\w\u4e00-\u9fa5_]+)["']?/i);
  if (nameMatch) {
    const obj = scene.findByName(nameMatch[1]);
    if (obj) return obj;
  }
  // 类型词作为目标："把球体..." -> 找类型为 sphere 的
  const type = pickType(text);
  if (type) {
    for (const obj of scene.objects.values()) {
      if (obj.type === type) return obj;
    }
  }
  // 默认最后一个创建的
  const all = Array.from(scene.objects.values());
  return all[all.length - 1] || null;
}

/**
 * 解析自然语言指令，返回 { actions: [], reply: string }
 * actions 是要应用到 scene 的操作数组
 */
export function parseCommand(text, scene) {
  const input = text.trim();
  const lower = input.toLowerCase();
  const actions = [];
  let reply = "";

  // ---- 清空 ----
  if (/清空|清除所有|删除所有|clear all|reset scene|重置场景/.test(lower)) {
    const n = scene.clear();
    return { actions: [], reply: `已清空场景，删除了 ${n} 个物体`, ok: true };
  }

  // ---- 撤销 ----
  if (/撤销|undo|回退/.test(lower)) {
    const ev = scene.undo();
    return {
      actions: [],
      reply: ev ? `已撤销上一步操作（${ev.action}）` : "没有可撤销的操作",
      ok: true,
    };
  }

  // ---- 列出 ----
  if (/列出|列表|list|有哪些|查看.*场景|场景.*物体/.test(lower) && !/创建|建|添加|画|生成/.test(lower)) {
    const snap = scene.snapshot();
    if (snap.count === 0) return { actions: [], reply: "场景当前为空", ok: true };
    const lines = snap.objects.map(
      (o) => `• ${o.name}（${o.type}）位于 ${JSON.stringify(o.position)}，颜色 ${o.color}`
    );
    return { actions: [], reply: `场景中有 ${snap.count} 个物体：\n${lines.join("\n")}`, ok: true };
  }

  // ---- 网格阵列 ----
  if (/网格|阵列|grid|排列/.test(lower) && (pickType(lower) || /box|球|立方/.test(lower))) {
    const type = pickType(lower) || "box";
    const sizeMatch = lower.match(/(\d+)\s*[x×*]\s*(\d+)/);
    const rows = sizeMatch ? parseInt(sizeMatch[1]) : (pickNumber(lower, /(\d+)\s*行/) ?? 3);
    const cols = sizeMatch ? parseInt(sizeMatch[2]) : (pickNumber(lower, /(\d+)\s*列/) ?? 3);
    const spacing = pickNumber(lower, /间距\s*(\d+\.?\d*)/) ?? 1.5;
    const color = pickColor(lower);
    const created = scene.createGrid({ type, rows, cols, spacing, color });
    return {
      actions: [{ op: "create_grid", count: created.length }],
      reply: `已创建 ${rows}×${cols} 的 ${type} 网格阵列，共 ${created.length} 个物体`,
      ok: true,
    };
  }

  // ---- 创建物体 ----
  if (/创建|建|添加|生成|画|放|new|create|add|make/.test(lower) || pickType(lower)) {
    const type = pickType(lower);
    if (type) {
      const color = pickColor(lower) || "#4cc9f0";
      const pos = pickVec3(lower) ||
        (() => {
          const dir = pickDirection(lower);
          const dist = pickNumber(lower, /(?:向|往|to)\s*\S*\s*(\d+\.?\d*)/) ?? 0;
          return dir ? [dir[0] * dist, dir[1] * dist, dir[2] * dist] : [0, 0, 0];
        })();
      // 名称
      const nameMatch = lower.match(/(?:叫|名为|名字|name)\s*["']?([\w\u4e00-\u9fa5_]+)["']?/);
      const material = /线框|wireframe/.test(lower) ? "wireframe" : /基础|basic/.test(lower) ? "basic" : "standard";

      const obj = scene.createObject({
        type,
        position: pos,
        color,
        name: nameMatch ? nameMatch[1] : undefined,
        material,
      });
      return {
        actions: [{ op: "create", id: obj.id }],
        reply: `已创建${colorName(color)}${typeName(type)}「${obj.name}」${
          pos.some((v) => v !== 0) ? `，位置 ${JSON.stringify(pos)}` : ""
        }`,
        ok: true,
      };
    }
  }

  // ---- 移动 ----
  if (/移动|平移|move|translate|挪/.test(lower)) {
    const target = resolveTarget(scene, lower);
    if (!target) return { actions: [], reply: "场景中没有可移动的物体", ok: false };
    let delta = pickVec3(lower);
    if (!delta) {
      const dir = pickDirection(lower);
      const dist = pickNumber(lower, /(?:\d+\.?\d*)/) ?? 1;
      delta = dir ? [dir[0] * dist, dir[1] * dist, dir[2] * dist] : [0, 0, 0];
    }
    scene.translate(target.id, delta);
    return {
      actions: [{ op: "translate", id: target.id, delta }],
      reply: `已将「${target.name}」移动 ${JSON.stringify(delta)}，当前位置 ${JSON.stringify(target.position)}`,
      ok: true,
    };
  }

  // ---- 旋转 ----
  if (/旋转|转动|rotate|rotation/.test(lower)) {
    const target = resolveTarget(scene, lower);
    if (!target) return { actions: [], reply: "场景中没有可旋转的物体", ok: false };
    let rot = pickVec3(lower);
    if (!rot) {
      const deg = pickNumber(lower, /(\d+\.?\d*)\s*(?:度|°|deg)/);
      const rad = deg ? (deg * Math.PI) / 180 : 0.5;
      const axis = /x轴|x/.test(lower) ? [rad, 0, 0] :
                   /y轴|y/.test(lower) ? [0, rad, 0] :
                   /z轴|z/.test(lower) ? [0, 0, rad] : [0, rad, 0];
      rot = axis;
    } else {
      rot = rot.map((d) => (Math.abs(d) > Math.PI * 2 ? (d * Math.PI) / 180 : d));
    }
    scene.rotate(target.id, rot);
    return {
      actions: [{ op: "rotate", id: target.id, rotation: rot }],
      reply: `已旋转「${target.name}」`,
      ok: true,
    };
  }

  // ---- 缩放 ----
  if (/缩放|放大|缩小|scale|resize/.test(lower)) {
    const target = resolveTarget(scene, lower);
    if (!target) return { actions: [], reply: "场景中没有可缩放的物体", ok: false };
    let factor = pickVec3(lower);
    if (/放大|变大|bigger|larger/.test(lower)) factor = factor || 1.5;
    else if (/缩小|变小|smaller/.test(lower)) factor = factor || 0.6;
    else factor = factor || pickNumber(lower, /(\d+\.?\d*)/) || 1.5;
    scene.scaleObject(target.id, factor);
    return {
      actions: [{ op: "scale", id: target.id, factor }],
      reply: `已缩放「${target.name}」x${typeof factor === "number" ? factor : JSON.stringify(factor)}`,
      ok: true,
    };
  }

  // ---- 改颜色 ----
  if (/颜色|改色|color|染|涂|漆/.test(lower) || (pickColor(lower) && /变|改|set/.test(lower))) {
    const color = pickColor(lower);
    const target = resolveTarget(scene, lower);
    if (color && target) {
      scene.setColor(target.id, color);
      return {
        actions: [{ op: "color", id: target.id, color }],
        reply: `已将「${target.name}」颜色改为 ${color}`,
        ok: true,
      };
    }
  }

  // ---- 删除 ----
  if (/删除|删掉|移除|delete|remove|去掉/.test(lower)) {
    const target = resolveTarget(scene, lower);
    if (!target) return { actions: [], reply: "场景中没有可删除的物体", ok: false };
    scene.deleteObject(target.id);
    return {
      actions: [{ op: "delete", id: target.id }],
      reply: `已删除「${target.name}」`,
      ok: true,
    };
  }

  // ---- 复制 ----
  if (/复制|拷贝|duplicate|copy|克隆|clone/.test(lower)) {
    const target = resolveTarget(scene, lower);
    if (!target) return { actions: [], reply: "场景中没有可复制的物体", ok: false };
    const offset = pickVec3(lower) || [1.5, 0, 0];
    const copy = scene.duplicate(target.id, offset);
    return {
      actions: [{ op: "duplicate", id: copy.id }],
      reply: `已复制「${target.name}」为新物体「${copy.name}」`,
      ok: true,
    };
  }

  // ---- 环境 ----
  if (/背景|background|环境光|ambient|灯光|light/.test(lower)) {
    const env = {};
    const bg = pickColor(lower);
    if (bg && /背景/.test(lower)) env.background = bg;
    const amb = pickNumber(lower, /环境光\s*(\d+\.?\d*)/);
    if (amb !== null) env.ambient = amb;
    const sun = pickNumber(lower, /(?:主光|太阳光|sun|灯光)\s*(\d+\.?\d*)/);
    if (sun !== null) env.sun = sun;
    scene.emit({ action: "environment", ...env });
    return { actions: [{ op: "environment", ...env }], reply: `已更新环境: ${JSON.stringify(env)}`, ok: true };
  }

  // ---- 帮助 ----
  if (/帮助|help|怎么用|指令|命令/.test(lower)) {
    return {
      actions: [],
      ok: true,
      reply:
        "你可以用自然语言指挥我建模，例如：\n" +
        "• 创建一个红色的立方体\n" +
        "• 添加一个金色的球体在 2,1,0\n" +
        "• 把球体向右移动 3\n" +
        "• 旋转立方体 45 度\n" +
        "• 放大球体\n" +
        "• 把最后一个物体染成紫色\n" +
        "• 复制球体\n" +
        "• 创建一个 5x5 的球体网格\n" +
        "• 删除立方体\n" +
        "• 清空场景 / 撤销\n" +
        "• 列出所有物体",
    };
  }

  return {
    actions: [],
    ok: false,
    reply:
      "我没有完全理解这条指令。试试「创建一个蓝色的球体」「把立方体向左移动2」或输入「帮助」查看更多用法。",
  };
}

function colorName(hex) {
  for (const [word, color] of Object.entries(COLOR_MAP)) {
    if (color.toLowerCase() === hex.toLowerCase()) return `${word}的`;
  }
  return `${hex}的`;
}
function typeName(type) {
  const map = {
    box: "立方体", sphere: "球体", cylinder: "圆柱体", cone: "圆锥体",
    torus: "圆环", plane: "平面", dodecahedron: "十二面体",
    icosahedron: "二十面体", octahedron: "八面体", tetrahedron: "四面体",
    torusknot: "纽结",
  };
  return map[type] || type;
}
