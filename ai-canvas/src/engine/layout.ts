// 自动布局算法：dagre / tree / radial
import dagre from 'dagre';
import type { FlowNode, FlowEdge } from '@/types';

const NODE_W = 160;
const NODE_H = 48;

// dagre 分层布局
export function layoutDagre(
  nodes: FlowNode[],
  edges: FlowEdge[],
  direction: 'LR' | 'TB' | 'RL' | 'BT' = 'TB'
): FlowNode[] {
  const g = new dagre.graphlib.Graph();
  g.setGraph({
    rankdir: direction,
    nodesep: 40,
    ranksep: 80,
    marginx: 40,
    marginy: 40,
  });
  g.setDefaultEdgeLabel(() => ({}));

  nodes.forEach((n) => {
    g.setNode(n.id, { width: NODE_W, height: NODE_H });
  });
  edges.forEach((e) => {
    if (g.hasNode(e.source) && g.hasNode(e.target)) {
      g.setEdge(e.source, e.target);
    }
  });

  dagre.layout(g);

  return nodes.map((n) => {
    const pos = g.node(n.id);
    if (!pos) return n;
    return {
      ...n,
      position: { x: pos.x - NODE_W / 2, y: pos.y - NODE_H / 2 },
    };
  });
}

// 简单树形布局：根据 edges 构造父子关系，逐层排列
export function layoutTree(
  nodes: FlowNode[],
  edges: FlowEdge[],
  direction: 'LR' | 'TB' | 'RL' | 'BT' = 'LR'
): FlowNode[] {
  if (nodes.length === 0) return nodes;

  // 找根节点（没有入边的）
  const hasIncoming = new Set(edges.map((e) => e.target));
  const roots = nodes.filter((n) => !hasIncoming.has(n.id));
  const rootIds = (roots.length > 0 ? roots : [nodes[0]]).map((n) => n.id);

  // 邻接表
  const children = new Map<string, string[]>();
  edges.forEach((e) => {
    if (!children.has(e.source)) children.set(e.source, []);
    children.get(e.source)!.push(e.target);
  });

  // BFS 分层
  const level = new Map<string, number>();
  const queue: { id: string; depth: number }[] = rootIds.map((id) => ({ id, depth: 0 }));
  const visited = new Set<string>();
  while (queue.length) {
    const { id, depth } = queue.shift()!;
    if (visited.has(id)) continue;
    visited.add(id);
    level.set(id, depth);
    const kids = children.get(id) ?? [];
    kids.forEach((k) => queue.push({ id: k, depth: depth + 1 }));
  }
  // 没访问到的节点放在最后一层
  let maxDepth = 0;
  level.forEach((d) => (maxDepth = Math.max(maxDepth, d)));
  nodes.forEach((n) => {
    if (!level.has(n.id)) {
      maxDepth += 1;
      level.set(n.id, maxDepth);
    }
  });

  // 按层组织
  const byLevel = new Map<number, string[]>();
  level.forEach((d, id) => {
    if (!byLevel.has(d)) byLevel.set(d, []);
    byLevel.get(d)!.push(id);
  });

  const gapX = 200;
  const gapY = 100;

  return nodes.map((n) => {
    const depth = level.get(n.id) ?? 0;
    const siblings = byLevel.get(depth) ?? [n.id];
    const idx = siblings.indexOf(n.id);
    const count = siblings.length;
    const startX = -(count - 1) * gapX / 2;
    if (direction === 'LR' || direction === 'RL') {
      const x = depth * gapY + 80;
      const y = startX + idx * gapX + 200;
      return { ...n, position: { x: direction === 'RL' ? -x : x, y } };
    }
    const x = startX + idx * gapX + 400;
    const y = depth * gapY + 80;
    return { ...n, position: { x, y: direction === 'BT' ? -y : y } };
  });
}

// 径向布局：根在中心，按 BFS 环形展开
export function layoutRadial(nodes: FlowNode[], edges: FlowEdge[]): FlowNode[] {
  if (nodes.length === 0) return nodes;
  const hasIncoming = new Set(edges.map((e) => e.target));
  const roots = nodes.filter((n) => !hasIncoming.has(n.id));
  const rootIds = (roots.length > 0 ? roots : [nodes[0]]).map((n) => n.id);

  const children = new Map<string, string[]>();
  edges.forEach((e) => {
    if (!children.has(e.source)) children.set(e.source, []);
    children.get(e.source)!.push(e.target);
  });

  const level = new Map<string, number>();
  const queue: { id: string; depth: number }[] = rootIds.map((id) => ({ id, depth: 0 }));
  const visited = new Set<string>();
  while (queue.length) {
    const { id, depth } = queue.shift()!;
    if (visited.has(id)) continue;
    visited.add(id);
    level.set(id, depth);
    (children.get(id) ?? []).forEach((k) => queue.push({ id: k, depth: depth + 1 }));
  }
  let maxDepth = 0;
  level.forEach((d) => (maxDepth = Math.max(maxDepth, d)));
  nodes.forEach((n) => {
    if (!level.has(n.id)) {
      maxDepth += 1;
      level.set(n.id, maxDepth);
    }
  });

  const byLevel = new Map<number, string[]>();
  level.forEach((d, id) => {
    if (!byLevel.has(d)) byLevel.set(d, []);
    byLevel.get(d)!.push(id);
  });

  const radiusStep = 160;
  return nodes.map((n) => {
    const depth = level.get(n.id) ?? 0;
    if (depth === 0) return { ...n, position: { x: 0, y: 0 } };
    const siblings = byLevel.get(depth) ?? [n.id];
    const idx = siblings.indexOf(n.id);
    const angle = (idx / siblings.length) * Math.PI * 2 + depth * 0.3;
    const r = depth * radiusStep;
    return { ...n, position: { x: Math.cos(angle) * r, y: Math.sin(angle) * r } };
  });
}

export function autoLayout(
  nodes: FlowNode[],
  edges: FlowEdge[],
  algorithm: 'dagre' | 'tree' | 'radial',
  direction: 'LR' | 'TB' | 'RL' | 'BT' = 'TB'
): FlowNode[] {
  switch (algorithm) {
    case 'tree':
      return layoutTree(nodes, edges, direction);
    case 'radial':
      return layoutRadial(nodes, edges);
    case 'dagre':
    default:
      return layoutDagre(nodes, edges, direction);
  }
}
