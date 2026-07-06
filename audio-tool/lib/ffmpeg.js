// ffmpeg / ffprobe 封装：提取音频、获取时长、渲染多段剪辑
import { spawn } from "node:child_process";
import { createReadStream, createWriteStream, promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** 调用 ffprobe 获取媒体信息 */
export function probe(filePath) {
  return new Promise((resolve, reject) => {
    const p = spawn("ffprobe", [
      "-v", "error",
      "-print_format", "json",
      "-show_format",
      "-show_streams",
      filePath,
    ]);
    let out = "";
    let err = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("error", reject);
    p.on("close", (code) => {
      if (code !== 0) return reject(new Error("ffprobe 失败: " + err));
      try {
        const info = JSON.parse(out);
        const audio = (info.streams || []).find((s) => s.codec_type === "audio");
        const video = (info.streams || []).find((s) => s.codec_type === "video");
        resolve({
          duration: parseFloat(info.format?.duration || 0),
          hasAudio: !!audio,
          hasVideo: !!video,
          format: info.format?.format_name,
          audioCodec: audio?.codec_name,
          sampleRate: parseInt(audio?.sample_rate || 0, 10),
          channels: parseInt(audio?.channels || 0, 10),
        });
      } catch (e) {
        reject(new Error("解析 ffprobe 输出失败: " + e.message));
      }
    });
  });
}

/** 运行一条 ffmpeg 命令，返回 Promise，附带 stderr 用于报错 */
function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    const p = spawn("ffmpeg", ["-hide_banner", "-y", ...args]);
    let err = "";
    p.stderr.on("data", (d) => (err += d));
    p.on("error", reject);
    p.on("close", (code) => {
      if (code !== 0) reject(new Error("ffmpeg 退出码 " + code + "\n" + err.slice(-2000)));
      else resolve();
    });
  });
}

/**
 * 从视频/音频中提取音频，输出到 outPath。
 * @param {string} src 源文件
 * @param {string} outPath 输出路径（扩展名决定格式）
 * @param {{ac?:number, ar?:number}} opts 声道/采样率
 */
export async function extractAudio(src, outPath, opts = {}) {
  const args = ["-i", src];
  if (opts.ar) args.push("-ar", String(opts.ar));
  if (opts.ac) args.push("-ac", String(opts.ac));
  // 根据输出扩展名选择编码
  const ext = path.extname(outPath).toLowerCase();
  if (ext === ".mp3") args.push("-c:a", "libmp3lame", "-q:a", "2");
  else if (ext === ".aac" || ext === ".m4a") args.push("-c:a", "aac", "-b:a", "192k");
  else args.push("-c:a", "pcm_s16le"); // wav 默认无损
  args.push(outPath);
  await runFfmpeg(args);
  return outPath;
}

/**
 * 渲染多段剪辑：对每段裁剪 + 调整音量，再拼接为最终文件。
 * @param {string} src 源音频/视频文件
 * @param {Array<{start:number,end:number,volume:number,fadeIn?:number,fadeOut?:number}>} segments
 * @param {{format:string,ar?:number,ac?:number,bitrate?:string}} out
 * @param {string} finalPath 最终输出文件
 * @param {(p:number,msg?:string)=>void} onProgress
 */
export async function renderSegments(src, segments, out, finalPath, onProgress = () => {}) {
  if (!segments.length) throw new Error("没有片段可渲染");
  const tmpDir = path.join(path.dirname(finalPath), "tmp-" + Date.now());
  await fs.mkdir(tmpDir, { recursive: true });

  // 统一中间格式参数，保证 concat 无缝
  const ar = out.ar || 44100;
  const ac = out.ac || 2;
  const segPaths = [];

  try {
    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      const dur = Math.max(0, seg.end - seg.start);
      if (dur <= 0) throw new Error(`第 ${i + 1} 段时长无效`);
      const segPath = path.join(tmpDir, `seg_${String(i).padStart(4, "0")}.wav`);
      segPaths.push(segPath);

      const af = [];
      const vol = Number(seg.volume ?? 1);
      if (vol !== 1) af.push(`volume=${vol}`);
      if (seg.fadeIn && seg.fadeIn > 0) af.push(`afade=t=in:st=0:d=${seg.fadeIn}`);
      if (seg.fadeOut && seg.fadeOut > 0) af.push(`afade=t=out:st=${Math.max(0, dur - seg.fadeOut)}:d=${seg.fadeOut}`);

      const args = [
        "-ss", String(seg.start),
        "-i", src,
        "-t", String(dur),
        "-vn",
        "-ar", String(ar),
        "-ac", String(ac),
      ];
      if (af.length) args.push("-af", af.join(","));
      args.push("-c:a", "pcm_s16le", segPath);
      await runFfmpeg(args);
      onProgress((i + 1) / (segments.length + 1), `已裁剪第 ${i + 1}/${segments.length} 段`);
    }

    // concat demuxer 拼接
    const listPath = path.join(tmpDir, "list.txt");
    const listContent = segPaths.map((p) => "file '" + p.replace(/'/g, "'\\''") + "'").join("\n");
    await fs.writeFile(listPath, listContent, "utf8");

    const finalArgs = ["-f", "concat", "-safe", "0", "-i", listPath];
    const ext = path.extname(finalPath).toLowerCase();
    finalArgs.push("-ar", String(ar), "-ac", String(ac));
    if (ext === ".mp3") finalArgs.push("-c:a", "libmp3lame", "-b:a", out.bitrate || "192k");
    else if (ext === ".aac" || ext === ".m4a") finalArgs.push("-c:a", "aac", "-b:a", out.bitrate || "192k");
    else finalArgs.push("-c:a", "pcm_s16le");
    finalArgs.push(finalPath);
    await runFfmpeg(finalArgs);
    onProgress(1, "渲染完成");
    return finalPath;
  } finally {
    // 清理临时目录
    await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {});
  }
}

export { __dirname };
