// AI 工具集 —— AI 与画布之间的"沟通桥梁"
// AI 通过 JSON 动作调用这些工具来操作画布服务

import { useArtworkStore } from "@/store/useArtworkStore";
import { useToolStore } from "@/store/useToolStore";
import { useUIStore } from "@/store/useUIStore";
import { generateThumbnail } from "@/engine/renderer";
import { saveArtwork } from "@/db/artworkRepo";
import { cellKey, mirrorX } from "@/engine/gridUtils";
import { generateImageUrl } from "./client";
import { imageToPixels } from "./imageToPixels";
import { PRESETS, listPresetNames } from "./presets";

export interface AIAction {
  tool: string;
  args: Record<string, unknown>;
}

export interface ActionResult {
  ok: boolean;
  message: string;
  /** 简短标签，用于 UI 展示已执行动作 */
  label: string;
}

/** 工具定义（用于系统提示词） */
export interface ToolDef {
  name: string;
  description: string;
  params: string;
}

export const TOOL_DEFS: ToolDef[] = [
  {
    name: "set_color",
    description: "设置当前绘制颜色（hex 格式，如 #ff6b35）。后续绘制都会用此颜色。",
    params: '{"color": "#ff6b35"}',
  },
  {
    name: "set_brush_size",
    description: "设置画笔大小（1~4）。",
    params: '{"size": 2}',
  },
  {
    name: "toggle_mirror",
    description: "开关半面镜像绘制（开启后只画左半，右半自动对称）。",
    params: "{}",
  },
  {
    name: "set_grid_size",
    description: "切换拼豆网格尺寸（16/24/32/48），会清空画布。",
    params: '{"size": 32}',
  },
  {
    name: "switch_mode",
    description: "切换工作模式：draw=绘制, rig=骨架, animate=动画。",
    params: '{"mode": "draw"}',
  },
  {
    name: "clear_canvas",
    description: "清空画布所有拼豆。",
    params: "{}",
  },
  {
    name: "new_artwork",
    description: "新建作品（会清空当前画布、骨架、动画）。",
    params: "{}",
  },
  {
    name: "set_name",
    description: "修改作品名称。",
    params: '{"name": "我的作品"}',
  },
  {
    name: "save_artwork",
    description: "保存当前作品到浏览器数据库。",
    params: "{}",
  },
  {
    name: "fill_background",
    description: "用指定颜色填满整个画布。",
    params: '{"color": "#ffd23f"}',
  },
  {
    name: "fill_rect",
    description: "在画布上画一个实心矩形。x,y 为左上角网格坐标，w,h 为宽高。坐标从 0 开始。",
    params: '{"x": 5, "y": 5, "w": 10, "h": 8, "color": "#e63946"}',
  },
  {
    name: "fill_circle",
    description: "画一个实心圆。cx,cy 为圆心网格坐标，r 为半径。",
    params: '{"cx": 16, "cy": 16, "r": 8, "color": "#4ecdc4"}',
  },
  {
    name: "draw_line",
    description: "画一条直线（Bresenham 算法）。",
    params: '{"x1": 0, "y1": 0, "x2": 31, "y2": 31, "color": "#ffffff"}',
  },
  {
    name: "draw_preset",
    description:
      "绘制内置预设图案并居中放置。可选预设：" +
      listPresetNames().join(", ") +
      "（heart=爱心, star=五角星, smiley=笑脸, flower=花朵, sword=宝剑, mushroom=蘑菇, ghost=幽灵, face=人脸）。",
    params: '{"preset": "heart"}',
  },
  {
    name: "generate_art",
    description:
      "用 AI 图像生成模型，根据文字描述生成一张像素拼豆图，并自动量化为拼豆色卡填入画布。这是最强大的创作工具，可生成角色、动物、物品等。建议描述简洁具体。",
    params: '{"prompt": "一只可爱的橙色小猫像素图", "mirror": false}',
  },
];

/** 获取当前画布状态摘要，供 AI 了解上下文 */
export function getCanvasSummary(): string {
  const a = useArtworkStore.getState();
  const t = useToolStore.getState();
  const u = useUIStore.getState();
  const filledCount = Object.keys(a.pixels).length;
  const modeLabel =
    u.mode === "draw" ? "绘制" : u.mode === "rig" ? "骨架" : "动画";
  return [
    `当前模式: ${modeLabel}`,
    `网格尺寸: ${a.gridSize}×${a.gridSize}`,
    `已填格子: ${filledCount}`,
    `当前颜色: ${t.color}`,
    `笔刷大小: ${t.brushSize}`,
    `半面镜像: ${t.mirror ? "开" : "关"}`,
    `作品名: ${a.name}`,
    `关节/骨骼/关键帧: ${a.skeleton.joints.length}/${a.skeleton.bones.length}/${a.keyframes.length}`,
    `未保存: ${a.dirty ? "是" : "否"}`,
  ].join(" | ");
}

