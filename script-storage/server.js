/**
 * 《同桌》剧本存放服务
 * 提供：剧本列表、剧本内容查看、SVG 图标、剧本文件下载
 */
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// 静态资源：图标
app.use('/public', express.static(path.join(__dirname, 'public')));

// 剧本目录
const SCRIPTS_DIR = path.join(__dirname, 'scripts');

// 读取剧本列表
function getScriptList() {
  if (!fs.existsSync(SCRIPTS_DIR)) return [];
  return fs.readdirSync(SCRIPTS_DIR)
    .filter(f => f.endsWith('.txt'))
    .map(f => {
      const filePath = path.join(SCRIPTS_DIR, f);
      const stat = fs.statSync(filePath);
      return {
        filename: f,
        size: stat.size,
        mtime: stat.mtime.toISOString(),
        url: `/api/scripts/${encodeURIComponent(f)}`
      };
    });
}

// 读取单个剧本内容
function getScriptContent(filename) {
  const filePath = path.join(SCRIPTS_DIR, filename);
  if (!fs.existsSync(filePath)) return null;
  return fs.readFileSync(filePath, 'utf-8');
}

// ====== API 路由 ======

// 获取剧本列表
app.get('/api/scripts', (req, res) => {
  res.json({ code: 0, data: getScriptList() });
});

// 获取单个剧本内容
app.get('/api/scripts/:filename', (req, res) => {
  const filename = decodeURIComponent(req.params.filename);
  const content = getScriptContent(filename);
  if (content === null) {
    return res.status(404).json({ code: 404, message: '剧本不存在' });
  }
  res.json({ code: 0, data: { filename, content } });
});

// 下载剧本
app.get('/api/scripts/:filename/download', (req, res) => {
  const filename = decodeURIComponent(req.params.filename);
  const filePath = path.join(SCRIPTS_DIR, filename);
  if (!fs.existsSync(filePath)) {
    return res.status(404).send('剧本不存在');
  }
  res.download(filePath, filename);
});

// ====== 页面路由 ======

// 首页：剧本管理界面
app.get('/', (req, res) => {
  const scripts = getScriptList();
  const scriptRows = scripts.map(s => `
    <tr>
      <td><a href="/viewer?file=${encodeURIComponent(s.filename)}">${s.filename}</a></td>
      <td>${(s.size / 1024).toFixed(2)} KB</td>
      <td>${new Date(s.mtime).toLocaleString('zh-CN')}</td>
      <td>
        <a class="btn" href="/viewer?file=${encodeURIComponent(s.filename)}">查看</a>
        <a class="btn" href="/api/scripts/${encodeURIComponent(s.filename)}/download">下载</a>
      </td>
    </tr>
  `).join('');

  res.send(`<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>《同桌》剧本库</title>
  <link rel="icon" type="image/svg+xml" href="/public/icon.svg">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
      background: linear-gradient(135deg, #FFE9B5 0%, #F5B45A 100%);
      min-height: 100vh;
      color: #2C3E50;
    }
    .container { max-width: 960px; margin: 0 auto; padding: 40px 24px; }
    .header {
      display: flex; align-items: center; gap: 20px;
      background: rgba(255,255,255,0.85);
      padding: 24px 28px; border-radius: 16px; margin-bottom: 28px;
      box-shadow: 0 8px 24px rgba(60,40,20,0.12);
    }
    .header img { width: 72px; height: 72px; border-radius: 14px; }
    .header h1 { font-size: 24px; font-weight: 700; }
    .header p { color: #6b5a4a; margin-top: 4px; font-size: 14px; }
    .card {
      background: rgba(255,255,255,0.92);
      border-radius: 16px; padding: 28px;
      box-shadow: 0 8px 24px rgba(60,40,20,0.12);
    }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 12px 10px; text-align: left; border-bottom: 1px solid #f0e6d6; }
    th { font-size: 13px; color: #8a6a4a; font-weight: 600; }
    td { font-size: 14px; }
    td a { color: #5D3A1A; text-decoration: none; }
    .btn {
      display: inline-block; padding: 4px 10px; margin-right: 6px;
      background: #5D3A1A; color: #fff !important; border-radius: 6px;
      font-size: 12px; text-decoration: none;
    }
    .btn:hover { background: #3D2A1E; }
    .empty { text-align: center; color: #8a6a4a; padding: 40px; }
    .footer { text-align: center; margin-top: 30px; color: #6b5a4a; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <img src="/public/icon.svg" alt="图标">
      <div>
        <h1>《同桌》剧本库</h1>
        <p>短片分镜头剧本存放与查阅服务</p>
      </div>
    </div>
    <div class="card">
      <table>
        <thead>
          <tr>
            <th>剧本文件</th>
            <th>大小</th>
            <th>更新时间</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          ${scriptRows || '<tr><td colspan="4" class="empty">暂无剧本文件</td></tr>'}
        </tbody>
      </table>
    </div>
    <div class="footer">Node.js 剧本存放服务 · Powered by Express</div>
  </div>
</body>
</html>`);
});

// 剧本查看页
app.get('/viewer', (req, res) => {
  const filename = req.query.file;
  if (!filename) return res.redirect('/');
  const content = getScriptContent(decodeURIComponent(filename));
  if (content === null) return res.status(404).send('剧本不存在');

  // 转义 HTML 特殊字符
  const escaped = content
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  res.send(`<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${filename} - 剧本查看</title>
  <link rel="icon" type="image/svg+xml" href="/public/icon.svg">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Courier New', 'PingFang SC', monospace;
      background: #FAF3E0;
      color: #2C3E50;
    }
    .toolbar {
      background: #5D3A1A; padding: 12px 24px;
      display: flex; align-items: center; gap: 16px;
      position: sticky; top: 0; z-index: 10;
    }
    .toolbar a { color: #FFE9B5; text-decoration: none; font-size: 14px; }
    .toolbar a:hover { text-decoration: underline; }
    .toolbar .title { color: #fff; font-weight: 600; }
    .content {
      max-width: 900px; margin: 0 auto; padding: 32px 24px;
      white-space: pre-wrap; line-height: 1.8; font-size: 14px;
    }
    .back-btn {
      background: #FFE9B5; color: #5D3A1A !important;
      padding: 4px 12px; border-radius: 6px;
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <a class="back-btn" href="/">&larr; 返回</a>
    <span class="title">${filename}</span>
    <a href="/api/scripts/${encodeURIComponent(filename)}/download">下载</a>
  </div>
  <pre class="content">${escaped}</pre>
</body>
</html>`);
});

// 启动服务
app.listen(PORT, () => {
  console.log('========================================');
  console.log('  《同桌》剧本存放服务已启动');
  console.log('========================================');
  console.log(`  首页:     http://localhost:${PORT}`);
  console.log(`  API列表: http://localhost:${PORT}/api/scripts`);
  console.log(`  图标:    http://localhost:${PORT}/public/icon.svg`);
  console.log('----------------------------------------');
  console.log(`  剧本目录: ${SCRIPTS_DIR}`);
  const scripts = getScriptList();
  console.log(`  已加载剧本: ${scripts.length} 个`);
  scripts.forEach(s => console.log(`    - ${s.filename}`));
  console.log('========================================');
});
