# 特效合成 (vfx)

## 元信息
- ID: post-05
- 类别: 后期
- 适用模型: Runway ML / Wonder Dynamics / Blender + AI / Adobe Firefly Video
- 输入类型: 视频 + 特效描述
- 输出类型: 合成后视频 + Alpha 素材

## 描述
为视频添加粒子特效(火/烟/雨/光)、CG 角色、场景延展、天空替换等。AI 模型负责生成素材,合成引擎(Blender/Nuke)负责整合。

## 输入参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| input_video | string | 是 | 输入视频 |
| effect_type | string | 是 | particle/cg_character/sky_replace/env_extend |
| description | string | 是 | 特效描述 |
| position | object | 否 | 特效位置与跟踪点 |
| intensity | number | 否 | 强度 0-1,默认 0.7 |
| depth_aware | boolean | 否 | 深度感知合成,默认 true |
| output_alpha | boolean | 否 | 输出 alpha 素材,默认 false |

## 输出格式
```json
{
  "video_url": "https://cdn.example.com/vfx/out.mp4",
  "alpha_url": "https://cdn.example.com/vfx/smoke_alpha.mp4",
  "effect_type": "particle",
  "tracking_points": [{"frame": 0, "x": 540, "y": 320}],
  "depth_map": "https://cdn.example.com/vfx/depth.mp4"
}
```

## Prompt 模板
```
[特效合成 - 跨模型通用模板]

输入视频: {input_video}
特效类型: {effect_type}
描述: {description}
位置: {position}
强度: {intensity}
深度感知: {depth_aware}
输出 alpha: {output_alpha}

适配建议:
- 粒子特效(火/烟/雨):Runway Gen-3 + 文本提示
- CG 角色合成:Wonder Dynamics 自动跟踪+替换
- 天空替换:Runway Inpainting 或 Stable Diffusion video inpaint
- 场景延展:SD + ControlNet + outpainting
- 复杂物理特效:Blender + AI 生成贴图

约束:
- 深度感知合成需先生成 depth map(MiDaS/Depth Anything)
- 跟踪点需稳定,建议用 DAION 或 Adobe AE 跟踪
- 长视频分段处理,段间跟踪点对齐
- 输出 alpha 可用于二次合成
```

## 调用示例
```json
{
  "skill": "vfx",
  "input": {
    "input_video": "https://cdn.example.com/raw/scene03.mp4",
    "effect_type": "particle",
    "description": "Gentle golden dust particles floating in warm sunset light, dreamy atmosphere, slow drift",
    "position": {"x": 960, "y": 540, "spread": "full"},
    "intensity": 0.5,
    "depth_aware": true,
    "output_alpha": true
  }
}
```

## 注意事项
- 粒子特效需匹配原片光照方向,否则显得"贴片"
- CG 角色合成后需做色彩匹配与噪点统一
- 商用需确认素材授权,部分预置特效受限
