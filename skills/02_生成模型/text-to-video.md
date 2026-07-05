# 文生视频 (text-to-video)

## 元信息
- ID: gen-01
- 类别: 生成模型
- 适用模型: Sora / Runway Gen-3 / 可灵 / Pika / Veo
- 输入类型: 文本提示词 + 参考图(可选)
- 输出类型: 视频文件(mp4/webm)

## 描述
将分镜的视觉描述转化为视频片段。支持指定镜头运动、时长、画幅、风格,可挂载角色参考图与场景参考图以保证一致性。

## 输入参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| prompt | string | 是 | 视觉描述(来自 storyboard.visual) |
| duration | number | 否 | 时长(秒),默认 5 |
| aspect_ratio | string | 否 | 16:9 / 9:16 / 1:1 / 2.35:1 |
| motion | string | 否 | 镜头运动:push_in / pan / orbit / static |
| style | string | 否 | 风格参考 |
| character_refs | array | 否 | 角色参考图 URL/路径 |
| scene_refs | array | 否 | 场景参考图 URL/路径 |
| seed | number | 否 | 种子值,保持一致 |
| negative_prompt | string | 否 | 负面提示词 |

## 输出格式
```json
{
  "video_url": "https://cdn.example.com/gen/abc123.mp4",
  "duration": 5,
  "resolution": "1920x1080",
  "fps": 24,
  "seed": 8842139,
  "model": "kling-1.6",
  "metadata": {
    "prompt_tokens": 86,
    "generation_time_sec": 42
  }
}
```

## Prompt 模板
```
[文生视频调用 - 跨模型通用模板]

主提示词: {prompt}
镜头运动: {motion}
时长: {duration}s
画幅: {aspect_ratio}
风格: {style}
负面: {negative_prompt}

参考图:
- 角色: {character_refs}
- 场景: {scene_refs}

固定参数: seed={seed}, fps=24, motion_bucket=127

跨模型适配:
- Sora: prompt 自然语言长描述,不拆词
- Runway Gen-3: 镜头运动用 camera: 前缀,如 "camera: push in slowly"
- 可灵: 中文 prompt 表现更稳,运动用 "镜头缓慢推进"
- Pika: 短 prompt 更好,运动参数通过 motion 字段
```

## 调用示例
```json
{
  "skill": "text-to-video",
  "input": {
    "prompt": "An elderly Chinese woman with silver short hair sits by a window at dusk, warm amber sunlight casting long shadows, she slowly traces a black-and-white photo with her finger, melancholic, cinematic, 35mm film grain.",
    "duration": 5,
    "aspect_ratio": "2.35:1",
    "motion": "push_in",
    "style": "realistic, ishiguro-style",
    "character_refs": ["https://cdn.example.com/ref/alan.png"],
    "seed": 8842139
  }
}
```

## 注意事项
- 同一角色多镜头务必使用相同 seed + character_refs
- 复杂运动(orbit)在多数模型上易出现形变,建议拆为多镜头
- 单次生成时长建议 ≤10s,长镜头通过视频延展(video-extension)拼接
- 商用需确认所用模型的 license 与内容审核策略
