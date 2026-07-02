// 游戏模式定义

export type GameMode = "capture" | "tdm" | "demolition" | "extraction" | "range" | "frontline";

export interface ModeDef {
  id: GameMode;
  name: string; // 中文名
  code: string; // 英文代号
  desc: string; // 玩法简述
  rules: string[]; // 规则要点
  tickets: number; // 每方每回合票券(0=不可重生)
  respawn: boolean; // 是否允许重生
  hasCapture: boolean; // 是否有据点占领
  matchTarget: number; // 先夺 N 回合获胜
  accent: "tac" | "alpha" | "bravo" | "gold" | "warn";
}

export const MODES: Record<GameMode, ModeDef> = {
  capture: {
    id: "capture",
    name: "据点争夺",
    code: "CAPTURE",
    desc: "中央据点 ±100 占领，或票券耗尽且全员阵亡。",
    rules: [
      "每方 14 张票券，阵亡可重生",
      "占领中央据点至 ±100 即夺回合",
      "票券耗尽且全员阵亡，对方夺回合",
      "先夺 3 回合者获胜",
    ],
    tickets: 14,
    respawn: true,
    hasCapture: true,
    matchTarget: 3,
    accent: "gold",
  },
  tdm: {
    id: "tdm",
    name: "团队死斗",
    code: "TEAM DEATHMATCH",
    desc: "无据点，纯火力输出。每次击杀扣减敌方票券。",
    rules: [
      "每方 25 张票券，阵亡可重生",
      "无据点，击杀敌方即扣 1 张敌方票券",
      "票券耗尽且全员阵亡，对方夺回合",
      "先夺 3 回合者获胜",
    ],
    tickets: 25,
    respawn: true,
    hasCapture: false,
    matchTarget: 3,
    accent: "bravo",
  },
  demolition: {
    id: "demolition",
    name: "搜索与摧毁",
    code: "DEMOLITION",
    desc: "单命模式，不可重生。全歼对方即夺回合。",
    rules: [
      "无票券、不可重生，每人仅一命",
      "无据点，全歼对方全员即夺回合",
      "战术节奏紧凑，每一次交火都关键",
      "先夺 4 回合者获胜",
    ],
    tickets: 0,
    respawn: false,
    hasCapture: false,
    matchTarget: 4,
    accent: "warn",
  },
  extraction: {
    id: "extraction",
    name: "搜打撤",
    code: "EXTRACTION",
    desc: "深入战场搜刮物资，达成目标后到撤离点撤离。阵亡则物资全失。",
    rules: [
      "可重生，但每次重生扣 1 张票券",
      "拾取战场物资（弹药箱/情报/高价值）累计价值",
      "累计价值达 100 后，撤离点激活",
      "抵达撤离点并停留 3 秒即夺回合",
      "票券耗尽且未撤离，对方夺回合",
      "先夺 2 回合者获胜",
    ],
    tickets: 12,
    respawn: true,
    hasCapture: false,
    matchTarget: 2,
    accent: "gold",
  },
  range: {
    id: "range",
    name: "靶场",
    code: "FIRING RANGE",
    desc: "无敌人压力的展示模式，靶标系统用于测试武器与配件。",
    rules: [
      "无敌人、无票券、可自由重生",
      "靶场布置静态/移动靶标，命中即反馈",
      "用于测试武器手感、配件搭配与场景打光",
      "随时退出返回菜单",
    ],
    tickets: 999,
    respawn: true,
    hasCapture: false,
    matchTarget: 1,
    accent: "tac",
  },
  frontline: {
    id: "frontline",
    name: "前线大战",
    code: "FRONTLINE 40V40",
    desc: "40v40 大规模战场，80 名干员同图交火，据点争夺。",
    rules: [
      "每方 40 人(1 玩家 + 39 友军 bot)，80 人同图",
      "每方 80 张票券，阵亡可重生",
      "占领中央据点至 ±100 即夺回合",
      "先夺 2 回合者获胜",
      "推荐搭配大战场地图游玩",
    ],
    tickets: 80,
    respawn: true,
    hasCapture: true,
    matchTarget: 2,
    accent: "alpha",
  },
};

export const MODE_LIST = Object.values(MODES);
