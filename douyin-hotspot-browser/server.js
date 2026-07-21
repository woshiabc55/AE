const express = require('express');
const fetch = require('node-fetch');
const path = require('path');

const app = express();
const PORT = 3000;

// 静态文件服务
app.use(express.static(path.join(__dirname, 'public')));

// ==================== 抖音热搜 API 代理 ====================

// 方式1: xxapi 免费接口（无需 token，QPS 50/s）
const XXAPI_URL = 'https://v2.xxapi.cn/api/douyinhot';

// 方式2: istero 免费接口（100次/天，需注册 token）
const ISTERO_URL = 'https://api.istero.com/resource/v1/douyin/top';

// 备用 mock 数据
const MOCK_DATA = [
  { rank: 1, title: '美联储宣布维持利率不变', hot: '1222.5万', hot_value: 12224622 },
  { rank: 2, title: '英格兰4:2克罗地亚', hot: '1216万', hot_value: 12159684 },
  { rank: 3, title: '实施就业优先战略"十五五"规划', hot: '1070.4万', hot_value: 10703642 },
  { rank: 4, title: '端午习俗知多少', hot: '1008.2万', hot_value: 10082086 },
  { rank: 5, title: '如何拿捏高考志愿填报', hot: '906.6万', hot_value: 9065504 },
  { rank: 6, title: '赛级龙舟观赛指南', hot: '779.1万', hot_value: 7790743 },
  { rank: 7, title: '吃上了心心念念的顺德鱼生', hot: '774.2万', hot_value: 7741838 },
  { rank: 8, title: '晒出我的封神旅行落地签', hot: '773.9万', hot_value: 7738745 },
  { rank: 9, title: '深圳暴雨致街道被淹系谣言', hot: '772.7万', hot_value: 7726602 },
  { rank: 10, title: 'C罗是否不该在世界杯首发了', hot: '770.5万', hot_value: 7705312 },
  { rank: 11, title: '苹果发布AirPods Pro', hot: '765.3万', hot_value: 7653000 },
  { rank: 12, title: 'AI绘画又出新花样', hot: '758.1万', hot_value: 7581000 },
  { rank: 13, title: '宋慧乔新剧开播', hot: '750.4万', hot_value: 7504000 },
  { rank: 14, title: '高考成绩陆续公布', hot: '745.2万', hot_value: 7452000 },
  { rank: 15, title: '新能源汽车销量创新高', hot: '740.8万', hot_value: 7408000 },
  { rank: 16, title: '周杰伦新歌上线', hot: '735.6万', hot_value: 7356000 },
  { rank: 17, title: '淄博烧烤又火了', hot: '730.1万', hot_value: 7301000 },
  { rank: 18, title: 'iPhone 16外观曝光', hot: '725.5万', hot_value: 7255000 },
  { rank: 19, title: '谷爱凌再夺金牌', hot: '720.3万', hot_value: 7203000 },
  { rank: 20, title: '哈尔滨冰雪大世界', hot: '715.9万', hot_value: 7159000 },
];

// 缓存热搜数据（5分钟更新一次）
let cachedHotspots = null;
let lastFetchTime = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5分钟

async function fetchHotspots() {
  const now = Date.now();
  if (cachedHotspots && now - lastFetchTime < CACHE_DURATION) {
    return cachedHotspots;
  }

  // 尝试 xxapi（免费，无需 token）
  try {
    const resp = await fetch(XXAPI_URL, { timeout: 5000 });
    if (resp.ok) {
      const data = await resp.json();
      if (data.code === 200 && data.data && data.data.length > 0) {
        cachedHotspots = data.data.map((item, idx) => ({
          rank: idx + 1,
          title: item.word || item.title || item.sentence,
          hot: item.hot_value || item.hot || '',
          hot_value: item.hot_value || 0,
          url: item.url || '',
        }));
        lastFetchTime = now;
        console.log(`[${new Date().toISOString()}] 热点数据已更新 (xxapi), 共 ${cachedHotspots.length} 条`);
        return cachedHotspots;
      }
    }
  } catch (e) {
    console.warn('xxapi 请求失败，尝试 istero...', e.message);
  }

  // 尝试 istero
  try {
    const resp = await fetch(ISTERO_URL, { timeout: 5000 });
    if (resp.ok) {
      const data = await resp.json();
      if (data.code === 200 && data.data && data.data.length > 0) {
        cachedHotspots = data.data;
        lastFetchTime = now;
        console.log(`[${new Date().toISOString()}] 热点数据已更新 (istero), 共 ${cachedHotspots.length} 条`);
        return cachedHotspots;
      }
    }
  } catch (e) {
    console.warn('istero 请求失败，使用 mock 数据', e.message);
  }

  // 兜底 mock 数据
  console.log(`[${new Date().toISOString()}] 使用 mock 数据`);
  cachedHotspots = MOCK_DATA;
  lastFetchTime = now;
  return cachedHotspots;
}

// 热搜 API 端点
app.get('/api/hotspots', async (req, res) => {
  try {
    const data = await fetchHotspots();
    res.json({ code: 200, data, updateTime: new Date(lastFetchTime).toISOString() });
  } catch (e) {
    res.status(500).json({ code: 500, message: '获取热点失败' });
  }
});

// 手动刷新
app.post('/api/hotspots/refresh', async (req, res) => {
  cachedHotspots = null;
  lastFetchTime = 0;
  const data = await fetchHotspots();
  res.json({ code: 200, data, updateTime: new Date(lastFetchTime).toISOString() });
});

// 代理页面（解决 iframe 跨域问题 - 部分网站可用）
app.get('/proxy', async (req, res) => {
  const url = req.query.url;
  if (!url) return res.status(400).send('Missing url parameter');
  try {
    const resp = await fetch(url, { timeout: 10000 });
    const body = await resp.text();
    const contentType = resp.headers.get('content-type') || '';
    res.set('Content-Type', contentType);
    res.send(body);
  } catch (e) {
    res.status(500).send('代理请求失败: ' + e.message);
  }
});

// ==================== 启动服务 ====================

app.listen(PORT, async () => {
  console.log(`\n  🚀 抖音热点浏览器已启动`);
  console.log(`  📡 本地地址: http://localhost:${PORT}`);
  console.log(`  🔥 热搜 API: http://localhost:${PORT}/api/hotspots`);
  console.log(`  ⏱️  缓存时间: ${CACHE_DURATION / 1000}秒\n`);
  // 预加载热点数据
  await fetchHotspots();
});