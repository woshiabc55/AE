# 人脸替换 (face-swap)

## 元信息
- ID: post-06
- 类别: 后期
- 适用模型: FaceFusion / Roop / DeepFaceLab / Reface / InsightFace + InSwapper
- 输入类型: 源视频 + 目标人脸图
- 输出类型: 换脸后视频

## 描述
将视频中的人脸替换为目标人脸,可用于虚拟演员、角色统一、演员补拍。支持多人脸场景,可指定替换区域。

## 输入参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| source_video | string | 是 | 源视频 |
| target_face | string | 是 | 目标人脸图(正脸) |
| face_index | number | 否 | 替换第几张人脸,默认 0 |
| face_mask | string | 否 | 指定人脸区域 mask |
| enhance | boolean | 否 | 人脸增强,默认 true |
| preserve_expression | boolean | 否 | 保留原表情,默认 true |
| blend_mode | string | 否 | seamless / hard,默认 seamless |

## 输出格式
```json
{
  "video_url": "https://cdn.example.com/faceswap/out.mp4",
  "frames_processed": 144,
  "faces_swapped": 144,
  "failed_frames": 0,
  "similarity_score": 0.91,
  "enhance_applied": true
}
```

## Prompt 模板
```
[人脸替换 - 跨模型通用模板]

源视频: {source_video}
目标人脸: {target_face}
人脸序号: {face_index}
区域 mask: {face_mask}
增强: {enhance}
保留表情: {preserve_expression}
混合模式: {blend_mode}

适配建议:
- FaceFusion: 全流程开源,质量稳定
- DeepFaceLab: 训练式,质量最高但耗时长
- InSwapper: 单图换脸,速度快
- Reface: 商用 API,移动端友好

约束:
- 目标人脸图需正脸、清晰、单一人脸
- 侧脸/遮挡 > 30% 时效果显著下降,需先做正脸化
- 多人脸场景必须指定 face_index 或 face_mask
- 必须保留原表情,避免"假脸"感

合规:
- 必须获得源视频中人物与目标人脸的书面授权
- 不可用于伪造政治人物、公众人物、未成年人
- 输出需添加 AI 生成水印(部分平台强制)
```

## 调用示例
```json
{
  "skill": "face-swap",
  "input": {
    "source_video": "https://cdn.example.com/raw/actor_scene.mp4",
    "target_face": "https://cdn.example.com/ref/alan_portrait.png",
    "face_index": 0,
    "enhance": true,
    "preserve_expression": true,
    "blend_mode": "seamless"
  }
}
```

## 注意事项
- 换脸后建议叠加 face-restore 提升清晰度
- 多镜头项目需保持目标人脸图一致,避免角色"换脸"
- 在大多数司法管辖区,深度伪造真人存在刑事风险
