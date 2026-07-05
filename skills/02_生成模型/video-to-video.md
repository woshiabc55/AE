# 视频生视频 (video-to-video)

## 元信息
- ID: gen-03
- 类别: 生成模型
- 适用模型: Runway Gen-3 / Stable Video Diffusion / WAN2.2 / DomoAI
- 输入类型: 源视频 + 风格指令
- 输出类型: 转换后视频

## 描述
对已有视频进行风格迁移、画质增强、主体替换、风格化重绘,常用于将实拍素材转为动画/油画/赛博朋克等风格,或对生成视频做统一调性处理。

## 输入参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| source_video | string | 是 | 源视频 URL/路径 |
| style | string | 是 | 目标风格描述 |
| strength | number | 否 | 风格强度 0-1,默认 0.6 |
| preserve_structure | boolean | 否 | 保留原结构,默认 true |
| preserve_motion | boolean | 否 | 保留原运动,默认 true |
| reference_style_image | string | 否 | 风格参考图 |
| fps | number | 否 | 输出帧率,默认 24 |

## 输出格式
```json
{
  "video_url": "https://cdn.example.com/v2v/out.mp4",
  "duration": 6.0,
  "fps": 24,
  "resolution": "1920x1080",
  "style_applied": "ghibli anime",
  "strength": 0.6,
  "frames_processed": 144
}
```

## Prompt 模板
```
[视频生视频 - 跨模型通用模板]

源视频: {source_video}
目标风格: {style}
风格强度: {strength}
保留结构: {preserve_structure}
保留运动: {preserve_motion}
风格参考图: {reference_style_image}
输出帧率: {fps}

适配建议:
- DomoAI: 强动画化,适合 2D 风格,直出效果好
- Runway Gen-3 V2V: 适合写实风格迁移,strength 0.4-0.7
- WAN2.2: 开源可控,适合 LoRA 自定义风格
- SVD: 仅做小幅增强,不适合强风格化

约束:
- 人脸区域建议加入 face preserve mask
- 高动态场景 strength ≤ 0.5,避免结构崩坏
- 时长 > 10s 需分段处理再拼接
```

## 调用示例
```json
{
  "skill": "video-to-video",
  "input": {
    "source_video": "https://cdn.example.com/raw/scene01.mp4",
    "style": "Studio Ghibli anime, soft watercolor backgrounds, warm tones",
    "strength": 0.65,
    "preserve_structure": true,
    "reference_style_image": "https://cdn.example.com/style/ghibli_ref.png"
  }
}
```

## 注意事项
- 风格化后人脸一致性容易丢失,需配合 face-restore 后处理
- 实拍素材建议先做抠像(matting)再风格化,避免背景污染
- 商用风格迁移需确认训练数据合规,避免模仿在世艺术家
