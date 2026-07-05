# 视频补帧 (frame-interpolation)

## 元信息
- ID: post-08
- 类别: 后期
- 适用模型: RIFE / FILM / SVP / DAIN / Topaz Chronos
- 输入类型: 视频
- 输出类型: 高帧率视频

## 描述
通过 AI 插帧将低帧率视频提升到高帧率(如 24→60/120fps),使运动更流畅,常用于慢动作镜头与生成视频流畅度提升。

## 输入参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| input_video | string | 是 | 输入视频 |
| target_fps | number | 是 | 目标帧率,如 60 |
| algorithm | string | 否 | rife / film / dain,默认 rife |
| slow_motion | number | 否 | 慢动作倍数,如 4(8倍慢) |
| scene_detect | boolean | 否 | 场景切换检测,避免跨场景插帧,默认 true |
| mask_occlusion | boolean | 否 | 遮挡感知,默认 true |

## 输出格式
```json
{
  "video_url": "https://cdn.example.com/interp/out.mp4",
  "fps": 60,
  "frames_in": 144,
  "frames_out": 360,
  "scene_cuts_preserved": 3,
  "algorithm": "rife"
}
```

## Prompt 模板
```
[视频补帧 - 跨模型通用模板]

输入: {input_video}
目标帧率: {target_fps}
算法: {algorithm}
慢动作倍数: {slow_motion}
场景检测: {scene_detect}
遮挡感知: {mask_occlusion}

适配建议:
- RIFE v4: 通用最佳,速度快
- FILM: 大运动场景表现好
- DAIN: 质量高但慢,适合短片
- Topaz Chronos: 商用首选,稳定
- SVP: 实时播放补帧,不适合导出

约束:
- 必须开启 scene_detect,避免在镜头切换处插帧造成"鬼影"
- 大运动 + 复杂背景场景易出现伪影,建议分段处理
- 慢动作倍数 ≤ 4 倍(24fps×4 = 6fps 实际源),再大失真严重
- 输出帧率不超过源 5 倍
```

## 调用示例
```json
{
  "skill": "frame-interpolation",
  "input": {
    "input_video": "https://cdn.example.com/raw/action_scene.mp4",
    "target_fps": 60,
    "algorithm": "rife",
    "slow_motion": 2,
    "scene_detect": true
  }
}
```

## 注意事项
- 24fps 电影感镜头不建议强行补到 60fps,会丢失"电影感"
- 慢动作镜头建议在拍摄/生成阶段就降低运动速度,补帧仅做平滑
- 与 quality-enhance 联动:先补帧再增强,避免增强放大插帧伪影
