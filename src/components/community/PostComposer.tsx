import { useState } from 'react';
import { Send } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { Avatar } from '@/components/common/Avatar';
import { useAuthStore } from '@/store/useAuthStore';
import { useCommunityStore } from '@/store/useCommunityStore';
import { LANGUAGE_LIST } from '@/data/languages';
import { TOPICS } from '@/data/seedPosts';
import { LANG_HEX } from '@/lib/langStyles';
import { cn } from '@/lib/utils';
import type { LanguageCode } from '@/types';

export function PostComposer() {
  const user = useAuthStore((s) => s.user);
  const publish = useCommunityStore((s) => s.publish);
  const [content, setContent] = useState('');
  const [lang, setLang] = useState<LanguageCode | 'general'>('general');
  const [topic, setTopic] = useState('学习打卡');

  const submit = () => {
    if (!user || !content.trim()) return;
    publish({ userId: user.id, name: user.username, avatar: user.avatar }, content.trim(), lang, topic);
    setContent('');
  };

  return (
    <div className="rounded-2xl bg-ivory-50 p-5 shadow-card ring-1 ring-ink-900/[0.06]">
      <div className="flex gap-3">
        <Avatar name={user?.username ?? '?'} color={user?.avatar} size={44} />
        <div className="flex-1">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={3}
            placeholder="分享你的学习心得、提问或打卡…"
            className="w-full resize-none rounded-xl bg-ink-900/[0.03] p-3 text-sm text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-amber-500/40"
          />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {/* 语言选择 */}
            <div className="flex gap-1">
              {[{ code: 'general' as const, name: '综合', hex: '#54535F' }, ...LANGUAGE_LIST.map((l) => ({ code: l.code, name: l.name, hex: LANG_HEX[l.code] }))].map((l) => (
                <button
                  key={l.code}
                  onClick={() => setLang(l.code)}
                  className={cn(
                    'rounded-full px-2.5 py-1 text-xs font-semibold transition-all',
                    lang === l.code ? 'text-white' : 'bg-ink-900/[0.04] text-ink-600 hover:bg-ink-900/[0.08]',
                  )}
                  style={lang === l.code ? { background: l.hex } : undefined}
                >
                  {l.name}
                </button>
              ))}
            </div>
            <span className="h-4 w-px bg-ink-900/10" />
            {/* 话题 */}
            {TOPICS.filter((t) => t.id !== 'all').map((t) => (
              <button
                key={t.id}
                onClick={() => setTopic(t.id)}
                className={cn(
                  'rounded-full px-2.5 py-1 text-xs font-medium transition-all',
                  topic === t.id ? 'bg-amber-500/15 text-amber-600' : 'text-ink-500 hover:text-ink-700',
                )}
              >
                #{t.label}
              </button>
            ))}
            <Button size="sm" className="ml-auto" disabled={!content.trim()} onClick={submit}>
              <Send size={14} /> 发布
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
