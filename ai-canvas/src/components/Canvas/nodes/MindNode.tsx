// 思维导图节点（圆角胶囊）
import { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { nodeTypeColor } from '@/lib/utils';

function MindNodeImpl({ data, selected }: NodeProps) {
  const d = data as { label: string; color?: string; type?: string };
  const color = d.color ?? nodeTypeColor(d.type ?? 'mind');
  return (
    <div
      className="px-4 py-2 rounded-full min-w-[100px] max-w-[220px] text-sm font-medium text-white shadow-node transition-all"
      style={{
        background: `linear-gradient(135deg, ${color}, ${color}cc)`,
        border: `1px solid ${color}`,
        outline: selected ? '2px solid rgba(34,211,238,0.7)' : 'none',
        boxShadow: `0 4px 12px ${color}40, 0 0 0 1px ${color}55`,
      }}
    >
      <Handle type="target" position={Position.Left} className="!bg-white !w-2 !h-2 !border-0" />
      <div className="text-center truncate">{d.label}</div>
      <Handle type="source" position={Position.Right} className="!bg-white !w-2 !h-2 !border-0" />
    </div>
  );
}
export const MindNode = memo(MindNodeImpl);
