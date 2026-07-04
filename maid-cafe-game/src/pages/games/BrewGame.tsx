import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import PageHeader from '@/components/common/PageHeader';
import { ChevronLeft, Play, Trophy } from 'lucide-react';
import { usePlayerStore } from '@/store/playerStore';
import { toast } from '@/components/common/Toast';

// 节奏点击：屏幕上随机出现圆形节拍点，玩家需在其收缩到中心时点击
interface Beat {
  id: number;
  x: number; // 百分比
  y: number;
  bornAt: number;
  window: number; // 收缩时长 ms
  hit: boolean;
  missed: boolean;
}

const GAME_DURATION = 30; // 秒

export default function BrewGame() {
  const navigate = useNavigate();
  const earnGold = usePlayerStore(s => s.earnGold);
  const [phase, setPhase] = useState<'intro' | 'playing' | 'end'>('intro');
  const [beats, setBeats] = useState<Beat[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [best, setBest] = useState(0);
  const counter = useRef(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const v = localStorage.getItem('maidcafe.best.brew');
    if (v) setBest(Number(v));
  }, []);

  const spawnBeat = useCallback(() => {
    counter.current += 1;
    const id = counter.current;
    const beat: Beat = {
      id,
      x: 15 + Math.random() * 70,
      y: 20 + Math.random() * 60,
      bornAt: Date.now(),
      window: 1100,
      hit: false,
      missed: false,
    };
    setBeats(prev => [...prev, beat]);
    setTimeout(() => {
      setBeats(prev => prev.map(b => b.id === id && !b.hit ? { ...b, missed: true } : b));
      setCombo(0);
    }, beat.window + 100);
  }, []);

  // 主循环：每 800ms 生成一个节拍
  useEffect(() => {
    if (phase !== 'playing') return;
    const spawn = setInterval(spawnBeat, 850);
    return () => clearInterval(spawn);
  }, [phase, spawnBeat]);

  // 倒计时
  useEffect(() => {
    if (phase !== 'playing') return;
    if (timeLeft <= 0) {
      setPhase('end');
      const finalScore = score;
      if (finalScore > best) {
        localStorage.setItem('maidcafe.best.brew', String(finalScore));
        setBest(finalScore);
      }
      const reward = Math.round(50 + finalScore * 2);
      earnGold(reward);
      toast('gold', `获得 ${reward} 金币！`);
      return;
    }
    const t = setTimeout(() => setTimeLeft(v => v - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, timeLeft, score, best, earnGold]);

  const hit = (b: Beat) => {
    if (b.hit || b.missed) return;
    const elapsed = Date.now() - b.bornAt;
    const perfect = Math.abs(elapsed - b.window * 0.85) < 200;
    const gain = perfect ? 20 : 10;
    setScore(s => s + gain + combo);
    setCombo(c => c + 1);
    setBeats(prev => prev.map(x => x.id === b.id ? { ...x, hit: true } : x));
    setTimeout(() => {
      setBeats(prev => prev.filter(x => x.id !== b.id));
    }, 300);
  };

  const start = () => {
    setPhase('playing');
    setScore(0);
    setCombo(0);
    setTimeLeft(GAME_DURATION);
    setBeats([]);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="樱花拉花节奏"
        subtitle="点击收缩到中心的节拍圆圈，越精准分数越高"
        emoji="☕"
        right={
          <button onClick={() => navigate('/games')} className="btn-ghost text-sm">
            <ChevronLeft size={16} /> 返回活动室
          </button>
        }
      />

      <div className="panel p-4 flex items-center justify-between flex-wrap gap-2">
        <div className="flex gap-3">
          <span className="chip text-sakura-500">得分 <span className="font-num font-bold">{score}</span></span>
          <span className="chip text-honey-500">连击 <span className="font-num font-bold">{combo}</span></span>
          <span className="chip text-berry-500">最佳 <span className="font-num font-bold">{best}</span></span>
        </div>
        <span className="chip text-mint-500">⏱ {timeLeft}s</span>
      </div>

      <div className="panel p-0 relative overflow-hidden" style={{ height: '60vh', minHeight: 420 }}>
        {/* 背景咖啡杯 */}
        <div className="absolute inset-0 flex items-center justify-center text-[20rem] opacity-5">☕</div>
        <div className="absolute inset-0" style={{ background: 'radial-gradient(circle at 50% 50%, #FFE4EC 0%, transparent 70%)' }} />

        {phase === 'intro' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 z-10">
            <div className="text-6xl animate-floaty">☕</div>
            <h3 className="font-title font-black text-2xl text-sakura-700">樱花拉花节奏</h3>
            <p className="text-sm text-wood-500 text-center max-w-md">粉色圆圈会逐渐收缩，<br/>在它接近中心圆点时点击获得完美评分！</p>
            <button onClick={start} className="btn-pink"><Play size={16} /> 开始</button>
          </div>
        )}

        {phase === 'playing' && (
          <div className="absolute inset-0">
            {/* 中心目标圆 */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full border-4 border-sakura-300 bg-white/50" />
            {beats.map(b => {
              const elapsed = Date.now() - b.bornAt;
              const progress = Math.min(1, elapsed / b.window);
              const size = 80 - progress * 60;
              return (
                <button
                  key={b.id}
                  onClick={() => hit(b)}
                  className="absolute rounded-full border-4 transition-all"
                  style={{
                    left: `${b.x}%`,
                    top: `${b.y}%`,
                    width: `${size}px`,
                    height: `${size}px`,
                    transform: 'translate(-50%, -50%)',
                    borderColor: b.hit ? '#B5E6D8' : b.missed ? '#C03A5F' : '#FF8FA8',
                    background: b.hit ? 'rgba(181,230,216,0.4)' : b.missed ? 'rgba(192,58,95,0.3)' : 'rgba(255,143,168,0.25)',
                    opacity: b.hit ? 0 : b.missed ? 0.5 : 1,
                  }}
                />
              );
            })}
          </div>
        )}

        {phase === 'end' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 z-10">
            <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-6xl">🏆</motion.div>
            <h3 className="font-title font-black text-3xl text-sakura-700">游戏结束</h3>
            <div className="text-center">
              <p className="text-sm text-wood-500">最终得分</p>
              <p className="font-num font-black text-4xl text-honey-500">{score}</p>
              {score >= best && score > 0 && <p className="text-xs text-mint-500 flex items-center justify-center gap-1"><Trophy size={12} /> 新纪录！</p>}
            </div>
            <div className="flex gap-2">
              <button onClick={start} className="btn-pink"><Play size={16} /> 再来一次</button>
              <button onClick={() => navigate('/games')} className="btn-ghost">返回</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
