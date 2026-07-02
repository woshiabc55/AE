// SVG 资产库：为游戏资产生成 SVG 矢量表示
// 这些 SVG 仅用于资产存档/导出，不在游戏内渲染（游戏内用 Canvas 像素贴图）
// 可保存到 localStorage 或导出为 .svg 文件

import { WEAPON_LIST, OPERATOR_LIST, type WeaponType } from "./operators";
import { MAP_LIST, type MapId } from "./maps";

// 武器类型对应的 SVG 主色调
const WEAPON_TYPE_COLOR: Record<WeaponType, string> = {
  ar: "#4fd6c2",
  dmr: "#3a8cff",
  lmg: "#ff8a3d",
  smg: "#4fd6c2",
  sniper: "#4fd6c2",
  shotgun: "#ff8a3d",
  pistol: "#4fd6c2",
};

// 生成武器 SVG（俯视像素风简图）
export function generateWeaponSvg(weaponId: string): string {
  const w = WEAPON_LIST.find((x) => x.id === weaponId);
  if (!w) return "";
  const color = WEAPON_TYPE_COLOR[w.weaponType];
  const accent = "#ffd86b";
  // 根据武器类型选不同简图布局
  let body = "";
  switch (w.weaponType) {
    case "ar":
      body = `
        <rect x="10" y="28" width="20" height="8" fill="#1c2228"/>
        <rect x="10" y="28" width="20" height="2" fill="#36404a"/>
        <rect x="30" y="26" width="50" height="12" fill="#1c2228"/>
        <rect x="30" y="26" width="50" height="2" fill="#36404a"/>
        <rect x="34" y="30" width="8" height="14" fill="#0a2622"/>
        <rect x="36" y="32" width="4" height="10" fill="${color}"/>
        <rect x="60" y="38" width="16" height="20" fill="#1c2228"/>
        <rect x="60" y="38" width="16" height="2" fill="#36404a"/>
        <rect x="20" y="26" width="2" height="2" fill="${accent}"/>`;
      break;
    case "dmr":
      body = `
        <rect x="6" y="28" width="24" height="6" fill="#1c2228"/>
        <rect x="30" y="26" width="46" height="10" fill="#1c2228"/>
        <rect x="40" y="18" width="18" height="8" fill="#0a1626"/>
        <rect x="42" y="20" width="14" height="2" fill="${color}"/>
        <rect x="34" y="30" width="6" height="10" fill="#0a1426"/>
        <rect x="62" y="36" width="16" height="22" fill="#1c2228"/>`;
      break;
    case "sniper":
      body = `
        <rect x="4" y="30" width="30" height="5" fill="#1c2228"/>
        <rect x="34" y="28" width="44" height="9" fill="#1c2228"/>
        <rect x="40" y="18" width="22" height="9" fill="#0a1a14"/>
        <rect x="42" y="20" width="18" height="2" fill="${color}"/>
        <rect x="34" y="32" width="4" height="8" fill="#0a1a14"/>
        <rect x="64" y="36" width="14" height="22" fill="#1c2228"/>
        <rect x="74" y="30" width="8" height="14" fill="#1c2228"/>`;
      break;
    case "lmg":
      body = `
        <rect x="12" y="28" width="18" height="8" fill="#1c2228"/>
        <rect x="30" y="26" width="48" height="12" fill="#1c2228"/>
        <rect x="38" y="34" width="18" height="18" fill="#2a1408"/>
        <rect x="40" y="36" width="14" height="14" fill="${color}"/>
        <rect x="62" y="38" width="14" height="20" fill="#1c2228"/>`;
      break;
    case "smg":
      body = `
        <rect x="16" y="28" width="14" height="7" fill="#1c2228"/>
        <rect x="30" y="26" width="34" height="10" fill="#1c2228"/>
        <rect x="32" y="30" width="6" height="12" fill="#0a2622"/>
        <rect x="34" y="32" width="2" height="8" fill="${color}"/>
        <rect x="54" y="28" width="14" height="10" fill="#1c2228"/>
        <rect x="44" y="36" width="12" height="20" fill="#1c2228"/>`;
      break;
    case "shotgun":
      body = `
        <rect x="8" y="28" width="22" height="7" fill="#1c2228"/>
        <rect x="30" y="26" width="46" height="11" fill="#1c2228"/>
        <rect x="30" y="26" width="46" height="2" fill="#36404a"/>
        <rect x="58" y="37" width="14" height="20" fill="#1c2228"/>
        <rect x="18" y="26" width="2" height="2" fill="${color}"/>`;
      break;
    case "pistol":
      body = `
        <rect x="30" y="26" width="30" height="8" fill="#1c2228"/>
        <rect x="30" y="26" width="30" height="2" fill="#36404a"/>
        <rect x="44" y="34" width="10" height="20" fill="#1c2228"/>
        <rect x="48" y="34" width="2" height="4" fill="${color}"/>`;
      break;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 60" width="180" height="120">
  <rect width="90" height="60" fill="#0a0e10"/>
  ${body}
  <text x="4" y="56" font-family="monospace" font-size="6" fill="${color}">${w.name}</text>
</svg>`;
}

// 生成干员 SVG（职业徽章）
export function generateOperatorSvg(opId: string): string {
  const op = OPERATOR_LIST.find((x) => x.id === opId);
  if (!op) return "";
  const color = op.color;
  const roleIcon =
    op.id === "assault"
      ? '<polygon points="20,8 32,30 8,30" fill="none" stroke="' + color + '" stroke-width="2"/>'
      : op.id === "recon"
        ? '<circle cx="20" cy="20" r="12" fill="none" stroke="' + color + '" stroke-width="2"/><circle cx="20" cy="20" r="4" fill="' + color + '"/>'
        : '<rect x="10" y="10" width="20" height="20" fill="none" stroke="' + color + '" stroke-width="2"/><rect x="14" y="14" width="12" height="12" fill="' + color + '" opacity="0.3"/>';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="80" height="80">
  <rect width="40" height="40" fill="#0a0e10"/>
  ${roleIcon}
  <text x="20" y="38" text-anchor="middle" font-family="monospace" font-size="5" fill="${color}">${op.name}</text>
</svg>`;
}

// 生成地图 SVG（网格俯视图）
export function generateMapSvg(mapId: MapId): string {
  const map = MAP_LIST.find((x) => x.id === mapId);
  if (!map) return "";
  const rows = map.rows;
  const cols = rows[0].length;
  const cell = 6;
  let cells = "";
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < cols; c++) {
      const ch = rows[r][c];
      let fill = "#141a14";
      if (ch === "#") fill = "#2a3038";
      else if (ch === "A") fill = "#3a8cff";
      else if (ch === "B") fill = "#ff3b5c";
      else if (ch === "O") fill = "#ffd86b";
      else if (ch === "^") fill = "#6a7a6a";
      cells += `<rect x="${c * cell}" y="${r * cell}" width="${cell}" height="${cell}" fill="${fill}"/>`;
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cols * cell} ${rows.length * cell}" width="${cols * cell * 2}" height="${rows.length * cell * 2}">
  <rect width="${cols * cell}" height="${rows.length * cell}" fill="#0a0e10"/>
  ${cells}
</svg>`;
}

// 资产条目
export interface AssetEntry {
  id: string;
  category: "weapon" | "operator" | "map";
  name: string;
  svg: string;
}

// 生成全部资产
export function generateAllAssets(): AssetEntry[] {
  const entries: AssetEntry[] = [];
  for (const w of WEAPON_LIST) {
    entries.push({ id: w.id, category: "weapon", name: w.name, svg: generateWeaponSvg(w.id) });
  }
  for (const op of OPERATOR_LIST) {
    entries.push({ id: op.id, category: "operator", name: op.name, svg: generateOperatorSvg(op.id) });
  }
  for (const m of MAP_LIST) {
    entries.push({ id: m.id, category: "map", name: m.name, svg: generateMapSvg(m.id) });
  }
  return entries;
}

// localStorage 持久化键
const STORAGE_KEY = "delta_asset_library";

// 保存资产库到 localStorage
export function saveAssetLibrary(): number {
  const assets = generateAllAssets();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(assets));
  } catch {
    // 容量溢出时忽略
  }
  return assets.length;
}

// 加载已保存的资产库
export function loadAssetLibrary(): AssetEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as AssetEntry[];
  } catch {
    return [];
  }
}

// 导出单个 SVG 为文件下载
export function downloadSvg(entry: AssetEntry) {
  const blob = new Blob([entry.svg], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${entry.category}_${entry.id}.svg`;
  a.click();
  URL.revokeObjectURL(url);
}
