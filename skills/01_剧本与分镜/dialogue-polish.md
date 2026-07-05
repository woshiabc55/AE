# 对白润色 (dialogue-polish)

## 元信息
- ID: script-05
- 类别: 剧本与分镜
- 适用模型: GPT-4 / Claude / GLM-4
- 输入类型: 原始对白 + 角色设定
- 输出类型: 润色后对白

## 描述
根据角色性格、关系、场景情绪,对原始对白进行润色,使其更符合人设、更具潜台词与节奏感,同时保留原意。可批量处理整段剧本。

## 输入参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| dialogue | string | 是 | 原始对白文本 |
| characters | array | 是 | 角色设定(可来自 character-design) |
| scene_mood | string | 否 | 当前场景情绪 |
| target_tone | string | 否 | 期望调性:克制/激烈/幽默 |
| keep_intent | boolean | 否 | 是否必须保留原意,默认 true |

## 输出格式
```json
{
  "revised": [
    {
      "character": "阿岚",
      "original": "你不要再来了,我自己能行。",
      "revised": "……回去吧。(顿)茶我泡了,你路上喝。",
      "note": "用动作转移掩饰拒绝,符合内敛性格"
    }
  ],
  "summary": "强化潜台词,删除直白表达,增加停顿与动作转移"
}
```

## Prompt 模板
```
你是台词大师,擅长潜台词与节奏。请润色以下对白。

原始对白:
{dialogue}

角色设定:
{characters}

场景情绪: {scene_mood}
目标调性: {target_tone}
保留原意: {keep_intent}

要求:
1. 每句对白需符合角色性格与教育背景
2. 删除说明性台词,改用动作/停顿/重复传达信息
3. 关键冲突使用潜台词,不直说
4. 控制句长节奏:紧张场景短句,抒情场景长句
5. 输出 JSON,含 original / revised / note 三字段

注意:不要增加新信息,不要改变剧情走向。
```

## 调用示例
```json
{
  "skill": "dialogue-polish",
  "input": {
    "dialogue": "阿岚: 你走吧,我不需要你。ECHO: 但是我必须照顾你。阿岚: 我一个人过了二十年。",
    "characters": [
      {"name": "阿岚", "personality": "内敛、念旧、倔强"},
      {"name": "ECHO", "personality": "理性、笨拙、想理解人类"}
    ],
    "scene_mood": "压抑的关心",
    "target_tone": "克制"
  }
}
```

## 注意事项
- 长剧本建议按场景拆分调用,避免上下文丢失
- 输出可直接覆盖剧本原对白,无需人工二次拼接
- 与 tts-dubbing 联动时,可附注情感标签供 TTS 使用
