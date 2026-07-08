import { useCallback, useMemo, useRef } from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  useReactFlow,
  type NodeTypes,
  type EdgeTypes,
  type Node,
} from "@xyflow/react";
import { useBlueprintStore } from "@/store/useBlueprintStore";
import { useUIStore } from "@/store/useUIStore";
import { BlueprintNode } from "@/components/nodes/BlueprintNode";
import { FlowEdge } from "@/components/nodes/FlowEdge";
import NodePalette from "./NodePalette";
import Inspector from "./Inspector";
import { CATEGORY_META } from "@/types";

const nodeTypes: NodeTypes = { blueprint: BlueprintNode };
const edgeTypes: EdgeTypes = { flow: FlowEdge };

function Canvas() {
  const nodes = useBlueprintStore((s) => s.nodes);
  const edges = useBlueprintStore((s) => s.edges);
  const onNodesChange = useBlueprintStore((s) => s.onNodesChange);
  const onEdgesChange = useBlueprintStore((s) => s.onEdgesChange);
  const onConnect = useBlueprintStore((s) => s.onConnect);
  const addNode = useBlueprintStore((s) => s.addNode);
  const select = useBlueprintStore((s) => s.select);
  const setInspector = useUIStore((s) => s.setInspector);
  const setDirty = useUIStore((s) => s.setDirty);
  const { screenToFlowPosition } = useReactFlow();
  const wrapper = useRef<HTMLDivElement>(null);

  const rfNodes = useMemo(
    () =>
      nodes.map((n) => ({
        ...n,
        selected: n.id === useBlueprintStore.getState().selectedId,
      })),
    [nodes]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const type = e.dataTransfer.getData("application/flowforge-node");
      if (!type) return;
      const pos = screenToFlowPosition({ x: e.clientX, y: e.clientY });
      addNode(type, { x: pos.x - 104, y: pos.y - 24 });
      setDirty(true);
    },
    [addNode, screenToFlowPosition, setDirty]
  );

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  return (
    <div ref={wrapper} className="relative h-full w-full">
      <ReactFlow
        nodes={rfNodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodesChange={(c) => {
          onNodesChange(c);
          setDirty(true);
        }}
        onEdgesChange={(c) => {
          onEdgesChange(c);
          setDirty(true);
        }}
        onConnect={(c) => {
          onConnect(c);
          setDirty(true);
        }}
        onNodeClick={(_, n) => {
          select(n.id);
          setInspector(true);
        }}
        onPaneClick={() => {
          select(null);
          setInspector(false);
        }}
        onDrop={onDrop}
        onDragOver={onDragOver}
        fitView
        fitViewOptions={{ padding: 0.3, maxZoom: 1 }}
        minZoom={0.2}
        maxZoom={2.5}
        proOptions={{ hideAttribution: true }}
        defaultEdgeOptions={{ type: "flow" }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={22}
          size={1.4}
          color="rgba(255,255,255,0.08)"
        />
        <Controls
          showInteractive={false}
          className="!shadow-node"
          position="bottom-right"
        />
        <MiniMap
          pannable
          zoomable
          nodeColor={(n: Node) => {
            const cat = (n.data as { category?: string })?.category;
            return cat ? CATEGORY_META[cat as keyof typeof CATEGORY_META].color : "#448AFF";
          }}
          maskColor="rgba(10,14,20,0.7)"
          style={{ width: 140, height: 90 }}
          className="!hidden md:!block"
        />
      </ReactFlow>

      <NodePalette />
      <Inspector />

      {/* 空状态提示 */}
      {nodes.length === 0 && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="font-display text-[15px] font-semibold text-ink-secondary">
              空白画布
            </div>
            <div className="mt-1 text-[12px] text-ink-muted">
              从左侧节点库拖入节点，或在下方 AI 输入栏描述需求
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function BlueprintPanel() {
  return (
    <ReactFlowProvider>
      <Canvas />
    </ReactFlowProvider>
  );
}
