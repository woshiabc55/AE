// src/ui/pages/Results.tsx
import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { usePlayerStore } from '../../store/playerStore';
import { useUIStore } from '../../store/uiStore';
import { VEHICLES_DB } from '../../data/vehicles';
import { calcMatchRewards } from '@engine/progression';

export function Results() {
  const state = useGameStore(s => s.state);
  const reset = useGameStore(s => s.reset);
  const { selectedVehicle, applyMatchRewards, save } = usePlayerStore();
  const goto = useUIStore(s => s.goto);
  const [rewardsApplied, setRewardsApplied] = useState(false);

  useEffect(() => {
    if (!state || rewardsApplied) return;
    const player = state.vehicles.find(v => v.id === state.playerVehicleId);
    const def = VEHICLES_DB[selectedVehicle];
    const win = state.status === 'red_win';
    const draw = state.status === 'draw';
    applyMatchRewards(state.stats, win, draw, def.br);
    save();
    setRewardsApplied(true);
  }, [state, rewardsApplied]);

  if (!state) {
    return (
      <div className="w-screen h-screen flex items-center justify-center">
        <button className="btn-mil" onClick={() => goto('hangar')}>返回车库</button>
      </div>
    );
  }

  const player = state.vehicles.find(v => v.id === state.playerVehicleId);
  const def = VEHICLES_DB[selectedVehicle];
  const win = state.status === 'red_win';
  const draw = state.status === 'draw';
  const result = calcMatchRewards(state.stats, win, draw, def.br);
  const playerAlive = player?.isAlive;

  return (
    <div className="w-screen h-screen flex items-center justify-center bg-steel-900 grid-bg overflow-hidden">
      <div className="absolute inset-0 scanline pointer-events-none" />
      <div className="relative panel p-8 w-[640px]">
        {/* 标题 */}
        <div className="text-center mb-6">
          <div
            className={`text-stencil text-5xl tracking-widest ${
              win ? 'text-military' : draw ? 'text-caution' : 'text-warn'
            }`}
            style={{ textShadow: `0 0 30px ${win ? 'rgba(124,192,67,0.5)' : draw ? 'rgba(214,166,54,0.5)' : 'rgba(196,69,69,0.5)'}` }}
          >
            {win ? '胜利' : draw ? '平局' : '失败'}
          </div>
          <div className="text-mono text-xs text-ash tracking-[0.4em] mt-2">
            {win ? 'VICTORY' : draw ? 'DRAW' : 'DEFEAT'}
          </div>
        </div>

        {/* 战绩 */}
        <div className="grid grid-cols-3 gap-2 mb-6">
          <Stat label="击杀" value={state.stats.kills} color="text-warn" />
          <Stat label="命中" value={state.stats.hits} color="text-brass-light" />
          <Stat label="损伤" value={Math.floor(state.stats.damageDealt)} color="text-caution" />
        </div>

        {/* 详情 */}
        <div className="border border-steel-500/30 p-3 mb-4 text-mono text-sm">
          <div className="text-xs text-ash uppercase mb-2">战斗详情</div>
          <div className="grid grid-cols-2 gap-2">
            <Row label="载具存活" value={playerAlive ? '是' : '否'} color={playerAlive ? 'text-military' : 'text-warn'} />
            <Row label="击杀贡献" value={`${state.stats.kills} 杀`} />
            <Row label="总损伤" value={`${Math.floor(state.stats.damageDealt)} HP`} />
            <Row label="战斗时长" value={`${Math.floor(state.time / 60)}:${String(Math.floor(state.time % 60)).padStart(2, '0')}`} />
          </div>
        </div>

        {/* 奖励 */}
        <div className="border border-brass/40 p-3 mb-6 bg-brass/5">
          <div className="text-xs text-brass-light uppercase mb-2">奖励 / REWARDS</div>
          <div className="grid grid-cols-2 gap-2 text-mono">
            <Row label="研发点 RP" value={`+${result.rewards.rp.toLocaleString()}`} color="text-brass-light" />
            <Row label="银鹰 SL" value={`+${result.rewards.sl.toLocaleString()}`} color="text-brass-light" />
            <Row label="维修费" value={`-${result.repairCost.toLocaleString()}`} color="text-warn" />
            <Row label="净收益" value={`${(result.rewards.sl).toLocaleString()}`} color="text-military" />
          </div>
        </div>

        {/* 按钮 */}
        <div className="flex gap-2 justify-center">
          <button
            className="btn-mil primary px-8"
            onClick={() => {
              reset();
              goto('battle');
              setTimeout(() => goto('battle'), 50);
              window.location.reload();
            }}
          >
            再战一局
          </button>
          <button
            className="btn-mil px-8"
            onClick={() => {
              reset();
              goto('hangar');
            }}
          >
            返回车库
          </button>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="border border-steel-500/30 p-3 text-center">
      <div className={`text-stencil text-3xl ${color}`}>{value}</div>
      <div className="text-xs text-ash uppercase mt-1">{label}</div>
    </div>
  );
}

function Row({ label, value, color = 'text-bone' }: { label: string; value: string; color?: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-ash">{label}</span>
      <span className={color}>{value}</span>
    </div>
  );
}
