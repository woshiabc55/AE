# 文生图 (text-to-image)

## 元信息
- ID: gen-04
- 类别: 生成模型
- 适用模型: Midjourney v6 / SDXL / FLUX / DALL-E 3 / 即梦
- 输入类型: 文本提示词
- 输出类型: 图像文件

## 描述
为分镜、角色、场景、概念图生成静态参考图。常作为 image-to-video 的首帧输入,或作为概念图、海报、分镜板的视觉基础。

## 输入参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| prompt | string | 是 | 视觉描述 |
| negative_prompt | string | 否 | 负面提示词 |
| aspect_ratio | string | 否 | 16:9 / 9:16 / 1:1 / 2.35:1 |
| style | string | 否 | 风格 |
| seed | number | 否 | 种子 |
| count | number | 否 | 生成数量,默认 1 |
| model | string | 否 | 指定模型 |
| reference_image | string | 否 | 参考图(用于 IP-Adapter / 图生图) |

## 输出格式
```json
{
  "images": [
    {
      "url": "https://cdn.example.com/t2i/001.png",
      "seed": 8842139,
      "resolution": "1920x1080",
      "model": "flux-pro-1.1"
    }
  ],
  "prompt_used": "...",
  "generation_time_sec": 8.3
}
```

## Prompt 模板
```
[文生图 - 跨模型通用模板]

主提示词: {prompt}
风格: {style}
画幅: {aspect_ratio}
负面: {negative_prompt}
种子: {seed}
数量: {count}
参考图: {reference_image}

跨模型适配:
- Midjourney v6: 用 --ar 16:9 --style raw --v 6 参数
- SDXL: 长提示词 + 否定提示词,可挂 LoRA
- FLUX: 自然语言长描述表现最佳,无需否定提示词
- DALL-E 3: 自然语言,不支持种子
- 即梦: 中文友好,人像表现稳定

角色/场景一致性:
- 同一项目固定 seed + 复用 reference_image
- 角色用 IP-Adapter faceID,场景用 ControlNet depth
```

## 调用示例
```json
{
  "skill": "text-to-image",
  "input": {
    "prompt": "An elderly Chinese woman, 72 years old, silver short bob hair, beige linen cardigan, sitting alone by a window at dusk, warm amber light, melancholic, cinematic, 35mm film grain, shallow depth of field.",
    "aspect_ratio": "2.35:1",
    "style": "realistic, cinematic",
    "seed": 8842139,
    "model": "flux-pro-1.1"
  }
}
```

## 注意事项
- 输出图作为 i2v 首帧时,分辨率建议 ≥1920px
- 同一角色多角度生成,推荐用 IP-Adapter + 多视图提示词
- 商用需确认模型 license,部分模型禁止商用或需署名
