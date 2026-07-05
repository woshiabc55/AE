# 调色 (color-grading)

## 元信息
- ID: post-02
- 类别: 后期
- 适用模型: GPT-4V / 自定义 LUT 网络 + DaVinci Resolve
- 输入类型: 视频 + 风格参考
- 输出类型: 调色后视频 + LUT 文件

## 描述
为整片或单场景应用统一调色风格,可基于参考图/参考影片自动生成 LUT,并应用到视频。支持情绪化调色与电影感 Slog 还原。

## 输入参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| input_video | string | 是 | 输入视频 |
| style | string | 否 | 目标风格描述 |
| reference_image | string | 否 | 风格参考图 |
| reference_film | string | 否 | 参考影片名(用于风格匹配) |
| lut_intensity | number | 否 | LUT 强度 0-1,默认 0.8 |
| preserve_skin | boolean | 否 | 保护肤色,默认 true |
| output_lut | boolean | 否 | 是否导出 .cube LUT,默认 true |

## 输出格式
```json
{
  "video_url": "https://cdn.example.com/grade/out.mp4",
  "lut_url": "https://cdn.example.com/grade/style01.cube",
  "style_applied": "warm melancholic, teal-orange",
  "intensity": 0.8,
  "primary_changes": {
    "lift": [0.02, 0.0, -0.03],
    "gamma": [0.05, 0.02, -0.02],
    "gain": [0.08, 0.0, -0.05]
  }
}
```

## Prompt 模板
```
你是调色师。请为视频生成调色方案。

输入视频: {input_video}
风格: {style}
参考图: {reference_image}
参考影片: {reference_film}
LUT 强度: {lut_intensity}
保护肤色: {preserve_skin}
导出 LUT: {output_lut}

要求:
1. 输出 lift/gamma/gain 三组调整值
2. 输出可执行的 .cube LUT 文件
3. 输出 ffmpeg 命令:ffmpeg -i in.mp4 -vf "lut3d=style01.cube" out.mp4
4. 同一项目多场景需保持调色一致,仅微调场景差异

风格参考(若用 reference_film):
- 王家卫:暖黄高光 + 青绿暗部
- 银翼杀手:橙青对比 + 高饱和
- 是枝裕和:低对比 + 自然肤色 + 米黄基调
```

## 调用示例
```json
{
  "skill": "color-grading",
  "input": {
    "input_video": "https://cdn.example.com/raw/cut01.mp4",
    "style": "warm melancholic, soft contrast, amber highlights, teal shadows",
    "reference_film": "是枝裕和《步履不停》",
    "lut_intensity": 0.75,
    "preserve_skin": true
  }
}
```

## 注意事项
- LUT 仅做色彩映射,曝光问题需先在 lift/gamma 修正
- 多机位素材需先做色彩匹配再统一调色
- 商用调色建议在 DaVinci Resolve 中精修,LUT 仅用于快速预览
