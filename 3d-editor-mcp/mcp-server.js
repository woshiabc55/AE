// mcp-server.js
// MCP 服务器：通过 Model Context Protocol 向 AI 暴露 3D 建模工具
// AI 可以调用这些工具在场景中自主建模

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

// 简易 zod 兼容：如果 zod 未安装，使用内联极简 schema
let z3;
try {
  z3 = z;
} catch {
  z3 = makeMiniZ();
}

function makeMiniZ() {
  const wrap = (parse) => ({ _parse: parse, parse });
  const any = () => wrap((v) => v);
  const num = () =>
    wrap((v) => {
      const n = Number(v);
      if (Number.isNaN(n)) throw new Error("需要数字");
      return n;
    });
  const str = () =>
    wrap((v) => {
      if (v === undefined || v === null) return undefined;
      return String(v);
    });
  const bool = () => wrap((v) => Boolean(v));
  const arr = () => wrap((v) => (Array.isArray(v) ? v : [v]));
  const obj = (shape) =>
    wrap((v) => {
      const out = {};
      for (const [k, schema] of Object.entries(shape)) {
        out[k] = schema._parse(v?.[k]);
      }
      return out;
    });
  const numArr3 = () =>
    wrap((v) => {
      if (typeof v === "number") return [v, v, v];
      if (Array.isArray(v)) return v.map(Number);
      if (typeof v === "string")
        return v.split(",").map((s) => Number(s.trim()));
      return [0, 0, 0];
    });
  return {
    number: () => Object.assign(num(), { optional: () => num() }),
    string: () =>
      Object.assign(str(), { optional: () => str(), describe: () => str() }),
    boolean: () => Object.assign(bool(), { optional: () => bool() }),
    array: () => Object.assign(arr(), { optional: () => arr() }),
    object: (shape) => obj(shape),
    tuple: () => numArr3(),
    enum: () => str(),
  };
}

const Vec3Schema = z3
  .array(z3.number())
  .length(3)
  .or(z3.string())
  .or(z3.number())
  .optional()
  .describe("三维向量 [x, y, z]，或 '1,2,3' 字符串");

