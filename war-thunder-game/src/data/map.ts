// src/data/map.ts
// 地图定义（丘陵战地图）

import { Vec3 } from '@engine/types';

export interface MapObstacle {
  type: 'rock' | 'building' | 'tree' | 'ridge' | 'water';
  position: Vec3;
  size: Vec3;
  rotation: number;
  // 是否阻挡视线（用于掩体）
  blocksSight: boolean;
}

export interface MapDef {
  id: string;
  name: string;
  size: number; // 边长 m
  obstacles: MapObstacle[];
  spawnPoints: {
    red: Vec3[];
    blue: Vec3[];
  };
}

export const MAP_POLAND: MapDef = {
  id: 'poland_hills',
  name: '波兰丘陵',
  size: 800,
  obstacles: [
    // 中央据点 B 周围的石头
    { type: 'rock', position: { x: -30, y: 0, z: 20 }, size: { x: 4, y: 3, z: 4 }, rotation: 0, blocksSight: true },
    { type: 'rock', position: { x: 35, y: 0, z: -25 }, size: { x: 5, y: 4, z: 5 }, rotation: 0, blocksSight: true },
    { type: 'rock', position: { x: 0, y: 0, z: 40 }, size: { x: 6, y: 3, z: 4 }, rotation: 0, blocksSight: true },
    // 农舍建筑
    { type: 'building', position: { x: -180, y: 0, z: -120 }, size: { x: 12, y: 6, z: 10 }, rotation: 30, blocksSight: true },
    { type: 'building', position: { x: 200, y: 0, z: 140 }, size: { x: 10, y: 5, z: 8 }, rotation: 15, blocksSight: true },
    { type: 'building', position: { x: -100, y: 0, z: 180 }, size: { x: 14, y: 6, z: 12 }, rotation: 0, blocksSight: true },
    // 据点 A 周围
    { type: 'tree', position: { x: -210, y: 0, z: -160 }, size: { x: 1, y: 8, z: 1 }, rotation: 0, blocksSight: false },
    { type: 'tree', position: { x: -220, y: 0, z: -140 }, size: { x: 1, y: 7, z: 1 }, rotation: 0, blocksSight: false },
    { type: 'tree', position: { x: -180, y: 0, z: -180 }, size: { x: 1, y: 8, z: 1 }, rotation: 0, blocksSight: false },
    // 据点 C 周围
    { type: 'tree', position: { x: 210, y: 0, z: 160 }, size: { x: 1, y: 8, z: 1 }, rotation: 0, blocksSight: false },
    { type: 'tree', position: { x: 220, y: 0, z: 140 }, size: { x: 1, y: 7, z: 1 }, rotation: 0, blocksSight: false },
    { type: 'tree', position: { x: 180, y: 0, z: 180 }, size: { x: 1, y: 8, z: 1 }, rotation: 0, blocksSight: false },
    // 山脊
    { type: 'ridge', position: { x: -100, y: 0, z: 80 }, size: { x: 80, y: 3, z: 6 }, rotation: 10, blocksSight: true },
    { type: 'ridge', position: { x: 120, y: 0, z: -80 }, size: { x: 80, y: 3, z: 6 }, rotation: -10, blocksSight: true },
    // 河流
    { type: 'water', position: { x: 0, y: 0, z: -250 }, size: { x: 400, y: 0.3, z: 30 }, rotation: 5, blocksSight: false },
  ],
  spawnPoints: {
    red: [
      { x: -300, y: 0, z: -300 },
      { x: -250, y: 0, z: -350 },
      { x: -350, y: 0, z: -250 },
      { x: -280, y: 0, z: -380 },
      { x: -380, y: 0, z: -280 },
    ],
    blue: [
      { x: 300, y: 0, z: 300 },
      { x: 250, y: 0, z: 350 },
      { x: 350, y: 0, z: 250 },
      { x: 280, y: 0, z: 380 },
      { x: 380, y: 0, z: 280 },
    ],
  },
};

export function getMap(): MapDef {
  return MAP_POLAND;
}
