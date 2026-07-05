# TTS 配音 (tts-dubbing)

## 元信息
- ID: audio-01
- 类别: 音频
- 适用模型: ElevenLabs / 火山引擎 / MiniMax / OpenAI TTS / CosyVoice
- 输入类型: 对白文本 + 情感标签
- 输出类型: 语音文件(wav/mp3)

## 描述
根据剧本对白与角色音色设定,生成带情感、节奏、停顿的配音音频。支持多角色同段对白、情感切换、语速控制。

## 输入参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| text | string | 是 | 对白文本(SSML 支持) |
| voice_id | string | 是 | 音色 ID(来自 voice-clone 或预置) |
| emotion | string | 否 | 情感:neutral/sad/happy/angry/whisper |
| speed | number | 否 | 语速 0.5-2.0,默认 1.0 |
| pitch | number | 否 | 音高 -12~+12,默认 0 |
| pause_override | array | 否 | 强制停顿 [{position: 5, duration: 0.5}] |
| sample_rate | number | 否 | 采样率,默认 24000 |
| language | string | 否 | 语言,默认 zh-CN |

## 输出格式
```json
{
  "audio_url": "https://cdn.example.com/tts/line01.wav",
  "duration_sec": 4.2,
  "sample_rate": 24000,
  "voice_id": "alan_v3",
  "emotion": "melancholic",
  "phonemes": ["...", "..."],
  "timestamps": [
    {"word": "回去吧", "start": 0.0, "end": 0.8},
    {"word": "茶我泡了", "start": 1.2, "end": 2.1}
  ]
}
```

## Prompt 模板
```
[TTS 配音 - 跨模型通用模板]

文本: {text}
音色: {voice_id}
情感: {emotion}
语速: {speed}
音高: {pitch}
强制停顿: {pause_override}
语言: {language}
采样率: {sample_rate}

跨模型适配:
- ElevenLabs: 情感表现最佳,支持 voice design
- 火山引擎: 中文情感稳定,支持 SSML
- MiniMax: 多角色对话一次性合成
- CosyVoice: 开源,可本地部署,支持零样本克隆
- OpenAI TTS: 自然度高但情感控制弱

约束:
- 含情感切换的句子建议拆分多次调用再拼接
- 长对白(>200字)需分段,避免韵律漂移
- 输出 timestamps 可对接 lip-sync 与字幕同步
```

## 调用示例
```json
{
  "skill": "tts-dubbing",
  "input": {
    "text": "……回去吧。<break time='0.4s'/>茶我泡了,你路上喝。",
    "voice_id": "alan_v3",
    "emotion": "melancholic",
    "speed": 0.85,
    "pause_override": [{"position": 4, "duration": 0.4}]
  }
}
```

## 注意事项
- 同一角色全片使用同一 voice_id 保证音色一致
- 与 lip-sync 联动:输出 timestamps 用于口型对齐
- 含专有名词/外语混读时,使用音素或拼音转写避免错读
