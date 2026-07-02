// 战役章节：第二代主线 3 章节 PvE 剧情
// 每章节含多个任务目标 + 简报 + 奖励 + Boss 战
import type { CampaignChapter } from "@/types";

export const CAMPAIGN: CampaignChapter[] = [
  // ============ 第 1 章：失落的协议 ============
  {
    id: "ch1_protocol",
    index: 1,
    title: "失落的协议",
    subtitle: "残响事件 · 72 小时后",
    briefing:
      "残响事件爆发 72 小时后，协议军截获异端军正在废弃研究设施中挖掘虚空能量。" +
      "你的小队被派往侦察并阻止。情报显示异端军指挥官「典狱长 · 凯恩」亲自坐镇。",
    mapId: "facility",
    missions: [
      {
        id: "ch1_m1",
        title: "渗透设施",
        type: "stealth",
        recommendedLevel: 1,
        recommendedPower: 50,
        alertEnabled: true,
        alertThreshold: 100,
        objectives: [
          { id: "ch1_m1_o1", text: "抵达设施入口", type: "reach", target: 1, triggerZone: { x: 12, z: -10, r: 3 } },
          { id: "ch1_m1_o2", text: "清除门口守卫(0/3)", type: "kill", target: 3 },
          { id: "ch1_m1_o3", text: "骇入安全终端", type: "interact", target: 1, triggerZone: { x: 0, z: 0, r: 2 } },
        ],
        failCondition: "alertMax",
      },
      {
        id: "ch1_m2",
        title: "肃清设施",
        type: "elimination",
        recommendedLevel: 2,
        recommendedPower: 70,
        alertEnabled: false,
        objectives: [
          { id: "ch1_m2_o1", text: "清除底层守卫(0/8)", type: "kill", target: 8 },
          { id: "ch1_m2_o2", text: "破坏能量核心(0/2)", type: "interact", target: 2 },
          { id: "ch1_m2_o3", text: "收集情报文件(0/3)", type: "collect", target: 3, optional: true },
        ],
      },
      {
        id: "ch1_m3",
        title: "典狱长",
        type: "boss",
        recommendedLevel: 3,
        recommendedPower: 100,
        alertEnabled: false,
        objectives: [
          { id: "ch1_m3_o1", text: "击败典狱长 · 凯恩", type: "kill", target: 1 },
          { id: "ch1_m3_o2", text: "撤离设施", type: "extract", target: 1, triggerZone: { x: -12, z: 10, r: 3 } },
        ],
        failCondition: "playerDeath",
      },
    ],
    reward: { xp: 500, currency: 2000, unlocks: ["ar_mk7", "engineer"], talentPoints: 3 },
  },
  // ============ 第 2 章：虚空低语 ============
  {
    id: "ch2_whisper",
    index: 2,
    title: "虚空低语",
    subtitle: "异端军的真正目的",
    briefing:
      "凯恩临终透露：异端军正在城区废墟召唤虚空使徒「塞壬 · 莉莉丝」。" +
      "她掌握了开启虚空裂隙的方法。必须在她完成仪式前阻止她。",
    mapId: "urban",
    requires: ["ch1_protocol"],
    missions: [
      {
        id: "ch2_m1",
        title: "废墟推进",
        type: "elimination",
        recommendedLevel: 4,
        recommendedPower: 130,
        alertEnabled: true,
        alertThreshold: 100,
        objectives: [
          { id: "ch2_m1_o1", text: "清除街垒守军(0/10)", type: "kill", target: 10 },
          { id: "ch2_m1_o2", text: "占领据点 A", type: "defend", target: 1, triggerZone: { x: -6, z: 0, r: 4 } },
          { id: "ch2_m1_o3", text: "占领据点 B", type: "defend", target: 1, triggerZone: { x: 6, z: 0, r: 4 } },
        ],
      },
      {
        id: "ch2_m2",
        title: "解救平民",
        type: "escort",
        recommendedLevel: 5,
        recommendedPower: 160,
        alertEnabled: true,
        alertThreshold: 100,
        objectives: [
          { id: "ch2_m2_o1", text: "找到平民(0/4)", type: "collect", target: 4 },
          { id: "ch2_m2_o2", text: "护送平民至撤离点", type: "escort", target: 1, triggerZone: { x: 0, z: 12, r: 4 } },
        ],
        failCondition: "objectiveDestroyed",
      },
      {
        id: "ch2_m3",
        title: "塞壬",
        type: "boss",
        recommendedLevel: 6,
        recommendedPower: 200,
        alertEnabled: false,
        objectives: [
          { id: "ch2_m3_o1", text: "击败塞壬 · 莉莉丝", type: "kill", target: 1 },
          { id: "ch2_m3_o2", text: "破坏虚空裂隙(0/3)", type: "interact", target: 3 },
          { id: "ch2_m3_o3", text: "撤离废墟", type: "extract", target: 1, triggerZone: { x: -12, z: -10, r: 3 } },
        ],
        failCondition: "playerDeath",
      },
    ],
    reward: { xp: 1200, currency: 5000, unlocks: ["special_gl", "medic"], talentPoints: 5 },
  },
  // ============ 第 3 章：终焉之核 ============
  {
    id: "ch3_finale",
    index: 3,
    title: "终焉之核",
    subtitle: "直面虚空之主",
    briefing:
      "莉莉丝的仪式已部分完成，虚空裂隙在地下掩体深处撕裂。" +
      "虚空之主正试图降临现世。这是最后的机会——进入裂隙，终结一切。",
    mapId: "bunker",
    requires: ["ch2_whisper"],
    missions: [
      {
        id: "ch3_m1",
        title: "深入地底",
        type: "sabotage",
        recommendedLevel: 7,
        recommendedPower: 250,
        alertEnabled: true,
        alertThreshold: 120,
        objectives: [
          { id: "ch3_m1_o1", text: "破坏虚空祭坛(0/4)", type: "interact", target: 4 },
          { id: "ch3_m1_o2", text: "清除虚空恐兽(0/5)", type: "kill", target: 5 },
          { id: "ch3_m1_o3", text: "抵达裂隙核心", type: "reach", target: 1, triggerZone: { x: 0, z: 0, r: 3 } },
        ],
      },
      {
        id: "ch3_m2",
        title: "坚守阵地",
        type: "defense",
        recommendedLevel: 8,
        recommendedPower: 300,
        alertEnabled: false,
        objectives: [
          { id: "ch3_m2_o1", text: "坚守 5 分钟", type: "survive", target: 300 },
          { id: "ch3_m2_o2", text: "击杀虚空生物(0/20)", type: "kill", target: 20 },
        ],
        failCondition: "playerDeath",
      },
      {
        id: "ch3_m3",
        title: "虚空之主",
        type: "boss",
        recommendedLevel: 10,
        recommendedPower: 400,
        alertEnabled: false,
        objectives: [
          { id: "ch3_m3_o1", text: "击败虚空之主", type: "kill", target: 1 },
          { id: "ch3_m3_o2", text: "封印虚空裂隙", type: "interact", target: 1, triggerZone: { x: 0, z: 0, r: 3 } },
        ],
        failCondition: "playerDeath",
      },
    ],
    reward: { xp: 3000, currency: 10000, unlocks: ["special_flame", "sniper_km50"], talentPoints: 8 },
  },
];

export function getChapter(id: string): CampaignChapter | undefined {
  return CAMPAIGN.find((c) => c.id === id);
}

export function getMission(chapterId: string, missionId: string) {
  const ch = getChapter(chapterId);
  return ch?.missions.find((m) => m.id === missionId);
}
