# 风格迁移 (style-transfer)

## 元信息
- ID: post-04
- 类别: 后期
- 适用模型: Stable Diffusion + ControlNet / Topaz / DomoAI / Runway V2V
- 输入类型: 视频 + 风格参考
- 输出类型: 风格化视频

## 描述
将实拍/生成视频转为指定风格(油画/水彩/动漫/赛博朋克等),与 video-to-video 区别在于更强调艺术风格而非重绘,通常保留原片结构。

## 输入参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| input_video | string | 是 | 输入视频 |
| style | string | 是 | 目标风格 |
| reference_image | string | 否 | 风格参考图(强于文字描述) |
| controlnet | string | 否 | depth/canny/lineart,默认 depth |
| strength | number | 否 | 强度 0-1,默认 0.6 |
| temporal_consistency | boolean | 否 | 时序一致性,默认 true |
| mask | string | 否 | 仅对指定区域应用 |

## 输出格式
```json
{
  "video_url": "https://cdn.example.com/style/out.mp4",
  "style": "studio ghibli watercolor",
  "strength": 0.6,
  "flicker_score": 0.04,
  "controlnet": "depth"
}
```

## Prompt 模板
```
[风格迁移 - 跨模型通用模板]

输入: {input_video}
风格: {style}
参考图: {reference_image}
ControlNet: {controlnet}
强度: {strength}
时序一致: {temporal_consistency}
遮罩: {mask}

适配建议:
- 写实风格化:Topaz Video AI 表现稳定
- 动漫化:DomoAI 直出效果好
- 油画/水彩:SD + ControlNet depth + 风格 LoRA
- 赛博朋克:Runway V2V + 强 prompt 描述

约束:
- 时序一致性必须开,否则闪烁严重
- strength > 0.7 易丢失原片结构,慎用
- 含人脸画面建议叠加 face restore 后处理
- 长视频分段处理,段间用首尾帧对齐避免接缝
```

## 调用示例
```json
{
  "skill": "style-transfer",
  "input": {
    "input_video": "https://cdn.example.com/raw/scene02.mp4",
    "style": "Studio Ghibli watercolor anime, soft pastel palette",
    "reference_image": "https://cdn.example.com/style/ghibli_ref.png",
    "controlnet": "depth",
    "strength": 0.65,
    "temporal_consistency": true
  }
}
```

## 注意事项
- 风格化后建议重新生成字幕,原字幕可能被破坏
- 商用风格 LoRA 需确认训练数据合规
- 与 color-grading 联动:先风格化再调色,统一调性
