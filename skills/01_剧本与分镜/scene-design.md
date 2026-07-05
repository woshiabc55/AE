# 场景设计 (scene-design)

## 元信息
- ID: script-04
- 类别: 剧本与分镜
- 适用模型: GPT-4 / Claude / GLM-4V
- 输入类型: 场景描述 / 剧本片段
- 输出类型: 场景设定 + 视觉提示词 + 灯光方案

## 描述
为剧本中的每个场景生成可视化设计文档,包括空间结构、道具陈设、光线与色温、氛围关键词,并产出可直接喂给文生图/文生视频模型的场景视觉提示词。

## 输入参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| location | string | 是 | 场景地点 |
| time_of_day | string | 否 | 时间段:晨/午/黄昏/夜 |
| mood | string | 否 | 氛围关键词 |
| weather | string | 否 | 天气 |
| style | string | 否 | 美术风格 |
| reference | string | 否 | 参考影片或画作 |

## 输出格式
```yaml
location: 老人公寓客厅
time: 黄昏 17:30
weather: 阴转小雨
mood: [孤寂,温暖余晖,时间停滞]
spatial:
  layout: 长方形客厅,左侧落地窗,右侧书架,中央旧布沙发
  props:
    - 黑白合影相框
    - 摇椅
    - 老式座钟
    - 半杯凉茶
lighting:
  key_light: 落地窗透入的低角度暖黄阳光,色温 2700K
  fill_light: 阴天柔光,色温 6500K
  ratio: 4:1 高反差
  direction: 侧逆光
color:
  palette: [米白,枯黄,深褐,灰蓝]
  saturation: low
  grade: 暖调,暗部偏青
visual_prompt: |
  A small old Japanese-style apartment living room at dusk, floor-to-ceiling
  window on the left casting warm low-angle amber sunlight, long shadows,
  dusty bookshelf on the right with framed black-and-white photos, worn
  fabric sofa in center, rocking chair, vintage wall clock, half cup of
  cold tea on wooden table. Muted color palette, beige and amber and deep
  brown, low saturation, melancholic warm tone, cinematic, 35mm film grain.
seed: 5521980
```

## Prompt 模板
```
你是美术指导。请为以下场景生成设计文档。

地点: {location}
时间: {time_of_day}
天气: {weather}
氛围: {mood}
美术风格: {style}
参考: {reference}

输出 YAML 格式,包含:
1. spatial(空间布局 + 关键道具清单,3-6 项)
2. lighting(主光/补光/光比/方向,需可执行)
3. color(色板 4-6 色 + 饱和度 + 调色倾向)
4. visual_prompt(英文图像生成提示词,固定环境特征前置,含光线/材质/氛围)
5. seed(推荐种子)

要求:
- visual_prompt 中环境特征必须前置,光线描述具体到色温方向
- 道具选择需服务于剧情氛围,避免堆砌
- 同一项目多个场景应保持色板与光线一致性
```

## 调用示例
```json
{
  "skill": "scene-design",
  "input": {
    "location": "近未来医院走廊",
    "time_of_day": "深夜",
    "mood": "冰冷、压抑、机器低鸣",
    "style": "赛博朋克医疗",
    "reference": "银翼杀手2049"
  }
}
```

## 注意事项
- 多场景项目需先确定整体色板,再逐场景细化
- 与 character-design 联动时,场景与角色 prompt 需拼接后送入生成模型
- 输出可直接作为 text-to-video 的环境描述
