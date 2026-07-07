// server.js
// 主服务器：HTTP 静态文件 + WebSocket 实时同步 + MCP 服务
// 启动后：
//   - http://localhost:8787  提供 3D 编辑器界面
//   - WebSocket ws://localhost:8787/ws  实时同步场景变更
//   - node mcp-server.js  以 stdio 方式作为 MCP 服务（供 AI 客户端连接）

import http from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { WebSocketServer } from "ws";
import { SceneManager } from "./scene-manager.js";
import { parseCommand } from "./command-parser.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 8787;

// ---- 共享场景（HTTP / WS / MCP 三者共用）----
const scene = new SceneManager();

// 预置一个初始场景，让打开就有内容
scene.createObject({ type: "box", name: "示例方块", position: [0, 0.5, 0], color: "#4cc9f0" });
scene.createObject({ type: "sphere", name: "示例球体", position: [-2, 0.6, 0], color: "#f72585" });
scene.createObject({ type: "torus", name: "示例圆环", position: [2, 0.6, 0], color: "#ffd60a" });

// ---- MIME 类型 ----
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

// ---- HTTP 服务器 ----
const server = http.createServer((req, res) => {
  // CORS
  res.setHeader("Access-Control-Allow-Origin", "*");

  // API: 场景快照
  if (req.url === "/api/scene") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify(scene.snapshot()));
    return;
  }

  // API: 保存场景
  if (req.url === "/api/save" && req.method === "POST") {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      try {
        const { name } = JSON.parse(body || "{}");
        const data = scene.saveScene(name || "scene");
        fs.mkdirSync(path.join(__dirname, "saves"), { recursive: true });
        const fname = `${(name || "scene").replace(/[^\w-]/g, "_")}-${Date.now()}.json`;
        fs.writeFileSync(path.join(__dirname, "saves", fname), JSON.stringify(data, null, 2));
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ ok: true, file: fname, count: data.count }));
      } catch (e) {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: false, error: e.message }));
      }
    });
    return;
  }

  // API: 列出保存
  if (req.url === "/api/saves" && req.method === "GET") {
    try {
      const dir = path.join(__dirname, "saves");
      const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".json")).reverse() : [];
      res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: true, files }));
    } catch (e) {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ ok: false, error: e.message }));
    }
    return;
  }

  // API: 执行指令
  if (req.url === "/api/command" && req.method === "POST") {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      try {
        const { command } = JSON.parse(body);
        const result = parseCommand(command, scene);
        res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
        res.end(JSON.stringify(result));
      } catch (e) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: false, reply: `指令执行失败: ${e.message}` }));
      }
    });
    return;
  }

  // 静态文件
  let urlPath = req.url.split("?")[0];
  if (urlPath === "/") urlPath = "/index.html";
  const filePath = path.join(__dirname, "public", urlPath);
  // 防目录穿越
  if (!filePath.startsWith(path.join(__dirname, "public"))) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
      res.end("<h1>404</h1><p>文件未找到</p>");
      return;
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    res.end(data);
  });
});

// ---- WebSocket 服务器（与 HTTP 共享端口）----
const wss = new WebSocketServer({ server, path: "/ws" });

const clients = new Set();

wss.on("connection", (ws, req) => {
  clients.add(ws);
  const ip = req.socket.remoteAddress;
  console.log(`[WS] 客户端连接 ${ip}，当前 ${clients.size} 个连接`);

  // 发送当前场景快照
  ws.send(JSON.stringify({ type: "snapshot", data: scene.snapshot() }));

  ws.on("message", (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      ws.send(JSON.stringify({ type: "error", message: "无效的 JSON" }));
      return;
    }

    // 客户端发来的指令
    if (msg.type === "command") {
      const result = parseCommand(msg.command, scene);
      ws.send(
        JSON.stringify({
          type: "command_result",
          ok: result.ok,
          reply: result.reply,
          command: msg.command,
        })
      );
      // 场景变更已通过 subscribe 广播，这里不用再转发
      return;
    }

    // 客户端直接请求执行原语操作（如点击工具栏）
    if (msg.type === "op") {
      try {
        applyOp(msg, scene);
      } catch (e) {
        ws.send(JSON.stringify({ type: "error", message: e.message }));
      }
      return;
    }

    // 请求快照
    if (msg.type === "get_snapshot") {
      ws.send(JSON.stringify({ type: "snapshot", data: scene.snapshot() }));
      return;
    }
  });

  ws.on("close", () => {
    clients.delete(ws);
    console.log(`[WS] 客户端断开，当前 ${clients.size} 个连接`);
  });
});

