// src/ui/pages/BattlePage.tsx
import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { usePlayerStore } from '../../store/playerStore';
import { useUIStore } from '../../store/uiStore';
import { Scene } from '../../renderer/Scene';
import { HUD } from '../hud/HUD';
import { DamageOverlay } from '../hud/DamageOverlay';

export function BattlePage() {
  const selected = usePlayerStore(s => s.selectedVehicle);
  const start = useGameStore(s => s.start);
  const stop = useGameStore(s => s.stop);
  const reset = useGameStore(s => s.reset);
  const state = useGameStore(s => s.state);
  const goto = useUIStore(s => s.goto);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [paused, setPaused] = useState(false);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    // 等待 canvas 元素准备好
    const timer = setTimeout(() => {
      if (canvasRef.current) {
        start(selected, canvasRef.current);
      }
    }, 100);
    return () => {
      clearTimeout(timer);
      reset();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 战斗结束跳转结算
  useEffect(() => {
    if (state && state.status !== 'running') {
      setTimeout(() => goto('results'), 1500);
    }
  }, [state?.status]);

  // ESC 暂停
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        setPaused(p => !p);
        if (document.pointerLockElement) document.exitPointerLock();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const player = state?.vehicles.find(v => v.id === state.playerVehicleId);
  const playerDead = player && !player.isAlive;

  return (
    <div className="w-screen h-screen relative bg-steel-900 overflow-hidden">
      {/* 3D 场景 */}
      <div className="absolute inset-0">
        <Scene canvasRef={(el) => { if (el) canvasRef.current = el; }} />
      </div>

      {/* HUD */}
      {state && player && !paused && <HUD state={state} />}

      {/* 损伤透视 */}
      {state && <DamageOverlay state={state} />}

      {/* 暂停菜单 */}
      {paused && (
        <div className="absolute inset-0 bg-steel-900/80 flex items-center justify-center z-50">
          <div className="panel p-6 w-80">
            <div className="text-stencil text-2xl text-brass-light mb-4 text-center">暂停</div>
            <div className="flex flex-col gap-2">
              <button
                className="btn-mil primary"
                onClick={() => setPaused(false)}
              >
                继续战斗
              </button>
              <button
                className="btn-mil danger"
                onClick={() => {
                  stop();
                  reset();
                  goto('hangar');
                }}
              >
                撤离战场
              </button>
            </div>
            <div className="mt-4 text-mono text-xs text-ash border-t border-steel-500/30 pt-3">
              <div>WASD - 移动</div>
              <div>鼠标 - 瞄准</div>
              <div>左键 - 主炮</div>
              <div>右键 - 机枪</div>
              <div>1-4 - 切换弹种</div>
              <div>C - 切换视角</div>
              <div>ESC - 暂停</div>
            </div>
          </div>
        </div>
      )}

      {/* 玩家死亡提示 */}
      {playerDead && !paused && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-stencil text-6xl text-warn blink" style={{ textShadow: '0 0 30px rgba(196,69,69,0.6)' }}>
            载具被摧毁
          </div>
        </div>
      )}

      {/* 战斗开始提示 */}
      {state && state.time < 3 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-stencil text-7xl text-brass-light" style={{ textShadow: '0 0 30px rgba(196,179,112,0.8)' }}>
            战斗开始
          </div>
        </div>
      )}
    </div>
  );
}
