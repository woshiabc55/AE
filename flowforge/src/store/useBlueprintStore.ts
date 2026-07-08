import { create } from "zustand";
import {
  applyNodeChanges,
  applyEdgeChanges,
  type NodeChange,
  type EdgeChange,
  type Connection,
  addEdge,
} from "@xyflow/react";
import type { FlowNode, FlowEdge, BlueprintNodeData } from "@/types";
import { DATA_TYPE_COLORS } from "@/types";
import { createNode } from "@/engine/nodeRegistry";
import { layeredLayout } from "@/engine/layout";
import { uid } from "@/db/database";

interface BlueprintState {
  nodes: FlowNode[];
  edges: FlowEdge[];
  selectedId: string | null;
  hydrated: boolean;

  setGraph: (nodes: FlowNode[], edges: FlowEdge[]) => void;
  onNodesChange: (changes: NodeChange<FlowNode>[]) => void;
  onEdgesChange: (changes: EdgeChange<FlowEdge>[]) => void;
  onConnect: (conn: Connection) => void;
  addNode: (defType: string, position?: { x: number; y: number }) => void;
  updateNodeParams: (id: string, params: Record<string, unknown>) => void;
  updateNodeLabel: (id: string, label: string) => void;
  removeSelected: () => void;
  select: (id: string | null) => void;
  relayout: () => void;
  clear: () => void;
}

export const useBlueprintStore = create<BlueprintState>((set, get) => ({
  nodes: [],
  edges: [],
  selectedId: null,
  hydrated: false,

  setGraph: (nodes, edges) => set({ nodes, edges, hydrated: true }),

  onNodesChange: (changes) =>
    set((s) => ({
      nodes: applyNodeChanges(changes, s.nodes) as FlowNode[],
    })),

  onEdgesChange: (changes) =>
    set((s) => ({
      edges: applyEdgeChanges(changes, s.edges) as FlowEdge[],
    })),

  onConnect: (conn) => {
    if (!conn.source || !conn.target) return;
    // 推断连线类型：sourceHandle/targetHandle 是否为 exec
    const isExec =
      conn.sourceHandle === "exec" || conn.targetHandle === "exec";
    // 查找源引脚数据类型用于染色
    const srcNode = get().nodes.find((n) => n.id === conn.source);
    const srcPin = srcNode?.data.outputs.find((p) => p.id === conn.sourceHandle);
    const color = srcPin?.dataType
      ? DATA_TYPE_COLORS[srcPin.dataType]
      : undefined;
    const edge: FlowEdge = {
      id: uid("e"),
      source: conn.source,
      target: conn.target,
      sourceHandle: conn.sourceHandle ?? null,
      targetHandle: conn.targetHandle ?? null,
      kind: isExec ? "exec" : "data",
      type: "flow",
      animated: isExec,
      data: { kind: isExec ? "exec" : "data", color },
    };
    set((s) => ({
      edges: addEdge(edge, s.edges) as FlowEdge[],
    }));
  },

  addNode: (defType, position) => {
    const pos = position ?? {
      x: 200 + Math.random() * 160,
      y: 160 + Math.random() * 120,
    };
    const node = createNode(defType, pos);
    set((s) => ({ nodes: [...s.nodes, node], selectedId: node.id }));
  },

  updateNodeParams: (id, params) =>
    set((s) => ({
      nodes: s.nodes.map((n) =>
        n.id === id
          ? {
              ...n,
              data: {
                ...n.data,
                params: { ...n.data.params, ...params },
              } as BlueprintNodeData,
            }
          : n
      ),
    })),

  updateNodeLabel: (id, label) =>
    set((s) => ({
      nodes: s.nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, label } } : n
      ),
    })),

  removeSelected: () => {
    const id = get().selectedId;
    if (!id) return;
    set((s) => ({
      nodes: s.nodes.filter((n) => n.id !== id),
      edges: s.edges.filter((e) => e.source !== id && e.target !== id),
      selectedId: null,
    }));
  },

  select: (id) => set({ selectedId: id }),

  relayout: () =>
    set((s) => ({ nodes: layeredLayout(s.nodes, s.edges) })),

  clear: () => set({ nodes: [], edges: [], selectedId: null }),
}));
