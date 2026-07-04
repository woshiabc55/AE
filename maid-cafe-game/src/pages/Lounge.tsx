import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { usePlayerStore } from '@/store/playerStore';
import { STORIES, getFirstStory, getStory } from '@/data/stories';
import { MAIDS } from '@/data/maids';
import PageHeader from '@/components/common/PageHeader';
import MaidPortrait from '@/components/common/MaidPortrait';
import { toast, HeartBurst } from '@/components/common/Toast';
import type { StoryNode, StoryChoice } from '@/types';
import { ChevronLeft, Heart, BookOpen, Lock, Check } from 'lucide-react';

const BG_STYLES: Record<StoryNode['background'], string> = {
  day: 'linear-gradient(180deg, #FFE4EC 0%, #FFF5F7 60%, #FBE4D6 100%)',
  sunset: 'linear-gradient(180deg, #FFCAD8 0%, #F4C95D 50%, #C8A2C8 100%)',
  night: 'linear-gradient(180deg, #5C1B2E 0%, #8F2A47 50%, #C8A2C8 100%)',
  festival: 'linear-gradient(180deg, #FF8FA8 0%, #F4C95D 50%, #C8A2C8 100%)',
};

type Phase = 'select' | 'story' | 'ending';

export default function LoungePage() {
  const navigate = useNavigate();
  const { profiles, ownedMaidIds, addAffection, unlockStory, activeMaidId, setActiveMaid } = usePlayerStore();
  const [phase, setPhase] = useState<Phase>('select');
  const [currentMaidId, setCurrentMaidId] = useState<string | null>(activeMaidId);
  const [currentNode, setCurrentNode] = useState<StoryNode | null>(null);
  const [typedText, setTypedText] = useState('');
  const [showChoices, setShowChoices] = useState(false);
  const [heartTrigger, setHeartTrigger] = useState(0);
  const [showReply, setShowReply] = useState<{ choice: StoryChoice; reply: string } | null>(null);

  const currentMaid = currentMaidId ? profiles[currentMaidId] : null;

  // 找到该女仆下一个未解锁的剧情
  const nextStory = useMemo(() => {
    if (!currentMaid) return null;
    const stories = STORIES.filter(s => s.maidId === currentMaid.id)
      .sort((a, b) => a.affectionReq - b.affectionReq);
    return stories.find(s => !currentMaid.unlockedStories.includes(s.id)) || null;
  }, [currentMaid]);

  // 打字机效果
  useEffect(() => {
    if (!currentNode || phase !== 'story') return;
    setTypedText('');
    setShowChoices(false);
    let i = 0;
    const text = currentNode.text;
    const interval = setInterval(() => {
      i += 1;
      setTypedText(text.slice(0, i));
      if (i >= text.length) {
        clearInterval(interval);
        setTimeout(() => setShowChoices(true), 200);
      }
    }, 40);
    return () => clearInterval(interval);
  }, [currentNode, phase]);

  function startStory() {
    if (!currentMaid || !nextStory) return;
    if (currentMaid.affection < nextStory.affectionReq) {
      toast('error', `需要好感度 ${nextStory.affectionReq}，当前 ${currentMaid.affection}`);
      return;
    }
    setCurrentNode(nextStory);
    setPhase('story');
  }

  function pickChoice(choice: StoryChoice) {
    if (!currentMaid || !currentNode) return;
    addAffection(currentMaid.id, choice.affection);
    setHeartTrigger(t => t + 1);
    if (choice.affection > 0) toast('heart', `好感度 +${choice.affection}`);
    else if (choice.affection < 0) toast('error', `好感度 ${choice.affection}`);

    if (choice.reply) {
      setShowReply({ choice, reply: choice.reply });
      return;
    }
    advanceNode(choice);
  }

  function advanceNode(choice: StoryChoice) {
    if (!currentMaid || !currentNode) return;
    // 解锁当前剧情节点
    unlockStory(currentMaid.id, currentNode.id);
    setShowReply(null);

    if (choice.ending || !choice.next) {
      setPhase('ending');
      return;
    }
    const next = getStory(choice.next);
    if (next) {
      if (currentMaid.affection < next.affectionReq) {
        // 好感度不足，结束本段剧情
        setPhase('ending');
        return;
      }
      setCurrentNode(next);
    } else {
      setPhase('ending');
    }
  }

  function continueAfterReply() {
    if (!showReply) return;
    advanceNode(showReply.choice);
  }

  function back() {
    setPhase('select');
    setCurrentNode(null);
    setShowReply(null);
  }

  if (phase === 'select' || !currentMaid || !currentNode) {
    return (
      <div className="space-y-5">
        <PageHeader
          title="休息室"
          subtitle="在静谧时光中与女仆对话，推进好感度剧情"
          emoji="💗"
          right={
            <button onClick={() => navigate('/home')} className="btn-ghost text-sm">
              <ChevronLeft size={16} /> 返回主页
            </button>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {ownedMaidIds.map(id => {
            const m = profiles[id];
            if (!m) return null;
            const story = STORIES.filter(s => s.maidId === id).find(s => !m.unlockedStories.includes(s.id));
            const allDone = !story;
            return (
              <motion.button
                key={id}
                whileHover={{ y: -4 }}
                onClick={() => { setCurrentMaidId(id); setActiveMaid(id); if (story) { setCurrentNode(story); setPhase('story'); } else { toast('success', `${m.name} 的剧情已全部解锁，可以重温`); } }}
                className="panel p-4 text-left flex flex-col items-center gap-2 hover:shadow-chubby transition-all"
              >
                <div className="w-24 h-24"><MaidPortrait maid={m} size={96} expression="shy" /></div>
                <p className="font-title font-bold text-sm" style={{ color: m.themeColor }}>{m.name}</p>
                <div className="w-full">
                  <div className="flex justify-between text-[10px] mb-0.5">
                    <span className="text-wood-500">好感度</span>
                    <span className="font-num font-bold text-sakura-500">{m.affection}/100</span>
                  </div>
                  <div className="stat-bar h-1.5">
                    <div className="h-full bg-sakura-400 rounded-pill" style={{ width: `${m.affection}%` }} />
                  </div>
                </div>
                <div className={`chip ${allDone ? 'text-mint-500' : story && m.affection >= story.affectionReq ? 'text-sakura-500' : 'text-wood-400'}`}>
                  {allDone ? <><Check size={12} /> 全部解锁</> : story && m.affection >= story.affectionReq ? <><BookOpen size={12} /> 可推进</> : <><Lock size={12} /> 需好感 {story?.affectionReq}</>}
                </div>
                <p className="text-[10px] text-wood-400 text-center line-clamp-2">{m.unlockedStories.length}/4 章节已解锁</p>
              </motion.button>
            );
          })}
        </div>

        {/* 剧情回顾 */}
        <div className="panel p-5">
          <h3 className="font-title font-bold text-sakura-700 mb-3 flex items-center gap-2"><BookOpen size={16} /> 剧情回顾</h3>
          <div className="space-y-2">
            {ownedMaidIds.flatMap(id => {
              const m = profiles[id];
              if (!m) return [];
              return m.unlockedStories.map(sid => {
                const s = getStory(sid);
                if (!s) return [];
                return (
                  <div key={sid} className="panel-flat p-3 flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full flex items-center justify-center text-xs" style={{ background: m.themeColor }}>{m.name[0]}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-wood-600">{s.title}</p>
                      <p className="text-[10px] text-wood-400 truncate">{s.text.slice(0, 40)}…</p>
                    </div>
                    <button
                      onClick={() => { setCurrentMaidId(id); setCurrentNode(s); setPhase('story'); }}
                      className="btn-ghost text-xs py-1.5"
                    >
                      重读
                    </button>
                  </div>
                );
              });
            }).flat()}
            {ownedMaidIds.every(id => profiles[id]?.unlockedStories.length === 0) && (
              <p className="text-center py-6 text-sm text-wood-400">还没有解锁任何剧情，去接待顾客提升好感度吧～</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 剧情对话界面
  return (
    <div className="relative h-[calc(100vh-160px)] min-h-[560px] rounded-chubby overflow-hidden">
      <HeartBurst trigger={heartTrigger} />

      {/* 背景 */}
      <div className="absolute inset-0" style={{ background: BG_STYLES[currentNode.background] }} />
      <div className="absolute inset-0 bg-black/10" />

      {/* 返回按钮 */}
      <button
        onClick={back}
        className="absolute top-4 left-4 z-30 chip bg-white/80 backdrop-blur text-wood-600 hover:bg-white"
      >
        <ChevronLeft size={14} /> 返回
      </button>

      {/* 立绘 */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 z-10">
        <motion.div
          key={currentMaid.id + currentNode.id}
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="animate-floaty"
        >
          <MaidPortrait
            maid={currentMaid}
            size={360}
            expression={currentNode.expression}
            animate={false}
          />
        </motion.div>
      </div>

      {/* 章节标题 */}
      <div className="absolute top-4 right-4 z-30 chip bg-white/80 backdrop-blur text-wood-600">
        <BookOpen size={12} /> {currentNode.title}
      </div>

      {/* 对话框 */}
      <div className="absolute bottom-0 left-0 right-0 z-20 p-4 sm:p-6">
        <div className="max-w-3xl mx-auto">
          <AnimatePresence mode="wait">
            {!showReply ? (
              <motion.div
                key={currentNode.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="panel p-5 backdrop-blur-md bg-white/85"
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className="font-title font-bold text-sakura-700 text-lg">{currentNode.speaker}</span>
                  <span className="chip text-xs" style={{ background: `${currentMaid.themeColor}22`, color: currentMaid.themeColor }}>
                    <Heart size={10} /> {currentMaid.affection}
                  </span>
                </div>
                <p className="text-wood-600 leading-relaxed min-h-[3em]">
                  {typedText}
                  {typedText.length < currentNode.text.length && <span className="animate-pulse">▌</span>}
                </p>
                {showChoices && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="mt-4 space-y-2"
                  >
                    {currentNode.choices.map((c, i) => (
                      <motion.button
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        onClick={() => pickChoice(c)}
                        className="block w-full text-left px-4 py-2.5 rounded-soft bg-white/80 hover:bg-white border-2 border-sakura-200 hover:border-sakura-300 transition-all hover:-translate-y-0.5"
                      >
                        <span className="text-wood-600 text-sm">{c.text}</span>
                        {c.affection !== 0 && (
                          <span className={`ml-2 text-[10px] font-num ${c.affection > 0 ? 'text-sakura-500' : 'text-wood-400'}`}>
                            {c.affection > 0 ? '+' : ''}{c.affection} 好感
                          </span>
                        )}
                      </motion.button>
                    ))}
                  </motion.div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="reply"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="panel p-5 backdrop-blur-md bg-white/85"
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className="font-title font-bold text-sakura-700 text-lg">{currentMaid.name}</span>
                </div>
                <p className="text-wood-600 leading-relaxed">{showReply.reply}</p>
                <div className="mt-4 flex justify-end">
                  <button onClick={continueAfterReply} className="btn-pink">
                    继续 <ChevronLeft size={14} className="rotate-180" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* 结局弹窗 */}
      <AnimatePresence>
        {phase === 'ending' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.8, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="panel p-6 max-w-md text-center bg-white"
            >
              <div className="text-5xl mb-3">🌸</div>
              <h3 className="font-title font-black text-2xl text-sakura-700 mb-2">章节完成</h3>
              <p className="text-sm text-wood-500 mb-4">
                你已与 {currentMaid.name} 完成了《{currentNode.title}》的剧情。<br/>
                当前好感度：<span className="font-num font-bold text-sakura-500">{currentMaid.affection}</span>
              </p>
              <div className="flex gap-2 justify-center">
                <button onClick={back} className="btn-pink">
                  返回选择
                </button>
                <button onClick={() => navigate('/home')} className="btn-ghost">
                  回到主页
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
