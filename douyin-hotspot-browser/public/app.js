// ==================== 抖音热点浏览器 - 前端逻辑 ====================

// ==================== DOM 引用 ====================
const hotspotList = document.getElementById('hotspotList');
const refreshBtn = document.getElementById('refreshBtn');
const updateTime = document.getElementById('updateTime');
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const browserFrame = document.getElementById('browserFrame');
const welcomePage = document.getElementById('welcomePage');
const loadingBar = document.getElementById('loadingBar');
const urlInput = document.getElementById('urlInput');
const btnGo = document.getElementById('btnGo');
const btnBack = document.getElementById('btnBack');
const btnForward = document.getElementById('btnForward');
const btnReload = document.getElementById('btnReload');
const btnHome = document.getElementById('btnHome');

// ==================== 状态管理 ====================
let hotspots = [];
let currentUrl = '';
let navigationHistory = [];
let historyIndex = -1;

// ==================== 热搜数据加载 ====================

async function loadHotspots() {
  hotspotList.innerHTML = '';
  // 骨架屏
  for (let i = 0; i < 15; i++) {
    hotspotList.innerHTML += `
      <div class="hotspot-skeleton">
        <div class="sk-rank"></div>
        <div class="sk-content">
          <div class="sk-title"></div>
          <div class="sk-hot"></div>
        </div>
      </div>`;
  }

  try {
    const resp = await fetch('/api/hotspots');
    const result = await resp.json();

    if (result.code === 200 && result.data.length > 0) {
      hotspots = result.data;
      renderHotspots();
      updateStatus(true, `已更新 · ${result.data.length} 条`);

      // 格式化更新时间
      const d = new Date(result.updateTime);
      updateTime.textContent = `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')} 更新`;
    } else {
      throw new Error('No data');
    }
  } catch (e) {
    console.error('加载热搜失败:', e);
    hotspotList.innerHTML = '<div class="hotspot-empty">⚠️ 获取热搜失败<br>请检查网络后重试</div>';
    updateStatus(false, '获取失败');
  }
}

function renderHotspots() {
  hotspotList.innerHTML = '';

  hotspots.forEach((item, idx) => {
    const div = document.createElement('div');
    div.className = 'hotspot-item';
    div.innerHTML = `
      <span class="rank">${item.rank || idx + 1}</span>
      <div class="content">
        <div class="title" title="${escapeHtml(item.title)}">${escapeHtml(item.title)}</div>
        <div class="hot">${item.hot ? formatHot(item.hot) : ''}</div>
      </div>
      <span class="arrow">›</span>
    `;

    div.addEventListener('click', () => {
      // 高亮选中
      document.querySelectorAll('.hotspot-item').forEach(el => el.classList.remove('active'));
      div.classList.add('active');

      // 构建抖音搜索 URL
      const searchUrl = item.url || `https://www.douyin.com/search/${encodeURIComponent(item.title)}`;
      navigateTo(searchUrl);
    });

    hotspotList.appendChild(div);
  });
}

function formatHot(hot) {
  if (typeof hot === 'number') {
    return hot >= 10000 ? `${(hot / 10000).toFixed(1)}万` : hot.toString();
  }
  return hot;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function updateStatus(online, msg) {
  statusDot.className = 'status-dot ' + (online ? 'online' : 'offline');
  statusText.textContent = msg;
}

// ==================== 浏览器控制 ====================

function navigateTo(url) {
  if (!url) return;

  currentUrl = url;
  urlInput.value = url;

  // 添加到历史记录
  if (historyIndex < navigationHistory.length - 1) {
    navigationHistory = navigationHistory.slice(0, historyIndex + 1);
  }
  navigationHistory.push(url);
  historyIndex = navigationHistory.length - 1;

  // 隐藏欢迎页
  welcomePage.style.display = 'none';

  // 加载动画
  loadingBar.className = 'loading-bar loading';
  setTimeout(() => {
    loadingBar.className = 'loading-bar done';
  }, 1500);

  // 导航
  browserFrame.src = url;

  updateNavButtons();
}

function updateNavButtons() {
  btnBack.disabled = historyIndex <= 0;
  btnForward.disabled = historyIndex >= navigationHistory.length - 1;
}

function goBack() {
  if (historyIndex > 0) {
    historyIndex--;
    const url = navigationHistory[historyIndex];
    currentUrl = url;
    urlInput.value = url;
    browserFrame.src = url;
    updateNavButtons();
  }
}

function goForward() {
  if (historyIndex < navigationHistory.length - 1) {
    historyIndex++;
    const url = navigationHistory[historyIndex];
    currentUrl = url;
    urlInput.value = url;
    browserFrame.src = url;
    updateNavButtons();
  }
}

function reload() {
  if (browserFrame.src && browserFrame.src !== 'about:blank') {
    loadingBar.className = 'loading-bar loading';
    setTimeout(() => {
      loadingBar.className = 'loading-bar done';
    }, 1500);
    browserFrame.src = browserFrame.src;
  }
}

function goHome() {
  navigateTo('https://www.douyin.com');
}

function handleUrlInput() {
  let input = urlInput.value.trim();
  if (!input) return;

  // 自动补全协议
  if (!/^https?:\/\//i.test(input)) {
    // 判断是否是搜索词（包含空格或中文）
    if (/[\u4e00-\u9fa5]/.test(input) || input.includes(' ')) {
      input = `https://www.douyin.com/search/${encodeURIComponent(input)}`;
    } else if (input.includes('.') && !input.includes(' ')) {
      input = 'https://' + input;
    } else {
      input = `https://www.douyin.com/search/${encodeURIComponent(input)}`;
    }
  }

  navigateTo(input);
}

// iframe 加载完成
browserFrame.addEventListener('load', () => {
  loadingBar.className = 'loading-bar done';
  // 尝试更新地址栏
  try {
    const frameUrl = browserFrame.contentWindow.location.href;
    if (frameUrl && frameUrl !== 'about:blank') {
      urlInput.value = frameUrl;
      currentUrl = frameUrl;
    }
  } catch (e) {
    // 跨域限制，忽略
  }
});

// ==================== 事件绑定 ====================

refreshBtn.addEventListener('click', async () => {
  refreshBtn.classList.add('spinning');
  try {
    await fetch('/api/hotspots/refresh', { method: 'POST' });
    await loadHotspots();
  } finally {
    refreshBtn.classList.remove('spinning');
  }
});

btnBack.addEventListener('click', goBack);
btnForward.addEventListener('click', goForward);
btnReload.addEventListener('click', reload);
btnHome.addEventListener('click', goHome);
btnGo.addEventListener('click', handleUrlInput);

urlInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    handleUrlInput();
  }
});

// 键盘快捷键
document.addEventListener('keydown', (e) => {
  // Ctrl+L / Cmd+L 聚焦地址栏
  if ((e.ctrlKey || e.metaKey) && e.key === 'l') {
    e.preventDefault();
    urlInput.select();
  }
  // Alt+Left 后退
  if (e.altKey && e.key === 'ArrowLeft') {
    e.preventDefault();
    goBack();
  }
  // Alt+Right 前进
  if (e.altKey && e.key === 'ArrowRight') {
    e.preventDefault();
    goForward();
  }
});

// ==================== 初始化 ====================

async function init() {
  await loadHotspots();
  updateNavButtons();
  btnBack.disabled = true;
  btnForward.disabled = true;
}

init();