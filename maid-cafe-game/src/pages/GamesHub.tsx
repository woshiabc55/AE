import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MINI_GAMES } from '@/data/minigames';
import PageHeader from '@/components/common/PageHeader';
import { ChevronLeft, Trophy, Play } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function GamesHubPage() {
  const navigate = useNavigate();
  const [bests, setBests] = useState<Record<string, number>>({});

  useEffect(() => {
    const obj: Record<string, number> = {};
    MINI_GAMES.forEach(g => {
      const v = localStorage.getItem(g.bestKey);
      obj[g.id] = v ? Number(v) : 0;
    });
    setBests(obj);
  }, []);

  const gameRoutes: Record<string, string> = {
    brew: '/games/brew',
    dessert: '/games/dessert',
    memory: '/games/memory',
    latte: '/games/latte',
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="活动室"
        subtitle="游玩迷你游戏赚取金币与好感度道具"
        emoji="🎮"
        right={
          <button onClick={() => navigate('/home')} className="btn-ghost text-sm">
            <ChevronLeft size={16} /> 返回主页
          </button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {MINI_GAMES.map((g, i) => (
          <motion.div
            key={g.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="panel p-5 relative overflow-hidden hover:shadow-chubby transition-all"
          >
            <div className="absolute -top-8 -right-8 text-9xl opacity-10">{g.emoji}</div>
            <div className="relative z-10">
              <div className="flex items-start justify-between mb-3">
                <div className="w-16 h-16 rounded-chubby bg-gradient-to-br from-sakura-200 to-sakura-300 flex items-center justify-center text-3xl shadow-soft">
                  {g.emoji}
                </div>
                {bests[g.id] > 0 && (
                  <div className="chip text-honey-500">
                    <Trophy size={12} /> 最佳 {bests[g.id]}
                  </div>
                )}
              </div>
              <h3 className="font-title font-black text-xl text-sakura-700 mb-1">{g.name}</h3>
              <p className="text-sm text-wood-500 mb-3">{g.desc}</p>
              <div className="flex items-center gap-2 mb-4">
                <span className="chip text-honey-500">⏱ {g.duration}s</span>
                <span className="chip text-sakura-500">基础奖励 {g.baseReward} 金币</span>
              </div>
              <button
                onClick={() => navigate(gameRoutes[g.id])}
                className="btn-pink w-full"
              >
                <Play size={16} /> 开始游戏
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
