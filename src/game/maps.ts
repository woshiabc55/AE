// 大地图布局：战术战场
// 用网格定义墙体/建筑（碰撞 + 渲染），另定义双方基地出生点与中央据点

export const CELL = 4; // 单元格边长(3D 单位)
export const WALL_H = 5; // 墙/建筑高

export type MapId = "alpha" | "industrial";

// 网格符号：# 墙/建筑  . 地面  A 友军基地  B 敌军基地  O 中央据点

// —— 地图 1：ALPHA 战场（原始 25x13）——
const MAP_ALPHA_ROWS: string[] = [
  "#########################",
  "#A.......#.......#......B#",
  "#A.......#.......#......B#",
  "#A..........##..........B#",
  "#..........####..........#",
  "#....##....OOOO....##....#",
  "#....##....OOOO....##....#",
  "#..........####..........#",
  "#..........##...........#",
  "#B.......#.......#......A#",
  "#B.......#.......#......A#",
  "#B.......#.......#......A#",
  "#########################",
];

// —— 地图 2：工业区（35x19，大型）——
// 仓库区 + 集装箱堆场 + 管道走廊 + 中央据点
const MAP_INDUSTRIAL_ROWS: string[] = [
  "###################################",
  "#A....##....#..........#....##...B#",
  "#A....##....#..........#....##...B#",
  "#A....##....##........##....##...B#",
  "#......##........OOOO........##...#",
  "#......##........OOOO........##...#",
  "#..........####........####.......#",
  "#....######..............######....#",
  "#....#....#..............#....#....#",
  "#....#....#..............#....#....#",
  "#....######..............######....#",
  "#..........####........####.......#",
  "#......##........OOOO........##...#",
  "#......##........OOOO........##...#",
  "#B....##....##........##....##...A#",
  "#B....##....#..........#....##...A#",
  "#B....##....#..........#....##...A#",
  "###################################",
];

export interface MapDef {
  id: MapId;
  name: string;
  code: string;
  desc: string;
  rows: string[];
  fogColor: number;
  skyTop: string;
  skyMid: string;
  skyBot: string;
  accent: "tac" | "alpha" | "bravo" | "gold" | "warn";
}

export const MAPS: Record<MapId, MapDef> = {
  alpha: {
    id: "alpha",
    name: "ALPHA 战场",
    code: "ALPHA FIELD",
    desc: "经典战术战场，对称布局，中央据点争夺。",
    rows: MAP_ALPHA_ROWS,
    fogColor: 0x0d1410,
    skyTop: "#0a1410",
    skyMid: "#101a14",
    skyBot: "#1a261a",
    accent: "tac",
  },
  industrial: {
    id: "industrial",
    name: "工业区",
    code: "INDUSTRIAL ZONE",
    desc: "大型仓库与集装箱堆场，多通道复杂交战。",
    rows: MAP_INDUSTRIAL_ROWS,
    fogColor: 0x100c0a,
    skyTop: "#0c0a08",
    skyMid: "#1a1410",
    skyBot: "#261a14",
    accent: "warn",
  },
};

export const MAP_LIST = Object.values(MAPS);

export interface ParsedMap {
  grid: number[][]; // 1=墙 0=地
  cols: number;
  rows: number;
  alphaSpawns: { x: number; z: number }[]; // 友军基地(世界坐标)
  bravoSpawns: { x: number; z: number }[];
  capture: { x: number; z: number; r: number }; // 据点中心 + 半径
  halfW: number;
  halfH: number;
}

export function parseMap(mapId: MapId = "alpha"): ParsedMap {
  const def = MAPS[mapId];
  const rows = def.rows.length;
  const cols = def.rows[0].length;
  const grid: number[][] = [];
  const alphaSpawns: { x: number; z: number }[] = [];
  const bravoSpawns: { x: number; z: number }[] = [];
  let capR = 0;
  let capC = 0;
  let capCount = 0;

  for (let r = 0; r < rows; r++) {
    grid[r] = [];
    for (let c = 0; c < cols; c++) {
      const ch = def.rows[r][c];
      if (ch === "#") grid[r][c] = 1;
      else grid[r][c] = 0;
      if (ch === "A") alphaSpawns.push(toWorld(r, c, rows, cols));
      if (ch === "B") bravoSpawns.push(toWorld(r, c, rows, cols));
      if (ch === "O") {
        capR += r;
        capC += c;
        capCount++;
      }
    }
  }
  const capCenter =
    capCount > 0
      ? toWorld(capR / capCount, capC / capCount, rows, cols)
      : toWorld(rows / 2, cols / 2, rows, cols);

  return {
    grid,
    cols,
    rows,
    alphaSpawns,
    bravoSpawns,
    capture: { x: capCenter.x, z: capCenter.z, r: CELL * 2.2 },
    halfW: (cols * CELL) / 2,
    halfH: (rows * CELL) / 2,
  };
}

// 网格坐标 -> 世界坐标(居中)
export function toWorld(r: number, c: number, rows: number, cols: number) {
  return {
    x: (c - cols / 2 + 0.5) * CELL,
    z: (r - rows / 2 + 0.5) * CELL,
  };
}

export function worldToCell(x: number, z: number, parsed: ParsedMap) {
  const c = Math.floor(x / CELL + parsed.cols / 2);
  const r = Math.floor(z / CELL + parsed.rows / 2);
  return { r, c };
}
