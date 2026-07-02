// 地图定义：第二代扩展至 6 张地图，含高低差/可破坏物/动态环境
import type { MapDef, MapFeature } from "@/types";

// 符号说明：
// # = 墙  O = 掩体(可破坏)  ^ = 高台  . = 空地  A/B = 出生点
// E = 敌人生成点  P = 拾取物  X = 出口/撤离  * = Boss 点
// ~ = 水域  T = 树木  R = 辐射区

const MAP_FACILITY: string[] = [
  "###############################",
  "#A............E...............#",
  "#A....OOO.....#......OOO.....E#",
  "#A....OOO............OOO......#",
  "#......#.......^.......#......#",
  "#......#.......^.......#......#",
  "#..........P..........P.......#",
  "#....^^^^...OOOOO...^^^^......#",
  "#....^^^^...OOOOO...^^^^......#",
  "#..........P..........P.......#",
  "#......#.......^.......#......#",
  "#......#.......^.......#......#",
  "#B....OOO............OOO......#",
  "#B....OOO.....#......OOO.....E#",
  "#B............E............X..#",
  "###############################",
];

const MAP_URBAN: string[] = [
  "###############################",
  "#A...##......E.......##......B#",
  "#A...##..............##.......#",
  "#A..........OOO................",
  "#....OOO....OOO....OOO........#",
  "#....OOO...........OOO........#",
  "#.........^^^^^...............#",
  "#.........^^^^^...............#",
  "#.........^^^^^...............#",
  "#....OOO...........OOO........#",
  "#....OOO....OOO....OOO........#",
  "#A..........OOO................",
  "#A...##..............##.......#",
  "#A...##......E.......##......B#",
  "###############################",
];

const MAP_VOID: string[] = [
  "###############################",
  "#A.....~~........E.......~~..*#",
  "#A.....~~................~~...#",
  "#A............................#",
  "#.......RR............RR......#",
  "#.......RR....^^^^....RR......#",
  "#............^^^^^^...........#",
  "#............^^^^^^...........#",
  "#............^^^^^^...........#",
  "#.......RR....^^^^....RR......#",
  "#.......RR............RR......#",
  "#A............................#",
  "#A.....~~................~~...#",
  "#A.....~~........E.......~~..*#",
  "###############################",
];

const MAP_FROST: string[] = [
  "###############################",
  "#A....TT.....E......TT.......B#",
  "#A....TT............TT........#",
  "#A..........OOO................",
  "#.....OOO...OOO...OOO.........#",
  "#.....OOO.........OOO.........#",
  "#.........^^^^^...............#",
  "#.........^^^^^...............#",
  "#.........^^^^^...............#",
  "#.....OOO.........OOO.........#",
  "#.....OOO...OOO...OOO.........#",
  "#A..........OOO................",
  "#A....TT............TT........#",
  "#A....TT.....E......TT.......B#",
  "###############################",
];

const MAP_BUNKER: string[] = [
  "#################################",
  "#A......##........E........##...#",
  "#A......##.................##...#",
  "#A..............................#",
  "#....OOO....^^^^^....OOO........#",
  "#....OOO....^^^^^....OOO........#",
  "#..........^^^^^^^..............#",
  "#..........^^^^^^^..............#",
  "#..........^^^^^^^..............#",
  "#....OOO....^^^^^....OOO........#",
  "#....OOO....^^^^^....OOO........#",
  "#A..............................#",
  "#A......##.................##...#",
  "#A......##........E........##..*#",
  "#################################",
];

const MAP_RIDGE: string[] = [
  "###############################",
  "#A....^^.....#......^^......B#",
  "#A....^^.....#......^^......B#",
  "#A....^^...........^^........#",
  "#......^^....OOOOO....^^.....#",
  "#......^^....OOOOO....^^.....#",
  "#............................#",
  "#....^^.................^^...#",
  "#....^^.................^^...#",
  "#....^^.................^^...#",
  "#............................#",
  "#......^^....OOOOO....^^.....#",
  "#......^^....OOOOO....^^.....#",
  "#B....^^...........^^........#",
  "#B....^^.....#......^^......A#",
  "#B....^^.....#......^^......A#",
  "###############################",
];

