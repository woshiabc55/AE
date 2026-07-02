// 地图定义：第二代重做 — 边界闭合 / 破除对称 / 特色符号生效 / 规模扩大
import type { MapDef, MapFeature } from "@/types";

// 符号说明：
// # = 墙  O = 掩体(可破坏)  ^ = 高台  . = 空地  A/B = 出生点
// E = 敌人生成点  P = 拾取物  X = 出口/撤离  * = Boss 点
// ~ = 水域(减速+溅射)  T = 树木(阻挡视线+碰撞)  R = 辐射区(持续伤害)

// 所有地图统一 21 行 × 35 列（CELL=2.0 → 42×70 米），边界全闭合

const MAP_FACILITY: string[] = [
  "###################################",
  "#A..........#.........#...........#",
  "#A..OOO.....#...E.....#....OOO....#",
  "#A..........#.........#...........#",
  "#......#####.#########............#",
  "#.E....^.....................E....#",
  "#......^.....OOO..........OOO.....#",
  "#......^....................X.....#",
  "#......^.....OOO..........OOO.....#",
  "#.E....^.....................E....#",
  "#......#####.#########............#",
  "#A..........#.........#...........#",
  "#A..OOO.....#.........#....OOO....#",
  "#A..........#....E....#...........#",
  "#...........#.........#...........#",
  "#......#####.#########............#",
  "#...........^.................E...#",
  "#.OOO.......^.....OOO.............#",
  "#...........^.....................#",
  "#A..........^...........E.........#",
  "###################################",
];

const MAP_URBAN: string[] = [
  "###################################",
  "#A...##.....E........##..........B#",
  "#A...##..............##...........#",
  "#A...........OOO..............OOO.#",
  "#.....OOO....OOO...........OOO....#",
  "#...........OOO.................E.#",
  "#....^^^^^..........##............#",
  "#....^^^^^..........##............#",
  "#....^^^^^..........##............#",
  "#....^^^^^..........##............#",
  "#E.....................OOO........#",
  "#.....OOO...........OOO...........#",
  "#...........OOO...................#",
  "#A...##..............##...........#",
  "#A...##.....E........##..........B#",
  "#A...........OOO..............OOO.#",
  "#.....OOO.................OOO.....#",
  "#...........OOO...........OOO.....#",
  "#E............................OOO.#",
  "#A...##..............##..........B#",
  "###################################",
];

const MAP_VOID: string[] = [
  "###################################",
  "#A.....~~........E.......~~......*#",
  "#A.....~~................~~.......#",
  "#A............................RR..#",
  "#.......RR............RR..........#",
  "#.......RR....^^^^....RR..........#",
  "#............^^^^^^...............#",
  "#............^^^^^^...........RR..#",
  "#............^^^^^^...............#",
  "#.......RR....^^^^....RR..........#",
  "#.......RR............RR......E...#",
  "#A............................RR..#",
  "#A.....~~................~~.......#",
  "#A.....~~........E.......~~......*#",
  "#.................................#",
  "#.......RR....^^^^....RR..........#",
  "#............^^^^^^...............#",
  "#............^^^^^^...........E...#",
  "#.......RR....^^^^....RR..........#",
  "#A.....~~................~~......X#",
  "###################################",
];

const MAP_FROST: string[] = [
  "###################################",
  "#A....TT.....E......TT............#",
  "#A....TT............TT............#",
  "#A..........OOO............OOO....#",
  "#.....OOO...OOO...OOO.............#",
  "#.....OOO.........OOO.........E...#",
  "#.........^^^^^...........TT......#",
  "#.........^^^^^...........TT......#",
  "#.........^^^^^...................#",
  "#.....OOO.........OOO.............#",
  "#.....OOO...OOO...OOO.........E...#",
  "#A..........OOO............OOO....#",
  "#A....TT............TT............#",
  "#A....TT.....E......TT............#",
  "#.................................#",
  "#.....OOO.........OOO.........E...#",
  "#.........^^^^^...........TT......#",
  "#.........^^^^^...........TT......#",
  "#.....OOO.........OOO.............#",
  "#A....TT.....E......TT..........X.#",
  "###################################",
];

const MAP_BUNKER: string[] = [
  "###################################",
  "#A......##........E........##.....#",
  "#A......##.................##.....#",
  "#A............................RR..#",
  "#....OOO....^^^^^....OOO..........#",
  "#....OOO....^^^^^....OOO..........#",
  "#..........^^^^^^^................#",
  "#..........^^^^^^^............RR..#",
  "#..........^^^^^^^................#",
  "#..........^^^^^^^............RR..#",
  "#....OOO....^^^^^....OOO..........#",
  "#....OOO....^^^^^....OOO......*...#",
  "#A............................RR..#",
  "#A......##.................##.....#",
  "#A......##........E........##.....#",
  "#.................................#",
  "#....OOO....^^^^^....OOO..........#",
  "#..........^^^^^^^................#",
  "#..........^^^^^^^............E...#",
  "#A......##.................##...X.#",
  "###################################",
];

