# 视频延展 (video-extension)

## 元信息
- ID: post-10
- 类别: 后期
- 适用模型: Runway Gen-3 / Luma Dream Machine / 可灵 / Pika Extend
- 输入类型: 短视频 + 方向
- 输出类型: 延展后视频

## 描述
将短视频向前/向后延展,生成长视频。常用于将 5-10s 生成镜头延展到 30s+,或补充镜头开头/结尾缺失内容。

## 输入参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| input_video | string | 是 | 输入视频 |
| direction | string | 是 | forward / backward / both |
| extend_sec | number | 是 | 延展秒数 |
| prompt | string | 否 | 延展段描述 |
| transition_smooth | boolean | 否 | 平滑过渡,默认 true |
| keep_consistency | boolean | 否 | 保持角色/场景一致,默认 true |

## 输出格式
```json
{
  "video_url": "https://cdn.example.com/extend/out.mp4",
  "duration_in": 5.0,
  "duration_out": 12.0,
  "extended_sec": 7.0,
  "direction": "forward",
  "transition_score": 0.94
}
```

## Prompt 模板
```
[视频延展 - 跨模型通用模板]

输入: {input_video}
方向: {direction}
延展秒数: {extend_sec}
延展描述: {prompt}
平滑过渡: {transition_smooth}
保持一致: {keep_consistency}

适配建议:
- Runway Gen-3 Extend: 单方向延展,质量稳定
- Luma Extend: 双向延展,过渡自然
- 可灵延展: 中文场景表现好,可延展 5-10s
- Pika Extend: 短延展(<4s)质量最佳

约束:
- 单次延展建议 ≤10s,超出分多次
- backward 延展效果普遍弱于 forward,优先选 forward
- 含人物对话镜头延展易出现口型错乱,慎用
- prompt 描述延展段应发生的内容,不可空

一致性保持:
- 同一项目固定 seed + 角色/场景参考图
- 延展段与原片风格一致,避免突变
- 含运动镜头延展时,运动方向需延续
```

## 调用示例
```json
{
  "skill": "video-extension",
  "input": {
    "input_video": "https://cdn.example.com/raw/scene01_5s.mp4",
    "direction": "forward",
    "extend_sec": 5,
    "prompt": "The woman continues staring at the photo, then slowly closes the album, light fades to dusk blue.",
    "transition_smooth": true,
    "keep_consistency": true
  }
}
```

## 注意事项
- 多次延展易出现"漂移",建议每延展 2-3 次做一次质量检查
- 长镜头拼接建议先延展各段,再用 smart-editing 卡点
- 延展后需做 quality-enhance,过渡段常带伪影
