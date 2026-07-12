# 音乐收录工具

一个独立的多平台音乐收录 Web 应用:支持元数据搜索、本地收藏库管理与音频下载。

## 功能

- **多平台搜索**:网易云、QQ音乐、B站(统一搜索界面)
- **本地收藏库**:基于 SQLite,保存/删除/统计收录内容
- **音频下载**:B站公开视频音轨提取(yt-dlp + ffmpeg → MP3)
- **Web 界面**:单页应用,搜索 / 收藏库 / 下载任务三个标签页
- **平台可扩展**:继承 `Platform` 抽象类即可新增平台

## 平台支持说明

| 平台 | 元数据搜索 | 音频下载 | 说明 |
|------|:---:|:---:|------|
| B站 | ✓ | ✓ | yt-dlp 提取公开视频音轨 |
| 网易云音乐 | ✓ | ✗ | 商业曲库受版权保护,仅元数据 |
| QQ音乐 | ✓ | ✗ | 商业曲库受版权保护,仅元数据 |

> 网易云/QQ音乐的音频下载请使用官方客户端,以尊重著作权。

## 快速开始

```bash
cd music-collector
pip install -r requirements.txt
python3 -m uvicorn main:app --host 0.0.0.0 --port 8000
```

浏览器打开 http://localhost:8000

### B站 cookie 配置(可选但推荐)

B站对数据中心 IP 有反爬(返回 412)。在本机使用时,从浏览器复制 cookie 可显著提升可用性:

```bash
export BILI_COOKIE="buvid3=xxx; SESSDATA=xxx; ..."
python3 -m uvicorn main:app --host 0.0.0.0 --port 8000
```

获取方式:浏览器登录 bilibili.com → F12 开发者工具 → Application/存储 → Cookies → 复制 `buvid3`、`SESSDATA`、`bili_jct` 等字段。

## 项目结构

```
music-collector/
├── main.py              # FastAPI 路由与启动入口
├── config.py            # 配置(路径、平台开关、cookie)
├── downloader.py        # yt-dlp 下载器 + 任务管理
├── requirements.txt
├── platforms/
│   ├── base.py          # Platform 抽象类 + Track 数据模型
│   ├── bilibili.py      # B站:搜索 + yt-dlp 下载
│   ├── netease.py       # 网易云:元数据搜索
│   └── qqmusic.py       # QQ音乐:元数据搜索
├── db/
│   └── database.py      # SQLite 数据访问层
├── static/
│   ├── index.html       # 单页应用
│   ├── style.css
│   └── app.js
└── downloads/           # 下载的音频文件
```

## API 速览

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/platforms` | 列出可用平台 |
| GET | `/api/search?platform=&keyword=&limit=` | 搜索 |
| GET | `/api/library` | 列出收藏库 |
| POST | `/api/library` | 保存一条轨道(body 为 Track) |
| DELETE | `/api/library/{platform}/{track_id}` | 删除 |
| GET | `/api/library/stats` | 库统计 |
| POST | `/api/download` | 提交下载任务 |
| GET | `/api/download/{job_id}` | 查询任务状态 |
| GET | `/api/downloads/jobs` | 所有任务 |
| POST | `/api/library/finalize/{job_id}` | 下载完成后入库 |
| GET | `/api/file/{platform}/{track_id}` | 流式播放/下载文件 |

## 扩展新平台

1. 在 `platforms/` 新建模块,继承 `Platform`
2. 实现 `search` / `get_track` / (可选)`resolve_download_url`
3. 在 `platforms/__init__.py` 注册:`_register(YourPlatform())`

## 法律与版权声明

本工具仅供**个人学习与已授权内容的本地收录**。

- B站音轨通过 [yt-dlp](https://github.com/yt-dlp/yt-dlp) 提取公开视频,请遵守 [B站用户协议](https://www.bilibili.com/) 与著作权法,仅下载您有权访问的内容
- 网易云/QQ音乐仅提供元数据搜索,不下载受版权保护的音频
- **禁止**将本工具用于商业用途、批量抓取、传播未授权内容
- 使用者自行承担一切法律责任

## 技术栈

- 后端:Python 3.14 + FastAPI + httpx + yt-dlp + aiosqlite
- 前端:原生 HTML/CSS/JS(无构建步骤)
- 存储:SQLite
- 音频转码:ffmpeg
