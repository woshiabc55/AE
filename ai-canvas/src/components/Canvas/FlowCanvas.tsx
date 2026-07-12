// ReactFlow 主画布
import { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  ReactFlow,
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  Panel,
  useReactFlow,
  type NodeTypes,
  type EdgeTypes,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { useCanvasStore } from '@/store/useCanvasStore';
import { useConfigStore } from '@/store/useConfigStore';
import { ProcessNode } from './nodes/ProcessNode';
import { DecisionNode } from './nodes/DecisionNode';
import { NoteNode } from './nodes/NoteNode';
import { MindNode } from './nodes/MindNode';
import { autoLayout } from '@/engine/layout';
import { nodeTypeColor } from '@/lib/utils';
import type { NodeType } from '@/types';

const nodeTypes: NodeTypes = {
  process: ProcessNode,
  decision: DecisionNode,
  note: NoteNode,
  mind: MindNode,
  input: ProcessNode,
  output: ProcessNode,
};

const defaultEdgeOptions = {
  animated: true,
  style: { stroke: '#5a6878', strokeWidth: 1.5 },
};

interface FlowCanvasProps {
  onCanvasReady?: (fitView: () => void) => void;
}

export function FlowCanvas({ onCanvasReady }: FlowCanvasProps) {
  const nodes = useCanvasStore((s) => s.nodes);
  const edges = useCanvasStore((s) => s.edges);
  const onNodesChange = useCanvasStore((s) => s.onNodesChange);
  const onEdgesChange = useCanvasStore((s) => s.onEdgesChange);
  const onConnect = useCanvasStore((s) => s.onConnect);
  const setViewport = useCanvasStore((s) => s.setViewport);
  const fitViewReq = useCanvasStore((s) => s._fitViewReq);
  const selectNodes = useCanvasStore((s) => s.selectNodes);
  const removeNodes = useCanvasStore((s) => s.removeNodes);

  const fitView = useReactFlow().fitView;

  // fitView 触发器
  useEffect(() => {
    if (fitViewReq > 0) {
      try {
        fitView({ duration: 600, padding: 0.2 });
      } catch {
        /* ignore */
      }
    }
  }, [fitViewReq, fitView]);

  useEffect(() => {
    onCanvasReady?.(() => fitView({ duration: 600, padding: 0.2 }));
  }, [fitView, onCanvasReady]);

  const minimapColor = useCallback((n: { type?: string }) => nodeTypeColor(n.type ?? 'process'), []);

  return (
    <div className="absolute inset-0">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onMove={(_, vp) => setViewport(vp)}
        onSelectionChange={({ nodes: sel }) => selectNodes(sel.map((n) => n.id))}
        nodeTypes={nodeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        minZoom={0.2}
        maxZoom={2.5}
        proOptions={{ hideAttribution: true }}
        className="bg-space-900"
        deleteKeyCode={['Backspace', 'Delete']}
        onNodesDelete={(deleted) => {
          const ids = deleted.map((n) => n.id);
          if (ids.length) removeNodes(ids);
        }}
        multiSelectionKeyCode={['Meta', 'Shift']}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="rgba(255,255,255,0.06)" />
        <Controls
          className="!bg-space-800/80 !border-space-600 !rounded-md !shadow-panel backdrop-blur"
          showInteractive={false}
        />
        <MiniMap
          className="!bg-space-800/80 !border !border-space-600 !rounded-md backdrop-blur"
          nodeColor={minimapColor}
          maskColor="rgba(15, 20, 25, 0.7)"
          pannable
          zoomable
        />
      </ReactFlow>
    </div>
  );
}

// 暴露布局触发 hook（供 Toolbar 使用）
export function useCanvasActions() {
  const nodes = useCanvasStore((s) => s.nodes);
  const edges = useCanvasStore((s) => s.edges);
  const setNodes = useCanvasStore((s) => s.setNodes);
  const snapshot = useCanvasStore((s) => s.snapshot);
  const fitView = useCanvasStore((s) => s.fitView);
  const clear = useCanvasStore((s) => s.clear);
  const addNode = useCanvasStore((s) => s.addNode);
  const undo = useCanvasStore((s) => s.undo);
  const redo = useCanvasStore((s) => s.redo);
  const past = useCanvasStore((s) => s.past);
  const future = useCanvasStore((s) => s.future);

  return {
    nodes,
    edges,
    setNodes,
    snapshot,
    fitView,
    clear,
    addNode,
    undo,
    redo,
    canUndo: past.length > 0,
    canRedo: future.length > 0,
    doLayout: (algorithm: 'dagre' | 'tree' | 'radial', direction: 'LR' | 'TB' | 'RL' | 'BT' = 'TB') => {
      snapshot();
      const next = autoLayout(nodes, edges, algorithm, direction);
      setNodes(next);
      setTimeout(() => fitView(), 50);
    },
    addTypedNode: (type: NodeType, label?: string) => {
      addNode({
        type,
        data: { label: label ?? `新${type}节点`, type },
      });
    },
  };
}
