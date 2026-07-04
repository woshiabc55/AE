import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import PageHeader from '@/components/common/PageHeader';
import { ChevronLeft, Play, Trophy } from 'lucide-react';
import { usePlayerStore } from '@/store/playerStore';
import { toast } from '@/components/common/Toast';

// 三消连线：8x8 网格，玩家拖拽相邻甜点交换，三个同款连成线消除
type Cell = { id: number; type: number };
const ROWS = 8;
const COLS = 8;
const TYPES = 6;
const TYPE_EMOJIS = ['🍰', '🧁', '🍪', '🍩', '🍫', '🥮'];

let cellId = 0;
function makeCell(): Cell {
  cellId += 1;
  return { id: cellId, type: Math.floor(Math.random() * TYPES) };
}

function makeGrid(): Cell[][] {
  return Array.from({ length: ROWS }, () => Array.from({ length: COLS }, makeCell));
}

function findMatches(grid: Cell[][]): Set<string> {
  const matched = new Set<string>();
  // 横向
  for (let r = 0; r < ROWS; r += 1) {
    let runStart = 0;
    for (let c = 1; c <= COLS; c += 1) {
      if (c === COLS || grid[r][c].type !== grid[r][runStart].type) {
        if (c - runStart >= 3) {
          for (let k = runStart; k < c; k += 1) matched.add(`${r}-${k}`);
        }
        runStart = c;
      }
    }
  }
  // 纵向
  for (let c = 0; c < COLS; c += 1) {
    let runStart = 0;
    for (let r = 1; r <= ROWS; r += 1) {
      if (r === ROWS || grid[r][c].type !== grid[runStart][c].type) {
        if (r - runStart >= 3) {
          for (let k = runStart; k < r; k += 1) matched.add(`${k}-${c}`);
        }
        runStart = r;
      }
    }
  }
  return matched;
}

function swap(grid: Cell[][], r1: number, c1: number, r2: number, c2: number): Cell[][] {
  const next = grid.map(row => [...row]);
  const tmp = next[r1][c1];
  next[r1][c1] = next[r2][c2];
  next[r2][c2] = tmp;
  return next;
}

function collapse(grid: Cell[][]): { grid: Cell[][]; cleared: number } {
  let cleared = 0;
  const next = grid.map(row => [...row]);
  // 标记被消除为 null
  const matched = findMatches(next);
  cleared = matched.size;
  matched.forEach(key => {
    const [r, c] = key.split('-').map(Number);
    next[r][c] = null as unknown as Cell;
  });
  // 下落
  for (let c = 0; c < COLS; c += 1) {
    let writeRow = ROWS - 1;
    for (let r = ROWS - 1; r >= 0; r -= 1) {
      if (next[r][c]) {
        if (writeRow !== r) {
          next[writeRow][c] = next[r][c];
          next[r][c] = null as unknown as Cell;
        }
        writeRow -= 1;
      }
    }
    // 顶部补新
    for (let r = writeRow; r >= 0; r -= 1) {
      next[r][c] = makeCell();
    }
  }
  return { grid: next, cleared };
}

const GAME_DURATION = 60;

