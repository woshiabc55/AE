# 音效设计 (sound-effect)

## 元信息
- ID: audio-03
- 类别: 音频
- 适用模型: AudioLDM2 / Stable Audio / ElevenLabs SFX / AudioGen
- 输入类型: 音效描述 + 时长
- 输出类型: 音效文件(wav)

## 描述
根据分镜的 sfx 字段生成对应音效,如脚步、开门、雨声、机械运转等。支持环境音、拟音、冲击音三类。

## 输入参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| description | string | 是 | 音效描述 |
| category | string | 否 | foley/ambient/impact/synth |
| duration | number | 否 | 时长(秒),默认 2 |
| perspective | string | 否 | 近景/中景/远景,影响混响 |
| layered | boolean | 否 | 是否分层输出(多 wav),默认 false |
| loop | boolean | 否 | 可循环,默认 false |
| reference | string | 否 | 参考音效 |

## 输出格式
```json
{
  "audio_url": "https://cdn.example.com/sfx/door_close.wav",
  "duration_sec": 1.8,
  "category": "foley",
  "layers": [
    {"name": "wood_creak", "url": "..."},
    {"name": "latch_click", "url": "..."},
    {"name": "air_pressure", "url": "..."}
  ],
  "loopable": false
}
```

## Prompt 模板
```
[音效设计 - 跨模型通用模板]

描述: {description}
类别: {category}
时长: {duration}s
透视: {perspective}
分层: {layered}
可循环: {loop}
参考: {reference}

跨模型适配:
- Stable Audio: 环境音与拟音表现稳定
- ElevenLabs SFX: 短冲击音效果好
- AudioLDM2: 开源,可本地部署
- AudioGen: 文本到音效,泛化能力一般

约束:
- 复合音效(如"开门+脚步+风声")建议分层生成再混音
- 拟音类需精确描述材质,如"老木门,黄铜把手,轻微吱呀"
- 环境音建议时长 ≥10s,设置为可循环
- 与对白同场景时,音效需避开人声频段
```

## 调用示例
```json
{
  "skill": "sound-effect",
  "input": {
    "description": "An old wooden door slowly closing, brass latch clicking, faint draft of air, distant tick of a wall clock",
    "category": "foley",
    "duration": 2.5,
    "perspective": "中景",
    "layered": true
  }
}
```

## 注意事项
- 多音效同场景需做空间混响统一,避免"贴片感"
- 输出 layered=true 时,可在混音阶段单独调整各层音量
- 商用音效库通常更经济,生成仅用于补足缺失素材
