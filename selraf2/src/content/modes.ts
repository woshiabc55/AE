// 游戏模式：第二代 PvE 战役导向 + 训练模式
import type { ModeDef } from "@/types";

export const MODES: Record<string, ModeDef> = {
  campaign: {
    id: "campaign", name: "战役模式", code: "CMP", type: "pve",
    isCampaign: true, hasAlert: true, hasNarrative: true, respawn: false,
    desc: "主线剧情战役，3 章节循序渐进，含剧情对话与 Boss 战。",
  },
  ops: {
    id: "ops", name: "行动模式", code: "OPS", type: "pve",
    isCampaign: false, hasAlert: true, respawn: true,
    waveConfig: { spawnInterval: 6, scaleWithPlayers: true, bossWaves: [5, 10] },
    desc: "PvE 波次防守，敌人持续刷新，第 5/10 波出现 Boss。",
  },
  hunt: {
    id: "hunt", name: "猎杀模式", code: "HNT", type: "pve",
    isCampaign: false, hasAlert: false, respawn: true,
    desc: "在地图中猎杀指定目标敌人，限时完成。",
  },
  range: {
    id: "range", name: "靶场训练", code: "RNG", type: "training",
    isCampaign: false, hasAlert: false, respawn: true,
    desc: "靶场测试武器与配件，无敌人威胁。",
  },
};

export const MODE_LIST = Object.values(MODES);

export function isPvEMode(modeId: string): boolean {
  return MODES[modeId]?.type === "pve";
}
