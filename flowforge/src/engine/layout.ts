import type { FlowNode, FlowEdge } from "@/types";

/**
 * 分层布局：从事件节点出发，沿 exec 连线做 BFS 分配列号。
 * 每列水平间距 280，垂直居中堆叠。
 */
export function layeredLayout(
  nodes: FlowNode[],
  edges: FlowEdge[],
  origin = { x: 80, y: 80 }
): FlowNode[] {
  if (nodes.length === 0) return nodes;

  const byId = new Map(nodes.map((n) => [n.id, n]));
  const outExec = new Map<string, string[]>(); // source -> targets (exec)
  const inExecCount = new Map<string, number>();

  nodes.forEach((n) => inExecCount.set(n.id, 0));
  for (const e of edges) {
    if (e.kind !== "exec") continue;
    if (!byId.has(e.source) || !byId.has(e.target)) continue;
    const arr = outExec.get(e.source) ?? [];
    arr.push(e.target);
    outExec.set(e.source, arr);
    inExecCount.set(e.target, (inExecCount.get(e.target) ?? 0) + 1);
  }

  // 列分配：事件节点 + 入度为0的节点为第 0 列
  const col = new Map<string, number>();
  const queue: string[] = [];
  for (const n of nodes) {
    if (inExecCount.get(n.id) === 0) {
      col.set(n.id, 0);
      queue.push(n.id);
    }
  }
  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    const c = col.get(cur) ?? 0;
    for (const t of outExec.get(cur) ?? []) {
      const nc = Math.max(col.get(t) ?? 0, c + 1);
      col.set(t, nc);
      queue.push(t);
    }
  }
  // 未能分配的（纯数据节点或孤立）放到最后一列
  let maxCol = 0;
  col.forEach((c) => (maxCol = Math.max(maxCol, c)));
  for (const n of nodes) if (!col.has(n.id)) col.set(n.id, maxCol + 1);

  // 按列分组并垂直排列
  const columns = new Map<number, FlowNode[]>();
  for (const n of nodes) {
    const c = col.get(n.id) ?? 0;
    const arr = columns.get(c) ?? [];
    arr.push(n);
    columns.set(c, arr);
  }

  const COL_W = 280;
  const ROW_H = 130;
  const result = nodes.map((n) => ({ ...n }));
  const posById = new Map(result.map((n) => [n.id, n]));

  columns.forEach((arr, c) => {
    const startY = origin.y - ((arr.length - 1) * ROW_H) / 2;
    arr.forEach((n, i) => {
      const node = posById.get(n.id)!;
      node.position = { x: origin.x + c * COL_W, y: startY + i * ROW_H };
    });
  });

  return result;
}