export function createMcpServer(scene) {
  const server = new McpServer({
    name: "3d-editor-mcp",
    version: "1.0.0",
  });

  // ===== 工具：创建几何体 =====
  server.tool(
    "create_object",
    "在 3D 场景中创建一个几何体。支持 box/sphere/cylinder/cone/torus/plane/dodecahedron/icosahedron/octahedron/tetrahedron/torusknot",
    {
      type: z3
        .string()
        .describe("几何体类型: box, sphere, cylinder, cone, torus, plane 等"),
      name: z3.string().optional().describe("物体名称（可选）"),
      position: Vec3Schema,
      rotation: Vec3Schema,
      scale: Vec3Schema,
      color: z3
        .string()
        .optional()
        .describe("十六进制颜色，如 #ff8800 或 red"),
      material: z3
        .string()
        .optional()
        .describe("材质: standard(默认), wireframe, basic"),
      metalness: z3.number().optional(),
      roughness: z3.number().optional(),
    },
    async (args) => {
      try {
        const obj = scene.createObject({
          type: args.type,
          name: args.name,
          position: parseVec3(args.position, [0, 0, 0]),
          rotation: parseVec3(args.rotation, [0, 0, 0]),
          scale: parseVec3(args.scale, [1, 1, 1]),
          color: args.color || "#4cc9f0",
          material: args.material || "standard",
          metalness: args.metalness ?? 0.2,
          roughness: args.roughness ?? 0.5,
        });
        return {
          content: [
            {
              type: "text",
              text: `已创建 ${obj.type} 物体「${obj.name}」(id=${obj.id})，位置 ${JSON.stringify(
                obj.position
              )}，颜色 ${obj.color}`,
            },
          ],
        };
      } catch (e) {
        return { content: [{ type: "text", text: `错误: ${e.message}` }], isError: true };
      }
    }
  );

  // ===== 工具：移动物体 =====
  server.tool(
    "translate_object",
    "平移物体（相对位移）。target 为物体 id 或名称",
    {
      target: z3.string().describe("物体 id 或名称"),
      delta: Vec3Schema.describe("位移 [dx, dy, dz]"),
    },
    async (args) => {
      const obj = scene.find(args.target);
      if (!obj) return error(`找不到物体: ${args.target}`);
      scene.translate(obj.id, parseVec3(args.delta, [0, 0, 0]));
      return ok(`已移动「${obj.name}」到 ${JSON.stringify(obj.position)}`);
    }
  );

  // ===== 工具：旋转物体 =====
  server.tool(
    "rotate_object",
    "旋转物体（弧度，相对）。target 为物体 id 或名称",
    {
      target: z3.string(),
      rotation: Vec3Schema.describe("旋转增量 [rx, ry, rz] 弧度"),
    },
    async (args) => {
      const obj = scene.find(args.target);
      if (!obj) return error(`找不到物体: ${args.target}`);
      scene.rotate(obj.id, parseVec3(args.rotation, [0, 0, 0]));
      return ok(`已旋转「${obj.name}」，当前旋转 ${JSON.stringify(obj.rotation)}`);
    }
  );

  // ===== 工具：缩放物体 =====
  server.tool(
    "scale_object",
    "缩放物体（相对倍数）。target 为物体 id 或名称。factor 为数字表示等比缩放",
    {
      target: z3.string(),
      factor: Vec3Schema.describe("缩放倍数，数字或 [sx,sy,sz]"),
    },
    async (args) => {
      const obj = scene.find(args.target);
      if (!obj) return error(`找不到物体: ${args.target}`);
      const f = args.factor;
      scene.scaleObject(obj.id, typeof f === "number" ? f : parseVec3(f, [1, 1, 1]));
      return ok(`已缩放「${obj.name}」，当前缩放 ${JSON.stringify(obj.scale)}`);
    }
  );

  // ===== 工具：设置颜色 =====
  server.tool(
    "set_color",
    "设置物体颜色。target 为物体 id 或名称",
    {
      target: z3.string(),
      color: z3.string().describe("十六进制颜色如 #ff8800"),
    },
    async (args) => {
      const obj = scene.find(args.target);
      if (!obj) return error(`找不到物体: ${args.target}`);
      scene.setColor(obj.id, args.color);
      return ok(`已将「${obj.name}」颜色设为 ${args.color}`);
    }
  );

  // ===== 工具：删除物体 =====
  server.tool(
    "delete_object",
    "删除物体。target 为物体 id 或名称",
    { target: z3.string() },
    async (args) => {
      const obj = scene.find(args.target);
      if (!obj) return error(`找不到物体: ${args.target}`);
      scene.deleteObject(obj.id);
      return ok(`已删除「${obj.name}」`);
    }
  );

  // ===== 工具：复制物体 =====
  server.tool(
    "duplicate_object",
    "复制物体。target 为物体 id 或名称",
    {
      target: z3.string(),
      offset: Vec3Schema.optional().describe("副本偏移 [x,y,z]"),
    },
    async (args) => {
      const obj = scene.find(args.target);
      if (!obj) return error(`找不到物体: ${args.target}`);
      const copy = scene.duplicate(obj.id, parseVec3(args.offset, [1.5, 0, 0]));
      return ok(`已复制「${obj.name}」为新物体「${copy.name}」`);
    }
  );

  // ===== 工具：列出所有物体 =====
  server.tool("list_objects", "列出场景中所有物体", {}, async () => {
    const snap = scene.snapshot();
    const lines = snap.objects.map(
      (o) =>
        `- ${o.name} (${o.type}) id=${o.id} pos=${JSON.stringify(
          o.position
        )} color=${o.color}`
    );
    return ok(
      snap.count === 0
        ? "场景为空"
        : `场景中有 ${snap.count} 个物体:\n${lines.join("\n")}`
    );
  });

  // ===== 工具：清空场景 =====
  server.tool("clear_scene", "清空整个场景", {}, async () => {
    const n = scene.clear();
    return ok(`已清空场景，删除了 ${n} 个物体`);
  });

  // ===== 工具：创建网格阵列 =====
  server.tool(
    "create_grid",
    "创建几何体网格阵列",
    {
      type: z3.string().optional().describe("几何体类型，默认 box"),
      rows: z3.number().optional().describe("行数"),
      cols: z3.number().optional().describe("列数"),
      spacing: z3.number().optional().describe("间距"),
    },
    async (args) => {
      const created = scene.createGrid({
        type: args.type || "box",
        rows: args.rows || 3,
        cols: args.cols || 3,
        spacing: args.spacing || 1.5,
      });
      return ok(`已创建 ${created.length} 个物体的网格阵列 (${args.rows || 3}×${args.cols || 3})`);
    }
  );

  // ===== 工具：撤销 =====
  server.tool("undo", "撤销上一步操作", {}, async () => {
    const ev = scene.undo();
    return ev ? ok(`已撤销操作: ${ev.action}`) : ok("没有可撤销的操作");
  });

  // ===== 工具：设置环境（灯光/背景）=====
  server.tool(
    "set_environment",
    "设置环境参数（背景色、灯光强度等）",
    {
      background: z3.string().optional().describe("场景背景色"),
      ambient: z3.number().optional().describe("环境光强度"),
      sun: z3.number().optional().describe("主光源强度"),
      ground: z3.string().optional().describe("地面颜色，设为 none 隐藏"),
    },
    async (args) => {
      scene.emit({
        action: "environment",
        background: args.background,
        ambient: args.ambient,
        sun: args.sun,
        ground: args.ground,
      });
      return ok(`已更新环境设置: ${JSON.stringify(args)}`);
    }
  );

  // ===== 资源：场景快照 =====
  server.resource(
    "scene://snapshot",
    "scene://snapshot",
    { description: "当前场景的完整快照", mimeType: "application/json" },
    async () => ({
      contents: [
        {
          uri: "scene://snapshot",
          mimeType: "application/json",
          text: JSON.stringify(scene.snapshot(), null, 2),
        },
      ],
    })
  );

  return server;
}

// ---- 工具函数 ----
function parseVec3(v, fallback) {
  if (v === undefined || v === null) return fallback;
  if (typeof v === "number") return [v, v, v];
  if (Array.isArray(v)) {
    const a = v.map(Number);
    return [a[0] ?? fallback[0], a[1] ?? fallback[1], a[2] ?? fallback[2]];
  }
  if (typeof v === "string") {
    const parts = v.split(",").map((s) => Number(s.trim()));
    if (parts.length === 1) return [parts[0], parts[0], parts[0]];
    return [
      parts[0] ?? 0,
      parts[1] ?? 0,
      parts[2] ?? 0,
    ];
  }
  return fallback;
}

function ok(text) {
  return { content: [{ type: "text", text }] };
}
function error(text) {
  return { content: [{ type: "text", text }], isError: true };
}

// ---- 如果直接运行此文件，则作为独立 stdio MCP 服务启动 ----
if (process.argv[1] && process.argv[1].endsWith("mcp-server.js")) {
  import("./scene-manager.js").then(({ SceneManager }) => {
    const scene = new SceneManager();
    const server = createMcpServer(scene);
    const transport = new StdioServerTransport();
    server.connect(transport);
    console.error("[MCP] 3D Editor MCP server running on stdio");
  });
}


