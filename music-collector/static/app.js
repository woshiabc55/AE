/* 音乐收录工具 - 前端逻辑 */
const API = "/api";
const PLATFORM_LABELS = {};
let pollTimer = null;

// ---------- 工具函数 ----------
const $ = (s) => document.querySelector(s);
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};

const fmtDuration = (sec) => {
  if (!sec || sec <= 0) return "";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
};

async function api(path, options = {}) {
  const res = await fetch(API + path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    let msg = res.statusText;
    try { const j = await res.json(); msg = j.detail || msg; } catch (_) {}
    throw new Error(msg);
  }
  if (res.status === 204) return null;
  return res.json();
}

// ---------- Tab 切换 ----------
document.querySelectorAll(".tab").forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.tab;
    document.querySelectorAll(".tab").forEach((b) => b.classList.toggle("active", b === btn));
    document.querySelectorAll(".tab-panel").forEach((p) =>
      p.classList.toggle("active", p.id === `tab-${target}`)
    );
    if (target === "library") loadLibrary();
    if (target === "jobs") { loadJobs(); startPolling(); } else { stopPolling(); }
  });
});

function updatePlatformNote() {
  const sel = $("#platform-select");
  const data = window._platformsData?.find((p) => p.name === sel.value);
  if (data) $("#platform-note").textContent = data.note || "";
}

// ---------- 搜索 ----------
$("#search-btn").addEventListener("click", doSearch);
$("#keyword-input").addEventListener("keydown", (e) => {
  if (e.key === "Enter") doSearch();
});

async function doSearch() {
  const platform = $("#platform-select").value;
  const keyword = $("#keyword-input").value.trim();
  if (!keyword) return;
  $("#search-btn").disabled = true;
  $("#search-status").textContent = "搜索中...";
  $("#search-results").innerHTML = "";
  try {
    const data = await api(`/search?platform=${encodeURIComponent(platform)}&keyword=${encodeURIComponent(keyword)}&limit=20`);
    $("#search-status").textContent = `找到 ${data.count} 条结果`;
    renderResults(data.tracks);
  } catch (e) {
    $("#search-status").textContent = `搜索失败: ${e.message}`;
  } finally {
    $("#search-btn").disabled = false;
  }
}

function renderResults(tracks) {
  const grid = $("#search-results");
  grid.innerHTML = "";
  if (!tracks.length) {
    grid.appendChild(el("div", "empty-state", "没有结果"));
    return;
  }
  tracks.forEach((t) => grid.appendChild(renderCard(t, { showSave: true })));
}

function renderCard(t, opts = {}) {
  const card = el("div", "card");
  // 封面
  if (t.cover_url) {
    const img = el("img", "card-cover");
    img.src = t.cover_url;
    img.alt = "";
    img.onerror = () => img.remove();
    card.appendChild(img);
  } else {
    card.appendChild(el("div", "card-cover", "♪"));
  }
  const body = el("div", "card-body");
  body.appendChild(el("h3", "card-title", t.title));
  body.appendChild(el("p", "card-meta", [t.artist, t.album, fmtDuration(t.duration)].filter(Boolean).join(" · ")));

  const badges = el("div", "card-badges");
  const bp = el("span", "badge platform", PLATFORM_LABELS[t.platform] || t.platform);
  badges.appendChild(bp);
  if (t.file_path) badges.appendChild(el("span", "badge downloaded", "已下载"));
  body.appendChild(badges);

  const actions = el("div", "card-actions");
  if (opts.showSave) {
    const saveBtn = el("button", "btn", "收藏");
    saveBtn.onclick = () => saveTrack(t, saveBtn);
    actions.appendChild(saveBtn);
    // 音频下载
    const p = window._platformsData?.find((p) => p.name === t.platform);
    if (p?.audio_download) {
      const dlBtn = el("button", "btn primary", "下载音频");
      dlBtn.onclick = () => downloadTrack(t, dlBtn);
      actions.appendChild(dlBtn);
    }
    // 打开来源
    if (t.source_url) {
      const openBtn = el("button", "btn", "打开来源");
      openBtn.onclick = () => window.open(t.source_url, "_blank");
      actions.appendChild(openBtn);
    }
  }
  // 库内卡片:播放/删除
  if (opts.fromLibrary) {
    if (t.file_path) {
      const playBtn = el("button", "btn success", "播放");
      playBtn.onclick = () => playFile(t);
      actions.appendChild(playBtn);
      const dlBtn = el("button", "btn", "下载到本地");
      dlBtn.onclick = () => {
        const a = document.createElement("a");
        a.href = `/api/file/${t.platform}/${t.track_id}`;
        a.download = "";
        a.click();
      };
      actions.appendChild(dlBtn);
    } else {
      const openBtn = el("button", "btn", "打开来源");
      openBtn.onclick = () => t.source_url && window.open(t.source_url, "_blank");
      actions.appendChild(openBtn);
    }
    const delBtn = el("button", "btn", "删除");
    delBtn.style.borderColor = "var(--danger)";
    delBtn.style.color = "var(--danger)";
    delBtn.onclick = () => deleteTrack(t);
    actions.appendChild(delBtn);
  }
  body.appendChild(actions);
  card.appendChild(body);
  return card;
}

