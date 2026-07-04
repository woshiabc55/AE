import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import PageHeader from '@/components/common/PageHeader';
import { ChevronLeft, Play, Trophy, Eye, Check } from 'lucide-react';
import { usePlayerStore } from '@/store/playerStore';
import { toast } from '@/components/common/Toast';
import { RECIPES } from '@/data/recipes';

// 记忆点单：展示一组顾客点单，玩家需要在准备阶段记忆，然后在回答阶段按顺序点选
type OrderItem = { recipeId: string; mods: string[] };
type CustomerOrder = { customer: string; avatar: string; items: OrderItem[] };

const MODS = ['加糖', '去冰', '少冰', '温热', '加奶'];
const CUSTOMERS = ['🧑', '👩', '👨', '👵', '👴'];

function generateRound(round: number): { orders: CustomerOrder[]; totalItems: number } {
  const count = Math.min(5, 2 + Math.floor(round / 2));
  const orders: CustomerOrder[] = [];
  for (let i = 0; i < count; i += 1) {
    const itemCount = Math.min(3, 1 + Math.floor(round / 3));
    const items: OrderItem[] = [];
    for (let j = 0; j < itemCount; j += 1) {
      const recipe = RECIPES[Math.floor(Math.random() * RECIPES.length)];
      const modCount = Math.floor(Math.random() * 2);
      const mods: string[] = [];
      for (let k = 0; k < modCount; k += 1) {
        const m = MODS[Math.floor(Math.random() * MODS.length)];
        if (!mods.includes(m)) mods.push(m);
      }
      items.push({ recipeId: recipe.id, mods });
    }
    orders.push({
      customer: `顾客${i + 1}`,
      avatar: CUSTOMERS[i % CUSTOMERS.length],
      items,
    });
  }
  return { orders, totalItems: orders.reduce((s, o) => s + o.items.length, 0) };
}

const MEMORIZE_BASE = 5;

