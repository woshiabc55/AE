// 流程节点（矩形）
import { memo } from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { cn } from '@/lib/utils';
import { nodeTypeColor } from '@/lib/utils';

function ProcessNodeImpl({ data, selected }: NodeProps) {
  const d = data as { label: string; color?: string; type?: string };
  const color = d.color ?? nodeTypeColor(d.type ?? 'process');
  return (
    <div
      className={cn(
        'px-4 py-2.5 rounded-md min-w-[120px] max-w-[240px]',
        'bg-space-800 border-2 text-space-100 text-sm font-medium',
        'shadow-node transition-all',
        selected ? 'ring-2 ring-cyan-glow/60' : ''
      )}
      style={{ borderColor: color }}
    >
      <Handle type="target" position={Position.Top} className="!bg-cyan-glow !w-2 !h-2 !border-0" />
      <div className="flex items-center gap-2">
        <span
          className="inline-block w-1.5 h-1.5 rounded-full"
          style={{ background: color, boxShadow: `0 0 8px ${color}` }}
        />
        <span className="truncate text-center flex-1">{d.label}</span>
      </div>
      <Handle type="source" position={Position.Bottom} className="!bg-cyan-glow !w-2 !h-2 !border-0" />
    </div>
  );
}
export const ProcessNode = memo(ProcessNodeImpl);
