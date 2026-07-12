// 画布状态：节点、边、视口、历史
import { create } from 'zustand';
import {
  applyEdgeChanges,
  applyNodeChanges,
  type Connection,
  type EdgeChange,
  type NodeChange,
  type Viewport,
  addEdge as rfAddEdge,
} from '@xyflow/react';
import type { FlowNode, FlowEdge, AICommand, HistorySnapshot, NodeType } from '@/types';
import { uid } from '@/lib/utils';

const MAX_HISTORY = 50;

interface CanvasState {
  nodes: FlowNode[];
  edges: FlowEdge[];
  viewport: Viewport;
  selectedNodeIds: string[];
  selectedEdgeIds: string[];
  // 历史
  past: HistorySnapshot[];
  future: HistorySnapshot[];
  // 标识是否来自外部命令（避免历史污染）
  silent: boolean;

  // actions
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (conn: Connection) => void;
  setViewport: (vp: Viewport) => void;
  selectNodes: (ids: string[]) => void;
  selectEdges: (ids: string[]) => void;

  addNode: (partial: Partial<FlowNode> & { data?: Partial<FlowNode['data']> }) => string;
  updateNode: (id: string, patch: Partial<FlowNode> & { data?: Partial<FlowNode['data']> }) => void;
  removeNode: (id: string) => void;
  removeNodes: (ids: string[]) => void;
  addEdge: (source: string, target: string, label?: string, id?: string) => string;
  removeEdge: (id: string) => void;
  clear: () => void;
  setNodes: (nodes: FlowNode[]) => void;
  setEdges: (edges: FlowEdge[]) => void;
  fitView: () => void; // 通知 ReactFlow fitView
  _fitViewReq: number; // 自增触发器

  // 历史
  undo: () => void;
  redo: () => void;
  snapshot: () => void;

  // 命令桥调用
  applyCommands: (commands: AICommand[]) => { count: number; results: { action: string; success: boolean; message: string; affected?: string[] }[] };
}

const initialNodes: FlowNode[] = [
  {
    id: 'start_demo',
    type: 'process',
    position: { x: 240, y: 160 },
    data: { label: '开始 · 试试拖拽我', type: 'process' },
  },
  {
    id: 'ai_demo',
    type: 'mind',
    position: { x: 240, y: 280 },
    data: { label: '或在右侧与 AI 对话生成', type: 'mind' },
  },
];
const initialEdges: FlowEdge[] = [
  { id: 'e_demo', source: 'start_demo', target: 'ai_demo', animated: true },
];

function pushHistory(state: CanvasState): Partial<CanvasState> {
  if (state.silent) return {};
  const snap: HistorySnapshot = { nodes: state.nodes, edges: state.edges };
  const past = [...state.past, snap].slice(-MAX_HISTORY);
  return { past, future: [] };
}

