# 分镜脚本 (storyboard)

## 元信息
- ID: script-02
- 类别: 剧本与分镜
- 适用模型: GPT-4V / Claude / GLM-4V
- 输入类型: 剧本文本
- 输出类型: 分镜表(JSON + 描述)

## 描述
将剧本文本拆解为可执行的镜头分镜表,每个镜头包含景别、机位、运动、时长、画面描述、对白、音效,可直接对接视频生成模型或导演执行。

## 输入参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| script | string | 是 | 完整剧本文本 |
| shots_per_minute | number | 否 | 每分钟镜头数,默认 6 |
| visual_style | string | 否 | 视觉风格参考 |
| aspect_ratio | string | 否 | 画幅 16:9 / 9:16 / 2.35:1 |
| output_format | string | 否 | json / markdown,默认 json |

## 输出格式
```json
{
  "total_shots": 48,
  "shots": [
    {
      "id": 1,
      "scene": "S01",
      "duration_sec": 4,
      "shot_size": "特写",
      "camera_angle": "平视",
      "camera_move": "固定",
      "visual": "枯黄的手指划过相框中年轻时的合影",
      "dialogue": "",
      "sfx": "钟摆声、远处鸟鸣",
      "bgm": "低沉钢琴单音"
    }
  ]
}
```

## Prompt 模板
```
你是资深分镜师。请将以下剧本拆解为分镜表。

剧本:
{script}

约束:
- 节奏: 每分钟约 {shots_per_minute} 个镜头
- 视觉风格: {visual_style}
- 画幅: {aspect_ratio}
- 输出格式: {output_format}

每个镜头必须包含: id, scene, duration_sec, shot_size(远景/全景/中景/近景/特写), camera_angle(平视/仰视/俯视), camera_move(固定/推/拉/摇/移/跟/升降), visual(画面描述), dialogue, sfx, bgm。

要求:
1. 第一个镜头需建立环境与氛围
2. 对白场景使用正反打或越轴处理时需标注
3. 高潮段落镜头密度提升、时长缩短
4. 视觉描述需具体可执行,便于 AI 视频模型理解
```

## 调用示例
```json
{
  "skill": "storyboard",
  "input": {
    "script": "[S01 内 黄昏 老人公寓]\n阿岚坐在窗边...",
    "shots_per_minute": 5,
    "visual_style": "低饱和度暖调,手持质感",
    "aspect_ratio": "2.35:1"
  }
}
```

## 注意事项
- 单次调用建议不超过 10 分钟剧本,超出请分段
- 输出的 `visual` 字段可直接作为 text-to-video 的 prompt
- 涉及复杂运动镜头时,标注是否需要 motion-control 设备
