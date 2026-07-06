// 前端逻辑：上传、波形、选区、片段管理、渲染
import RegionsPlugin from "https://unpkg.com/wavesurfer.js@7/dist/plugins/regions.esm.js";

const $ = (id) => document.getElementById(id);

const state = {
  fileId: null,
  fileName: null,
  duration: 0,
  hasVideo: false,
  segments: [], // {id,start,end,volume,fadeIn,fadeOut}
  currentRegion: null,
  ws: null,
  regions: null,
  playing: false,
};

// ---------- 上传 ----------
const dropzone = $("dropzone");
const fileInput = $("fileInput");
dropzone.addEventListener("click", () => fileInput.click());
dropzone.addEventListener("dragover", (e) => { e.preventDefault(); dropzone.classList.add("drag"); });
dropzone.addEventListener("dragleave", () => dropzone.classList.remove("drag"));
dropzone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropzone.classList.remove("drag");
  if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
});
fileInput.addEventListener("change", () => { if (fileInput.files[0]) handleFile(fileInput.files[0]); });

async function handleFile(file) {
  const fd = new FormData();
  fd.append("file", file);
  dropzone.querySelector("p").textContent = "上传中...";
  try {
    const r = await fetch("/api/upload", { method: "POST", body: fd });
    const info = await r.json();
    if (!r.ok) throw new Error(info.error);
    state.fileId = info.fileId;
    state.fileName = info.originalName;
    state.duration = info.duration;
    state.hasVideo = info.hasVideo;

    $("fileInfo").innerHTML = `
      <div><b>${escapeHtml(info.originalName)}</b></div>
      <div>时长: ${fmt(info.duration)} · ${info.hasVideo ? '<span class="tag">视频</span>' : ""}${info.hasAudio ? '<span class="tag">音频</span>' : ""}</div>
      <div>格式: ${info.format || "-"} · 音频: ${info.audioCodec || "-"} @ ${info.sampleRate || "-"}Hz</div>
    `;
    $("fileInfo").classList.remove("hidden");
    dropzone.querySelector("p").textContent = "点击或拖拽文件到这里";

    if (!info.hasAudio) {
      alert("该文件没有音频轨，无法处理。");
      return;
    }
    $("extractBtn").disabled = false;
    loadWaveform();
  } catch (e) {
    dropzone.querySelector("p").textContent = "上传失败: " + e.message;
  }
}

// ---------- 波形 ----------
function loadWaveform() {
  if (state.ws) { state.ws.destroy(); state.ws = null; }
  state.regions = RegionsPlugin.create();
  state.ws = WaveSurfer.create({
    container: "#waveform",
    waveColor: "#5a6478",
    progressColor: "#4f8cff",
    cursorColor: "#ffb454",
    height: 120,
    url: `/api/stream/${state.fileId}`,
    plugins: [state.regions],
  });

  state.ws.on("ready", () => {
    state.duration = state.ws.getDuration();
    $("playBtn").disabled = false;
    $("stopBtn").disabled = false;
    updateTime();
  });
  state.ws.on("audioprocess", updateTime);
  state.ws.on("seeking", updateTime);
  state.ws.on("interaction", updateTime);

  state.ws.on("play", () => { $("playBtn").textContent = "⏸ 暂停"; state.playing = true; });
  state.ws.on("pause", () => { $("playBtn").textContent = "▶ 播放"; state.playing = false; });

  // 选区：用户在波形上拖动创建 region
  state.regions.on("region-created", (region) => {
    if (state.currentRegion && state.currentRegion !== region) state.currentRegion.remove();
    state.currentRegion = region;
    updateSelInfo(region);
    $("addSegBtn").disabled = false;
  });
  state.regions.on("region-updated", (region) => { if (region === state.currentRegion) updateSelInfo(region); });
}

function updateSelInfo(region) {
  const s = region.start, e = region.end;
  $("selStart").textContent = fmt(s);
  $("selEnd").textContent = fmt(e);
  $("selDur").textContent = (e - s).toFixed(2);
}

function updateTime() {
  const cur = state.ws.getCurrentTime();
  $("timeLabel").textContent = `${fmt(cur)} / ${fmt(state.duration)}`;
}

$("playBtn").addEventListener("click", () => {
  if (state.currentRegion) {
    // 若有选区且光标在选区外，则播放选区
    const cur = state.ws.getCurrentTime();
    if (cur < state.currentRegion.start || cur >= state.currentRegion.end) {
      state.ws.setTime(state.currentRegion.start);
    }
  }
  state.ws.playPause();
});
$("stopBtn").addEventListener("click", () => state.ws.stop());

// ---------- 片段管理 ----------
$("addSegBtn").addEventListener("click", () => {
  if (!state.currentRegion) return;
  const seg = {
    id: crypto.randomUUID(),
    start: state.currentRegion.start,
    end: state.currentRegion.end,
    volume: 1,
    fadeIn: 0,
    fadeOut: 0,
  };
  state.segments.push(seg);
  renderSegList();
  state.currentRegion.remove();
  state.currentRegion = null;
  $("addSegBtn").disabled = true;
  $("selStart").textContent = "--";
  $("selEnd").textContent = "--";
  $("selDur").textContent = "0.00";
});

