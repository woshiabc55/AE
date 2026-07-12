// 注释节点（便签）
import { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { nodeTypeColor } from '@/lib/utils';

function NoteNodeImpl({ data, selected }: NodeProps) {
  const d = data as { label: string; color?: string; type?: string; note?: string };
  const color = d.color ?? nodeTypeColor(d.type ?? 'note');
  return (
    <div
      className="relative px-3.5 py-2.5 rounded-sm min-w-[140px] max-w-[260px] shadow-node"
      style={{
        background: `linear-gradient(135deg, ${color}22, ${color}11)`,
        border: `1px solid ${color}66`,
        borderTop: `2px solid ${color}`,
        transform: 'rotate(-1deg)',
        outline: selected ? '2px solid rgba(34,211,238,0.6)' : 'none',
      }}
    >
      <Handle type="target" position={Position.Left} className="!bg-cyan-glow !w-2 !h-2 !border-0" />
      <div className="text-[11px] uppercase tracking-wider mb-1" style={{ color }}>
        注释
      </div>
      <div className="text-sm text-space-100 font-medium leading-snug">{d.label}</div>
      {d.note && <div className="text-xs text-space-300 mt-1 leading-relaxed">{d.note}</div>}
      <Handle type="source" position={Position.Right} className="!bg-cyan-glow !w-2 !h-2 !border-0" />
    </div>
  );
}
export const NoteNode = memo(NoteNodeImpl);
