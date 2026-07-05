# 智能抠像 (matting)

## 元信息
- ID: post-09
- 类别: 后期
- 适用模型: RobustVideoMatting / SAM2 / BackgroundMattingV2 / Runway Green Screen
- 输入类型: 视频
- 输出类型: 前景视频 + Alpha 通道

## 描述
自动分离视频中的前景主体(人物/物体)与背景,生成带 Alpha 通道的前景视频,可用于背景替换、合成。无需绿幕。

## 输入参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| input_video | string | 是 | 输入视频 |
| mode | string | 否 | auto / person_only / object,默认 auto |
| refine_edge | boolean | 否 | 边缘精修,默认 true |
| hair_detail | boolean | 否 | 毛发细节保留,默认 true |
| background_replace | string | 否 | 替换背景 URL/图 |
| output_alpha | boolean | 否 | 输出 alpha 视频,默认 true |

## 输出格式
```json
{
  "foreground_url": "https://cdn.example.com/matte/fg.mp4",
  "alpha_url": "https://cdn.example.com/matte/alpha.mp4",
  "composed_url": "https://cdn.example.com/matte/composed.mp4",
  "refine_applied": true,
  "hair_detail": true
}
```

## Prompt 模板
```
[智能抠像 - 跨模型通用模板]

输入: {input_video}
模式: {mode}
边缘精修: {refine_edge}
毛发细节: {hair_detail}
背景替换: {background_replace}
输出 alpha: {output_alpha}

适配建议:
- RobustVideoMatting: 通用人物抠像,时序稳定
- SAM2: 任意物体分割,需点击提示
- BackgroundMattingV2: 需要背景参考帧,质量最高
- Runway Green Screen: 商用 API,简单快速

约束:
- 前景主体占比建议 ≥20%,过小易抠丢
- 复杂背景(渐变/纹理)需开启 refine_edge
- 半透明物体(玻璃/烟雾)效果较差,需手动 mask
- 多人场景需指定 person_only 或点击 SAM2 提示

输出:
- foreground: H.264 + alpha(若支持) 或 ProRes 4444
- alpha: 灰度视频,白前景黑背景
- composed: 前景 + 替换背景(若提供)
```

## 调用示例
```json
{
  "skill": "matting",
  "input": {
    "input_video": "https://cdn.example.com/raw/actor_scene.mp4",
    "mode": "person_only",
    "refine_edge": true,
    "hair_detail": true,
    "background_replace": "https://cdn.example.com/bg/sunset_park.png",
    "output_alpha": true
  }
}
```

## 注意事项
- 抠像后前景与新背景需做色彩匹配,避免"贴片感"
- 毛发边缘建议叠加少量模糊,与背景融合更自然
- 商用合成需确认背景素材授权