export const useCanvasStore = create<CanvasState>((set, get) => ({
  nodes: initialNodes,
  edges: initialEdges,
  viewport: { x: 0, y: 0, zoom: 1 },
  selectedNodeIds: [],
  selectedEdgeIds: [],
  past: [],
  future: [],
  silent: false,
  _fitViewReq: 0,

  onNodesChange: (changes) => {
    set((s) => ({ nodes: applyNodeChanges(changes, s.nodes) as FlowNode[] }));
  },
  onEdgesChange: (changes) => {
    set((s) => ({ edges: applyEdgeChanges(changes, s.edges) as FlowEdge[] }));
  },
  onConnect: (conn) => {
    set((s) => {
      const hist = pushHistory(s);
      const edge: FlowEdge = {
        id: uid('e'),
        source: conn.source!,
        target: conn.target!,
        sourceHandle: conn.sourceHandle ?? undefined,
        targetHandle: conn.targetHandle ?? undefined,
        animated: true,
      };
      return { ...hist, edges: rfAddEdge({ ...edge, animated: true }, s.edges) as FlowEdge[] };
    });
  },
  setViewport: (vp) => set({ viewport: vp }),
  selectNodes: (ids) => set({ selectedNodeIds: ids }),
  selectEdges: (ids) => set({ selectedEdgeIds: ids }),

  addNode: (partial) => {
    const id = partial.id ?? uid('n');
    const node: FlowNode = {
      id,
      type: partial.type ?? 'process',
      position: partial.position ?? {
        x: 200 + Math.random() * 200,
        y: 200 + Math.random() * 200,
      },
      data: {
        label: partial.data?.label ?? '新节点',
        type: (partial.data?.type as NodeType) ?? (partial.type as NodeType) ?? 'process',
        color: partial.data?.color,
        note: partial.data?.note,
      },
    };
    set((s) => {
      const hist = pushHistory(s);
      return { ...hist, nodes: [...s.nodes, node], selectedNodeIds: [id] };
    });
    return id;
  },

  updateNode: (id, patch) => {
    set((s) => {
      const hist = pushHistory(s);
      const nodes = s.nodes.map((n) => {
        if (n.id !== id) return n;
        const nextData = { ...n.data, ...(patch.data ?? {}) };
        return { ...n, ...patch, data: nextData };
      });
      return { ...hist, nodes };
    });
  },

  removeNode: (id) => {
    set((s) => {
      const hist = pushHistory(s);
      const nodes = s.nodes.filter((n) => n.id !== id);
      const edges = s.edges.filter((e) => e.source !== id && e.target !== id);
      return { ...hist, nodes, edges };
    });
  },
  removeNodes: (ids) => {
    const idset = new Set(ids);
    set((s) => {
      const hist = pushHistory(s);
      const nodes = s.nodes.filter((n) => !idset.has(n.id));
      const edges = s.edges.filter((e) => !idset.has(e.source) && !idset.has(e.target));
      return { ...hist, nodes, edges, selectedNodeIds: [] };
    });
  },

  addEdge: (source, target, label, id) => {
    const eid = id ?? uid('e');
    set((s) => {
      const hist = pushHistory(s);
      const edge: FlowEdge = { id: eid, source, target, label, animated: true };
      return { ...hist, edges: [...s.edges, edge] };
    });
    return eid;
  },
  removeEdge: (id) => {
    set((s) => {
      const hist = pushHistory(s);
      return { ...hist, edges: s.edges.filter((e) => e.id !== id) };
    });
  },

  clear: () => {
    set((s) => {
      const hist = pushHistory(s);
      return { ...hist, nodes: [], edges: [], selectedNodeIds: [], selectedEdgeIds: [] };
    });
  },
  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),

  fitView: () => set((s) => ({ _fitViewReq: s._fitViewReq + 1 })),

  undo: () => {
    set((s) => {
      if (s.past.length === 0) return {};
      const prev = s.past[s.past.length - 1];
      const current: HistorySnapshot = { nodes: s.nodes, edges: s.edges };
      return {
        nodes: prev.nodes,
        edges: prev.edges,
        past: s.past.slice(0, -1),
        future: [current, ...s.future].slice(0, MAX_HISTORY),
        selectedNodeIds: [],
      };
    });
  },
  redo: () => {
    set((s) => {
      if (s.future.length === 0) return {};
      const next = s.future[0];
      const current: HistorySnapshot = { nodes: s.nodes, edges: s.edges };
      return {
        nodes: next.nodes,
        edges: next.edges,
        past: [...s.past, current].slice(-MAX_HISTORY),
        future: s.future.slice(1),
        selectedNodeIds: [],
      };
    });
  },
  snapshot: () => {
    set((s) => {
      const snap: HistorySnapshot = { nodes: s.nodes, edges: s.edges };
      return { past: [...s.past, snap].slice(-MAX_HISTORY), future: [] };
    });
  },

  applyCommands: (commands) => {
    const results: { action: string; success: boolean; message: string; affected?: string[] }[] = [];
    const state = get();
    // 进入 silent 模式：把这次批量变更合并为一条历史
    set({ silent: true });
    state.snapshot();
    try {
      for (const cmd of commands) {
        const r = executeOne(cmd, get, set);
        results.push(r);
      }
    } finally {
      set({ silent: false });
    }
    return { count: results.length, results };
  },
}));

