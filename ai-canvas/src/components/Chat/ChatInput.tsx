// 输入区
import { useState, useRef, useEffect } from 'react';
import { Send, Square, Trash2 } from 'lucide-react';
import { useChatStore } from '@/store/useChatStore';
import { Button } from '@/components/common/Button';
import { cn } from '@/lib/utils';

const PLACEHOLDERS = {
  operate: '描述要执行的操作，如「把"开始"节点改成绿色」',
  ask: '提问关于画布或流程图设计的任何问题…',
  generate: '描述要生成的结构，如「用户登录注册流程」',
  analyze: '点击发送让 AI 分析当前画布并给出建议…',
};

interface ChatInputProps {
  onSend: (text: string) => void;
}

export function ChatInput({ onSend }: ChatInputProps) {
  const mode = useChatStore((s) => s.mode);
  const loading = useChatStore((s) => s.loading);
  const stop = useChatStore((s) => s.stop);
  const clear = useChatStore((s) => s.clear);
  const [text, setText] = useState('');
  const taRef = useRef<HTMLTextAreaElement>(null);

  // 自适应高度
  useEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 200) + 'px';
  }, [text]);

  const submit = () => {
    const t = text.trim();
    if (!t || loading) return;
    setText('');
    onSend(t);
  };

  return (
    <div className="border-t border-space-700 bg-space-900/60 p-2.5">
      <div
        className={cn(
          'flex items-end gap-1.5 rounded-lg border bg-space-800/70 p-1.5',
          'focus-within:border-cyan-glow/50 focus-within:shadow-glow',
          'border-space-600 transition'
        )}
      >
        <textarea
          ref={taRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          placeholder={PLACEHOLDERS[mode]}
          rows={1}
          className="flex-1 bg-transparent resize-none outline-none text-sm text-space-100 placeholder-space-400 px-2 py-1.5 max-h-[200px]"
        />
        {loading ? (
          <Button size="icon" variant="danger" onClick={stop} title="停止">
            <Square size={14} />
          </Button>
        ) : (
          <Button
            size="icon"
            variant="primary"
            onClick={submit}
            disabled={!text.trim()}
            title="发送 (Enter)"
          >
            <Send size={14} />
          </Button>
        )}
      </div>
      <div className="flex items-center justify-between mt-1.5 px-1">
        <span className="text-[10px] text-space-400">
          Enter 发送 · Shift+Enter 换行 · 当前模式 <span className="text-cyan-glow">{mode}</span>
        </span>
        <button
          onClick={() => {
            if (confirm('清空当前对话历史？')) clear();
          }}
          className="text-[10px] text-space-400 hover:text-coral-400 flex items-center gap-0.5"
        >
          <Trash2 size={10} />
          清空
        </button>
      </div>
    </div>
  );
}
