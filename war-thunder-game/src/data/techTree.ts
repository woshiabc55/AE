// src/data/techTree.ts
// 科技树定义（苏联陆军分支 Tier I-III MVP）

export interface TechNode {
  vehicleId: string;
  tier: 1 | 2 | 3 | 4 | 5;
  // 前置载具（解锁本节点的必要条件）
  prerequisites: string[];
  // 显示坐标
  col: number;
  row: number;
}

export interface TechBranch {
  nation: string;
  branch: string;
  nodes: TechNode[];
}

export const TECH_TREE: TechBranch[] = [
  {
    nation: 'ussr',
    branch: '陆军',
    nodes: [
      { vehicleId: 'bt_7', tier: 1, prerequisites: [], col: 0, row: 0 },
      { vehicleId: 't34_85', tier: 3, prerequisites: ['bt_7'], col: 1, row: 0 },
    ],
  },
  {
    nation: 'germany',
    branch: '陆军',
    nodes: [
      { vehicleId: 'tiger_h1', tier: 3, prerequisites: [], col: 0, row: 0 },
    ],
  },
  {
    nation: 'usa',
    branch: '陆军',
    nodes: [
      { vehicleId: 'm4a3_sherman', tier: 3, prerequisites: [], col: 0, row: 0 },
    ],
  },
  {
    nation: 'uk',
    branch: '陆军',
    nodes: [
      { vehicleId: 'sherman_firefly', tier: 3, prerequisites: [], col: 0, row: 0 },
    ],
  },
  {
    nation: 'japan',
    branch: '陆军',
    nodes: [
      { vehicleId: 'chinu_ii', tier: 2, prerequisites: [], col: 0, row: 0 },
    ],
  },
];

// 检查是否可以研发某载具
export function canResearch(
  vehicleId: string,
  ownedVehicles: string[]
): boolean {
  for (const branch of TECH_TREE) {
    const node = branch.nodes.find(n => n.vehicleId === vehicleId);
    if (!node) continue;
    if (node.prerequisites.length === 0) return true;
    return node.prerequisites.every(p => ownedVehicles.includes(p));
  }
  return false;
}

// 获取所有节点（用于UI）
export function getAllNodes(): TechNode[] {
  return TECH_TREE.flatMap(b => b.nodes);
}