const MAP_RIDGE: string[] = [
  "###################################",
  "#A....^^.....#......^^............#",
  "#A....^^.....#......^^............#",
  "#A....^^....TT......^^............#",
  "#......^^....OOOOO....^^..........#",
  "#......^^....OOOOO....^^......E...#",
  "#............................TT...#",
  "#....^^.................^^...TT...#",
  "#....^^.................^^........#",
  "#....^^.................^^........#",
  "#.................................#",
  "#......^^....OOOOO....^^..........#",
  "#......^^....OOOOO....^^......E...#",
  "#B....^^....TT......^^............#",
  "#B....^^.....#......^^............#",
  "#B....^^.....#......^^............#",
  "#.................................#",
  "#....^^.................^^...TT...#",
  "#....^^.................^^...TT...#",
  "#B....^^.....#......^^..........X.#",
  "###################################",
];

// 运行时校验：确保所有行等长（开发期发现地图书写错误）
function validateRows(rows: string[], id: string): string[] {
  const cols = rows[0].length;
  for (let i = 0; i < rows.length; i++) {
    if (rows[i].length !== cols) {
      console.warn(`[map:${id}] row ${i} length ${rows[i].length} != ${cols}, auto-padded`);
      rows[i] = rows[i].padEnd(cols, "#");
    }
  }
  return rows;
}

validateRows(MAP_FACILITY, "facility");
validateRows(MAP_URBAN, "urban");
validateRows(MAP_VOID, "void");
validateRows(MAP_FROST, "frost");
validateRows(MAP_BUNKER, "bunker");
validateRows(MAP_RIDGE, "ridge");

export const MAPS: Record<string, MapDef> = {
  facility: {
    id: "facility", name: "废弃设施", biome: "facility", rows: MAP_FACILITY,
    fogColor: "#1a242e", ambientColor: "#3a4a5a",
    features: ["highGround", "destructible"], size: "medium",
    desc: "异端军藏身的废弃研究设施，机房高台与走廊交织。",
  },
  urban: {
    id: "urban", name: "城区废墟", biome: "urban", rows: MAP_URBAN,
    fogColor: "#1c1e22", ambientColor: "#4a4a4a",
    features: ["highGround", "destructible", "vertical"], size: "large",
    desc: "残响事件后的城市废墟，街巷与高楼废墟混战。",
  },
  void: {
    id: "void", name: "虚空裂隙", biome: "void", rows: MAP_VOID,
    fogColor: "#1a0e22", ambientColor: "#5a2a6a",
    features: ["highGround", "radiation", "fog"], size: "vast",
    desc: "残响事件中心，虚空能量泄漏，辐射与水域遍布。",
  },
  frost: {
    id: "frost", name: "冰原哨站", biome: "frost", rows: MAP_FROST,
    fogColor: "#1a2a32", ambientColor: "#4a5a6a",
    features: ["highGround", "destructible", "night"], size: "large",
    desc: "北方冰原的前沿哨站，夜战能见度极低。",
  },
  bunker: {
    id: "bunker", name: "地下掩体", biome: "facility", rows: MAP_BUNKER,
    fogColor: "#101820", ambientColor: "#2a3a4a",
    features: ["destructible", "vertical", "radiation"], size: "medium",
    desc: "深埋地下的军事掩体，Boss 关底所在地，辐射泄漏。",
  },
  ridge: {
    id: "ridge", name: "山脊阵地", biome: "jungle", rows: MAP_RIDGE,
    fogColor: "#1a221a", ambientColor: "#3a4a2a",
    features: ["highGround", "destructible"], size: "medium",
    desc: "山地战术阵地，高低差显著，林木掩映。",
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
  // 第二代新增：特色地形
  waters: { r: number; c: number }[];
  trees: { r: number; c: number }[];
  radiations: { r: number; c: number }[];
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
  const waters: { r: number; c: number }[] = [];
  const trees: { r: number; c: number }[] = [];
  const radiations: { r: number; c: number }[] = [];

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
      else if (ch === "~") waters.push({ r, c });
      else if (ch === "T") trees.push({ r, c });
      else if (ch === "R") radiations.push({ r, c });
    }
  }
  return {
    rows: rows.length, cols, walls, covers, platforms,
    alphaSpawns, bravoSpawns, enemySpawns, pickups, bossSpawns, extraction,
    capture: null,
    waters, trees, radiations,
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
