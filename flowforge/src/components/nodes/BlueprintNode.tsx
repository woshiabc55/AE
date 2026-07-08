import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { BlueprintNodeData, PinDef } from "@/types";
import { CATEGORY_META, DATA_TYPE_COLORS } from "@/types";
import { getNodeIcon } from "./nodeIcons";

/** 单个通用蓝图节点：根据 data.category 染色 */
function BlueprintNodeBase({ data, selected }: NodeProps) {
  const d = data as BlueprintNodeData;
  const meta = CATEGORY_META[d.category];
  const Icon = getNodeIcon(d.icon);

  return (
    <div
      className="ff-node-shell w-[208px] rounded-lg border border-edge-strong bg-elevated/95 backdrop-blur-sm shadow-node overflow-hidden animate-fade-in-up"
      style={{ borderTop: `2px solid ${meta.color}` }}
    >
      {/* 标题栏 */}
      <div
        className="flex items-center gap-2 px-3 py-2"
        style={{
          background: `linear-gradient(90deg, ${meta.color}22, transparent 70%)`,
        }}
      >
        <span
          className="grid place-items-center h-6 w-6 rounded-md shrink-0"
          style={{ background: `${meta.color}22`, color: meta.color }}
        >
          <Icon size={14} strokeWidth={2.2} />
        </span>
        <span className="font-display text-[13px] font-semibold tracking-wide text-ink-primary truncate">
          {d.label}
        </span>
        {selected && (
          <span
            className="ml-auto h-1.5 w-1.5 rounded-full"
            style={{ background: "var(--accent)", boxShadow: "0 0 8px var(--accent)" }}
          />
        )}
      </div>

      {/* 引脚区 */}
      <div className="flex justify-between gap-2 px-1.5 py-1.5">
        <div className="flex flex-col gap-0.5">
          {d.inputs.map((p) => (
            <PinRow key={p.id} pin={p} side="left" />
          ))}
          {d.inputs.length === 0 && <div className="h-3" />}
        </div>
        <div className="flex flex-col gap-0.5 items-end">
          {d.outputs.map((p) => (
            <PinRow key={p.id} pin={p} side="right" />
          ))}
          {d.outputs.length === 0 && <div className="h-3" />}
        </div>
      </div>
    </div>
  );
}

function PinRow({ pin, side }: { pin: PinDef; side: "left" | "right" }) {
  const isExec = pin.kind === "exec";
  const color = isExec
    ? "#ffffff"
    : DATA_TYPE_COLORS[pin.dataType ?? "any"];
  const handleStyle = {
    background: color,
    width: 11,
    height: 11,
    border: "2px solid var(--bg-canvas)",
    borderRadius: isExec ? 2 : 999,
    position: "relative" as const,
    left: "auto",
    right: "auto",
    transform: "none",
  };

  return (
    <div
      className="flex items-center gap-1.5 h-5 px-1.5 min-w-[68px]"
      style={{ justifyContent: side === "left" ? "flex-start" : "flex-end" }}
    >
      {side === "left" && (
        <Handle
          type="target"
          position={Position.Left}
          id={pin.id}
          style={handleStyle}
          className={isExec ? "exec" : ""}
        />
      )}
      {pin.name && (
        <span
          className="text-[11px] font-mono"
          style={{
            color: isExec ? "var(--text-secondary)" : color,
            opacity: pin.name ? 1 : 0,
          }}
        >
          {pin.name}
        </span>
      )}
      {side === "right" && (
        <Handle
          type="source"
          position={Position.Right}
          id={pin.id}
          style={handleStyle}
          className={isExec ? "exec" : ""}
        />
      )}
    </div>
  );
}

export const BlueprintNode = memo(BlueprintNodeBase);