// ===== 几何绘制工具（返回 Record<string,string> 像素批次） =====

function bresenham(
  x1: number, y1: number, x2: number, y2: number, color: string,
): Record<string, string> {
  const out: Record<string, string> = {};
  const dx = Math.abs(x2 - x1);
  const dy = -Math.abs(y2 - y1);
  const sx = x1 < x2 ? 1 : -1;
  const sy = y1 < y2 ? 1 : -1;
  let err = dx + dy;
  let x = x1, y = y1;
  while (true) {
    out[cellKey(x, y)] = color;
    if (x === x2 && y === y2) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x += sx; }
    if (e2 <= dx) { err += dx; y += sy; }
  }
  return out;
}

function rectCells(
  x: number, y: number, w: number, h: number, color: string, gridSize: number,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (let dy = 0; dy < h; dy++) {
    for (let dx = 0; dx < w; dx++) {
      const cx = x + dx;
      const cy = y + dy;
      if (cx < 0 || cx >= gridSize || cy < 0 || cy >= gridSize) continue;
      out[cellKey(cx, cy)] = color;
    }
  }
  return out;
}

function circleCells(
  cx: number, cy: number, r: number, color: string, gridSize: number,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
    for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
      if (x < 0 || x >= gridSize || y < 0 || y >= gridSize) continue;
      const d = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2);
      if (d <= r) out[cellKey(x, y)] = color;
    }
  }
  return out;
}

