import { useEffect, useMemo, useState } from 'react';
import { MessageSquarePlus, TrendingUp, Users } from 'lucide-react';
import { useCommunityStore } from '@/store/useCommunityStore';
import { LANGUAGE_LIST } from '@/data/languages';
import { TOPICS } from '@/data/seedPosts';
import { LANG_HEX } from '@/lib/langStyles';
import { Card } from '@/components/common/Card';
import { PostComposer } from '@/components/community/PostComposer';
import { PostCard } from '@/components/community/PostCard';
import { cn } from '@/lib/utils';
import type { LanguageCode } from '@/types';

type LangFilter = LanguageCode | 'general' | 'all';

const STUDY_GROUPS = [
  { lang: 'en' as LanguageCode, level: 'A1-A2', name: '英语初级共学营', members: 1240, color: '#2C4A7C' },
  { lang: 'ja' as LanguageCode, level: 'A1-A2', name: '日语五十音小组', members: 860, color: '#C5483F' },
  { lang: 'ko' as LanguageCode, level: 'A1-A2', name: '韩语入门圈', members: 720, color: '#3D5A80' },
  { lang: 'en' as LanguageCode, level: 'B1-B2', name: '英语中级进阶社', members: 540, color: '#2C4A7C' },
];

export function Community() {
  const { posts, load, loaded } = useCommunityStore();
  const [langFilter, setLangFilter] = useState<LangFilter>('all');
  const [topicFilter, setTopicFilter] = useState('all');

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    return posts.filter((p) => {
      if (langFilter !== 'all' && p.language !== langFilter) return false;
      if (topicFilter !== 'all' && p.topic !== topicFilter) return false;
      return true;
    });
  }, [posts, langFilter, topicFilter]);

  return (
    <div className="space-y-6">
      {/* 标题 */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-600">社区广场</div>
          <h1 className="mt-2 font-display text-3xl font-semibold text-ink-900 sm:text-4xl">
            与 <span className="text-gradient-amber italic">同路人</span> 一起前行
          </h1>
          <p className="mt-1 text-sm text-ink-600">分享心得、互助问答、组队共学。</p>
        </div>
        <div className="flex gap-3 text-xs">
          <div className="rounded-xl bg-ink-900/[0.03] px-3 py-2 text-center">
            <TrendingUp size={14} className="mx-auto text-amber-600" />
            <div className="mt-1 font-display text-lg font-bold text-ink-900">{posts.length}</div>
            <div className="text-ink-500">动态</div>
          </div>
          <div className="rounded-xl bg-ink-900/[0.03] px-3 py-2 text-center">
            <Users size={14} className="mx-auto text-violet-500" />
            <div className="mt-1 font-display text-lg font-bold text-ink-900">12.8K</div>
            <div className="text-ink-500">成员</div>
          </div>
        </div>
      </div>

      {/* 发帖 */}
      <PostComposer />

      {/* 筛选 */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-ink-500">语言：</span>
        {([
          { code: 'all' as LangFilter, name: '全部', hex: '#54535F' },
          { code: 'general' as LangFilter, name: '综合', hex: '#54535F' },
          ...LANGUAGE_LIST.map((l) => ({ code: l.code as LangFilter, name: l.name, hex: LANG_HEX[l.code] })),
        ]).map((l) => (
          <button
            key={l.code}
            onClick={() => setLangFilter(l.code)}
            className={cn(
              'rounded-full px-3 py-1 text-xs font-semibold transition-all',
              langFilter === l.code ? 'text-white' : 'bg-ink-900/[0.04] text-ink-600 hover:bg-ink-900/[0.08]',
            )}
            style={langFilter === l.code ? { background: l.hex } : undefined}
          >
            {l.name}
          </button>
        ))}
        <span className="ml-3 h-4 w-px bg-ink-900/10" />
        <span className="text-xs font-semibold text-ink-500">话题：</span>
        {TOPICS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTopicFilter(t.id)}
            className={cn(
              'rounded-full px-3 py-1 text-xs font-medium transition-all',
              topicFilter === t.id ? 'bg-amber-500/15 text-amber-600' : 'text-ink-500 hover:text-ink-700',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* 信息流 */}
        <div className="space-y-4 lg:col-span-2">
          {!loaded ? (
            <div className="space-y-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-40 animate-pulse rounded-2xl bg-ink-900/[0.04]" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <Card className="p-10 text-center">
              <MessageSquarePlus size={32} className="mx-auto text-ink-400" />
              <p className="mt-3 text-sm text-ink-500">还没有相关动态，来发布第一条吧！</p>
            </Card>
          ) : (
            filtered.map((p) => <PostCard key={p.id} post={p} />)
          )}
        </div>

        {/* 侧栏：学习小组 */}
        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center gap-2">
              <Users size={18} className="text-violet-500" />
              <h2 className="font-display text-lg font-semibold text-ink-900">学习小组</h2>
            </div>
            <p className="text-xs text-ink-500">按语言与等级组队，互相督促</p>
            <div className="mt-4 space-y-2.5">
              {STUDY_GROUPS.map((g) => (
                <div key={g.name} className="flex items-center gap-3 rounded-xl bg-ink-900/[0.03] p-3 transition-colors hover:bg-ink-900/[0.06]">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg font-display text-sm font-bold text-white" style={{ background: g.color }}>
                    {g.lang === 'en' ? 'En' : g.lang === 'ja' ? '日' : '한'}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-ink-900">{g.name}</div>
                    <div className="text-[11px] text-ink-500">{g.level} · {g.members} 成员</div>
                  </div>
                  <button className="rounded-full bg-ink-900/[0.05] px-2.5 py-1 text-[11px] font-semibold text-ink-700 hover:bg-amber-500 hover:text-white">
                    加入
                  </button>
                </div>
              ))}
            </div>
          </Card>

          <Card className="bg-gradient-to-br from-amber-500/10 to-violet-500/10 p-5">
            <h3 className="font-display text-base font-semibold text-ink-900">本周热议</h3>
            <div className="mt-3 space-y-2.5 text-sm">
              {['#三十天打卡挑战', '#日语敬语怎么练', '#韩语发音难点', '#英语听力泛听素材', '#多语种学习法'].map((t, i) => (
                <div key={t} className="flex items-center gap-2">
                  <span className="font-display text-sm font-bold text-amber-600">#{i + 1}</span>
                  <span className="text-ink-700">{t}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