// 单条命令执行
function executeOne(
  cmd: AICommand,
  get: () => CanvasState,
  set: (partial: Partial<CanvasState>) => void
): { action: string; success: boolean; message: string; affected?: string[] } {
  try {
    switch (cmd.action) {
      case 'add_node': {
        const d = cmd.data as Extract<AICommand['data'], { id: string; label: string }>;
        const exists = get().nodes.some((n) => n.id === d.id);
        if (exists) {
          // 自动重命名
          const newId = `${d.id}_${Math.random().toString(36).slice(2, 6)}`;
          get().addNode({
            id: newId,
            type: (d as { type?: NodeType }).type ?? 'process',
            position: (d as { position?: { x: number; y: number } }).position,
            data: {
              label: d.label,
              type: (d as { type?: NodeType }).type ?? 'process',
              color: (d as { color?: string }).color,
              note: (d as { note?: string }).note,
            },
          });
          return { action: cmd.action, success: true, message: `节点 ID 冲突，已重命名为 ${newId}`, affected: [newId] };
        }
        get().addNode({
          id: d.id,
          type: (d as { type?: NodeType }).type ?? 'process',
          position: (d as { position?: { x: number; y: number } }).position,
          data: {
            label: d.label,
            type: (d as { type?: NodeType }).type ?? 'process',
            color: (d as { color?: string }).color,
            note: (d as { note?: string }).note,
          },
        });
        return { action: cmd.action, success: true, message: `新增节点「${d.label}」`, affected: [d.id] };
      }
      case 'add_edge': {
        const d = cmd.data as { source: string; target: string; label?: string; id?: string };
        const state = get();
        if (!state.nodes.some((n) => n.id === d.source)) {
          return { action: cmd.action, success: false, message: `源节点 ${d.source} 不存在` };
        }
        if (!state.nodes.some((n) => n.id === d.target)) {
          return { action: cmd.action, success: false, message: `目标节点 ${d.target} 不存在` };
        }
        const eid = get().addEdge(d.source, d.target, d.label, d.id);
        return { action: cmd.action, success: true, message: `连接 ${d.source} → ${d.target}`, affected: [eid] };
      }
      case 'update_node': {
        const d = cmd.data as { id: string; label?: string; type?: NodeType; color?: string; note?: string };
        const node = get().nodes.find((n) => n.id === d.id);
        if (!node) return { action: cmd.action, success: false, message: `节点 ${d.id} 不存在` };
        get().updateNode(d.id, {
          type: d.type ?? node.type,
          data: {
            label: d.label ?? node.data.label,
            type: d.type ?? node.data.type,
            color: d.color ?? node.data.color,
            note: d.note ?? node.data.note,
          },
        });
        return { action: cmd.action, success: true, message: `更新节点 ${d.id}`, affected: [d.id] };
      }
      case 'delete_node': {
        const d = cmd.data as { id: string };
        const node = get().nodes.find((n) => n.id === d.id);
        if (!node) return { action: cmd.action, success: false, message: `节点 ${d.id} 不存在` };
        get().removeNode(d.id);
        return { action: cmd.action, success: true, message: `删除节点「${node.data.label}」`, affected: [d.id] };
      }
      case 'clear': {
        get().clear();
        return { action: cmd.action, success: true, message: '已清空画布' };
      }
      case 'auto_layout':
      case 'set_style': {
        // 这两个命令由 layout 引擎与样式直接处理，这里只返回成功占位
        return { action: cmd.action, success: true, message: `${cmd.action} 已交给引擎处理` };
      }
      default:
        return { action: String(cmd.action), success: false, message: '未知命令' };
    }
  } catch (e) {
    return { action: cmd.action, success: false, message: `执行出错：${(e as Error).message}` };
  }
}