export default function DessertGame() {
  const navigate = useNavigate();
  const earnGold = usePlayerStore(s => s.earnGold);
  const [grid, setGrid] = useState<Cell[][]>(makeGrid);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [phase, setPhase] = useState<'intro' | 'playing' | 'end'>('intro');
  const [best, setBest] = useState(0);
  const [selected, setSelected] = useState<{ r: number; c: number } | null>(null);
  const [combo, setCombo] = useState(0);

  useEffect(() => {
    const v = localStorage.getItem('maidcafe.best.dessert');
    if (v) setBest(Number(v));
  }, []);

  // 倒计时
  useEffect(() => {
    if (phase !== 'playing') return;
    if (timeLeft <= 0) {
      setPhase('end');
      if (score > best) {
        localStorage.setItem('maidcafe.best.dessert', String(score));
        setBest(score);
      }
      const reward = Math.round(80 + score * 1.5);
      earnGold(reward);
      toast('gold', `获得 ${reward} 金币！`);
      return;
    }
    const t = setTimeout(() => setTimeLeft(v => v - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, timeLeft, score, best, earnGold]);

  // 自动消除连锁
  const resolve = useCallback((g: Cell[][], comboLevel: number) => {
    const matched = findMatches(g);
    if (matched.size === 0) {
      setCombo(0);
      return;
    }
    setScore(s => s + matched.size * 10 * comboLevel);
    setCombo(comboLevel);
    setTimeout(() => {
      const { grid: next } = collapse(g);
      setGrid(next);
      setTimeout(() => resolve(next, comboLevel + 1), 250);
    }, 200);
  }, []);

  const trySwap = (r1: number, c1: number, r2: number, c2: number) => {
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) return;
    const next = swap(grid, r1, c1, r2, c2);
    const matched = findMatches(next);
    if (matched.size === 0) {
      // 不合法，回退（短暂动画后换回）
      setGrid(next);
      setTimeout(() => setGrid(grid), 200);
      return;
    }
    setGrid(next);
    resolve(next, 1);
  };

  const onCellClick = (r: number, c: number) => {
    if (!selected) {
      setSelected({ r, c });
      return;
    }
    if (selected.r === r && selected.c === c) {
      setSelected(null);
      return;
    }
    trySwap(selected.r, selected.c, r, c);
    setSelected(null);
  };

  const start = () => {
    setGrid(makeGrid());
    setScore(0);
    setCombo(0);
    setTimeLeft(GAME_DURATION);
    setSelected(null);
    setPhase('playing');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="甜点连线"
        subtitle="交换相邻甜点，三个同款连成线即可消除"
        emoji="🍰"
        right={
          <button onClick={() => navigate('/games')} className="btn-ghost text-sm">
            <ChevronLeft size={16} /> 返回活动室
          </button>
        }
      />

      <div className="panel p-4 flex items-center justify-between flex-wrap gap-2">
        <div className="flex gap-3">
          <span className="chip text-sakura-500">得分 <span className="font-num font-bold">{score}</span></span>
          <span className="chip text-honey-500">连击 <span className="font-num font-bold">{combo}x</span></span>
          <span className="chip text-berry-500">最佳 <span className="font-num font-bold">{best}</span></span>
        </div>
        <span className="chip text-mint-500">⏱ {timeLeft}s</span>
      </div>

      <div className="panel p-4 relative">
        {phase === 'intro' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 z-10 bg-white/80 backdrop-blur rounded-chubby">
            <div className="text-6xl animate-floaty">🍰</div>
            <h3 className="font-title font-black text-2xl text-sakura-700">甜点连线</h3>
            <p className="text-sm text-wood-500 text-center max-w-md">点击一个甜点，再点击相邻甜点交换位置<br/>三个或以上同款甜点连成线即可消除得分</p>
            <button onClick={start} className="btn-pink"><Play size={16} /> 开始</button>
          </div>
        )}

        {phase === 'end' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 z-10 bg-white/80 backdrop-blur rounded-chubby">
            <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-6xl">🏆</motion.div>
            <h3 className="font-title font-black text-3xl text-sakura-700">游戏结束</h3>
            <p className="font-num font-black text-4xl text-honey-500">{score}</p>
            {score >= best && score > 0 && <p className="text-xs text-mint-500 flex items-center gap-1"><Trophy size={12} /> 新纪录！</p>}
            <div className="flex gap-2">
              <button onClick={start} className="btn-pink"><Play size={16} /> 再来一次</button>
              <button onClick={() => navigate('/games')} className="btn-ghost">返回</button>
            </div>
          </div>
        )}

        <div className="grid gap-1 max-w-md mx-auto" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}>
          {grid.map((row, r) => row.map((cell, c) => {
            const isSel = selected?.r === r && selected?.c === c;
            return (
              <button
                key={cell.id}
                onClick={() => onCellClick(r, c)}
                className={`aspect-square rounded-soft flex items-center justify-center text-2xl transition-all ${
                  isSel ? 'bg-sakura-200 scale-110 shadow-soft' : 'bg-white/60 hover:bg-white'
                }`}
              >
                <AnimatePresence mode="popLayout">
                  <motion.span
                    key={cell.id}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    {TYPE_EMOJIS[cell.type]}
                  </motion.span>
                </AnimatePresence>
              </button>
            );
          }))}
        </div>
      </div>
    </div>
  );
}
