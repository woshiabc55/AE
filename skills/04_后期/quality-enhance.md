# 画质增强 (quality-enhance)

## 元信息
- ID: post-07
- 类别: 后期
- 适用模型: Topaz Video AI / Real-ESRGAN / Video2X / RIFE + GFPGAN
- 输入类型: 视频
- 输出类型: 增强后视频

## 描述
对生成/老旧视频做降噪、锐化、超分、去压缩失真、人脸修复,提升整体观感。常作为生成视频的最后一道处理。

## 输入参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| input_video | string | 是 | 输入视频 |
| target_resolution | string | 否 | 目标分辨率,默认 1920x1080 |
| denoise | number | 否 | 降噪强度 0-1,默认 0.4 |
| sharpen | number | 否 | 锐化 0-1,默认 0.3 |
| face_restore | boolean | 否 | 人脸修复,默认 true |
| artifact_remove | boolean | 否 | AI 伪影去除,默认 true |
| fps_boost | number | 否 | 目标帧率,如 24→60 |

## 输出格式
```json
{
  "video_url": "https://cdn.example.com/enhance/out.mp4",
  "resolution": "1920x1080",
  "fps": 60,
  "denoise": 0.4,
  "face_restored_frames": 144,
  "processing_time_sec": 312
}
```

## Prompt 模板
```
[画质增强 - 跨模型通用模板]

输入: {input_video}
目标分辨率: {target_resolution}
降噪: {denoise}
锐化: {sharpen}
人脸修复: {face_restore}
伪影去除: {artifact_remove}
目标帧率: {fps_boost}

适配建议:
- Topaz Video AI: 综合质量最佳,商用首选
- Real-ESRGAN: 开源超分,适合本地部署
- Video2X: 开源,集成多模型
- GFPGAN: 人脸修复专用
- RIFE: 帧率提升最佳

约束:
- 生成视频常带 AI 伪影,artifact_remove 必开
- 人脸修复强度不宜过高,避免"塑料感"
- 帧率提升 24→60 OK,24→120 易出现伪影
- 降噪过度会丢失细节,建议 ≤0.5
- 输出建议保持原编码(H.264/265)
```

## 调用示例
```json
{
  "skill": "quality-enhance",
  "input": {
    "input_video": "https://cdn.example.com/raw/scene01.mp4",
    "target_resolution": "3840x2160",
    "denoise": 0.35,
    "sharpen": 0.25,
    "face_restore": true,
    "artifact_remove": true,
    "fps_boost": 60
  }
}
```

## 注意事项
- 4K 增强耗时显著,长视频建议分段并行处理
- 生成视频做增强前先做 quality check,避免放大瑕疵
- 与 face-swap / style-transfer 联动时,增强放最后一步