function renderSegList() {
  const list = $("segList");
  $("segCount").textContent = state.segments.length;
  $("renderBtn").disabled = state.segments.length === 0;
  if (!state.segments.length) {
    list.innerHTML = '<div class="empty">尚未添加片段</div>';
    return;
  }
  list.innerHTML = state.segments.map((s, i) => `
    <div class="seg-item" data-id="${s.id}">
      <div class="seg-head">
        <span><span class="seg-idx">#${i + 1}</span> <span class="seg-range">${fmt(s.start)} → ${fmt(s.end)}</span></span>
        <span class="seg-range">${(s.end - s.start).toFixed(2)}s</span>
      </div>
      <div class="seg-fields">
        <label>音量 <input type="number" step="0.1" min="0" max="5" value="${s.volume}" data-field="volume"></label>
        <label>淡入(s) <input type="number" step="0.1" min="0" value="${s.fadeIn}" data-field="fadeIn"></label>
        <label>淡出(s) <input type="number" step="0.1" min="0" value="${s.fadeOut}" data-field="fadeOut"></label>
        <label>结束 <input type="number" step="0.01" min="0" value="${s.end.toFixed(2)}" data-field="end"></label>
      </div>
      <div class="seg-tools">
        <button class="btn" data-act="up">↑</button>
        <button class="btn" data-act="down">↓</button>
        <button class="btn" data-act="play">试听</button>
        <button class="btn btn-danger" data-act="del">删除</button>
      </div>
    </div>
  `).join("");

  list.querySelectorAll(".seg-item").forEach((el) => {
    const id = el.dataset.id;
    el.querySelectorAll("input[data-field]").forEach((inp) => {
      inp.addEventListener("change", () => {
        const seg = state.segments.find((x) => x.id === id);
        const v = parseFloat(inp.value);
        if (inp.dataset.field === "end") seg.end = isNaN(v) ? seg.end : v;
        else seg[inp.dataset.field] = isNaN(v) ? seg[inp.dataset.field] : v;
      });
    });
    el.querySelectorAll("button[data-act]").forEach((btn) => {
      btn.addEventListener("click", () => segAction(id, btn.dataset.act));
    });
  });
}

function segAction(id, act) {
  const idx = state.segments.findIndex((x) => x.id === id);
  if (idx < 0) return;
  const seg = state.segments[idx];
  if (act === "del") { state.segments.splice(idx, 1); renderSegList(); }
  else if (act === "up" && idx > 0) { [state.segments[idx - 1], state.segments[idx]] = [state.segments[idx], state.segments[idx - 1]]; renderSegList(); }
  else if (act === "down" && idx < state.segments.length - 1) { [state.segments[idx + 1], state.segments[idx]] = [state.segments[idx], state.segments[idx + 1]]; renderSegList(); }
  else if (act === "play") {
    state.ws.setTime(seg.start);
    state.ws.play();
    const stopAt = () => {
      if (state.ws.getCurrentTime() >= seg.end) { state.ws.pause(); state.ws.un("audioprocess", stopAt); }
    };
    state.ws.on("audioprocess", stopAt);
  }
}

// ---------- 提取音频 ----------
$("extractBtn").addEventListener("click", async () => {
  if (!state.fileId) return;
  $("extractBtn").disabled = true;
  $("extractBtn").textContent = "提取中...";
  try {
    const format = $("extractFormat").value;
    const ar = $("extractAr").value;
    const r = await fetch("/api/extract", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileId: state.fileId, format, ar }),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error);
    window.location.href = `/api/download/${data.outputId}`;
  } catch (e) {
    alert("提取失败: " + e.message);
  } finally {
    $("extractBtn").disabled = false;
    $("extractBtn").textContent = "提取并下载";
  }
});

// ---------- 渲染 ----------
$("renderBtn").addEventListener("click", async () => {
  if (!state.segments.length) return;
  // 校验
  for (const s of state.segments) {
    if (s.end <= s.start) { alert("存在结束时间早于起始时间的片段，请检查。"); return; }
    if (s.end - s.start < 0.01) { alert("存在时长过短的片段。"); return; }
  }
  $("renderBtn").disabled = true;
  $("progressBox").classList.remove("hidden");
  $("downloadLink").classList.add("hidden");
  setProgress(0, "提交中...");

  try {
    const r = await fetch("/api/render", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fileId: state.fileId,
        segments: state.segments.map(({ start, end, volume, fadeIn, fadeOut }) => ({ start, end, volume, fadeIn, fadeOut })),
        format: $("renderFormat").value,
        ar: $("renderAr").value,
        bitrate: $("renderBitrate").value,
      }),
    });
    const { taskId } = await r.json();
    pollProgress(taskId);
  } catch (e) {
    setProgress(0, "失败: " + e.message);
    $("renderBtn").disabled = false;
  }
});

async function pollProgress(taskId) {
  const r = await fetch(`/api/progress/${taskId}`);
  const p = await r.json();
  setProgress(p.progress, p.message || "");
  if (p.status === "running") { setTimeout(() => pollProgress(taskId), 400); return; }
  if (p.status === "done") {
    const a = $("downloadLink");
    a.href = `/api/download/${p.outputId}`;
    a.classList.remove("hidden");
    a.textContent = "下载结果";
  } else {
    alert("渲染失败: " + p.message);
  }
  $("renderBtn").disabled = false;
}

function setProgress(p, msg) {
  $("progressBar").style.width = Math.round(p * 100) + "%";
  $("progressMsg").textContent = msg;
}

// ---------- 工具 ----------
function fmt(sec) {
  if (!isFinite(sec)) sec = 0;
  const m = Math.floor(sec / 60);
  const s = sec - m * 60;
  return `${String(m).padStart(2, "0")}:${s.toFixed(2).padStart(5, "0")}`;
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
