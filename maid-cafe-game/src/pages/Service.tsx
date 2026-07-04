import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useServiceStore } from '@/store/serviceStore';
import { usePlayerStore, getUnlockedRecipes } from '@/store/playerStore';
import { RECIPES } from '@/data/recipes';
import { getRecipe } from '@/data/recipes';
import type { Customer } from '@/types';
import PageHeader from '@/components/common/PageHeader';
import MaidPortrait from '@/components/common/MaidPortrait';
import { toast } from '@/components/common/Toast';
import { Clock, Check, X, RotateCcw, ChevronLeft, Sparkles } from 'lucide-react';

type Phase = 'idle' | 'order' | 'cook' | 'serve' | 'result';

export default function ServicePage() {
  const navigate = useNavigate();
  const { profiles, activeMaidId, ownedMaidIds, setActiveMaid, unlockedRecipeIds, advanceTime } = usePlayerStore();
  const { queue, served, sessionGold, sessionReputation, generateBatch, completeOrder } = useServiceStore();
  const [phase, setPhase] = useState<Phase>('idle');
  const [current, setCurrent] = useState<Customer | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [selectedRecipe, setSelectedRecipe] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<{ gold: number; rep: number; onTime: boolean; correct: boolean } | null>(null);

  // 进入页面若队列为空，自动生成
  useEffect(() => {
    if (queue.length === 0) {
      const recipes = getUnlockedRecipes(unlockedRecipeIds);
      generateBatch(4);
      void recipes;
    }
  }, [queue.length, generateBatch, unlockedRecipeIds]);

  // 倒计时
  useEffect(() => {
    if (phase !== 'order' || !current) return;
    if (timeLeft <= 0) {
      // 超时
      const r = completeOrder(current, false, false);
      setLastResult({ ...r, onTime: false, correct: false });
      setPhase('result');
      toast('error', '顾客等不及离开了～');
      return;
    }
    const t = setTimeout(() => setTimeLeft(v => v - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, timeLeft, current, completeOrder]);

  const startServe = useCallback(() => {
    const next = useServiceStore.getState().popNext();
    if (!next) {
      toast('error', '没有顾客了，去主页刷新一下～');
      return;
    }
    setCurrent(next);
    setTimeLeft(next.patience);
    setSelectedRecipe(null);
    setPhase('order');
  }, []);

  const pickRecipe = (recipeId: string) => {
    setSelectedRecipe(recipeId);
    setPhase('cook');
    // 制作耗时简化为 2s 展示动画
    setTimeout(() => {
      setPhase('serve');
    }, 1500);
  };

  const serve = () => {
    if (!current || !selectedRecipe) return;
    const correct = selectedRecipe === current.orderRecipeId;
    const r = completeOrder(current, true, correct);
    setLastResult({ ...r, onTime: true, correct });
    setPhase('result');
    if (correct) toast('gold', `+${r.gold} 金币！`);
    else toast('error', '上错菜了！');
  };

  const next = () => {
    setCurrent(null);
    setSelectedRecipe(null);
    setLastResult(null);
    if (queue.length === 0) {
      setPhase('idle');
      advanceTime();
      toast('success', '本时段营业结束～');
    } else {
      setPhase('idle');
    }
  };

  const recipes = getUnlockedRecipes(unlockedRecipeIds);
  const activeMaid = activeMaidId ? profiles[activeMaidId] : null;

  return (
    <div className="space-y-5">
      <PageHeader
        title="接客营业台"
        subtitle="在顾客耐心耗尽前完成点单与上菜"
        emoji="🍽️"
        right={
          <button onClick={() => navigate('/home')} className="btn-ghost text-sm">
            <ChevronLeft size={16} /> 返回主页
          </button>
        }
      />

      {/* 女仆选择 */}
      <div className="panel p-4">
        <p className="text-xs text-wood-500 mb-2">选择值班女仆（影响属性加成）</p>
        <div className="flex gap-2 flex-wrap">
          {ownedMaidIds.map(id => {
            const m = profiles[id];
            if (!m) return null;
            return (
              <button
                key={id}
                onClick={() => { setActiveMaid(id); toast('success', `${m.name} 已就位`); }}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-pill border-2 transition-all ${
                  activeMaidId === id ? 'bg-white border-sakura-300 shadow-soft' : 'bg-white/40 border-transparent hover:bg-white/70'
                }`}
              >
                <span className="w-6 h-6 rounded-full" style={{ background: m.themeColor }} />
                <span className="text-sm font-medium text-wood-600">{m.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 营业状态 */}
      <div className="grid grid-cols-3 gap-3">
        <div className="panel p-3 text-center">
          <p className="text-xs text-wood-500">剩余顾客</p>
          <p className="font-num font-black text-xl text-sakura-500">{queue.length + (current ? 1 : 0)}</p>
        </div>
        <div className="panel p-3 text-center">
          <p className="text-xs text-wood-500">本时段收入</p>
          <p className="font-num font-black text-xl text-honey-500">{sessionGold}</p>
        </div>
        <div className="panel p-3 text-center">
          <p className="text-xs text-wood-500">本时段好评</p>
          <p className="font-num font-black text-xl text-mint-500">{sessionReputation >= 0 ? '+' : ''}{sessionReputation}</p>
        </div>
      </div>

      {/* 主舞台 */}
      <div className="panel p-6 min-h-[480px] relative overflow-hidden">
        {activeMaid && (
          <div className="absolute right-0 bottom-0 opacity-90 pointer-events-none">
            <MaidPortrait maid={activeMaid} size={220} expression={phase === 'result' && lastResult?.correct ? 'happy' : 'smile'} />
          </div>
        )}

        <AnimatePresence mode="wait">
          {phase === 'idle' && (
            <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="relative z-10 flex flex-col items-center justify-center py-12 gap-4">
              <div className="text-5xl animate-floaty">🌸</div>
              <h3 className="font-title font-bold text-xl text-sakura-700">准备开始营业</h3>
              <p className="text-sm text-wood-500 text-center max-w-md">
                {queue.length > 0 ? `还有 ${queue.length} 位顾客在等待接待` : '本时段顾客已全部接待完毕，可前进至下个时段'}
              </p>
              <div className="flex gap-2">
                <button onClick={startServe} disabled={queue.length === 0} className="btn-pink disabled:opacity-40">
                  <Sparkles size={16} /> 开始接客
                </button>
                {queue.length === 0 && (
                  <button onClick={() => { generateBatch(4); toast('success', '新一批顾客到店！'); }} className="btn-ghost">
                    <RotateCcw size={16} /> 召唤新顾客
                  </button>
                )}
              </div>
              {/* 已服务列表 */}
              {served.length > 0 && (
                <div className="mt-4 w-full max-w-md">
                  <p className="text-xs text-wood-500 mb-2">已服务 {served.length} 位</p>
                  <div className="flex gap-1 flex-wrap">
                    {served.slice(-8).map(c => (
                      <span key={c.id} className="text-2xl" title={c.name}>{c.avatar}</span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {phase === 'order' && current && (
            <motion.div key="order" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="relative z-10">
              <div className="flex items-start gap-4 mb-4">
                <div className="text-5xl">{current.avatar}</div>
                <div className="flex-1">
                  <p className="font-title font-bold text-lg text-wood-600">{current.name}</p>
                  <div className="mt-2 inline-flex items-center gap-2 chip bg-sakura-100 text-sakura-700">
                    <Clock size={14} />
                    <span className="font-num font-bold">{timeLeft}s</span>
                  </div>
                  {current.modifiers.length > 0 && (
                    <div className="mt-2 flex gap-1 flex-wrap">
                      {current.modifiers.map(m => <span key={m} className="chip text-xs">{m}</span>)}
                    </div>
                  )}
                </div>
                {/* 耐心进度条 */}
                <div className="w-32">
                  <div className="stat-bar h-3">
                    <motion.div
                      className={`h-full rounded-pill ${timeLeft > 5 ? 'bg-mint-400' : 'bg-sakura-400'}`}
                      initial={{ width: '100%' }}
                      animate={{ width: `${(timeLeft / current.patience) * 100}%` }}
                      transition={{ duration: 1, ease: 'linear' }}
                    />
                  </div>
                </div>
              </div>

              <div className="bg-sakura-50 rounded-soft p-4 mb-4 border-2 border-dashed border-sakura-200">
                <p className="text-sm text-wood-600">
                  <span className="font-title font-bold text-sakura-700">{current.name}</span> 想要点：
                </p>
                <p className="text-2xl mt-2">{getRecipe(current.orderRecipeId)?.emoji} {getRecipe(current.orderRecipeId)?.name}</p>
              </div>

              <p className="text-xs text-wood-500 mb-2">选择对应菜品制作：</p>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                {recipes.map(r => (
                  <button
                    key={r.id}
                    onClick={() => pickRecipe(r.id)}
                    className="panel-flat p-3 text-center hover:bg-white hover:-translate-y-0.5 transition-all"
                  >
                    <div className="text-3xl">{r.emoji}</div>
                    <p className="text-xs font-medium text-wood-600 mt-1">{r.name}</p>
                    <p className="text-[10px] text-honey-500 font-num">¥{r.price}</p>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {phase === 'cook' && (
            <motion.div key="cook" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="relative z-10 flex flex-col items-center justify-center py-16 gap-4">
              <div className="text-6xl animate-floaty">{getRecipe(selectedRecipe || '')?.emoji || '☕'}</div>
              <p className="font-title font-bold text-sakura-700">制作中…</p>
              <div className="w-48 stat-bar h-3">
                <motion.div
                  className="h-full bg-gradient-to-r from-sakura-300 to-honey-400 rounded-pill"
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 1.5, ease: 'easeInOut' }}
                />
              </div>
              <div className="flex gap-1">
                {[0, 1, 2].map(i => (
                  <span key={i} className="text-2xl animate-steamRise" style={{ animationDelay: `${i * 0.3}s` }}>·</span>
                ))}
              </div>
            </motion.div>
          )}

          {phase === 'serve' && current && (
            <motion.div key="serve" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              className="relative z-10 flex flex-col items-center gap-4 py-8">
              <p className="font-title font-bold text-lg text-sakura-700">请为 {current.name} 上菜</p>
              <div className="text-6xl animate-popIn">{getRecipe(selectedRecipe || '')?.emoji}</div>
              <p className="text-sm text-wood-500">{getRecipe(selectedRecipe || '')?.name}</p>
              <button onClick={serve} className="btn-pink">
                <Check size={16} /> 确认上菜
              </button>
            </motion.div>
          )}

          {phase === 'result' && lastResult && (
            <motion.div key="result" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="relative z-10 flex flex-col items-center gap-4 py-8">
              <div className={`text-6xl animate-popIn ${lastResult.correct ? '' : 'grayscale'}`}>
                {lastResult.correct ? '😊' : '😣'}
              </div>
              <h3 className={`font-title font-black text-2xl ${lastResult.correct ? 'text-mint-500' : 'text-sakura-500'}`}>
                {lastResult.correct ? '服务成功！' : '服务失败…'}
              </h3>
              <div className="flex gap-4">
                <div className="panel-flat px-4 py-2 text-center">
                  <p className="text-xs text-wood-500">金币</p>
                  <p className={`font-num font-bold text-lg ${lastResult.gold > 0 ? 'text-honey-500' : 'text-sakura-400'}`}>
                    {lastResult.gold > 0 ? '+' : ''}{lastResult.gold}
                  </p>
                </div>
                <div className="panel-flat px-4 py-2 text-center">
                  <p className="text-xs text-wood-500">好评</p>
                  <p className={`font-num font-bold text-lg ${lastResult.rep >= 0 ? 'text-mint-500' : 'text-sakura-400'}`}>
                    {lastResult.rep >= 0 ? '+' : ''}{lastResult.rep}
                  </p>
                </div>
              </div>
              {!lastResult.onTime && <p className="text-xs text-sakura-400 flex items-center gap-1"><X size={12} /> 顾客等待超时</p>}
              <button onClick={next} className="btn-pink">
                {queue.length > 0 ? '下一位顾客' : '结束营业'} <Sparkles size={16} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
