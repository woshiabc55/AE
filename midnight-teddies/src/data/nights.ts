import type { AILevels } from "@/types";

// 夜晚 AI 等级表（致敬 FNAF1，0-20）
// 索引 0 = 夜晚1，1 = 夜晚2 ... 5 = 夜晚6
export const NIGHT_AI: AILevels[] = [
  { teddy: 0, bunny: 0, chickie: 0, foxy: 0 }, // 夜晚1：教学
  { teddy: 0, bunny: 3, chickie: 1, foxy: 1 }, // 夜晚2
  { teddy: 1, bunny: 0, chickie: 5, foxy: 2 }, // 夜晚3
  { teddy: 2, bunny: 2, chickie: 4, foxy: 6 }, // 夜晚4
  { teddy: 3, bunny: 5, chickie: 7, foxy: 5 }, // 夜晚5
  { teddy: 4, bunny: 10, chickie: 12, foxy: 6 }, // 夜晚6
];

export const TOTAL_NIGHTS = 6;

export function getNightAI(night: number): AILevels {
  if (night < 1) return NIGHT_AI[0];
  if (night > NIGHT_AI.length) return NIGHT_AI[NIGHT_AI.length - 1];
  return NIGHT_AI[night - 1];
}

export const DEFAULT_CUSTOM: AILevels = { teddy: 0, bunny: 0, chickie: 0, foxy: 0 };
