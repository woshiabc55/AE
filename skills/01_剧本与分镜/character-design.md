# 角色设定 (character-design)

## 元信息
- ID: script-03
- 类别: 剧本与分镜
- 适用模型: GPT-4 / Claude / GLM-4
- 输入类型: 角色简介 / 剧本
- 输出类型: 角色设定卡 + 视觉提示词

## 描述
为剧本中的角色生成完整设定卡,包含外貌、性格、背景、行为习惯,并输出可直接用于图像/视频生成模型的角色视觉提示词,确保角色在多镜头中保持一致。

## 输入参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| name | string | 是 | 角色名 |
| role | string | 是 | 角色定位(主角/反派/配角) |
| age | number | 否 | 年龄 |
| personality | string | 否 | 性格关键词 |
| background | string | 否 | 背景故事 |
| visual_style | string | 否 | 视觉风格,如"赛博朋克" |

## 输出格式
```yaml
name: 阿岚
profile:
  age: 72
  gender: 女
  occupation: 退休语文教师
  height: 155cm
  build: 瘦削
appearance:
  face: 银白色短发齐耳,法令纹深刻,眼神温和但带忧郁
  clothing: 米白色棉麻开衫,深灰长裙,布鞋
  accessories: 老花镜挂在胸前,左手戴素银戒指
personality:
  keywords: [内敛,固执,念旧,温柔]
  habits: 说话前先停顿,紧张时会摩挲戒指
voice:
  timbre: 低沉女声,语速慢
  accent: 江南口音
visual_prompt: |
  A 72-year-old Chinese woman, slim build, 155cm, silver short bob hair,
  deep nasolabial folds, gentle melancholic eyes, beige linen cardigan,
  dark grey long skirt, cloth shoes, reading glasses hanging on chest,
  plain silver ring on left hand. Soft natural lighting, realistic style.
seed: 8842139
```

## Prompt 模板
```
你是角色设计师。请基于以下信息生成完整角色设定卡。

角色名: {name}
定位: {role}
年龄: {age}
性格: {personality}
背景: {background}
视觉风格: {visual_style}

输出需包含:
1. profile(基础档案)
2. appearance(外貌:脸/发型/服装/配饰,需具体到颜色材质)
3. personality(性格关键词 + 习惯动作)
4. voice(音色 + 口音 + 语速)
5. visual_prompt(英文图像生成提示词,固定特征需前置,用于角色一致性)
6. seed(推荐种子值,保持复现稳定)

要求:
- visual_prompt 中固定特征必须前置(年龄/性别/种族/发型/服装)
- 避免使用易变特征(表情/姿态)作为主体描述
- 输出 YAML 格式,便于程序解析
```

## 调用示例
```json
{
  "skill": "character-design",
  "input": {
    "name": "ECHO",
    "role": "女主",
    "age": 18,
    "personality": "理性、好奇、笨拙地模仿人类情感",
    "background": "第三代家用陪伴AI,被阿岚女儿购入",
    "visual_style": "近未来日常感,银白短发机械感"
  }
}
```

## 注意事项
- 多镜头生成时,务必使用同一 `seed` 与 `visual_prompt` 保证角色一致性
- 与 text-to-image / image-to-video 联动时,推荐先出参考图再驱动视频
- 真人风格需声明授权风险,避免生成真实公众人物
