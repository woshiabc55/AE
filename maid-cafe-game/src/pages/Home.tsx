import { motion } from 'framer-motion';
import { usePlayerStore, calcAmbience } from '@/store/playerStore';
import { useServiceStore } from '@/store/serviceStore';
import MaidPortrait from '@/components/common/MaidPortrait';
import PageHeader from '@/components/common/PageHeader';
import { Link } from 'react-router-dom';
import { UtensilsCrossed, Shirt, MessageCircleHeart, Gamepad2, Store, ChevronRight, Sparkles } from 'lucide-react';
import { toast } from '@/components/common/Toast';
import { useEffect } from 'react';

const slotGreeting = {
  morning: '早安，店长～新的一天开始啦！',
  noon: '午安，店长～客流高峰要来了哦！',
  evening: '晚安，店长～夜间的客人更喜欢甜点呢',
};

export default function HomePage() {
  const { profiles, activeMaidId, ownedMaidIds, ownedDecorationIds, day, timeSlot, reputation, totalServed } = usePlayerStore();
  const activeMaid = activeMaidId ? profiles[activeMaidId] : null;
  const ambience = calcAmbience(ownedDecorationIds);
  const queue = useServiceStore(s => s.queue);
  const generateBatch = useServiceStore(s => s.generateBatch);

  // 进入主页时若无队列，自动生成一批待接客顾客
  useEffect(() => {
    if (queue.length === 0) {
      generateBatch(3 + Math.floor(Math.random() * 2));
    }
  }, [queue.length, generateBatch]);

  const quickLinks = [
    { to: '/service', label: '开始接客', desc: '接待等待中的顾客', emoji: '🍽️', icon: UtensilsCrossed, color: 'from-honey-300 to-honey-400' },
    { to: '/dressing', label: '更衣室', desc: '换装与培养女仆', emoji: '👗', icon: Shirt, color: 'from-berry-300 to-berry-400' },
    { to: '/lounge', label: '休息室', desc: '与女仆对话推进剧情', emoji: '💗', icon: MessageCircleHeart, color: 'from-sakura-300 to-sakura-400' },
    { to: '/games', label: '活动室', desc: '游玩迷你游戏赚取金币', emoji: '🎮', icon: Gamepad2, color: 'from-mint-300 to-mint-400' },
    { to: '/shop', label: '店铺升级', desc: '装饰与菜谱解锁', emoji: '🏪', icon: Store, color: 'from-wood-300 to-wood-400' },
  ];

  function handleRecruitHint() {
    toast('error', '需要 100 樱花币才能招募新女仆哦～');
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title={`第 ${day} 天 · ${slotGreeting[timeSlot]}`}
        subtitle="欢迎回到樱见女仆咖啡厅"
        emoji="🌸"
        right={
          <div className="chip text-berry-500">
            <Sparkles size={14} />
            <span>店铺氛围 {ambience}</span>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* 主舞台：店铺全景 */}
        <div className="lg:col-span-2 panel p-5 relative overflow-hidden">
          <CafeScene ambience={ambience} maidColor={activeMaid?.themeColor} />
          {activeMaid && (
            <div className="absolute bottom-2 right-2 sm:right-6 z-10">
              <div className="animate-floaty">
                <MaidPortrait maid={activeMaid} size={180} expression="smile" />
              </div>
              <div className="text-center -mt-4">
                <span className="chip bg-white shadow-soft">
                  <span className="font-title font-bold text-sakura-700">{activeMaid.name}</span>
                  <span className="text-xs text-wood-500">值班中</span>
                </span>
              </div>
            </div>
          )}
        </div>

        {/* 右侧统计 */}
        <div className="space-y-4">
          <div className="panel p-5">
            <h3 className="font-title font-bold text-sakura-700 mb-3">今日数据</h3>
            <div className="space-y-3">
              <StatRow label="店铺好评度" value={`${reputation}/100`} pct={reputation} color="bg-sakura-400" />
              <StatRow label="店铺氛围值" value={`${ambience}`} pct={Math.min(100, ambience * 2)} color="bg-mint-400" />
              <StatRow label="累计接待" value={`${totalServed} 位`} pct={Math.min(100, totalServed * 2)} color="bg-honey-400" />
              <StatRow label="已招募女仆" value={`${ownedMaidIds.length}/4`} pct={ownedMaidIds.length * 25} color="bg-berry-400" />
            </div>
          </div>

          {ownedMaidIds.length < 4 && (
            <button
              onClick={handleRecruitHint}
              className="panel p-4 w-full text-left hover:bg-white transition-all hover:-translate-y-0.5"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-soft bg-berry-300 flex items-center justify-center text-white text-lg">+</div>
                <div className="flex-1">
                  <p className="font-title font-bold text-berry-500">招募新女仆</p>
                  <p className="text-xs text-wood-500">消耗 100 樱花币扩充阵容</p>
                </div>
                <ChevronRight size={16} className="text-wood-400" />
              </div>
            </button>
          )}
        </div>
      </div>

      {/* 顾客队列 */}
      <div className="panel p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-title font-bold text-sakura-700 flex items-center gap-2">
            <span className="text-xl">👥</span> 等待接待的顾客
            <span className="chip ml-2">{queue.length}</span>
          </h3>
          <Link to="/service" className="btn-pink text-sm">
            前往接客 <ChevronRight size={16} />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {queue.slice(0, 5).map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="panel-flat p-3 text-center hover:bg-white hover:-translate-y-0.5 transition-all"
            >
              <div className="text-3xl mb-1">{c.avatar}</div>
              <p className="text-sm font-medium text-wood-600 truncate">{c.name}</p>
              <p className="text-xs text-sakura-400 mt-1">耐心 {c.patience}s</p>
            </motion.div>
          ))}
          {queue.length === 0 && (
            <div className="col-span-full text-center py-6 text-wood-400">
              <p className="text-3xl mb-2">☕</p>
              <p className="text-sm">暂无顾客，可以休息一下～</p>
            </div>
          )}
        </div>
      </div>

      {/* 快捷入口 */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {quickLinks.map((q, i) => {
          const Icon = q.icon;
          return (
            <motion.div
              key={q.to}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.05 * i }}
            >
              <Link
                to={q.to}
                className="panel p-4 flex flex-col gap-2 hover:-translate-y-1 transition-all hover:shadow-chubby group relative"
              >
                <div className={`w-12 h-12 rounded-chubby bg-gradient-to-br ${q.color} flex items-center justify-center text-white shadow-soft group-hover:animate-floaty`}>
                  <Icon size={22} />
                </div>
                <div>
                  <p className="font-title font-bold text-sakura-700 text-sm">{q.label}</p>
                  <p className="text-[11px] text-wood-500 leading-tight mt-0.5">{q.desc}</p>
                </div>
                <div className="text-xl absolute top-3 right-3 opacity-50">{q.emoji}</div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

function StatRow({ label, value, pct, color }: { label: string; value: string; pct: number; color: string }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-wood-500">{label}</span>
        <span className="font-num font-bold text-wood-600">{value}</span>
      </div>
      <div className="stat-bar">
        <motion.div
          className={`h-full ${color} rounded-pill`}
          initial={{ width: 0 }}
          animate={{ width: `${Math.max(2, Math.min(100, pct))}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}

// 等距咖啡馆场景背景
function CafeScene({ ambience, maidColor }: { ambience: number; maidColor?: string }) {
  const accent = maidColor || '#FFB7C5';
  return (
    <div className="relative h-64 sm:h-80 rounded-chubby overflow-hidden">
      {/* 天空背景 */}
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(180deg, #FFE4EC 0%, #FFF5F7 50%, #FBE4D6 100%)`,
        }}
      />
      {/* 远处樱花树 */}
      <div className="absolute top-4 left-4 sm:left-10">
        <div className="w-24 h-24 sm:w-32 sm:h-32 relative">
          <div className="absolute inset-0 rounded-full" style={{ background: `radial-gradient(circle, ${accent} 0%, ${accent}88 60%, transparent 100%)` }} />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3 h-12 bg-wood-500 rounded-full" />
        </div>
      </div>
      <div className="absolute top-8 right-8 sm:right-16">
        <div className="w-20 h-20 sm:w-28 sm:h-28 relative opacity-80">
          <div className="absolute inset-0 rounded-full" style={{ background: `radial-gradient(circle, ${accent}aa 0%, ${accent}55 60%, transparent 100%)` }} />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-2.5 h-10 bg-wood-500 rounded-full" />
        </div>
      </div>

      {/* 远景小山 */}
      <svg className="absolute bottom-1/3 left-0 w-full" viewBox="0 0 600 80" preserveAspectRatio="none" style={{ height: 60 }}>
        <path d="M0 80 Q150 20 300 50 T600 40 L600 80 Z" fill="#E0CFE0" opacity="0.5" />
        <path d="M0 80 Q200 40 400 60 T600 50 L600 80 Z" fill="#C8A2C8" opacity="0.4" />
      </svg>

      {/* 咖啡馆建筑 */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 max-w-md">
        <div className="relative">
          {/* 屋顶 */}
          <div className="absolute -top-8 left-0 right-0 h-10 bg-sakura-400 rounded-t-chubby"
               style={{ clipPath: 'polygon(0 100%, 50% 0, 100% 100%)' }} />
          {/* 主体 */}
          <div className="h-32 bg-gradient-to-b from-cream-100 to-cream-200 rounded-chubby border-4 border-white shadow-soft relative overflow-hidden">
            {/* 窗户 */}
            <div className="absolute top-4 left-4 w-12 h-12 bg-mint-300 rounded-soft border-2 border-white flex items-center justify-center text-lg">
              🪟
            </div>
            <div className="absolute top-4 right-4 w-12 h-12 bg-mint-300 rounded-soft border-2 border-white flex items-center justify-center text-lg">
              🪟
            </div>
            {/* 招牌 */}
            <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-white/90 px-3 py-1 rounded-pill text-xs font-title font-bold text-sakura-600 shadow-soft whitespace-nowrap">
              🌸 樱见咖啡厅
            </div>
            {/* 门 */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-16 bg-wood-400 rounded-t-soft border-2 border-white flex items-center justify-center text-2xl">
              🚪
            </div>
            {/* 氛围装饰：根据氛围值显示不同物件 */}
            {ambience > 20 && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 text-xl">🏮</div>
            )}
            {ambience > 50 && (
              <div className="absolute bottom-2 right-2 text-lg">🎹</div>
            )}
            {ambience > 80 && (
              <div className="absolute bottom-2 left-2 text-lg">🔥</div>
            )}
          </div>
          {/* 蒸汽 */}
          <div className="absolute -top-2 left-8 text-2xl animate-steamRise" style={{ animationDelay: '0s' }}>·</div>
          <div className="absolute -top-2 right-12 text-2xl animate-steamRise" style={{ animationDelay: '0.6s' }}>·</div>
        </div>
      </div>

      {/* 飘落樱花点缀 */}
      <div className="absolute top-2 left-1/3 text-pink-300 animate-floaty text-xl">🌸</div>
      <div className="absolute top-12 right-1/3 text-pink-300 animate-floaty text-sm" style={{ animationDelay: '1s' }}>🌸</div>
    </div>
  );
}
