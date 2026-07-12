// 单条消息气泡
import { User, Sparkle, AlertTriangle, Loader2 } from 'lucide-react';
import type { ChatMessage } from '@/types';
import { CommandCard } from './CommandCard';
import { cn, formatTime } from '@/lib/utils';

interface MessageBubbleProps {
  msg: ChatMessage;
}

export function MessageBubble({ msg }: MessageBubbleProps) {
  const isUser = msg.role === 'user';
  const isError = !!msg.error;

  return (
    <div
      className={cn(
        'flex gap-2 animate-fade-in',
        isUser ? 'flex-row-reverse' : 'flex-row'
      )}
    >
      {/* 头像 */}
      <div
        className={cn(
          'w-7 h-7 rounded-md flex-shrink-0 flex items-center justify-center mt-0.5',
          isUser
            ? 'bg-cyan-glow/15 text-cyan-glow border border-cyan-glow/30'
            : isError
              ? 'bg-coral-500/15 text-coral-400 border border-coral-500/30'
              : 'bg-node-mind/15 text-node-mind border border-node-mind/30'
        )}
      >
        {isUser ? (
          <User size={14} />
        ) : isError ? (
          <AlertTriangle size={14} />
        ) : msg.pending ? (
          <Loader2 size={14} className="animate-spin" />
        ) : (
          <Sparkle size={14} />
        )}
      </div>

      {/* 气泡 */}
      <div className={cn('flex flex-col gap-1 max-w-[88%]', isUser ? 'items-end' : 'items-start')}>
        <div
          className={cn(
            'px-3 py-2 rounded-lg text-sm leading-relaxed whitespace-pre-wrap break-words',
            isUser
              ? 'bg-cyan-glow/15 text-space-100 border border-cyan-glow/25 rounded-tr-sm'
              : isError
                ? 'bg-coral-500/10 text-coral-400 border border-coral-500/25 rounded-tl-sm'
                : 'bg-space-800 text-space-100 border border-space-700 rounded-tl-sm'
          )}
        >
          {msg.content || (msg.pending ? '思考中…' : '')}
          {msg.error && <div className="text-xs mt-1 opacity-80">{msg.error}</div>}
        </div>

        {/* 命令卡片 */}
        {msg.results && msg.results.length > 0 && <CommandCard commands={msg.results} />}

        {/* 时间戳 */}
        <div className="text-[10px] text-space-400 px-1">
          {formatTime(msg.timestamp)}
        </div>
      </div>
    </div>
  );
}
