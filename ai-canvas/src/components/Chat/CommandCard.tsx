// 命令执行结果卡片
import { CheckCircle2, XCircle, AlertCircle, ChevronRight, Terminal } from 'lucide-react';
import type { CommandResult } from '@/types';
import { cn } from '@/lib/utils';

interface CommandCardProps {
  commands: CommandResult[];
}

const actionLabels: Record<string, string> = {
  add_node: '新增节点',
  add_edge: '新增连线',
  update_node: '更新节点',
  delete_node: '删除节点',
  auto_layout: '自动布局',
  set_style: '设置样式',
  clear: '清空画布',
};

export function CommandCard({ commands }: CommandCardProps) {
  if (!commands || commands.length === 0) return null;
  const success = commands.filter((c) => c.success).length;
  const fail = commands.length - success;

  return (
    <div className="mt-2 rounded-md border border-space-700 bg-space-950/60 overflow-hidden">
      <div className="flex items-center gap-2 px-2.5 py-1.5 bg-space-800/60 border-b border-space-700">
        <Terminal size={12} className="text-cyan-glow" />
        <span className="text-[11px] font-mono text-space-200">
          执行 {commands.length} 条命令
        </span>
        <span className="ml-auto flex items-center gap-1.5 text-[10px]">
          {success > 0 && (
            <span className="flex items-center gap-0.5 text-green-400">
              <CheckCircle2 size={10} />
              {success}
            </span>
          )}
          {fail > 0 && (
            <span className="flex items-center gap-0.5 text-coral-400">
              <XCircle size={10} />
              {fail}
            </span>
          )}
        </span>
      </div>
      <div className="max-h-40 overflow-auto">
        {commands.map((c, i) => (
          <div
            key={i}
            className="flex items-start gap-1.5 px-2.5 py-1 text-[11px] font-mono border-b border-space-800 last:border-0"
          >
            {c.success ? (
              <CheckCircle2 size={11} className="text-green-400 mt-0.5 flex-shrink-0" />
            ) : (
              <XCircle size={11} className="text-coral-400 mt-0.5 flex-shrink-0" />
            )}
            <span className="text-space-300">{actionLabels[c.action] ?? c.action}</span>
            <ChevronRight size={10} className="text-space-500 mt-1 flex-shrink-0" />
            <span className={cn('flex-1', c.success ? 'text-space-100' : 'text-coral-400')}>
              {c.message}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
