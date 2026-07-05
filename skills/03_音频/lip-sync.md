# 口型同步 (lip-sync)

## 元信息
- ID: audio-04
- 类别: 音频
- 适用模型: Wav2Lip / SadTalker / Sync2Lip / Hedra / MuseTalk
- 输入类型: 视频帧/角色图 + 音频
- 输出类型: 口型同步视频

## 描述
将 TTS 生成的对白音频与角色视频/图像进行口型对齐,使角色嘴型与音频内容匹配。支持视频驱动与单图驱动两种模式。

## 输入参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| video | string | 否 | 视频文件(视频模式) |
| image | string | 否 | 角色正脸图(图像模式,与 video 二选一) |
| audio | string | 是 | 对白音频 |
| face_detect | string | 否 | 人脸检测:自动/手动框选 |
| enhance | boolean | 否 | 是否人脸增强,默认 true |
| full_body | boolean | 否 | 是否驱动身体微动,默认 false |
| emotion | string | 否 | 表情覆盖,默认跟随音频 |
| output_fps | number | 否 | 输出帧率,默认 25 |

## 输出格式
```json
{
  "video_url": "https://cdn.example.com/lipsync/out.mp4",
  "duration_sec": 4.2,
  "fps": 25,
  "resolution": "1920x1080",
  "face_enhanced": true,
  "sync_score": 0.92
}
```

## Prompt 模板
```
[口型同步 - 跨模型通用模板]

输入: video={video} image={image}
音频: {audio}
人脸检测: {face_detect}
增强: {enhance}
驱动身体: {full_body}
表情覆盖: {emotion}
输出帧率: {output_fps}

跨模型适配:
- Wav2Lip: 经典开源,质量稳定但分辨率低,需配合 face enhance
- SadTalker: 单图驱动,带头部微动,适合静态角色图
- Hedra: 商用 API,质量最佳,支持全身驱动
- MuseTalk: 实时级速度,适合长视频
- Sync2Lip: 表情自然度好,适合近景特写

约束:
- 输入图/视频人脸占比建议 ≥20%,正脸表现最佳
- 长视频(>30s)建议分段处理,避免内存溢出
- 含多人脸画面需指定主角区域 mask
- 与 tts-dubbing 联动时,直接使用其 timestamps 提升对齐精度
```

## 调用示例
```json
{
  "skill": "lip-sync",
  "input": {
    "image": "https://cdn.example.com/ref/echo_portrait.png",
    "audio": "https://cdn.example.com/tts/echo_line01.wav",
    "enhance": true,
    "full_body": false,
    "emotion": "gentle curiosity"
  }
}
```

## 注意事项
- 侧脸/俯仰角度 > 30° 时效果显著下降,需先做正脸化处理
- 输出建议再次 face-restore,提升清晰度
- 真人风格口型同步存在 deepfake 风险,需声明授权
