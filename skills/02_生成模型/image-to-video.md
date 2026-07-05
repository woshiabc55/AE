# 图生视频 (image-to-video)

## 元信息
- ID: gen-02
- 类别: 生成模型
- 适用模型: Runway Gen-3 / 可灵 / Pika / Stable Video Diffusion / Luma Dream Machine
- 输入类型: 静态图 + 运动指令
- 输出类型: 视频文件

## 描述
以一张静态图为首帧驱动视频生成,适合已有角色参考图/场景概念图的情况,可保证画面一致性远高于纯文生视频。

## 输入参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| image | string | 是 | 输入图 URL/路径 |
| prompt | string | 否 | 运动描述(可选) |
| duration | number | 否 | 时长(秒),默认 4 |
| motion_strength | number | 否 | 运动强度 0-1,默认 0.5 |
| motion_direction | string | 否 | 主体运动方向 |
| camera_move | string | 否 | 镜头运动 |
| tail_image | string | 否 | 尾帧图(用于精确控制) |
| seed | number | 否 | 种子 |

## 输出格式
```json
{
  "video_url": "https://cdn.example.com/i2v/xyz.mp4",
  "first_frame": "https://cdn.example.com/ref/alan.png",
  "last_frame_matched": true,
  "duration": 4,
  "fps": 24,
  "seed": 8842139,
  "model": "kling-1.6-image-to-video"
}
```

## Prompt 模板
```
[图生视频 - 跨模型通用模板]

输入图: {image}
运动描述: {prompt}
镜头运动: {camera_move}
主体运动方向: {motion_direction}
运动强度: {motion_strength}
时长: {duration}s
尾帧图: {tail_image}
种子: {seed}

跨模型适配:
- Runway: 使用 motion brush 描述区域运动
- 可灵: prompt 描述主体动作 + 镜头运动分开
- SVD: 仅支持 14/25 帧,需 upscale 后再用
- Luma: 支持 frame 0 + frame 9 双图控制

注意:
- 主体运动幅度宜小,大动作易形变
- 含人脸的图建议 motion_strength ≤ 0.4
- 文字/Logo 区域易扭曲,负面提示词加入 "text, watermark"
```

## 调用示例
```json
{
  "skill": "image-to-video",
  "input": {
    "image": "https://cdn.example.com/ref/alan_window.png",
    "prompt": "the woman slowly turns her head toward the camera, finger continues tracing the photo",
    "camera_move": "slow push in",
    "motion_strength": 0.35,
    "duration": 4
  }
}
```

## 注意事项
- 输入图建议 ≥1024px,人脸占比 ≥15% 时表情更稳
- 多镜头间用同一角色参考图作首帧,保证一致性
- 与 text-to-image 联动:先用 character-design 出图,再 i2v 驱动
