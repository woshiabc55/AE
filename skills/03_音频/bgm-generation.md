# BGM 生成 (bgm-generation)

## 元信息
- ID: audio-02
- 类别: 音频
- 适用模型: Suno / Udio / MusicGen / Stable Audio / YuE
- 输入类型: 风格描述 + 情绪 + 时长
- 输出类型: 音乐文件(mp3/wav) + 结构标记

## 描述
根据场景情绪、节奏需求生成原创背景音乐,支持指定乐器、BPM、段落结构(intro/verse/chorus/outro)。可用于影视配乐、片头、过场。

## 输入参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| mood | string | 是 | 情绪:melancholic/tense/epic/warm |
| genre | string | 否 | 曲风:piano ambient/orchestral/lofi |
| instruments | array | 否 | 乐器列表 |
| bpm | number | 否 | 节奏,默认 80 |
| duration | number | 否 | 时长(秒),默认 30 |
| structure | array | 否 | 段落 [{section: "intro", duration: 8}] |
| reference | string | 否 | 参考曲目风格(不可直接复制) |
| vocals | boolean | 否 | 是否含人声,默认 false |
| loop | boolean | 否 | 是否可循环,默认 false |

## 输出格式
```json
{
  "audio_url": "https://cdn.example.com/bgm/scene01.mp3",
  "duration_sec": 32,
  "bpm": 72,
  "key": "A minor",
  "structure": [
    {"section": "intro", "start": 0, "end": 8},
    {"section": "main", "start": 8, "end": 24},
    {"section": "outro", "start": 24, "end": 32}
  ],
  "stem_url": "https://cdn.example.com/bgm/scene01_stems.zip",
  "loop_points": {"start": 8.0, "end": 24.0}
}
```

## Prompt 模板
```
[BGM 生成 - 跨模型通用模板]

情绪: {mood}
曲风: {genre}
乐器: {instruments}
BPM: {bpm}
时长: {duration}s
结构: {structure}
参考风格: {reference}
含人声: {vocals}
可循环: {loop}

跨模型适配:
- Suno: 完整曲风表现最好,自带人声
- Udio: 音质最佳,但时长限制 2 分钟
- Stable Audio: 乐器分离度高,适合做 stem
- MusicGen: 开源可控,Melody 模型可基于旋律生成
- YuE: 中文歌曲生成,适合做带歌词的曲

约束:
- 影视配乐建议 loop=true,生成主段可循环铺底
- 与对白同场景时,bgm 需预留中频频段,避免与语音打架
- 商用需确认训练数据来源,避免版权风险
```

## 调用示例
```json
{
  "skill": "bgm-generation",
  "input": {
    "mood": "melancholic, gentle, with hint of warmth",
    "genre": "solo piano ambient",
    "instruments": ["piano", "soft strings pad"],
    "bpm": 68,
    "duration": 45,
    "structure": [
      {"section": "intro", "duration": 8},
      {"section": "main", "duration": 30},
      {"section": "outro", "duration": 7}
    ],
    "loop": true
  }
}
```

## 注意事项
- 多场景项目建议固定 BPM 与调性,保持配乐统一
- 输出 stem 可用于智能剪辑中按段落混音
- 避免直接模仿在世作曲家风格,描述用情绪而非人名