export default function MemoryGame() {
  const navigate = useNavigate();
  const earnGold = usePlayerStore(s => s.earnGold);
  const [phase, setPhase] = useState<'intro' | 'memorize' | 'answer' | 'roundEnd' | 'end'>('intro');
  const [round, setRound] = useState(1);
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [currentCustomerIdx, setCurrentCustomerIdx] = useState(0);
  const [currentItemIdx, setCurrentItemIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [memorizeLeft, setMemorizeLeft] = useState(0);
  const [best, setBest] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [roundStart, setRoundStart] = useState(0);

  useEffect(() => {
    const v = localStorage.getItem('maidcafe.best.memory');
    if (v) setBest(Number(v));
  }, []);

  const startGame = () => {
    setRound(1);
    setScore(0);
    setWrong(0);
    startRound(1);
  };

  const startRound = (r: number) => {
    const { orders: newOrders } = generateRound(r);
    setOrders(newOrders);
    setCurrentCustomerIdx(0);
    setCurrentItemIdx(0);
    setMemorizeLeft(MEMORIZE_BASE + r);
    setPhase('memorize');
    setRoundStart(Date.now());
  };

  // 记忆倒计时
  useEffect(() => {
    if (phase !== 'memorize') return;
    if (memorizeLeft <= 0) {
      setPhase('answer');
      return;
    }
    const t = setTimeout(() => setMemorizeLeft(v => v - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, memorizeLeft]);

  const pickRecipe = (recipeId: string) => {
    if (phase !== 'answer') return;
    const target = orders[currentCustomerIdx]?.items[currentItemIdx];
    if (!target) return;
    if (recipeId === target.recipeId) {
      setScore(s => s + 20);
      toast('success', '正确！+20');
      // 进入下一个 item 或 customer
      const nextItem = currentItemIdx + 1;
      if (nextItem < orders[currentCustomerIdx].items.length) {
        setCurrentItemIdx(nextItem);
      } else {
        const nextCustomer = currentCustomerIdx + 1;
        if (nextCustomer < orders.length) {
          setCurrentCustomerIdx(nextCustomer);
          setCurrentItemIdx(0);
        } else {
          // 一轮完成
          setPhase('roundEnd');
        }
      }
    } else {
      setWrong(w => w + 1);
      setScore(s => Math.max(0, s - 5));
      toast('error', '记错了！-5');
    }
  };

  // 回合结束 → 下一轮
  useEffect(() => {
    if (phase !== 'roundEnd') return;
    if (wrong >= 3) {
      setPhase('end');
      if (score > best) {
        localStorage.setItem('maidcafe.best.memory', String(score));
        setBest(score);
      }
      const reward = Math.round(70 + score * 0.8);
      earnGold(reward);
      toast('gold', `获得 ${reward} 金币！`);
      return;
    }
    const t = setTimeout(() => {
      setRound(r => r + 1);
      startRound(round + 1);
    }, 1500);
    return () => clearTimeout(t);
  }, [phase, wrong, score, best, round, earnGold]);

  const currentTarget = orders[currentCustomerIdx]?.items[currentItemIdx];

  return (
    <div className="space-y-5">
      <PageHeader
        title="记忆点单"
        subtitle="记住顾客点单，回答阶段按顺序准确点选"
        emoji="📝"
        right={
          <button onClick={() => navigate('/games')} className="btn-ghost text-sm">
            <ChevronLeft size={16} /> 返回活动室
          </button>
        }
      />

      <div className="panel p-4 flex items-center justify-between flex-wrap gap-2">
        <div className="flex gap-3">
          <span className="chip text-sakura-500">得分 <span className="font-num font-bold">{score}</span></span>
          <span className="chip text-honey-500">第 {round} 轮</span>
          <span className="chip text-berry-500">错误 {wrong}/3</span>
          <span className="chip text-mint-500">最佳 <span className="font-num font-bold">{best}</span></span>
        </div>
      </div>

      <div className="panel p-6 min-h-[420px] relative">
        {phase === 'intro' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
            <div className="text-6xl animate-floaty">📝</div>
            <h3 className="font-title font-black text-2xl text-sakura-700">记忆点单</h3>
            <p className="text-sm text-wood-500 text-center max-w-md">
              记忆阶段会展示所有顾客的点单，<br/>回答阶段需按顾客顺序准确点选菜品。<br/>
              <span className="text-sakura-400">错 3 次游戏结束</span>
            </p>
            <button onClick={startGame} className="btn-pink"><Play size={16} /> 开始</button>
          </div>
        )}

        {phase === 'memorize' && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="chip text-sakura-500"><Eye size={12} /> 记忆中</span>
              <span className="font-num font-black text-3xl text-sakura-600">{memorizeLeft}s</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {orders.map((o, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="panel-flat p-3"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-2xl">{o.avatar}</span>
                    <span className="text-sm font-medium text-wood-600">{o.customer}</span>
                  </div>
                  <div className="space-y-1">
                    {o.items.map((it, j) => {
                      const recipe = RECIPES.find(r => r.id === it.recipeId);
                      return (
                        <div key={j} className="text-xs flex items-center gap-2">
                          <span className="text-lg">{recipe?.emoji}</span>
                          <span className="text-wood-600">{recipe?.name}</span>
                          {it.mods.length > 0 && <span className="text-[10px] text-sakura-400">({it.mods.join('/')})</span>}
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {phase === 'answer' && (
          <div>
            <div className="bg-sakura-50 rounded-soft p-4 mb-4 border-2 border-dashed border-sakura-200">
              <p className="text-sm text-wood-600">
                当前为 <span className="font-title font-bold text-sakura-700">{orders[currentCustomerIdx].avatar} {orders[currentCustomerIdx].customer}</span> 的第 {currentItemIdx + 1}/{orders[currentCustomerIdx].items.length} 道点单
              </p>
              <p className="text-xs text-wood-400 mt-1">请从下方选择正确的菜品</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              {RECIPES.slice(0, 8).map(r => (
                <button
                  key={r.id}
                  onClick={() => pickRecipe(r.id)}
                  className="panel-flat p-3 text-center hover:bg-white hover:-translate-y-0.5 transition-all"
                >
                  <div className="text-3xl">{r.emoji}</div>
                  <p className="text-xs font-medium text-wood-600 mt-1">{r.name}</p>
                </button>
              ))}
            </div>
            <div className="mt-4 flex justify-between items-center">
              <span className="text-xs text-wood-500">进度：{currentCustomerIdx + 1}/{orders.length} 顾客</span>
              {currentTarget && (
                <span className="text-xs text-wood-400">提示：{RECIPES.find(r => r.id === currentTarget.recipeId)?.category}</span>
              )}
            </div>
          </div>
        )}

        {phase === 'roundEnd' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
            <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-6xl">✨</motion.div>
            <h3 className="font-title font-black text-2xl text-mint-500">第 {round} 轮完成！</h3>
            <p className="text-sm text-wood-500">即将进入第 {round + 1} 轮…</p>
          </div>
        )}

        {phase === 'end' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
            <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-6xl">🏆</motion.div>
            <h3 className="font-title font-black text-3xl text-sakura-700">游戏结束</h3>
            <p className="font-num font-black text-4xl text-honey-500">{score}</p>
            <p className="text-sm text-wood-500">通过了 {round - 1} 轮</p>
            {score >= best && score > 0 && <p className="text-xs text-mint-500 flex items-center gap-1"><Trophy size={12} /> 新纪录！</p>}
            <div className="flex gap-2">
              <button onClick={startGame} className="btn-pink"><Play size={16} /> 再来一次</button>
              <button onClick={() => navigate('/games')} className="btn-ghost">返回</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
