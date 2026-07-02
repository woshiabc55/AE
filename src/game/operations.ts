// 行动系统：完成行动任务获得金币奖励
//
// 设计目标：金币不再仅靠撤离奖励，而是通过完成各类"行动"
// （击杀、爆头、占领、撤离、胜利、伤害）累积进度，达成后领取金币。
// 行动分"每日行动"(每日刷新)与"战役行动"(永久可完成一次)。

export type OpType =
  | "kills" // 击杀敌人
  | "headshots" // 爆头击杀
  | "captures" // 占领据点回合
  | "extractions" // 撤离成功
  | "wins" // 赢得回合
  | "damage"; // 造成伤害

export interface OperationDef {
  id: string;
  name: string;
  desc: string;
  type: OpType;
  goal: number; // 目标量
  reward: number; // 金币奖励
  daily: boolean; // true=每日刷新, false=战役(永久)
}

// 战役行动（永久，完成一次后不再出现）
const CAMPAIGN_OPS: OperationDef[] = [
  {
    id: "camp_kills_10",
    name: "初次交锋",
    desc: "累计击杀 10 名敌人",
    type: "kills",
    goal: 10,
    reward: 300,
    daily: false,
  },
  {
    id: "camp_headshots_5",
    name: "精准射手",
    desc: "累计爆头击杀 5 次",
    type: "headshots",
    goal: 5,
    reward: 400,
    daily: false,
  },
  {
    id: "camp_wins_3",
    name: "战术指挥",
    desc: "累计赢得 3 个回合",
    type: "wins",
    goal: 3,
    reward: 500,
    daily: false,
  },
  {
    id: "camp_extraction_1",
    name: "首次撤离",
    desc: "成功撤离 1 次",
    type: "extractions",
    goal: 1,
    reward: 600,
    daily: false,
  },
];

// 每日行动（每日 00:00 重置进度，可重复完成领取）
const DAILY_OPS: OperationDef[] = [
  {
    id: "daily_kills_8",
    name: "每日·清剿",
    desc: "击杀 8 名敌人",
    type: "kills",
    goal: 8,
    reward: 250,
    daily: true,
  },
  {
    id: "daily_headshots_3",
    name: "每日·爆头",
    desc: "爆头击杀 3 次",
    type: "headshots",
    goal: 3,
    reward: 200,
    daily: true,
  },
  {
    id: "daily_damage_600",
    name: "每日·火力输出",
    desc: "造成 600 点伤害",
    type: "damage",
    goal: 600,
    reward: 200,
    daily: true,
  },
  {
    id: "daily_wins_2",
    name: "每日·凯旋",
    desc: "赢得 2 个回合",
    type: "wins",
    goal: 2,
    reward: 350,
    daily: true,
  },
];

export const ALL_OPS: OperationDef[] = [...CAMPAIGN_OPS, ...DAILY_OPS];

export const OPS_BY_ID: Record<string, OperationDef> = Object.fromEntries(
  ALL_OPS.map((o) => [o.id, o]),
);

// 当日日期键(YYYY-MM-DD)，用于每日行动重置判定
export function todayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
