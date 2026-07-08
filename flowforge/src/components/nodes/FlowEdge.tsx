import { memo } from "react";
import { BaseEdge, getBezierPath, type EdgeProps } from "@xyflow/react";

/** 自定义连线：exec 流光白线，data 按类型染色 */
function FlowEdgeBase({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
}: EdgeProps) {
  const kind = (data?.kind as "exec" | "data") ?? "exec";
  const [path] = getBezierPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
  });

  if (kind === "exec") {
    return (
      <>
        <BaseEdge
          id={id}
          path={path}
          style={{
            stroke: "rgba(255,255,255,0.85)",
            strokeWidth: 2.4,
          }}
        />
        <path
          d={path}
          fill="none"
          stroke="var(--accent)"
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeDasharray="4 14"
          className="animate-dash-flow"
          opacity={0.9}
        />
      </>
    );
  }

  const color = (data?.color as string) ?? "var(--cat-function)";
  return (
    <BaseEdge
      id={id}
      path={path}
      style={{
        stroke: color,
        strokeWidth: 1.8,
        opacity: 0.7,
      }}
    />
  );
}

export const FlowEdge = memo(FlowEdgeBase);
