// 模式切换 Tab
import { Wand2, MessageCircle, Sparkles, Activity } from 'lucide-react';
import { useChatStore } from '@/store/useChatStore';
import { cn } from '@/lib/utils';
import type { ChatMode } from '@/types';

const MODES: { key: ChatMode; label: string; icon: typeof Wand2; desc: string }[] = [
  { key: 'operate', label: '操作', icon: Wand2, desc: '通过对话直接修改画布' },
  { key: 'ask', label: '问答', icon: MessageCircle, desc: 'AI 助手回答问题' },
  { key: 'generate', label: '生成', icon: Sparkles, desc: '描述需求，AI 生成结构' },
  { key: 'analyze', label: '分析', icon: Activity, desc: '评估画布并给出建议' },
];

export function ModeTabs() {
  const mode = useChatStore((s) => s.mode);
  const setMode = useChatStore((s) => s.setMode);
  return (
    <div className="flex border-b border-space-700 bg-space-900/50">
      {MODES.map((m) => {
        const active = mode === m.key;
        return (
          <button
            key={m.key}
            onClick={() => setMode(m.key)}
            title={m.desc}
            className={cn(
              'flex-1 flex flex-col items-center gap-0.5 py-2 transition relative',
              active ? 'text-cyan-glow' : 'text-space-300 hover:text-space-100'
            )}
          >
            <m.icon size={14} />
            <span className="text-[11px] font-medium">{m.label}</span>
            {active && (
              <div className="absolute bottom-0 left-1/4 right-1/4 h-0.5 bg-cyan-glow rounded-t-full shadow-glow" />
            )}
          </button>
        );
      })}
    </div>
  );
}
