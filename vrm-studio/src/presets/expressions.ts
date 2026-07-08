import type { PresetExpression } from "@/types";

/**
 * 预设表情组合
 * 表情名遵循 VRM 1.0 规范：happy/angry/sad/relaxed/surprised
 * 口型：aa/ih/ou/eh/oh
 * 眨眼：blink/blinkLeft/blinkRight
 */
export const PRESET_EXPRESSIONS: PresetExpression[] = [
  {
    id: "neutral",
    name: "自然 Neutral",
    values: {},
  },
  {
    id: "smile",
    name: "笑容 Smile",
    values: {
      happy: 0.8,
      aa: 0.3,
    },
  },
  {
    id: "angry",
    name: "生气 Angry",
    values: {
      angry: 0.9,
      ih: 0.4,
    },
  },
  {
    id: "surprised",
    name: "惊讶 Surprised",
    values: {
      surprised: 0.9,
      aa: 0.5,
      oh: 0.3,
    },
  },
  {
    id: "blink",
    name: "眨眼 Blink",
    values: {
      blink: 1,
    },
  },
  {
    id: "sad",
    name: "难过 Sad",
    values: {
      sad: 0.8,
      ou: 0.3,
    },
  },
];

/** VRM 1.0 标准表情列表（用于滑块面板） */
export const VRM_EXPRESSION_PRESETS = [
  "happy",
  "angry",
  "sad",
  "relaxed",
  "surprised",
] as const;

/** VRM 1.0 口型表情列表 */
export const VRM_VOWEL_PRESETS = ["aa", "ih", "ou", "eh", "oh"] as const;

/** VRM 1.0 眨眼表情列表 */
export const VRM_BLINK_PRESETS = ["blink", "blinkLeft", "blinkRight"] as const;

export function getPresetExpression(id: string): PresetExpression | undefined {
  return PRESET_EXPRESSIONS.find((e) => e.id === id);
}
