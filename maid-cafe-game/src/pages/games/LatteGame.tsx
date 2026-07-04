import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import PageHeader from '@/components/common/PageHeader';
import { ChevronLeft, Play, Trophy, Brush, Eraser } from 'lucide-react';
import { usePlayerStore } from '@/store/playerStore';
import { toast } from '@/components/common/Toast';

// 拉花绘画：在奶泡圆形画布上绘制路径，与目标图案相似度评分
// 目标图案用一系列点表示，玩家用鼠标拖拽绘制，比较两者像素重合度
const CANVAS_SIZE = 320;
const PATTERNS: { name: string; points: { x: number; y: number }[] }[] = [
  {
    name: '爱心',
    points: (() => {
      const arr: { x: number; y: number }[] = [];
      for (let t = 0; t <= Math.PI * 2; t += 0.1) {
        arr.push({
          x: 160 + 14 * (16 * Math.pow(Math.sin(t), 3)),
          y: 160 - 14 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)),
        });
      }
      return arr;
    })(),
  },
  {
    name: '樱花',
    points: (() => {
      const arr: { x: number; y: number }[] = [];
      for (let i = 0; i < 5; i += 1) {
        const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
        const cx = 160 + Math.cos(angle) * 30;
        const cy = 160 + Math.sin(angle) * 30;
        for (let t = 0; t < Math.PI * 2; t += 0.2) {
          arr.push({ x: cx + Math.cos(t) * 18, y: cy + Math.sin(t) * 18 });
        }
      }
      return arr;
    })(),
  },
  {
    name: '笑脸',
    points: (() => {
      const arr: { x: number; y: number }[] = [];
      // 两个眼睛
      for (let t = 0; t < Math.PI * 2; t += 0.2) {
        arr.push({ x: 130 + Math.cos(t) * 8, y: 140 + Math.sin(t) * 8 });
        arr.push({ x: 190 + Math.cos(t) * 8, y: 140 + Math.sin(t) * 8 });
      }
      // 嘴巴
      for (let t = Math.PI; t <= Math.PI * 2; t += 0.1) {
        arr.push({ x: 160 + Math.cos(t) * 30, y: 175 + Math.sin(t) * 30 });
      }
      return arr;
    })(),
  },
];

const GAME_DURATION = 40;

