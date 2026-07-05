# 自动字幕 (auto-subtitle)

## 元信息
- ID: post-03
- 类别: 后期
- 适用模型: Whisper large-v3 / Paraformer / FunASR + LLM 翻译
- 输入类型: 视频或音频
- 输出类型: SRT/ASS 字幕 + 双语字幕

## 描述
基于 ASR 自动转录对白,生成带时间戳的字幕文件。支持双语字幕、说话人分离、标点修复、专有名词校正。

## 输入参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| input | string | 是 | 视频/音频 URL |
| source_language | string | 是 | 源语言 |
| target_language | string | 否 | 翻译目标语言(双语) |
| diarize | boolean | 否 | 说话人分离,默认 true |
| format | string | 否 | srt / ass / vtt,默认 srt |
| max_chars | number | 否 | 单行最大字数,默认 18(中)/42(英) |
| fix_punctuation | boolean | 否 | 标点修复,默认 true |
| glossary | array | 否 | 专有名词词典 [{src: "ECHO", dst: "回声"}] |

## 输出格式
```text
1
00:00:00,200 --> 00:00:03,800
[阿岚] ……回去吧。茶我泡了,你路上喝。

2
00:00:04,100 --> 00:00:06,500
[ECHO] 但我必须照顾您,这是我的职责。

3
00:00:06,800 --> 00:00:10,200
[阿岚] 我一个人过了二十年。
```

## Prompt 模板
```
[自动字幕 - 跨模型通用模板]

输入: {input}
源语言: {source_language}
目标语言: {target_language}
说话人分离: {diarize}
格式: {format}
单行字数: {max_chars}
标点修复: {fix_punctuation}
专有名词: {glossary}

跨模型适配:
- Whisper large-v3: 多语言泛化最佳,带时间戳
- Paraformer: 中文准确率最高
- FunASR: 开源,中文友好,支持热词
- pyannote diarize: 说话人分离最佳

后处理:
- 标点修复用 LLM 二次校正(去口语化"那个""然后")
- 翻译用 LLM 整段翻译,保持上下文
- 时间戳对齐到字幕边界,不在词中间断句

约束:
- 单行字幕时长 1.5-7s,字数不超 max_chars
- 双语字幕:上行原文,下行译文,ASS 用双重样式
- 专有名词必须使用 glossary 替换
```

## 调用示例
```json
{
  "skill": "auto-subtitle",
  "input": {
    "input": "https://cdn.example.com/raw/final.mp4",
    "source_language": "zh-CN",
    "target_language": "en-US",
    "diarize": true,
    "format": "srt",
    "max_chars": 18,
    "glossary": [{"src": "回声", "dst": "ECHO"}]
  }
}
```

## 注意事项
- ASR 在 BGM 较强场景准确率会下降,建议先用音轨分离
- 双语字幕需先做好断句对齐,避免翻译错位
- 说话人分离需配合 voice-clone 库做身份匹配
