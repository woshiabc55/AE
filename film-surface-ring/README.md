# 《地上环带》宏观篇：人类寂灭 — 影视大片创作包

> **8 分钟原创影视大片 · 完整创意交付包**
> 类型：科幻宏观纪录片 | 画幅：16:9 | 分辨率：1080p
> 生成模型：Doubao Seedance 1.5 Pro

---

## 交付包内容

```
film-surface-ring/
├── README.md                          ← 本文件（使用说明）
├── scripts/
│   └── SCREENPLAY.md                  ← 完整剧本（世界观+四幕+旁白）
├── storyboard/
│   └── STORYBOARD.md                  ← 分镜脚本（20 镜头 prompt 清单）
├── generate_videos.sh                 ← 视频批量生成脚本
└── video-clips/                       ← 视频输出目录（生成后自动填充）
```

---

## 一、作品概述

### 作品名称
《地上环带》宏观篇：人类寂灭

### 玩法类型 / 内容类型
影视级科幻宏观纪录片（8 分钟短片）

### 屏幕方向
横屏 16:9（电影标准画幅）

### 一句话说明
以宏观视角俯瞰人类在地球赤道建造的巨型环形结构「地上环带」，从奠基、辉煌到衰败、寂灭的四幕史诗，讲述文明终将归于寂静的宿命。

### 四幕结构

| 幕 | 时段 | 主题 | 情绪 |
|----|------|------|------|
| 第一幕·奠基 | 0:00-2:00 | 巨构从地表升起 | 庄严、希望 |
| 第二幕·辉煌 | 2:00-4:00 | 文明在环带上繁荣 | 壮丽、自豪 |
| 第三幕·裂痕 | 4:00-6:00 | 资源枯竭与衰败 | 苍凉、哀伤 |
| 第四幕·寂灭 | 6:00-8:00 | 环带独行于寂静地球 | 寂静、永恒 |

---

## 二、如何生成视频

### 前置条件

1. **API 密钥**：需要以下任一环境变量
   - `ARK_API_KEY`
   - `MODEL_VIDEO_API_KEY`
   - `MODEL_AGENT_API_KEY`

2. **Python 依赖**：
   ```bash
   pip install httpx
   ```

3. **生成脚本**：已内置在 `generate_videos.sh`

### 配置 API 密钥

```bash
# 方式一：临时设置（当前终端有效）
export ARK_API_KEY="your-api-key-here"

# 方式二：写入环境文件（永久生效）
echo 'export ARK_API_KEY="your-api-key-here"' >> ~/.bashrc
source ~/.bashrc
```

### 执行生成

```bash
# 进入项目目录
cd /workspace/film-surface-ring

# 赋予执行权限（首次运行）
chmod +x generate_videos.sh

# 执行批量生成（20 个镜头，约需 30-60 分钟）
./generate_videos.sh
```

### 单独生成某个镜头

```bash
# 示例：只生成第一个镜头
python /data/user/skills/byted-seedance-video-generate/scripts/video_generate.py \
  -p "Cinematic shot from deep space slowly pushing toward Earth..." \
  -n "01-act1-space-earth" \
  -r 16:9 -d 10 --resolution 1080p \
  -m doubao-seedance-1-5-pro-251215 \
  --no-watermark
```

### 查询生成状态

如果生成超时，脚本会返回 `task_id`，可用以下命令查询：

```bash
python /data/user/skills/byted-seedance-video-generate/scripts/video_generate.py \
  -q "cgt-xxxxxxxxxxxxx"
```

---

## 三、后期制作指南

### 1. 视频拼接

生成完成后，`video-clips/` 目录将包含 20 个视频片段（每个约 10 秒）。

**推荐工具**：DaVinci Resolve（免费）、Adobe Premiere、Final Cut Pro

