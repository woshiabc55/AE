# 智能剪辑 (smart-editing)

## 元信息
- ID: post-01
- 类别: 后期
- 适用模型: GPT-4V / Claude / GLM-4V + ffmpeg
- 输入类型: 分镜表 + 视频素材清单
- 输出类型: 剪辑决策表(EDL) + ffmpeg 命令

## 描述
根据分镜表与素材时长,自动生成剪辑决策表与 ffmpeg 拼接命令,执行后产出粗剪版本。支持按节奏、对白、BGM 节拍自动卡点。

## 输入参数
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| storyboard | object | 是 | 分镜表(来自 storyboard 技能) |
| clips | array | 是 | 素材清单 [{shot_id, url, duration, in, out}] |
| bgm_bpm | number | 否 | BGM 节拍,自动卡点 |
| target_duration | number | 否 | 目标总时长(秒) |
| cut_style | string | 否 | slow_cut / fast_cut / on_beat |
| output_resolution | string | 否 | 默认 1920x1080 |

## 输出格式
```json
{
  "edl": [
    {"shot_id": 1, "in": 0.0, "out": 4.0, "transition": "cut"},
    {"shot_id": 2, "in": 1.2, "out": 5.8, "transition": "cross_dissolve_0.5s"}
  ],
  "ffmpeg_command": "ffmpeg -i ... -filter_complex ... output.mp4",
  "total_duration": 124.5,
  "cut_points": [4.0, 9.5, 14.2, ...]
}
```

## Prompt 模板
```
你是剪辑师。请基于分镜表与素材生成剪辑决策表。

分镜表: {storyboard}
素材清单: {clips}
BGM BPM: {bgm_bpm}
目标时长: {target_duration}s
剪辑风格: {cut_style}
输出分辨率: {output_resolution}

要求:
1. 每个镜头的 in/out 必须在素材实际范围内
2. 节奏:slow_cut 平均镜头 5-8s,fast_cut 1-3s,on_beat 按 BPM 卡点
3. 转场:同场景内 cut,场景切换可用 0.3-0.5s 交叉溶解
4. 输出 EDL + 可直接执行的 ffmpeg 命令
5. ffmpeg 命令需含 -filter_complex 拼接 + 转场,不依赖外部 concat 文件

注意:
- 对白镜头不可在台词中切断
- BGM 卡点时,关键转场对齐拍点(60/BPM 秒)
```

## 调用示例
```json
{
  "skill": "smart-editing",
  "input": {
    "storyboard": {"shots": [{"id": 1, "duration_sec": 4}]},
    "clips": [
      {"shot_id": 1, "url": "s01.mp4", "duration": 5.2},
      {"shot_id": 2, "url": "s02.mp4", "duration": 6.0}
    ],
    "bgm_bpm": 72,
    "cut_style": "on_beat",
    "target_duration": 120
  }
}
```

## 注意事项
- ffmpeg 命令需保证编码参数统一,避免拼接后花屏
- 长视频建议分段拼接再合并,避免单条命令过长
- 输出 EDL 可导入 Premiere/DaVinci 做精剪
