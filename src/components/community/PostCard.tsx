import { useState } from 'react';
import { Heart, MessageCircle, Send } from 'lucide-react';
import { Avatar } from '@/components/common/Avatar';
import { Button } from '@/components/common/Button';
import { useAuthStore } from '@/store/useAuthStore';
import { useCommunityStore } from '@/store/useCommunityStore';
import { LANGUAGE_LIST } from '@/data/languages';
import { LANG_HEX } from '@/lib/langStyles';
import { relativeTime } from '@/lib/date';
import { cn } from '@/lib/utils';
import type { Post } from '@/types';

export function PostCard({ post }: { post: Post }) {
  const user = useAuthStore((s) => s.user);
  const { toggleLike, addComment } = useCommunityStore();
  const [showComment, setShowComment] = useState(false);
  const [comment, setComment] = useState('');

  const langMeta = post.language === 'general' ? null : LANGUAGE_LIST.find((l) => l.code === post.language);

  const submitComment = () => {
    if (!user || !comment.trim()) return;
    addComment(post.id, { userId: user.id, name: user.username }, comment.trim());
    setComment('');
  };

  return (
    <div className="rounded-2xl bg-ivory-50 p-5 shadow-card ring-1 ring-ink-900/[0.06]">
      <div className="flex items-center gap-3">
        <Avatar name={post.authorName} color={post.authorAvatar} size={40} />
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-ink-900">{post.authorName}</span>
            {langMeta && (
              <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: `${LANG_HEX[langMeta.code]}15`, color: LANG_HEX[langMeta.code] }}>
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: LANG_HEX[langMeta.code] }} />
                {langMeta.name}
              </span>
            )}
          </div>
          <div className="text-xs text-ink-400">{relativeTime(post.createdAt)} · #{post.topic}</div>
        </div>
      </div>

      <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-ink-700">{post.content}</p>

      <div className="mt-4 flex items-center gap-4 border-t border-ink-900/[0.06] pt-3">
        <button
          onClick={() => user && toggleLike(post.id)}
          className={cn('inline-flex items-center gap-1.5 text-sm transition-colors', post.likedByMe ? 'text-coral-500' : 'text-ink-500 hover:text-coral-500')}
        >
          <Heart size={16} className={cn(post.likedByMe && 'fill-current')} />
          <span className="tabular-nums">{post.likes}</span>
        </button>
        <button
          onClick={() => setShowComment(!showComment)}
          className="inline-flex items-center gap-1.5 text-sm text-ink-500 transition-colors hover:text-ink-900"
        >
          <MessageCircle size={16} />
          <span className="tabular-nums">{post.comments.length}</span>
        </button>
      </div>

      {/* 评论列表 */}
      {post.comments.length > 0 && (
        <div className="mt-3 space-y-2">
          {post.comments.map((c) => (
            <div key={c.id} className="flex gap-2.5">
              <Avatar name={c.authorName} size={28} />
              <div className="flex-1 rounded-xl bg-ink-900/[0.03] px-3 py-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink-900">{c.authorName}</span>
                  <span className="text-[10px] text-ink-400">{relativeTime(c.createdAt)}</span>
                </div>
                <p className="mt-0.5 text-sm text-ink-700">{c.content}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 评论输入 */}
      {showComment && (
        <div className="mt-3 flex gap-2">
          <input
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && comment.trim()) submitComment(); }}
            placeholder="写下你的评论…"
            className="h-9 flex-1 rounded-lg bg-ink-900/[0.03] px-3 text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
          />
          <Button size="sm" disabled={!comment.trim()} onClick={submitComment}>
            <Send size={13} />
          </Button>
        </div>
      )}
    </div>
  );
}
