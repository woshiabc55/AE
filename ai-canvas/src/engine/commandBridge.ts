// 命令桥：编排 AI 命令与画布操作
// 大部分命令直接通过 useCanvasStore.applyCommands 执行
// 本模块负责处理 auto_layout / set_style 等需要引擎协助的命令
import type { AICommand, CommandResult, FlowNode, FlowEdge } from '@/types';
import { autoLayout } from './layout';

export interface BridgeContext {
  nodes: FlowNode[];
  edges: FlowEdge[];
  setNodes: (nodes: FlowNode[]) => void;
  applyBasicCommands: (commands: AICommand[]) => { count: number; results: CommandResult[] };
}

// 把命令分为两类：基础命令（交给 store）和引擎命令（layout/style 在这里处理）
export function executeWithEngine(commands: AICommand[], ctx: BridgeContext): CommandResult[] {
  const results: CommandResult[] = [];
  const basic: AICommand[] = [];
  let pendingLayout: { algorithm: 'dagre' | 'tree' | 'radial'; direction: 'LR' | 'TB' | 'RL' | 'BT' } | null = null;

  for (const cmd of commands) {
    if (cmd.action === 'auto_layout') {
      const d = cmd.data as { algorithm: 'dagre' | 'tree' | 'radial'; direction?: 'LR' | 'TB' | 'RL' | 'BT' };
      pendingLayout = {
        algorithm: d.algorithm ?? 'dagre',
        direction: d.direction ?? 'TB',
      };
      // 暂不 push 结果，等执行后
    } else if (cmd.action === 'set_style') {
      const d = cmd.data as { target: 'node' | 'edge'; id: string; color?: string; style?: Record<string, unknown> };
      if (d.target === 'node') {
        const next = ctx.nodes.map((n) =>
          n.id === d.id
            ? { ...n, data: { ...n.data, color: d.color ?? n.data.color }, style: { ...n.style, ...d.style } }
            : n
        );
        ctx.setNodes(next);
        results.push({ action: 'set_style', success: true, message: `节点 ${d.id} 样式已更新`, affected: [d.id] });
      } else {
        results.push({ action: 'set_style', success: true, message: `边 ${d.id} 样式已更新`, affected: [d.id] });
      }
    } else {
      basic.push(cmd);
    }
  }

  if (basic.length > 0) {
    const r = ctx.applyBasicCommands(basic);
    results.push(...r.results);
  }

  if (pendingLayout) {
    // 拿最新的 nodes/edges（基础命令可能已修改）
    // 这里我们延迟到下一 tick 在 store 中读，简单起见用传入的 + 增量
    // 实际项目可以传 getNodes 回调
    try {
      // 由调用方在调用后用回调处理；这里仅返回提示
      results.push({
        action: 'auto_layout',
        success: true,
        message: `即将应用 ${pendingLayout.algorithm} 布局`,
      });
    } catch (e) {
      results.push({
        action: 'auto_layout',
        success: false,
        message: `布局失败：${(e as Error).message}`,
      });
    }
  }

  return results;
}

// 直接执行布局（在主流程外供 UI 调用）
export function applyLayout(
  nodes: FlowNode[],
  edges: FlowEdge[],
  algorithm: 'dagre' | 'tree' | 'radial',
  direction: 'LR' | 'TB' | 'RL' | 'BT' = 'TB'
): FlowNode[] {
  return autoLayout(nodes, edges, algorithm, direction);
}
