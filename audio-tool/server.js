// 本地 Web 服务：上传、提取音频、渲染剪辑
import express from "express";
import multer from "multer";
import { promises as fs, createReadStream, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import os from "node:os";
import { randomUUID } from "node:crypto";
import { probe, extractAudio, renderSegments } from "./lib/ffmpeg.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 5174;

const app = express();
app.use(express.json({ limit: "2mb" }));

// 工作目录：存放上传文件、提取的音频、渲染结果
const WORK_DIR = path.join(os.tmpdir(), "audio-tool-work");
await fs.mkdir(WORK_DIR, { recursive: true });

// 上传配置
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, WORK_DIR),
    filename: (req, file, cb) => {
      const id = randomUUID();
      const ext = path.extname(file.originalname) || "";
      cb(null, id + ext);
    },
  }),
  limits: { fileSize: 2 * 1024 * 1024 * 1024 }, // 2GB
});

// 任务进度（内存，单进程）
const progressMap = new Map();

app.use(express.static(path.join(__dirname, "public")));

// 上传文件并探测信息
app.post("/api/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "未收到文件" });
    const info = await probe(req.file.path);
    res.json({
      fileId: path.basename(req.file.path),
      originalName: req.file.originalname,
      ...info,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 流式获取音频供前端波形使用（也可作为提取结果下载）
// 当 type=audio 且源是视频时，实时转码为 wav 供 wavesurfer 解码
app.get("/api/stream/:fileId", async (req, res) => {
  try {
    const filePath = path.join(WORK_DIR, req.params.fileId);
    await fs.access(filePath);
    const info = await probe(filePath);

    if (info.hasAudio && !info.hasVideo) {
      // 已是音频，直接发送
      const stat = statSync(filePath);
      res.setHeader("Content-Type", "audio/" + path.extname(filePath).slice(1));
      res.setHeader("Content-Length", stat.size);
      createReadStream(filePath).pipe(res);
    } else {
      // 视频源：实时转 wav 流式输出
      res.setHeader("Content-Type", "audio/wav");
      const { spawn } = await import("node:child_process");
      const p = spawn("ffmpeg", [
        "-hide_banner", "-loglevel", "error",
        "-i", filePath,
        "-vn", "-ac", "2", "-ar", "44100",
        "-f", "wav", "-c:a", "pcm_s16le",
        "-",
      ]);
      p.stdout.pipe(res);
      p.stderr.on("data", (d) => process.stderr.write(d));
      req.on("close", () => p.kill("SIGKILL"));
      res.on("finish", () => p.kill("SIGKILL"));
    }
  } catch (e) {
    res.status(404).json({ error: "文件不存在: " + e.message });
  }
});

// 提取音频并保存为可下载文件
app.post("/api/extract", async (req, res) => {
  try {
    const { fileId, format = "mp3", ar, ac } = req.body;
    const src = path.join(WORK_DIR, fileId);
    await fs.access(src);
    const outName = `extract_${Date.now()}.${format}`;
    const outPath = path.join(WORK_DIR, outName);
    await extractAudio(src, outPath, { ar: ar ? Number(ar) : undefined, ac: ac ? Number(ac) : undefined });
    res.json({ outputId: outName });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 渲染多段剪辑
app.post("/api/render", async (req, res) => {
  const taskId = randomUUID();
  res.json({ taskId });

  const { fileId, segments, format = "mp3", ar, ac, bitrate } = req.body;
  progressMap.set(taskId, { progress: 0, status: "running", message: "" });
  try {
    const src = path.join(WORK_DIR, fileId);
    await fs.access(src);
    const outName = `render_${Date.now()}.${format}`;
    const outPath = path.join(WORK_DIR, outName);
    await renderSegments(
      src,
      segments,
      { format, ar: ar ? Number(ar) : undefined, ac: ac ? Number(ac) : undefined, bitrate },
      outPath,
      (p, msg) => progressMap.set(taskId, { progress: p, status: "running", message: msg || "" })
    );
    progressMap.set(taskId, { progress: 1, status: "done", outputId: outName, message: "完成" });
  } catch (e) {
    progressMap.set(taskId, { progress: 0, status: "error", message: e.message });
  }
});

// 查询渲染进度
app.get("/api/progress/:taskId", (req, res) => {
  const p = progressMap.get(req.params.taskId);
  if (!p) return res.status(404).json({ error: "任务不存在" });
  res.json(p);
});

// 下载文件（提取或渲染结果）
app.get("/api/download/:fileId", async (req, res) => {
  try {
    const filePath = path.join(WORK_DIR, req.params.fileId);
    const stat = statSync(filePath);
    res.setHeader("Content-Length", stat.size);
    res.setHeader("Content-Disposition", `attachment; filename="${req.params.fileId}"`);
    createReadStream(filePath).pipe(res);
  } catch (e) {
    res.status(404).json({ error: "文件不存在" });
  }
});

app.listen(PORT, () => {
  console.log(`\n  音频工具已启动: http://localhost:${PORT}\n`);
});
