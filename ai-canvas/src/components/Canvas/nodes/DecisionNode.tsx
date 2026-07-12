// 判断节点（菱形）
import { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { nodeTypeColor } from '@/lib/utils';

function DecisionNodeImpl({ data, selected }: NodeProps) {
  const d = data as { label: string; color?: string; type?: string };
  const color = d.color ?? nodeTypeColor(d.type ?? 'decision');
  return (
    <div className="relative" style={{ width: 160, height: 80 }}>
      <Handle type="target" position={Position.Top} className="!bg-cyan-glow !w-2 !h-2 !border-0" style={{ top: -4 }} />
      <div
        className="absolute inset-0 flex items-center justify-center text-center"
        style={{
          background: 'rgba(15, 20, 25, 0.9)',
          border: `2px solid ${color}`,
          transform: 'rotate(45deg)',
          borderRadius: 8,
          boxShadow: selected ? `0 0 0 2px rgba(34,211,238,0.6)` : `0 4px 12px rgba(0,0,0,0.3)`,
        }}
      />
      <div className="absolute inset-0 flex items-center justify-center px-6">
        <span
          className="text-sm font-medium text-space-100 truncate"
          style={{ textShadow: '0 1px 2px rgba(0,0,0,0.8)' }}
        >
          {d.label}
        </span>
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-cyan-glow !w-2 !h-2 !border-0" style={{ bottom: -4 }} />
      <Handle type="source" position={Position.Right} className="!bg-cyan-glow !w-2 !h-2 !border-0" style={{ right: -4 }} id="r" />
      <Handle type="source" position={Position.Left} className="!bg-cyan-glow !w-2 !h-2 !border-0" style={{ left: -4 }} id="l" />
    </div>
  );
}
export const DecisionNode = memo(DecisionNodeImpl);