// ---------- 收藏/下载 ----------
async function saveTrack(t, btn) {
  btn.disabled = true;
  btn.textContent = "保存中...";
  try {
    await api("/library", { method: "POST", body: JSON.stringify(t) });
    btn.textContent = "已收藏";
  } catch (e) {
    btn.textContent = "失败";
    alert("收藏失败: " + e.message);
  } finally {
    btn.disabled = false;
  }
}

async function downloadTrack(t, btn) {
  btn.disabled = true;
  btn.textContent = "提交中...";
  try {
    const job = await api("/download", { method: "POST", body: JSON.stringify(t) });
    btn.textContent = "已提交";
    // 自动切到下载任务 tab
    document.querySelector('.tab[data-tab="jobs"]').click();
    loadJobs();
    startPolling();
    return job;
  } catch (e) {
    btn.textContent = "下载失败";
    alert("下载失败: " + e.message);
  } finally {
    btn.disabled = false;
  }
}

function playFile(t) {
  const url = `/api/file/${t.platform}/${t.track_id}`;
  // 简单实现:用浏览器原生弹窗播放
  let audio = document.getElementById("hidden-audio");
  if (!audio) {
    audio = new Audio();
    audio.id = "hidden-audio";
    audio.controls = true;
    audio.style.cssText = "position:fixed;bottom:20px;right:20px;width:320px;z-index:1000;background:#fff;border-radius:8px;padding:6px;";
    document.body.appendChild(audio);
  }
  audio.src = url;
  audio.title = t.title;
  audio.play().catch((e) => alert("播放失败: " + e.message));
}

// ---------- 收藏库 ----------
$("#refresh-library").addEventListener("click", loadLibrary);

async function loadLibrary() {
  const list = $("#library-list");
  list.innerHTML = "";
  try {
    const [items, stats] = await Promise.all([
      api("/library?limit=200"),
      api("/library/stats"),
    ]);
    $("#library-stats").textContent = `共 ${stats.total} · 已下载 ${stats.downloaded} · 仅收藏 ${stats.saved}`;
    if (!items.items.length) {
      list.appendChild(el("div", "empty-state", "收藏库为空,去搜索添加一些吧"));
      return;
    }
    items.items.forEach((it) => {
      // 适配数据库字段名
      const t = {
        platform: it.platform,
        id: it.track_id,
        title: it.title,
        artist: it.artist,
        album: it.album,
        duration: it.duration,
        cover_url: it.cover_url,
        source_url: it.source_url,
        file_path: it.file_path,
      };
      // 用数据库记录的字段渲染
      const card = renderCard(t, { fromLibrary: true });
      // 给卡片加上 file_path 用于播放判断
      list.appendChild(card);
    });
  } catch (e) {
    list.appendChild(el("div", "empty-state", "加载失败: " + e.message));
  }
}

async function deleteTrack(t) {
  if (!confirm(`确认删除「${t.title}」?`)) return;
  try {
    await api(`/library/${t.platform}/${t.id || t.track_id}`, { method: "DELETE" });
    loadLibrary();
  } catch (e) {
    alert("删除失败: " + e.message);
  }
}

// ---------- 下载任务 ----------
$("#refresh-jobs").addEventListener("click", loadJobs);

async function loadJobs() {
  const list = $("#jobs-list");
  list.innerHTML = "";
  try {
    const data = await api("/downloads/jobs");
    if (!data.jobs.length) {
      list.appendChild(el("div", "empty-state", "暂无下载任务"));
      return;
    }
    data.jobs.forEach((j) => list.appendChild(renderJob(j)));
  } catch (e) {
    list.appendChild(el("div", "empty-state", "加载失败: " + e.message));
  }
}

function renderJob(j) {
  const row = el("div", "job");
  row.appendChild(el("div", "job-title", j.title));
  const bar = el("div", "progress-bar");
  const fill = el("div", "progress-fill");
  fill.style.width = `${Math.round(j.progress * 100)}%`;
  bar.appendChild(fill);
  row.appendChild(bar);
  const state = el("span", `job-state ${j.state}`, `${j.state} ${Math.round(j.progress * 100)}%`);
  row.appendChild(state);
  if (j.state === "completed") {
    const finBtn = el("button", "btn success", "入库");
    finBtn.onclick = async () => {
      try {
        await api(`/library/finalize/${j.job_id}`, { method: "POST" });
        finBtn.textContent = "已入库";
        finBtn.disabled = true;
      } catch (e) {
        alert("入库失败: " + e.message);
      }
    };
    row.appendChild(finBtn);
  }
  if (j.state === "error") {
    row.title = j.error || "";
  }
  return row;
}

function startPolling() {
  stopPolling();
  pollTimer = setInterval(loadJobs, 1500);
}
function stopPolling() {
  if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
}

// ---------- 启动 ----------
(async function init() {
  try {
    const data = await api("/platforms");
    window._platformsData = data.platforms;
    const sel = $("#platform-select");
    data.platforms.forEach((p) => {
      PLATFORM_LABELS[p.name] = p.label;
      const opt = document.createElement("option");
      opt.value = p.name;
      opt.textContent = `${p.label}${p.audio_download ? "" : " (仅元数据)"}`;
      sel.appendChild(opt);
    });
    updatePlatformNote();
    sel.addEventListener("change", updatePlatformNote);
  } catch (e) {
    $("#search-status").textContent = "初始化失败: " + e.message;
  }
})();