export default function LatteGame() {
  const navigate = useNavigate();
  const earnGold = usePlayerStore(s => s.earnGold);
  const [phase, setPhase] = useState<'intro' | 'playing' | 'end'>('intro');
  const [patternIdx, setPatternIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const drawnPointsRef = useRef<{ x: number; y: number }[]>([]);

  useEffect(() => {
    const v = localStorage.getItem('maidcafe.best.latte');
    if (v) setBest(Number(v));
  }, []);

  // 倒计时
  useEffect(() => {
    if (phase !== 'playing') return;
    if (timeLeft <= 0) {
      finish();
      return;
    }
    const t = setTimeout(() => setTimeLeft(v => v - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, timeLeft]);

  const start = () => {
    setPhase('playing');
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setPatternIdx(Math.floor(Math.random() * PATTERNS.length));
    drawnPointsRef.current = [];
    clearCanvas();
  };

  const clearCanvas = () => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    // 绘制奶泡底色
    ctx.fillStyle = '#FFF0E8';
    ctx.beginPath();
    ctx.arc(CANVAS_SIZE / 2, CANVAS_SIZE / 2, CANVAS_SIZE / 2 - 8, 0, Math.PI * 2);
    ctx.fill();
  };

  // 绘制目标提示
  useEffect(() => {
    if (phase !== 'playing') return;
    clearCanvas();
    // 半透明绘制目标图案
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const pattern = PATTERNS[patternIdx];
    ctx.strokeStyle = 'rgba(255, 183, 197, 0.4)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    pattern.points.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
    ctx.setLineDash([]);
    drawnPointsRef.current = [];
  }, [phase, patternIdx]);

  const getPos = (e: React.MouseEvent | React.TouchEvent) => {
    const c = canvasRef.current;
    if (!c) return { x: 0, y: 0 };
    const rect = c.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * CANVAS_SIZE,
      y: ((clientY - rect.top) / rect.height) * CANVAS_SIZE,
    };
  };

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    drawingRef.current = true;
    draw(e);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!drawingRef.current) return;
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const pos = getPos(e);
    drawnPointsRef.current.push(pos);
    ctx.strokeStyle = '#8B6239';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (drawnPointsRef.current.length >= 2) {
      const prev = drawnPointsRef.current[drawnPointsRef.current.length - 2];
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 2, 0, Math.PI * 2);
      ctx.fillStyle = '#8B6239';
      ctx.fill();
    }
  };

  const endDraw = () => {
    drawingRef.current = false;
  };

  const finish = () => {
    // 计算相似度
    const drawn = drawnPointsRef.current;
    const pattern = PATTERNS[patternIdx].points;
    if (drawn.length === 0) {
      setScore(0);
    } else {
      // 简化：将两者点云栅格化比较
      const grid = 16;
      const drawnGrid = new Set<string>();
      const patternGrid = new Set<string>();
      drawn.forEach(p => drawnGrid.add(`${Math.floor(p.x / (CANVAS_SIZE / grid))},${Math.floor(p.y / (CANVAS_SIZE / grid))}`));
      pattern.forEach(p => patternGrid.add(`${Math.floor(p.x / (CANVAS_SIZE / grid))},${Math.floor(p.y / (CANVAS_SIZE / grid))}`));
      let intersect = 0;
      drawnGrid.forEach(k => { if (patternGrid.has(k)) intersect += 1; });
      const union = drawnGrid.size + patternGrid.size - intersect;
      const similarity = union > 0 ? intersect / union : 0;
      const final = Math.round(similarity * 100);
      setScore(final);
      if (final > best) {
        localStorage.setItem('maidcafe.best.latte', String(final));
        setBest(final);
      }
      const reward = Math.round(60 + final * 1.5);
      earnGold(reward);
      toast('gold', `相似度 ${final}%，获得 ${reward} 金币！`);
    }
    setPhase('end');
  };

  const clearDrawing = () => {
    clearCanvas();
    // 重绘虚线目标
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const pattern = PATTERNS[patternIdx];
    ctx.strokeStyle = 'rgba(255, 183, 197, 0.4)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    pattern.points.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();
    ctx.setLineDash([]);
    drawnPointsRef.current = [];
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="拉花绘画"
        subtitle="沿着虚线图案在奶泡上绘制拉花"
        emoji="🎨"
        right={
          <button onClick={() => navigate('/games')} className="btn-ghost text-sm">
            <ChevronLeft size={16} /> 返回活动室
          </button>
        }
      />

      <div className="panel p-4 flex items-center justify-between flex-wrap gap-2">
        <div className="flex gap-3">
          <span className="chip text-sakura-500">目标：{PATTERNS[patternIdx].name}</span>
          <span className="chip text-berry-500">最佳 <span className="font-num font-bold">{best}%</span></span>
        </div>
        <span className="chip text-mint-500">⏱ {timeLeft}s</span>
      </div>

      <div className="panel p-6 flex flex-col items-center gap-4">
        {phase === 'intro' && (
          <div className="py-12 flex flex-col items-center gap-4">
            <div className="text-6xl animate-floaty">🎨</div>
            <h3 className="font-title font-black text-2xl text-sakura-700">拉花绘画</h3>
            <p className="text-sm text-wood-500 text-center max-w-md">
              在奶泡上沿虚线轨迹绘制拉花图案，<br/>越接近目标相似度越高！
            </p>
            <button onClick={start} className="btn-pink"><Play size={16} /> 开始</button>
          </div>
        )}

        {phase === 'playing' && (
          <>
            <p className="text-xs text-wood-500">用鼠标或手指拖拽绘制 · 完成后点击「完成评分」</p>
            <div className="relative">
              <canvas
                ref={canvasRef}
                width={CANVAS_SIZE}
                height={CANVAS_SIZE}
                onMouseDown={startDraw}
                onMouseMove={draw}
                onMouseUp={endDraw}
                onMouseLeave={endDraw}
                onTouchStart={startDraw}
                onTouchMove={draw}
                onTouchEnd={endDraw}
                className="rounded-full shadow-chubby border-8 border-white cursor-crosshair"
                style={{ background: '#FFF0E8', touchAction: 'none' }}
              />
            </div>
            <div className="flex gap-2">
              <button onClick={clearDrawing} className="btn-ghost"><Eraser size={14} /> 清空</button>
              <button onClick={finish} className="btn-pink"><Brush size={14} /> 完成评分</button>
            </div>
          </>
        )}

        {phase === 'end' && (
          <div className="py-12 flex flex-col items-center gap-4">
            <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-6xl">🏆</motion.div>
            <h3 className="font-title font-black text-3xl text-sakura-700">游戏结束</h3>
            <div className="text-center">
              <p className="text-sm text-wood-500">相似度</p>
              <p className="font-num font-black text-5xl text-honey-500">{score}%</p>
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
