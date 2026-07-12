// 画布序列化与导出
import type { FlowNode, FlowEdge, ChatMessage, Archive } from '@/types';
import type { Viewport } from '@xyflow/react';

export interface SerializedCanvas {
  nodes: FlowNode[];
  edges: FlowEdge[];
  viewport: Viewport;
  messages: ChatMessage[];
  version: string;
  exportedAt: number;
}

export function serialize(
  nodes: FlowNode[],
  edges: FlowEdge[],
  viewport: Viewport,
  messages: ChatMessage[]
): SerializedCanvas {
  return {
    nodes,
    edges,
    viewport,
    messages,
    version: '1.0.0',
    exportedAt: Date.now(),
  };
}

export function deserialize(json: string): SerializedCanvas | null {
  try {
    const obj = JSON.parse(json);
    if (!Array.isArray(obj.nodes) || !Array.isArray(obj.edges)) return null;
    return obj as SerializedCanvas;
  } catch {
    return null;
  }
}

// 转为存档对象
export function toArchive(
  id: string,
  name: string,
  nodes: FlowNode[],
  edges: FlowEdge[],
  viewport: Viewport,
  messages: ChatMessage[],
  thumbnail: string,
  createdAt?: number
): Archive {
  const now = Date.now();
  return {
    id,
    name,
    createdAt: createdAt ?? now,
    updatedAt: now,
    thumbnail,
    data: { nodes, edges, viewport, messages },
  };
}

// 转为 Markdown 大纲
export function toMarkdown(nodes: FlowNode[], edges: FlowEdge[]): string {
  if (nodes.length === 0) return '# 空画布\n';

  // 构造树
  const children = new Map<string, string[]>();
  edges.forEach((e) => {
    if (!children.has(e.source)) children.set(e.source, []);
    children.get(e.source)!.push(e.target);
  });

  const hasIncoming = new Set(edges.map((e) => e.target));
  const roots = nodes.filter((n) => !hasIncoming.has(n.id));
  const rootIds = (roots.length > 0 ? roots : [nodes[0]]).map((n) => n.id);
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  const lines: string[] = ['# 流程图大纲', ''];
  const visited = new Set<string>();

  function walk(id: string, depth: number, edgeLabel?: string) {
    if (visited.has(id)) {
      lines.push(`${'  '.repeat(depth)}- [循环] ${nodeMap.get(id)?.data.label ?? id}`);
      return;
    }
    visited.add(id);
    const node = nodeMap.get(id);
    if (!node) return;
    const prefix = depth === 0 ? '- ' : '  '.repeat(depth) + '- ';
    const label = edgeLabel ? `${edgeLabel} → ${node.data.label}` : node.data.label;
    lines.push(`${prefix}${label}`);
    (children.get(id) ?? []).forEach((cid) => {
      const edge = edges.find((e) => e.source === id && e.target === cid);
      const label = edge?.label;
      walk(cid, depth + 1, typeof label === 'string' ? label : undefined);
    });
  }

  rootIds.forEach((id) => walk(id, 0));

  // 孤立节点
  if (visited.size < nodes.length) {
    lines.push('');
    lines.push('## 孤立节点');
    nodes.filter((n) => !visited.has(n.id)).forEach((n) => {
      lines.push(`- ${n.data.label}`);
    });
  }

  return lines.join('\n');
}