/** 应用镜像：为每个格子生成对称格 */
function applyMirror(
  cells: Record<string, string>, gridSize: number,
): Record<string, string> {
  const out: Record<string, string> = { ...cells };
  for (const key in cells) {
    const [x, y] = key.split(",").map(Number);
    out[cellKey(mirrorX(x, gridSize), y)] = cells[key];
  }
  return out;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function isHexColor(s: string): boolean {
  return /^#([0-9a-fA-F]{6})$/.test(s);
}

/** 执行单个 AI 动作 */
export async function executeAction(action: AIAction): Promise<ActionResult> {
  const { tool, args } = action;
  const artwork = useArtworkStore.getState();
  const toolSt = useToolStore.getState();
  const gridSize = artwork.gridSize;
  const mirror = toolSt.mirror;

  try {
    switch (tool) {
      case "set_color": {
        const color = String(args.color ?? "").toLowerCase();
        if (!isHexColor(color)) return fail("颜色格式错误，需 #rrggbb");
        useToolStore.getState().setColor(color);
        return ok(`已设置颜色 ${color}`, `设色 ${color}`);
      }
      case "set_brush_size": {
        const size = clamp(Number(args.size) || 1, 1, 4);
        useToolStore.getState().setBrushSize(size);
        return ok(`笔刷大小 ${size}px`, `笔刷 ${size}px`);
      }
      case "toggle_mirror": {
        useToolStore.getState().toggleMirror();
        const isOn = useToolStore.getState().mirror;
        return ok(`半面镜像已${isOn ? "开启" : "关闭"}`, `镜像 ${isOn ? "开" : "关"}`);
      }
      case "set_grid_size": {
        const size = Number(args.size);
        if (![16, 24, 32, 48].includes(size))
          return fail("网格尺寸仅支持 16/24/32/48");
        useArtworkStore.getState().setGridSize(size);
        return ok(`网格切换为 ${size}×${size}`, `网格 ${size}`);
      }
      case "switch_mode": {
        const mode = String(args.mode);
        if (!["draw", "rig", "animate"].includes(mode))
          return fail("模式仅支持 draw/rig/animate");
        useUIStore.getState().setMode(mode as "draw" | "rig" | "animate");
        const label = mode === "draw" ? "绘制" : mode === "rig" ? "骨架" : "动画";
        return ok(`切换到${label}模式`, `模式 ${label}`);
      }
      case "clear_canvas": {
        useArtworkStore.getState().clearGrid();
        return ok("画布已清空", "清空画布");
      }
      case "new_artwork": {
        useArtworkStore.getState().newArtwork();
        return ok("已新建作品", "新建作品");
      }
      case "set_name": {
        const name = String(args.name ?? "").slice(0, 40);
        if (!name) return fail("名称不能为空");
        useArtworkStore.getState().setName(name);
        return ok(`作品已命名「${name}」`, `命名 ${name}`);
      }
      case "save_artwork": {
        const st = useArtworkStore.getState();
        const thumbnail = generateThumbnail(st.pixels, st.gridSize, 160);
        const record = st.toRecord(thumbnail);
        await saveArtwork(record);
        st.markSaved();
        return ok("作品已保存到数据库", "已保存");
      }
      case "fill_background": {
        const color = String(args.color ?? "").toLowerCase();
        if (!isHexColor(color)) return fail("颜色格式错误");
        const cells: Record<string, string> = {};
        for (let y = 0; y < gridSize; y++)
          for (let x = 0; x < gridSize; x++) cells[cellKey(x, y)] = color;
        useArtworkStore.getState().replacePixels(cells);
        return ok(`画布已填满 ${color}`, "填充背景");
      }
      case "fill_rect": {
        const color = String(args.color ?? toolSt.color).toLowerCase();
        if (!isHexColor(color)) return fail("颜色格式错误");
        const x = Math.round(Number(args.x));
        const y = Math.round(Number(args.y));
        const w = Math.round(Number(args.w));
        const h = Math.round(Number(args.h));
        let cells = rectCells(x, y, w, h, color, gridSize);
        if (mirror) cells = applyMirror(cells, gridSize);
        useArtworkStore.getState().mergePixels(cells);
        return ok(`绘制矩形 (${x},${y}) ${w}×${h}`, "画矩形");
      }
      case "fill_circle": {
        const color = String(args.color ?? toolSt.color).toLowerCase();
        if (!isHexColor(color)) return fail("颜色格式错误");
        const cx = Number(args.cx);
        const cy = Number(args.cy);
        const r = Math.max(0, Number(args.r));
        let cells = circleCells(cx, cy, r, color, gridSize);
        if (mirror) cells = applyMirror(cells, gridSize);
        useArtworkStore.getState().mergePixels(cells);
        return ok(`绘制圆 心(${cx},${cy}) r=${r}`, "画圆");
      }
      case "draw_line": {
        const color = String(args.color ?? toolSt.color).toLowerCase();
        if (!isHexColor(color)) return fail("颜色格式错误");
        const x1 = Math.round(Number(args.x1));
        const y1 = Math.round(Number(args.y1));
        const x2 = Math.round(Number(args.x2));
        const y2 = Math.round(Number(args.y2));
        let cells = bresenham(x1, y1, x2, y2, color);
        if (mirror) cells = applyMirror(cells, gridSize);
        useArtworkStore.getState().mergePixels(cells);
        return ok(`绘制直线 (${x1},${y1})→(${x2},${y2})`, "画线");
      }
      case "draw_preset": {
        const presetName = String(args.preset ?? "").toLowerCase();
        const preset = PRESETS[presetName];
        if (!preset) return fail(`无此预设，可选：${listPresetNames().join(", ")}`);
        const cells: Record<string, string> = {};
        // 居中放置：把 0~1 比例坐标映射到网格
        const offset = Math.floor(gridSize * 0.15);
        const span = gridSize - offset * 2;
        for (const p of preset.points) {
          const x = offset + Math.round(p.x * span);
          const y = offset + Math.round(p.y * span);
          if (x >= 0 && x < gridSize && y >= 0 && y < gridSize)
            cells[cellKey(x, y)] = p.color;
        }
        let merged = cells;
        if (mirror) merged = applyMirror(merged, gridSize);
        useArtworkStore.getState().mergePixels(merged);
        return ok(`已绘制「${preset.name}」`, `预设·${preset.name}`);
      }
      case "generate_art": {
        const prompt = String(args.prompt ?? "").trim();
        if (!prompt) return fail("生成描述不能为空");
        const useMirror = Boolean(args.mirror ?? mirror);
        const fullPrompt = `pixel art sprite, ${prompt}, centered, simple, clean pixelated, plain dark background, video game icon, 8bit`;
        const url = generateImageUrl(fullPrompt, {
          width: gridSize * 16,
          height: gridSize * 16,
          seed: Math.floor(Math.random() * 1e6),
        });
        const cells = await imageToPixels(url, gridSize, {
          bgThreshold: 30,
          mirror: useMirror,
        });
        const count = Object.keys(cells).length;
        if (count === 0) return fail("生成的图像为空，请换个描述试试");
        useArtworkStore.getState().replacePixels(cells);
        return ok(`AI 生成完成，共 ${count} 个拼豆`, `AI生成·${count}豆`);
      }
      default:
        return fail(`未知工具：${tool}`);
    }
  } catch (err) {
    return fail((err as Error).message || "执行失败");
  }
}

function ok(message: string, label: string): ActionResult {
  return { ok: true, message, label };
}
function fail(message: string): ActionResult {
  return { ok: false, message, label: "失败" };
}