**拼接顺序**（按镜头编号 01-20 顺序排列）：
```
01 → 02 → 03 → 04 → 05    （第一幕·奠基）
[2秒黑场转场]
06 → 07 → 08 → 09 → 10    （第二幕·辉煌）
[2秒黑场转场]
11 → 12 → 13 → 14 → 15    （第三幕·裂痕）
[2秒黑场转场]
16 → 17 → 18 → 19 → 20    （第四幕·寂灭）
```

### 2. 镜头延展

每个镜头 10 秒，共 200 秒素材。需扩展至 480 秒（8 分钟）：

- **慢放**：将关键镜头放慢至 0.5x（如太空俯瞰、寂静环带）
- **循环**：延时类镜头可首尾循环（如巨构生长、自然回归）
- **静帧延展**：终章镜头可定格最后帧 3-5 秒

### 3. 旁白录制

完整旁白见 `scripts/SCREENPLAY.md`，共约 1800 字。

**TTS 方案**：
```bash
# 使用 Edge TTS（免费）
pip install edge-tts
edge-tts --voice zh-CN-YunxiNeural --rate=-10% \
  --text "$(cat scripts/narration.txt)" \
  --write-audio narration.mp3
```

**真人配音**：建议男声，沉稳低沉，语速偏慢（约 3.5 字/秒）

### 4. 配乐建议

| 幕 | 风格 | 参考情绪 |
|----|------|----------|
| 第一幕 | 史诗交响，管弦渐强 | 庄严希望 |
| 第二幕 | 华丽弦乐，空灵人声 | 壮丽辉煌 |
| 第三幕 | 弦乐减弱，钢琴独奏 | 苍凉哀伤 |
| 第四幕 | 极简钢琴→环境音→静默 | 寂静永恒 |

**AI 配乐工具**：Suno AI、AIVA、Artlist

### 5. 字幕

终章镜头叠加字幕：
```
人类曾在此停留。
环带，是他们最后的低语。
```

---

## 四、假设与默认值

本创作包采用以下默认设定：

| 项目 | 默认值 | 说明 |
|------|--------|------|
| 画幅 | 16:9 横屏 | 电影标准画幅 |
| 分辨率 | 1080p | 可升级至 4K |
| 单镜时长 | 10 秒 | 模型上限 12 秒 |
| 镜头总数 | 20 个 | 四幕各 5 个核心镜头 |
| 模型 | doubao-seedance-1-5-pro-251215 | 支持更高画质 |
| 水印 | 关闭 | `--no-watermark` |
| 屏幕方向 | 横屏 | 适合影视/纪录片场景 |
| 旁白字数 | 约 1800 字 | 对应 8 分钟朗读 |
| 存档 | 不涉及 | 纯视频内容 |

---

## 五、内容合规说明

- ✅ 原创故事，世界观、人物、情节均为虚构
- ✅ 未使用任何知名 IP、角色、商标
- ✅ 无暴力、低俗、违法内容
- ✅ 无站外跳转、二维码、营销信息
- ✅ 主题为科幻宏观叙事，价值中立

---

## 六、文件清单

| 文件 | 用途 | 大小 |
|------|------|------|
| `README.md` | 使用说明（本文件） | ~5KB |
| `scripts/SCREENPLAY.md` | 完整剧本与旁白 | ~15KB |
| `storyboard/STORYBOARD.md` | 分镜 prompt 清单 | ~12KB |
| `generate_videos.sh` | 视频批量生成脚本 | ~6KB |
| `video-clips/` | 视频输出目录 | 生成后填充 |

---

## 七、快速开始

```bash
# 1. 配置 API 密钥
export ARK_API_KEY="your-key"

# 2. 安装依赖
pip install httpx

# 3. 生成全部视频
cd /workspace/film-surface-ring
chmod +x generate_videos.sh
./generate_videos.sh

# 4. 后期拼接（使用 DaVinci Resolve 等）
#    按 01-20 顺序拼接，叠加旁白与配乐

# 5. 导出成片
#    1080p / 16:9 / 8 分钟
```

---

*本作品为原创创作，所有内容均为虚构。*
