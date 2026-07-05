# 3D 场景生成 (3d-scene-gen)

## 元信息
- ID: gen-05
- 类别: 生成模型
- 适用模型: Luma Genie / Tripo3D / Meshy / Rodin / NVIDIA Edify 3D
- 输入类型: 文本 / 单图
- 输出类型: 3D 模型(glb/obj) + 多视图

## 描述
生成可导入 3D 引擎(Blender/Unreal)的场景资产或道具模型,用于虚拟拍摄、游戏化镜头、AR 拓展。支持文本或单图驱动。

## 输入参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| prompt | string | 否 | 文本描述(与 image 二选一) |
| image | string | 否 | 输入图(与 prompt 二选一) |
| output_format | string | 否 | glb / obj / fbx,默认 glb |
| texture_quality | string | 否 | pbr / simple,默认 pbr |
| poly_count | string | 否 | low / mid / high,默认 mid |
| symmetry | boolean | 否 | 对称建模,默认 false |
| auto_rig | boolean | 否 | 自动绑骨,默认 false |

## 输出格式
```json
{
  "model_url": "https://cdn.example.com/3d/scene01.glb",
  "thumbnail": "https://cdn.example.com/3d/scene01_thumb.png",
  "views": ["front.png", "side.png", "top.png", "perspective.png"],
  "format": "glb",
  "poly_count": 28400,
  "texture_maps": ["albedo", "normal", "roughness", "metallic"]
}
```

## Prompt 模板
```
[3D 场景生成 - 跨模型通用模板]

输入: prompt={prompt} image={image}
输出格式: {output_format}
贴图质量: {texture_quality}
面数: {poly_count}
对称: {symmetry}
自动绑骨: {auto_rig}

适配建议:
- Luma Genie: 单物体表现好,适合道具
- Tripo3D: 中文 prompt 友好,场景级表现稳定
- Meshy: PBR 贴图质量最佳,适合写实
- Rodin: 角色建模表现好,可自动绑骨

约束:
- 复杂场景建议拆为多个物体单独生成,再在引擎中组装
- 含布料/毛发的模型生成质量较差,需在引擎中后期处理
- 用于虚拟拍摄时,poly_count 建议选 high
```

## 调用示例
```json
{
  "skill": "3d-scene-gen",
  "input": {
    "prompt": "An old vintage wooden rocking chair, worn fabric cushion, slight dust, 1970s Japanese style",
    "output_format": "glb",
    "texture_quality": "pbr",
    "poly_count": "mid"
  }
}
```

## 注意事项
- 生成模型需在 Blender/Unreal 中检查 UV 与法线
- 用于实拍合成时需做匹配摄影机标定
- 自动绑骨质量参差,角色模型建议手动重绑
