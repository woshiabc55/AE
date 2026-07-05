# AI 影视技能库 (AI Film Skills)

> 共 25 个技能,覆盖剧本与分镜、生成模型、音频、后期四大方向。每个技能独立成文件,可被 AI Agent 单独调用,也可串联成完整工作流。

## 技能总览

### 01 剧本与分镜(5 个)

| ID | 技能 | 文件 | 用途 |
|----|------|------|------|
| script-01 | 剧本创作 | [script-writing.md](./01_剧本与分镜/script-writing.md) | 主题→完整剧本 |
| script-02 | 分镜脚本 | [storyboard.md](./01_剧本与分镜/storyboard.md) | 剧本→分镜表 |
| script-03 | 角色设定 | [character-design.md](./01_剧本与分镜/character-design.md) | 角色→设定卡+视觉提示词 |
| script-04 | 场景设计 | [scene-design.md](./01_剧本与分镜/scene-design.md) | 场景→美术设定+视觉提示词 |
| script-05 | 对白润色 | [dialogue-polish.md](./01_剧本与分镜/dialogue-polish.md) | 对白→潜台词化润色 |

### 02 生成模型(5 个)

| ID | 技能 | 文件 | 用途 |
|----|------|------|------|
| gen-01 | 文生视频 | [text-to-video.md](./02_生成模型/text-to-video.md) | 文本→视频片段 |
| gen-02 | 图生视频 | [image-to-video.md](./02_生成模型/image-to-video.md) | 静态图→视频 |
| gen-03 | 视频生视频 | [video-to-video.md](./02_生成模型/video-to-video.md) | 视频→风格化视频 |
| gen-04 | 文生图 | [text-to-image.md](./02_生成模型/text-to-image.md) | 文本→参考图 |
| gen-05 | 3D 场景生成 | [3d-scene-gen.md](./02_生成模型/3d-scene-gen.md) | 文本/图→3D 模型 |

### 03 音频(5 个)

| ID | 技能 | 文件 | 用途 |
|----|------|------|------|
| audio-01 | TTS 配音 | [tts-dubbing.md](./03_音频/tts-dubbing.md) | 对白→语音 |
| audio-02 | BGM 生成 | [bgm-generation.md](./03_音频/bgm-generation.md) | 情绪→背景音乐 |
| audio-03 | 音效设计 | [sound-effect.md](./03_音频/sound-effect.md) | 描述→音效 |
| audio-04 | 口型同步 | [lip-sync.md](./03_音频/lip-sync.md) | 音频+视频→口型对齐 |
| audio-05 | 声音克隆 | [voice-clone.md](./03_音频/voice-clone.md) | 参考音频→voice_id |

### 04 后期(10 个)

| ID | 技能 | 文件 | 用途 |
|----|------|------|------|
| post-01 | 智能剪辑 | [smart-editing.md](./04_后期/smart-editing.md) | 分镜+素材→EDL+ffmpeg |
| post-02 | 调色 | [color-grading.md](./04_后期/color-grading.md) | 视频+风格→调色后视频+LUT |
| post-03 | 自动字幕 | [auto-subtitle.md](./04_后期/auto-subtitle.md) | 视频→SRT/ASS 字幕 |
| post-04 | 风格迁移 | [style-transfer.md](./04_后期/style-transfer.md) | 视频+风格→风格化视频 |
| post-05 | 特效合成 | [vfx.md](./04_后期/vfx.md) | 视频+特效描述→合成视频 |
| post-06 | 人脸替换 | [face-swap.md](./04_后期/face-swap.md) | 视频+目标脸→换脸视频 |
| post-07 | 画质增强 | [quality-enhance.md](./04_后期/quality-enhance.md) | 视频→降噪超分修复 |
| post-08 | 视频补帧 | [frame-interpolation.md](./04_后期/frame-interpolation.md) | 视频→高帧率视频 |
| post-09 | 智能抠像 | [matting.md](./04_后期/matting.md) | 视频→前景+alpha |
| post-10 | 视频延展 | [video-extension.md](./04_后期/video-extension.md) | 短视频→长视频 |

## 推荐工作流

### 流程 A:从主题到成片(全自动)

```
1. script-writing        主题 → 完整剧本
2. character-design      角色 → 设定卡 + visual_prompt
3. scene-design          场景 → 美术设定 + visual_prompt
4. storyboard            剧本 → 分镜表(含 visual/sfx/bgm)
5. text-to-image         角色/场景 visual_prompt → 参考图
6. image-to-video        参考图 + 分镜.visual → 镜头视频
7. video-extension       短镜头 → 长镜头(可选)
8. voice-clone           参考音频 → voice_id
9. tts-dubbing           对白 + voice_id → 配音
10. lip-sync             配音 + 镜头视频 → 口型对齐
11. bgm-generation       mood → BGM
12. sound-effect         sfx 描述 → 音效
13. smart-editing        分镜表 + 镜头 + BGM → 粗剪
14. auto-subtitle        成片 → 字幕
15. color-grading        风格 → 调色
16. quality-enhance      → 降噪超分
17. 最终成片
```

### 流程 B:实拍素材 AI 增强

```
1. matting               实拍 → 前景抠像
2. vfx                   添加特效
3. style-transfer        风格化(可选)
4. color-grading         调色统一
5. frame-interpolation   补帧到 60fps
6. quality-enhance       超分到 4K
7. auto-subtitle         自动字幕
```

### 流程 C:虚拟演员流水线

```
1. character-design      虚拟角色设定
2. text-to-image         多角度参考图
3. voice-clone           演员声线克隆
4. tts-dubbing           剧本对白 → 配音
5. lip-sync              参考图 + 配音 → 口型视频
6. image-to-video        参考图驱动多镜头
7. smart-editing         拼接成片
```

## 技能文件 Schema

每个技能文件均包含以下章节:

```markdown
# 技能名 (skill-id)

## 元信息
- ID / 类别 / 适用模型 / 输入类型 / 输出类型

## 描述
技能功能与边界

## 输入参数
参数表(参数 / 类型 / 必填 / 说明)

## 输出格式
JSON / YAML / 文本示例

## Prompt 模板
可执行的跨模型调用模板

## 调用示例
完整 JSON 调用样例

## 注意事项
合规风险、性能陷阱、联动建议
```

## 调用约定

- 所有技能以 JSON 调用,顶层字段 `skill`(技能 ID)与 `input`(参数对象)
- 文件类输入统一用 URL 或本地路径,输出同样返回 URL
- 长任务(>30s)建议异步,返回 `task_id` 后轮询
- 同一项目内多技能共享 `seed` / `voice_id` / `visual_prompt` 等以保证一致性

## 合规提示

- 真人声音/人脸克隆必须获得书面授权
- 风格迁移不可直接模仿在世艺术家
- 商用素材需确认所用模型的 license
- 深度伪造公众人物/未成年人存在刑事风险
- 输出建议添加 AI 生成水印(部分平台强制)