export const MAPS: Record<string, MapDef> = {
  facility: {
    id: "facility", name: "废弃设施", biome: "facility", rows: MAP_FACILITY,
    fogColor: "#0a1015", ambientColor: "#2a3a4a",
    features: ["highGround", "destructible"], size: "medium",
    desc: "异端军藏身的废弃研究设施，多层结构。",
  },
  urban: {
    id: "urban", name: "城区废墟", biome: "urban", rows: MAP_URBAN,
    fogColor: "#0d0f12", ambientColor: "#3a3a3a",
    features: ["highGround", "destructible", "vertical"], size: "large",
    desc: "残响事件后的城市废墟，街巷混战。",
  },
  void: {
    id: "void", name: "虚空裂隙", biome: "void", rows: MAP_VOID,
    fogColor: "#0a0610", ambientColor: "#3a1a4a",
    features: ["highGround", "radiation", "fog"], size: "vast",
    desc: "残响事件中心，虚空能量泄漏区域。",
  },
  frost: {
    id: "frost", name: "冰原哨站", biome: "frost", rows: MAP_FROST,
    fogColor: "#0a1218", ambientColor: "#3a4a5a",
    features: ["highGround", "destructible", "night"], size: "large",
    desc: "北方冰原的前沿哨站，能见度低。",
  },
  bunker: {
    id: "bunker", name: "地下掩体", biome: "facility", rows: MAP_BUNKER,
    fogColor: "#06080c", ambientColor: "#1a2a3a",
    features: ["destructible", "vertical"], size: "medium",
    desc: "深埋地下的军事掩体，Boss 关底所在地。",
  },
  ridge: {
    id: "ridge", name: "山脊阵地", biome: "jungle", rows: MAP_RIDGE,
    fogColor: "#0a120a", ambientColor: "#2a3a1a",
    features: ["highGround", "destructible"], size: "medium",
    desc: "山地战术阵地，高低差显著。",
  },
};

export const MAP_LIST = Object.values(MAPS);

export const CELL = 2.0;
export const WALL_H = 3.0;
export const PLATFORM_HEIGHT = 3.2;

export interface ParsedMap {
  rows: number;
  cols: number;
  walls: { r: number; c: number }[];
  covers: { r: number; c: number; hp: number }[];
  platforms: { r: number; c: number }[];
  alphaSpawns: { x: number; z: number }[];
  bravoSpawns: { x: number; z: number }[];
  enemySpawns: { x: number; z: number }[];
  pickups: { x: number; z: number }[];
  bossSpawns: { x: number; z: number }[];
  extraction: { x: number; z: number }[];
  capture: { x: number; z: number } | null;
}

export function parseMap(mapId: string): ParsedMap {
  const def = MAPS[mapId];
  const rows = def.rows;
  const cols = rows[0].length;
  const walls: { r: number; c: number }[] = [];
  const covers: { r: number; c: number; hp: number }[] = [];
  const platforms: { r: number; c: number }[] = [];
  const alphaSpawns: { x: number; z: number }[] = [];
  const bravoSpawns: { x: number; z: number }[] = [];
  const enemySpawns: { x: number; z: number }[] = [];
  const pickups: { x: number; z: number }[] = [];
  const bossSpawns: { x: number; z: number }[] = [];
  const extraction: { x: number; z: number }[] = [];

  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < cols; c++) {
      const ch = rows[r][c];
      if (ch === "#") walls.push({ r, c });
      else if (ch === "O") covers.push({ r, c, hp: 100 });
      else if (ch === "^") platforms.push({ r, c });
      else if (ch === "A") alphaSpawns.push(cellToWorld(r, c, cols, rows.length));
      else if (ch === "B") bravoSpawns.push(cellToWorld(r, c, cols, rows.length));
      else if (ch === "E") enemySpawns.push(cellToWorld(r, c, cols, rows.length));
      else if (ch === "P") pickups.push(cellToWorld(r, c, cols, rows.length));
      else if (ch === "*") bossSpawns.push(cellToWorld(r, c, cols, rows.length));
      else if (ch === "X") extraction.push(cellToWorld(r, c, cols, rows.length));
    }
  }
  return {
    rows: rows.length, cols, walls, covers, platforms,
    alphaSpawns, bravoSpawns, enemySpawns, pickups, bossSpawns, extraction,
    capture: null,
  };
}

function cellToWorld(r: number, c: number, cols: number, rows: number): { x: number; z: number } {
  return {
    x: (c - cols / 2 + 0.5) * CELL,
    z: (r - rows / 2 + 0.5) * CELL,
  };
}

export const FEATURE_NAME: Record<MapFeature, string> = {
  highGround: "高低差地形",
  destructible: "可破坏掩体",
  vertical: "垂直战斗",
  dynamic: "动态环境",
  fog: "浓雾视野",
  night: "夜战",
  radiation: "辐射区域",
};
