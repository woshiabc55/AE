import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { usePlayerStore, calcAmbience } from '@/store/playerStore';
import { DECORATIONS } from '@/data/decorations';
import { RECIPES } from '@/data/recipes';
import PageHeader from '@/components/common/PageHeader';
import { toast } from '@/components/common/Toast';
import { ChevronLeft, Coins, Lock, Check, Sparkles } from 'lucide-react';
import { useState } from 'react';

const CATEGORY_LABELS = {
  table: '桌椅',
  wall: '墙面',
  floor: '地板',
  accent: '装饰',
};

export default function ShopPage() {
  const navigate = useNavigate();
  const { gold, ownedDecorationIds, unlockedRecipeIds, buyDecoration, unlockRecipe } = usePlayerStore();
  const [tab, setTab] = useState<'decor' | 'recipe'>('decor');
  const ambience = calcAmbience(ownedDecorationIds);

  function handleBuyDecoration(id: string) {
    const ok = buyDecoration(id);
    if (ok) {
      const d = DECORATIONS.find(x => x.id === id);
      toast('success', `已购入：${d?.name} +${d?.ambience} 氛围`);
    } else {
      toast('error', '金币不足或已拥有');
    }
  }

  function handleUnlockRecipe(id: string) {
    const ok = unlockRecipe(id);
    if (ok) {
      const r = RECIPES.find(x => x.id === id);
      toast('gold', `已解锁：${r?.name}！`);
    } else {
      toast('error', '金币不足或已解锁');
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="店铺升级"
        subtitle="购买装饰提升氛围值，解锁新菜品提升客单价"
        emoji="🏪"
        right={
          <button onClick={() => navigate('/home')} className="btn-ghost text-sm">
            <ChevronLeft size={16} /> 返回主页
          </button>
        }
      />

      <div className="grid grid-cols-3 gap-3">
        <div className="panel p-3 text-center">
          <p className="text-xs text-wood-500">当前金币</p>
          <p className="font-num font-black text-xl text-honey-500 flex items-center justify-center gap-1">
            <Coins size={14} /> {gold}
          </p>
        </div>
        <div className="panel p-3 text-center">
          <p className="text-xs text-wood-500">店铺氛围</p>
          <p className="font-num font-black text-xl text-mint-500">{ambience}</p>
        </div>
        <div className="panel p-3 text-center">
          <p className="text-xs text-wood-500">已拥有装饰</p>
          <p className="font-num font-black text-xl text-berry-500">{ownedDecorationIds.length}/{DECORATIONS.length}</p>
        </div>
      </div>

      <div className="flex gap-2">
        <button
          onClick={() => setTab('decor')}
          className={`px-4 py-1.5 rounded-pill text-sm font-medium transition-all ${tab === 'decor' ? 'bg-sakura-300 text-white shadow-soft' : 'bg-white/60 text-wood-500 hover:bg-white'}`}
        >
          装饰商店
        </button>
        <button
          onClick={() => setTab('recipe')}
          className={`px-4 py-1.5 rounded-pill text-sm font-medium transition-all ${tab === 'recipe' ? 'bg-sakura-300 text-white shadow-soft' : 'bg-white/60 text-wood-500 hover:bg-white'}`}
        >
          菜谱解锁
        </button>
      </div>

      {tab === 'decor' && (
        <div className="space-y-4">
          {(['table', 'wall', 'floor', 'accent'] as const).map(cat => (
            <div key={cat}>
              <h3 className="font-title font-bold text-sakura-700 mb-2 text-sm flex items-center gap-2">
                <Sparkles size={14} /> {CATEGORY_LABELS[cat]}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {DECORATIONS.filter(d => d.category === cat).map(d => {
                  const owned = ownedDecorationIds.includes(d.id);
                  const canBuy = !owned && gold >= d.cost;
                  return (
                    <motion.div
                      key={d.id}
                      whileHover={canBuy ? { y: -4 } : {}}
                      className={`panel-flat p-4 ${owned ? 'bg-mint-50' : ''}`}
                    >
                      <div className="text-3xl mb-1 text-center">{d.emoji}</div>
                      <p className="text-sm font-medium text-wood-600 text-center">{d.name}</p>
                      <p className="text-[10px] text-wood-400 text-center line-clamp-2 mb-2">{d.desc}</p>
                      <div className="flex justify-between items-center text-[10px] mb-2">
                        <span className="text-mint-500">+{d.ambience} 氛围</span>
                        {d.cost > 0 ? (
                          <span className="text-honey-500 font-num flex items-center gap-0.5"><Coins size={10} /> {d.cost}</span>
                        ) : (
                          <span className="text-mint-500">初始</span>
                        )}
                      </div>
                      {owned ? (
                        <div className="btn-ghost w-full justify-center text-xs py-1.5 cursor-default">
                          <Check size={12} /> 已拥有
                        </div>
                      ) : (
                        <button
                          onClick={() => handleBuyDecoration(d.id)}
                          disabled={!canBuy}
                          className="btn-pink w-full text-xs py-1.5 disabled:opacity-40"
                        >
                          {canBuy ? '购买' : <><Lock size={10} /> 金币不足</>}
                        </button>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'recipe' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {RECIPES.map(r => {
            const unlocked = unlockedRecipeIds.includes(r.id);
            const canUnlock = !unlocked && gold >= r.unlockCost;
            return (
              <motion.div key={r.id} whileHover={canUnlock ? { y: -4 } : {}} className={`panel-flat p-4 ${unlocked ? 'bg-mint-50' : ''}`}>
                <div className="text-3xl mb-1 text-center">{r.emoji}</div>
                <p className="text-sm font-medium text-wood-600 text-center">{r.name}</p>
                <p className="text-[10px] text-wood-400 text-center line-clamp-2 mb-2">{r.desc}</p>
                <div className="flex justify-between items-center text-[10px] mb-2">
                  <span className="text-honey-500 font-num">售价 ¥{r.price}</span>
                  <span className="text-wood-400">{r.cookTime}s</span>
                </div>
                {unlocked ? (
                  <div className="btn-ghost w-full justify-center text-xs py-1.5 cursor-default">
                    <Check size={12} /> 已解锁
                  </div>
                ) : (
                  <button
                    onClick={() => handleUnlockRecipe(r.id)}
                    disabled={!canUnlock}
                    className="btn-pink w-full text-xs py-1.5 disabled:opacity-40"
                  >
                    {canUnlock ? (
                      <span className="flex items-center gap-1"><Coins size={10} /> 解锁 {r.unlockCost}</span>
                    ) : (
                      <><Lock size={10} /> {r.unlockCost} 金币</>
                    )}
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
