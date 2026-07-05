# 声音克隆 (voice-clone)

## 元信息
- ID: audio-05
- 类别: 音频
- 适用模型: ElevenLabs Voice Clone / CosyVoice / XTTS-v2 / Fish Speech / 火山引擎
- 输入类型: 参考音频片段
- 输出类型: voice_id(可复用于 TTS)

## 描述
基于少量参考音频克隆音色,生成可用于 tts-dubbing 的 voice_id。支持零样本(3-30s)与微调(几分钟音频)两种模式。

## 输入参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| reference_audio | array | 是 | 参考音频 URL/路径列表 |
| reference_text | array | 否 | 对应文字稿(提升质量) |
| target_language | string | 否 | 目标语言,默认 zh-CN |
| mode | string | 否 | instant / finetune,默认 instant |
| name | string | 否 | 音色命名 |
| gender | string | 否 | 性别,辅助标注 |
| age_range | string | 否 | 年龄段 |

## 输出格式
```json
{
  "voice_id": "alan_clone_v1",
  "mode": "instant",
  "trained_on_sec": 18.5,
  "supported_languages": ["zh-CN", "en-US"],
  "quality_score": 0.87,
  "preview_url": "https://cdn.example.com/voice/preview.wav"
}
```

## Prompt 模板
```
[声音克隆 - 跨模型通用模板]

参考音频: {reference_audio}
对应文字: {reference_text}
目标语言: {target_language}
模式: {mode}
命名: {name}
性别: {gender}
年龄: {age_range}

跨模型适配:
- ElevenLabs Instant: 3-30s 即可,英文质量最佳
- ElevenLabs Pro: 需 30 分钟以上,质量最高
- CosyVoice: 开源,中英文零样本稳定
- XTTS-v2: 开源,支持 17 语言
- Fish Speech: 开源,中文情感丰富
- 火山引擎: 中文商用首选,合规

约束:
- 参考音频需干净人声(无 BGM/噪声),信噪比 > 20dB
- instant 模式建议 3-5 段不同情绪的 5-10s 音频
- finetune 模式建议 5-30 分钟素材,覆盖多场景多情绪
- 跨语言克隆质量会下降,目标语言若有参考更佳
```

## 调用示例
```json
{
  "skill": "voice-clone",
  "input": {
    "reference_audio": [
      "https://cdn.example.com/voice/alan_sample_01.wav",
      "https://cdn.example.com/voice/alan_sample_02.wav",
      "https://cdn.example.com/voice/alan_sample_03.wav"
    ],
    "reference_text": [
      "茶我泡了,你路上喝。",
      "我一个人过了二十年。",
      "别老往这儿跑。"
    ],
    "target_language": "zh-CN",
    "mode": "instant",
    "name": "alan_clone_v1",
    "gender": "female",
    "age_range": "elderly"
  }
}
```

## 注意事项
- 必须获得声音本人的书面授权,克隆在世真人声音存在法律风险
- 商用项目优先选择合规平台(火山、ElevenLabs Pro)
- 克隆质量参考 < 0.8 时建议改用 finetune 或追加样本
