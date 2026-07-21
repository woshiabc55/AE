import { VILLAGE_SIZE } from '@shared/gameData'

// 网格坐标 -> 世界坐标（村庄中心置于原点）
export function tileToWorld(gx: number, gy: number): [number, number] {
  return [gx + 0.5 - VILLAGE_SIZE / 2, gy + 0.5 - VILLAGE_SIZE / 2]
}

// 建筑中心世界坐标（含尺寸偏移）
export function buildingCenter(gx: number, gy: number, size: number): [number, number] {
  return [gx + size / 2 - VILLAGE_SIZE / 2, gy + size / 2 - VILLAGE_SIZE / 2]
}

// 世界坐标 -> 网格坐标
export function worldToTile(wx: number, wz: number): [number, number] {
  return [Math.floor(wx + VILLAGE_SIZE / 2), Math.floor(wz + VILLAGE_SIZE / 2)]
}

export function inBounds(gx: number, gy: number): boolean {
  return gx >= 0 && gy >= 0 && gx < VILLAGE_SIZE && gy < VILLAGE_SIZE
}
