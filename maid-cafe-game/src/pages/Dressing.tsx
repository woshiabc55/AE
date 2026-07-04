import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { usePlayerStore } from '@/store/playerStore';
import { MAIDS } from '@/data/maids';
import { OUTFITS, getOutfit, getOutfitsBySlot } from '@/data/outfits';
import PageHeader from '@/components/common/PageHeader';
import MaidPortrait from '@/components/common/MaidPortrait';
import { toast } from '@/components/common/Toast';
import type { StatKey, OutfitSlot, MaidProfile } from '@/types';
import { ChevronLeft, Heart, Sparkles, Coins, Star, Plus, Lock } from 'lucide-react';

const STAT_LABELS: Record<StatKey, string> = {
  service: '服务',
  cooking: '烹饪',
  social: '沟通',
  cute: '可爱',
  charm: '魅力',
};

const STAT_EMOJIS: Record<StatKey, string> = {
  service: '🍰',
  cooking: '🍳',
  social: '💬',
  cute: '🌸',
  charm: '✨',
};

export default function DressingPage() {
  const navigate = useNavigate();
  const { profiles, ownedMaidIds, activeMaidId, setActiveMaid, setOutfit, upgradeSkill, sakuraCoins, recruitMaid, gold } = usePlayerStore();
  const [tab, setTab] = useState<'stats' | 'outfit' | 'recruit'>('stats');
  type TabId = 'stats' | 'outfit' | 'recruit';
  const [slotHover, setSlotHover] = useState<OutfitSlot | null>(null);

  const activeMaid: MaidProfile | null = activeMaidId ? profiles[activeMaidId] : null;

  function calcSkillCost(profile: MaidProfile, key: StatKey): number {
    return 50 + (profile.skills[key] - profile.baseStats[key]) * 30;
  }

  function handleUpgrade(key: StatKey) {
    if (!activeMaid) return;
    const cost = calcSkillCost(activeMaid, key);
    if (sakuraCoins < cost) {
      toast('error', `樱花币不足，需要 ${cost}`);
      return;
    }
    const ok = upgradeSkill(activeMaid.id, key);
    if (ok) toast('success', `${STAT_LABELS[key]} +1`);
  }

  function handlePickOutfit(itemId: string, slot: OutfitSlot) {
    if (!activeMaid) return;
    const item = getOutfit(itemId);
    if (!item) return;
    if (item.cost > 0) {
      // 需要购买
      if (gold < item.cost) {
        toast('error', `金币不足，需要 ${item.cost}`);
        return;
      }
    }
    setOutfit(activeMaid.id, slot, itemId);
    toast('heart', `已换装：${item.name}`);
  }

  function handleRecruit(maidId: string) {
    const ok = recruitMaid(maidId);
    if (ok) {
      toast('heart', '招募成功！快去认识她吧～');
      setActiveMaid(maidId);
      setTab('stats');
    } else {
      toast('error', '樱花币不足（需要 100）');
    }
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="更衣室"
        subtitle="查看女仆档案、提升技能、换装搭配"
        emoji="👗"
        right={
          <button onClick={() => navigate('/home')} className="btn-ghost text-sm">
            <ChevronLeft size={16} /> 返回主页
          </button>
        }
      />

      {/* 女仆选择 */}
      <div className="panel p-4">
        <div className="flex gap-2 flex-wrap">
          {ownedMaidIds.map(id => {
            const m = profiles[id];
            if (!m) return null;
            return (
              <button
                key={id}
                onClick={() => { setActiveMaid(id); setTab('stats'); }}
                className={`flex items-center gap-2 px-3 py-2 rounded-pill border-2 transition-all ${
                  activeMaidId === id ? 'bg-white border-sakura-300 shadow-soft' : 'bg-white/40 border-transparent hover:bg-white/70'
                }`}
              >
                <span className="w-7 h-7 rounded-full border-2 border-white" style={{ background: m.themeColor }} />
                <div className="text-left">
                  <p className="text-sm font-medium text-wood-600 leading-tight">{m.name}</p>
                  <p className="text-[10px] text-sakura-400">好感 {m.affection}</p>
                </div>
              </button>
            );
          })}
          {ownedMaidIds.length < 4 && (
            <button onClick={() => setTab('recruit')} className="btn-ghost text-sm">
              <Plus size={14} /> 招募
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* 立绘舞台 */}
        <div className="panel p-5 flex flex-col items-center justify-end relative overflow-hidden min-h-[400px]">
          {activeMaid && (
            <>
              <div
                className="absolute inset-0 opacity-40"
                style={{ background: `radial-gradient(circle at 50% 60%, ${activeMaid.themeColor} 0%, transparent 70%)` }}
              />
              <motion.div
                key={activeMaid.id + activeMaid.currentOutfit.dress + activeMaid.currentOutfit.hair}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative z-10 animate-floaty"
              >
                <MaidPortrait maid={activeMaid} size={280} expression="smile" />
              </motion.div>
              <div className="relative z-10 text-center mt-2">
                <h3 className="font-title font-black text-2xl" style={{ color: activeMaid.themeColor }}>{activeMaid.name}</h3>
                <p className="text-xs text-wood-500 font-num">{activeMaid.nameJp}</p>
                <p className="text-xs text-wood-400 mt-1 max-w-xs">{activeMaid.tagline}</p>
                <div className="flex justify-center gap-2 mt-2">
                  <span className="chip text-sakura-500"><Heart size={12} /> {activeMaid.affection}</span>
                  <span className="chip text-berry-500"><Sparkles size={12} /> Lv.{activeMaid.level}</span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* 详情面板 */}
        <div className="lg:col-span-2 panel p-5">
          {/* tab */}
          <div className="flex gap-2 mb-4">
            {([
              { id: 'stats', label: '属性技能' },
              { id: 'outfit', label: '换装搭配' },
              ...(ownedMaidIds.length < 4 ? [{ id: 'recruit' as TabId, label: '招募女仆' }] : []),
            ]).map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id as TabId)}
                className={`px-4 py-1.5 rounded-pill text-sm font-medium transition-all ${
                  tab === t.id ? 'bg-sakura-300 text-white shadow-soft' : 'bg-white/60 text-wood-500 hover:bg-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === 'stats' && activeMaid && (
            <div className="space-y-3">
              <p className="text-xs text-wood-500">消耗樱花币升级技能，影响营业结算加成</p>
              {(Object.keys(STAT_LABELS) as StatKey[]).map(key => {
                const val = activeMaid.skills[key];
                const base = activeMaid.baseStats[key];
                const cost = calcSkillCost(activeMaid, key);
                const canUpgrade = sakuraCoins >= cost;
                return (
                  <div key={key} className="panel-flat p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{STAT_EMOJIS[key]}</span>
                        <span className="font-medium text-wood-600">{STAT_LABELS[key]}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-num font-bold text-sakura-600">{val}</span>
                        <span className="text-[10px] text-wood-400">基础 {base}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 stat-bar h-2.5">
                        <div
                          className="h-full bg-gradient-to-r from-sakura-300 to-sakura-400 rounded-pill"
                          style={{ width: `${Math.min(100, val * 10)}%` }}
                        />
                      </div>
                      <button
                        onClick={() => handleUpgrade(key)}
                        disabled={!canUpgrade}
                        className="btn-pink text-xs py-1.5 px-3 disabled:opacity-40"
                      >
                        <Star size={12} /> 升级 ({cost}💎)
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'outfit' && activeMaid && (
            <div className="space-y-4">
              <p className="text-xs text-wood-500">点击部件即可换装。带价位的需先购买（消耗金币）</p>
              {(['dress', 'hair', 'accessory'] as OutfitSlot[]).map(slot => (
                <div key={slot}
                  onMouseEnter={() => setSlotHover(slot)}
                  onMouseLeave={() => setSlotHover(null)}>
                  <p className="font-title font-bold text-sakura-700 mb-2 text-sm">
                    {slot === 'dress' ? '服装' : slot === 'hair' ? '发型/头饰' : '配件'}
                    <span className="ml-2 text-xs text-wood-400 font-normal">
                      当前：{getOutfit(activeMaid.currentOutfit[slot])?.name || '—'}
                    </span>
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                    {getOutfitsBySlot(slot).map(item => {
                      const equipped = activeMaid.currentOutfit[slot] === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => handlePickOutfit(item.id, slot)}
                          className={`p-3 rounded-soft border-2 transition-all text-left ${
                            equipped
                              ? 'bg-white border-sakura-300 shadow-soft'
                              : 'bg-white/50 border-transparent hover:bg-white hover:-translate-y-0.5'
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <span className="w-5 h-5 rounded-full border-2 border-white shadow-soft" style={{ background: item.color }} />
                            <span className="text-xs font-medium text-wood-600 truncate">{item.name}</span>
                          </div>
                          <p className="text-[10px] text-wood-400 leading-tight line-clamp-2">{item.desc}</p>
                          <div className="flex justify-between items-center mt-1">
                            <span className={`text-[10px] ${item.rarity === 'epic' ? 'text-berry-500' : item.rarity === 'rare' ? 'text-honey-500' : 'text-wood-400'}`}>
                              {item.rarity === 'epic' ? '史诗' : item.rarity === 'rare' ? '稀有' : '普通'}
                            </span>
                            {item.cost > 0 ? (
                              <span className="text-[10px] text-honey-500 font-num flex items-center gap-0.5">
                                <Coins size={10} /> {item.cost}
                              </span>
                            ) : (
                              <span className="text-[10px] text-mint-500">免费</span>
                            )}
                          </div>
                          {equipped && <span className="text-[10px] text-sakura-500 font-bold">✓ 已装备</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
              {slotHover === null && (
                <p className="text-[11px] text-wood-400 italic">悬停分类查看可换装部件</p>
              )}
            </div>
          )}

          {tab === 'recruit' && (
            <div className="space-y-3">
              <p className="text-xs text-wood-500">招募新女仆加入你的咖啡厅（每位消耗 100 樱花币）</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {MAIDS.filter(m => !ownedMaidIds.includes(m.id)).map(m => (
                  <div key={m.id} className="panel-flat p-4 flex items-center gap-3">
                    <div className="w-14 h-14 rounded-chubby flex items-center justify-center" style={{ background: `${m.themeColor}33` }}>
                      <span className="text-2xl">🎀</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-title font-bold" style={{ color: m.themeColor }}>{m.name}</p>
                      <p className="text-[11px] text-wood-500 line-clamp-2">{m.tagline}</p>
                      <div className="flex gap-1 mt-1">
                        {Object.entries(m.baseStats).slice(0, 3).map(([k, v]) => (
                          <span key={k} className="text-[10px] chip py-0">
                            {STAT_EMOJIS[k as StatKey]}{v}
                          </span>
                        ))}
                      </div>
                    </div>
                    <button
                      onClick={() => handleRecruit(m.id)}
                      disabled={sakuraCoins < 100}
                      className="btn-pink text-xs py-2 px-3 disabled:opacity-40 flex-col"
                    >
                      <span className="flex items-center gap-1"><Lock size={10} /> 100💎</span>
                    </button>
                  </div>
                ))}
                {MAIDS.filter(m => !ownedMaidIds.includes(m.id)).length === 0 && (
                  <div className="col-span-full text-center py-6 text-wood-400">
                    <p className="text-3xl mb-2">🎉</p>
                    <p className="text-sm">已招募全部女仆！</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
