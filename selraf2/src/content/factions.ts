// 阵营定义：第二代新增阵营系统
// 协议军(玩家方) vs 异端军(主敌) vs 市民(中立) vs 虚空(剧情敌对)

import type { FactionDef, FactionId } from "@/types";

export const FACTIONS: Record<FactionId, FactionDef> = {
  protocol: {
    id: "protocol",
    name: "协议军",
    shortName: "PROT",
    color: "#3a8cff",
    ideology: "维护秩序，执行协议，消灭一切威胁。",
    relations: {
      protocol: "ally",
      heretic: "hostile",
      civic: "ally",
      void: "hostile",
    },
    desc: "残响事件后组建的全球维和部队，玩家所属阵营。装备精良、纪律严明。",
  },
  heretic: {
    id: "heretic",
    name: "异端军",
    shortName: "HRTC",
    color: "#a64fff",
    ideology: "拥抱虚空之力，重塑世界秩序。",
    relations: {
      protocol: "hostile",
      heretic: "ally",
      civic: "hostile",
      void: "neutral",
    },
    desc: "膜拜虚空能量的叛乱武装，主力敌对势力。装备混杂、战法诡异。",
  },
  civic: {
    id: "civic",
    name: "市民",
    shortName: "CIV",
    color: "#7fe8d4",
    ideology: "求生、避战。",
    relations: {
      protocol: "ally",
      heretic: "hostile",
      civic: "ally",
      void: "hostile",
    },
    desc: "残响事件幸存的平民，部分任务需要护送/保护。",
  },
  void: {
    id: "void",
    name: "虚空",
    shortName: "VOID",
    color: "#ff3b5c",
    ideology: "吞噬一切。",
    relations: {
      protocol: "hostile",
      heretic: "neutral",
      civic: "hostile",
      void: "ally",
    },
    desc: "残响事件释放的异界存在，剧情最终敌对势力。形态各异、不可名状。",
  },
};

export const FACTION_LIST = Object.values(FACTIONS);
