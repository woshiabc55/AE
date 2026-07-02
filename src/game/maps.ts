// 大地图布局：战术战场
// 用网格定义墙体/建筑（碰撞 + 渲染），另定义双方基地出生点与中央据点

export const CELL = 4; // 单元格边长(3D 单位)
export const WALL_H = 5; // 墙/建筑高
export const PLATFORM_HEIGHT = 3.2; // 高台离地高度(可跳跃站上去)

export type MapId = "alpha" | "industrial" | "frost" | "frontline" | "ridge";

// 网格符号：# 墙/建筑  . 地面  A 友军基地  B 敌军基地  O 中央据点  ^ 高台(可跳跃站上去)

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

// —— 地图 3：霜原夜战（29x17，雪地低能见度）——
// 雪原基地 + 冰裂缝走廊 + 中央据点(露天)
const MAP_FROST_ROWS: string[] = [
  "#############################",
  "#A....##.....#......#......B#",
  "#A....##.....#......#......B#",
  "#A..........##....##........#",
  "#....##........OOOO........#",
  "#....##........OOOO........#",
  "#........####........####...#",
  "#...##..................##..#",
  "#...##..................##..#",
  "#...##..................##..#",
  "#........####........####...#",
  "#....##........OOOO........#",
  "#....##........OOOO........#",
  "#B..........##....##........#",
  "#B....##.....#......#......A#",
  "#B....##.....#......#......A#",
  "#############################",
];

// —— 地图 4：前线大战场（45x21，超大型，40v40 专用）——
// 开阔对称战场：双方基地 + 多条推进通道 + 中央大据点 + 掩体群
const MAP_FRONTLINE_ROWS: string[] = [
  "#############################################",
  "#A....##.....#........O........#.....##....B#",
  "#A....##.....#........O........#.....##....B#",
  "#A....##.....##.......O.......##.....##....B#",
  "#......##...........OOOOO...........##......#",
  "#......##...........OOOOO...........##......#",
  "#..........####...............####..........#",
  "#....######.......................######....#",
  "#....#....#.......................#....#....#",
  "#....#....#.......................#....#....#",
  "#....######.......................######....#",
  "#..........####...............####..........#",
  "#......##...........OOOOO...........##......#",
  "#......##...........OOOOO...........##......#",
  "#B....##.....##.......O.......##.....##....A#",
  "#B....##.....#........O........#.....##....A#",
  "#B....##.....#........O........#.....##....A#",
  "#############################################",
];

// —— 地图 5：山脊据点（31x19，含高低差高台，可跳跃）——
// 双方高地对峙 + 中央低地据点 + 两侧高台狙击位
const MAP_RIDGE_ROWS: string[] = [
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
  // —— 地图特性 ——
  fogDensityMult: number; // 雾密度倍率(>1 更低能见度)
  ambientTint: number; // 环境光色调(0xffffff 中性)
  isNight: boolean; // 夜战地图(降低环境光强度)
  temperature: "temperate" | "cold" | "extreme"; // 温度(影响 HUD 边缘色调)
  groundTint: string; // 地面色染(雪地白/沙地黄等)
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
    fogDensityMult: 1.0,
    ambientTint: 0x3a4a44,
    isNight: false,
    temperature: "temperate",
    groundTint: "#10160f",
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
    fogDensityMult: 1.15,
    ambientTint: 0x4a3a2a,
    isNight: false,
    temperature: "temperate",
    groundTint: "#10160f",
  },
  frost: {
    id: "frost",
    name: "霜原夜战",
    code: "FROST NIGHT",
    desc: "雪原基地夜战，极低能见度，远距交火受限。",
    rows: MAP_FROST_ROWS,
    fogColor: 0x0a1218,
    skyTop: "#050a10",
    skyMid: "#0a1420",
    skyBot: "#142028",
    accent: "alpha",
    fogDensityMult: 1.6,
    ambientTint: 0x2a3a4a,
    isNight: true,
    temperature: "extreme",
    groundTint: "#1a2028",
  },
  frontline: {
    id: "frontline",
    name: "前线大战场",
    code: "FRONTLINE FIELD",
    desc: "超大型开阔战场，对称布局，为 40v40 大规模交火设计。",
    rows: MAP_FRONTLINE_ROWS,
    fogColor: 0x0c1410,
    skyTop: "#08120e",
    skyMid: "#101a14",
    skyBot: "#1a2418",
    accent: "alpha",
    fogDensityMult: 0.9,
    ambientTint: 0x3a4a40,
    isNight: false,
    temperature: "temperate",
    groundTint: "#10160f",
  },
  ridge: {
    id: "ridge",
    name: "山脊据点",
    code: "RIDGE OUTPOST",
    desc: "高低差地形，两侧高台狙击位，中央低地据点，可跳跃攀上高台。",
    rows: MAP_RIDGE_ROWS,
    fogColor: 0x0e1a14,
    skyTop: "#0a140e",
    skyMid: "#141e16",
    skyBot: "#1c2a1e",
    accent: "gold",
    fogDensityMult: 1.05,
    ambientTint: 0x3a4a3a,
    isNight: false,
    temperature: "temperate",
    groundTint: "#141a10",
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
  platforms: { r: number; c: number }[]; // 高台格子坐标(玩家可站上去)
}

export function parseMap(mapId: MapId = "alpha"): ParsedMap {
  const def = MAPS[mapId];
  const rows = def.rows.length;
  const cols = def.rows[0].length;
  const grid: number[][] = [];
  const alphaSpawns: { x: number; z: number }[] = [];
  const bravoSpawns: { x: number; z: number }[] = [];
  const platforms: { r: number; c: number }[] = [];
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
      if (ch === "^") platforms.push({ r, c }); // 高台标记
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
    platforms,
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