// 场景事件广播给所有 WS 客户端
scene.subscribe((event) => {
  const payload = JSON.stringify({ type: "scene_event", event });
  for (const ws of clients) {
    if (ws.readyState === 1) ws.send(payload);
  }
});

function applyOp(msg, scene) {
  switch (msg.op) {
    case "create":
      scene.createObject(msg.params);
      break;
    case "translate":
      scene.translate(msg.target, msg.delta);
      break;
    case "rotate":
      scene.rotate(msg.target, msg.rotation);
      break;
    case "scale":
      scene.scaleObject(msg.target, msg.factor);
      break;
    case "color":
      scene.setColor(msg.target, msg.color);
      break;
    case "delete":
      scene.deleteObject(msg.target);
      break;
    case "duplicate":
      scene.duplicate(msg.target, msg.offset);
      break;
    case "clear":
      scene.clear();
      break;
    case "undo":
      scene.undo();
      break;
    // 来自视口 TransformControls 拖拽的绝对变换
    case "transform":
      scene.updateObject(msg.target, {
        position: msg.position,
        rotation: msg.rotation,
        scale: msg.scale,
      });
      break;
    case "rename":
      scene.updateObject(msg.target, { name: msg.name });
      break;
    case "set_position":
      scene.updateObject(msg.target, { position: msg.position });
      break;
    case "set_scale":
      scene.updateObject(msg.target, { scale: msg.scale });
      break;
    case "environment":
      scene.emit({ action: "environment", ...msg });
      break;
    default:
      throw new Error(`未知操作: ${msg.op}`);
  }
}

// ---- 同时启动一个 MCP 服务（stdio），供 AI 客户端连接 ----
// 通过子进程方式启动 mcp-server.js，但它需要共享同一个 scene 实例。
// 由于 stdio MCP 是独立进程，这里改为：在主进程中动态导入并连接到 StreamServerTransport。
// 为简化部署，MCP 服务作为独立 stdio 进程运行（node mcp-server.js），
// 它维护自己的场景副本。主 Web 服务器专注 Web/WS。
// 如需 AI 与 Web 编辑器共享同一场景，请用 WebSocket 协议驱动（见下文）。

// 实际上为让「AI 自主建模」与 Web 编辑器共享场景，
// 我们也暴露一个基于 WebSocket 的 MCP-like 接口（同 /ws）。
// AI 客户端可通过 WebSocket 发送 { type:"op", op:"create", params:{...} } 来建模。

server.listen(PORT, () => {
  console.log("╔══════════════════════════════════════════════╗");
  console.log("║        3D 建模编辑器 (MCP 后端)             ║");
  console.log("╠══════════════════════════════════════════════╣");
  console.log(`║  编辑器:  http://localhost:${PORT}            `);
  console.log(`║  WebSocket: ws://localhost:${PORT}/ws         `);
  console.log("║  MCP(stdio): node mcp-server.js             ");
  console.log("╚══════════════════════════════════════════════╝");
  console.log(`\n场景初始物体数: ${scene.objects.size}`);
  console.log("等待连接...\n");
});

// 优雅退出
process.on("SIGINT", () => {
  console.log("\n正在关闭服务器...");
  for (const ws of clients) ws.close();
  server.close(() => process.exit(0));
});
