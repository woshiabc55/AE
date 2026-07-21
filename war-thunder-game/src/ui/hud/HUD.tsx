// src/ui/hud/HUD.tsx
import { MatchState } from '@engine/types';
import { VEHICLES_DB } from '../../data/vehicles';
import { AMMO_DB } from '../../data/ammo';
import { useGameStore } from '../../store/gameStore';

interface Props {
  state: MatchState;
}

export function HUD({ state }: Props) {
  const player = state.vehicles.find(v => v.id === state.playerVehicleId);
  const toggleCamera = useGameStore(s => s.toggleCamera);
  if (!player) return null;
  const def = VEHICLES_DB[player.defId];
  const mainWeapon = def.weapons.find(w => w.type === 'cannon');
  const ws = mainWeapon ? player.weapons[mainWeapon.id] : null;
  const ammo = ws ? AMMO_DB[ws.ammoType] : null;
  const hpRatio = player.hp / player.maxHp;
  const timeLeft = Math.max(0, state.timeLimit - state.time);

  // 最近事件
  const recentEvents = state.events.slice(-5).reverse();

  return (
    <div className="absolute inset-0 pointer-events-none text-mono">
      {/* 顶部计分条 */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 flex gap-4 items-center panel px-4 py-1.5">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-warn" />
          <span className="text-bone">{state.score.red.toFixed(0)}</span>
        </div>
        <div className="text-ash text-xs">|</div>
        <div className="text-brass-light tracking-widest">
          {Math.floor(timeLeft / 60)}:{String(Math.floor(timeLeft % 60)).padStart(2, '0')}
        </div>
        <div className="text-ash text-xs">|</div>
        <div className="flex items-center gap-2">
          <span className="text-bone">{state.score.blue.toFixed(0)}</span>
          <div className="w-3 h-3 bg-blue-500" />
        </div>
      </div>

      {/* 据点状态 */}
      <div className="absolute top-3 right-3 flex gap-2">
        {state.capturePoints.map(cp => (
          <div
            key={cp.id}
            className={`panel px-2 py-1 text-xs ${
              cp.owner === 'red' ? 'border-warn text-warn' :
              cp.owner === 'blue' ? 'border-blue-500 text-blue-400' : 'text-ash'
            }`}
          >
            <div className="text-center font-bold">{cp.id}</div>
            {cp.progress > 0 && (
              <div className="w-8 h-0.5 bg-steel-600 mt-0.5">
                <div
                  className={`h-full ${cp.capturing === 'red' ? 'bg-warn' : 'bg-blue-500'}`}
                  style={{ width: `${cp.progress * 100}%` }}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* 小地图 */}
      <div className="absolute top-16 right-3 panel p-2">
        <div className="relative w-44 h-44 border border-steel-500/30 bg-steel-800 overflow-hidden">
          {/* 据点 */}
          {state.capturePoints.map(cp => (
            <div
              key={cp.id}
              className={`absolute w-3 h-3 -translate-x-1/2 -translate-y-1/2 border ${
                cp.owner === 'red' ? 'bg-warn border-warn' :
                cp.owner === 'blue' ? 'bg-blue-500 border-blue-500' : 'border-ash'
              }`}
              style={{
                left: `${((cp.position.x + 400) / 800) * 100}%`,
                top: `${((cp.position.z + 400) / 800) * 100}%`,
              }}
            />
          ))}
          {/* 载具点 */}
          {state.vehicles.filter(v => v.isAlive).map(v => {
            const isPlayer = v.id === state.playerVehicleId;
            return (
              <div
                key={v.id}
                className={`absolute w-1.5 h-1.5 rounded-full -translate-x-1/2 -translate-y-1/2 ${
                  isPlayer ? 'bg-military' :
                  v.team === 'red' ? 'bg-warn' : 'bg-blue-500'
                }`}
                style={{
                  left: `${((v.position.x + 400) / 800) * 100}%`,
                  top: `${((v.position.z + 400) / 800) * 100}%`,
                }}
              />
            );
          })}
          {/* 视野扇形（玩家） */}
          {player.isAlive && (
            <div
              className="absolute w-8 h-8 border border-military/40 rounded-full"
              style={{
                left: `${((player.position.x + 400) / 800) * 100}%`,
                top: `${((player.position.z + 400) / 800) * 100}%`,
                transform: 'translate(-50%, -50%)',
              }}
            />
          )}
        </div>
        <div className="text-xs text-ash text-center mt-1">TACTICAL MAP</div>
      </div>

      {/* 中央准星 */}
      <div className="crosshair">
        <svg width="60" height="60" viewBox="-30 -30 60 60">
          <circle cx="0" cy="0" r="2" fill="#9c8c4a" />
          <line x1="-20" y1="0" x2="-5" y2="0" stroke="#9c8c4a" strokeWidth="1" />
          <line x1="20" y1="0" x2="5" y2="0" stroke="#9c8c4a" strokeWidth="1" />
          <line x1="0" y1="-20" x2="0" y2="-5" stroke="#9c8c4a" strokeWidth="1" />
          <line x1="0" y1="20" x2="0" y2="5" stroke="#9c8c4a" strokeWidth="1" />
        </svg>
        {ws && ws.reloadTimer > 0 && (
          <div className="absolute top-8 left-1/2 -translate-x-1/2 text-xs text-warn whitespace-nowrap">
            装填中 {ws.reloadTimer.toFixed(1)}s
          </div>
        )}
        {ammo && (
          <div className="absolute -top-8 left-1/2 -translate-x-1/2 text-xs text-brass-light whitespace-nowrap">
            {ammo.type} · {ws?.magazine ?? 0} 发
          </div>
        )}
      </div>

      {/* 左下：模块损伤示意图 */}
      <div className="absolute bottom-3 left-3 panel p-2 w-56">
        <div className="panel-header text-xs">模块状态 / MODULES</div>
        <div className="p-2">
          <svg viewBox="-2 -3 4 6" className="w-full h-24">
            {/* 车体线框 */}
            <rect x="-1.3" y="-2.5" width="2.6" height="5" fill="none" stroke="#5a6638" strokeWidth="0.04" />
            {/* 炮塔 */}
            <circle cx="0" cy="0.5" r="0.7" fill="none" stroke="#5a6638" strokeWidth="0.04" />
            {/* 炮管 */}
            <line x1="0" y1="1.2" x2="0" y2="2.5" stroke="#5a6638" strokeWidth="0.08" />
            {/* 模块色块 */}
            {Object.entries(player.moduleStates).map(([id, ms]) => {
              const pos = moduleLayout(id);
              if (!pos) return null;
              const color = ms.state === 0 ? '#7cc043' :
                            ms.state === 1 ? '#d6a636' :
                            ms.state === 2 ? '#c44545' :
                            ms.state === 4 ? '#1a1a14' : '#8a8472';
              return (
                <rect
                  key={id}
                  x={pos.x - 0.15}
                  y={pos.y - 0.15}
                  width="0.3"
                  height="0.3"
                  fill={color}
                  stroke="#000"
                  strokeWidth="0.02"
                />
              );
            })}
          </svg>
          <div className="grid grid-cols-2 gap-1 mt-2 text-xs">
            {Object.entries(player.moduleStates).map(([id, ms]) => (
              <div key={id} className="flex justify-between">
                <span className="text-ash">{moduleName(id)}</span>
                <span className={ms.state === 4 ? 'text-warn' : ms.state >= 2 ? 'text-caution' : 'text-military'}>
                  {stateLabel(ms.state)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 右下：弹药 / 乘员 */}
      <div className="absolute bottom-3 right-3 panel p-2 w-56">
        <div className="panel-header text-xs">弹药与乘员</div>
        <div className="p-2 text-xs">
          {/* 弹药 */}
          {mainWeapon && (
            <div className="mb-2">
              <div className="text-ash mb-1">弹种:</div>
              <div className="flex gap-1 flex-wrap">
                {mainWeapon.ammo.map(a => {
                  const am = AMMO_DB[a];
                  const isActive = ws?.ammoType === a;
                  return (
                    <span
                      key={a}
                      className={`px-1.5 py-0.5 border ${
                        isActive ? 'border-brass text-brass-light bg-brass/10' : 'border-steel-500/30 text-ash'
                      }`}
                    >
                      {am.type}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
          {/* 乘员 */}
          <div className="mb-2">
            <div className="text-ash mb-1">乘员:</div>
            <div className="grid grid-cols-3 gap-1">
              {player.crew.map((c, i) => (
                <div
                  key={i}
                  className={`text-center px-1 py-0.5 border ${c.alive ? 'border-military/30 text-bone' : 'border-warn/40 text-warn line-through'}`}
                >
                  {crewName(c.role)}
                </div>
              ))}
            </div>
          </div>
          {/* 血量条 */}
          <div>
            <div className="flex justify-between text-ash">
              <span>HP</span>
              <span className={hpRatio > 0.5 ? 'text-military' : hpRatio > 0.2 ? 'text-caution' : 'text-warn'}>
                {Math.max(0, Math.floor(player.hp))}/{player.maxHp}
              </span>
            </div>
            <div className="bar-track mt-1">
              <div
                className={`bar-fill ${hpRatio < 0.3 ? 'critical' : hpRatio < 0.5 ? 'warn' : ''}`}
                style={{ width: `${Math.max(0, hpRatio * 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 击杀日志 */}
      <div className="absolute top-16 left-3 panel p-2 w-64">
        <div className="panel-header text-xs">战场日志 / LOG</div>
        <div className="p-2 text-xs space-y-0.5">
          {recentEvents.length === 0 && <div className="text-ash">等待战斗...</div>}
          {recentEvents.map((e, i) => (
            <div key={i} className={eventColor(e.type)}>
              [{Math.floor(e.time)}s] {e.message}
            </div>
          ))}
        </div>
      </div>

      {/* 视角提示 */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 text-xs text-ash panel px-3 py-1">
        C 切换视角 | 当前: {useGameStore.getState().cameraMode === 'third' ? '第三人称' : '炮手'}
      </div>
    </div>
  );
}

function moduleLayout(id: string): { x: number; y: number } | null {
  const m: Record<string, { x: number; y: number }> = {
    engine: { x: 0, y: -1.8 },
    ammo_rack: { x: 0.5, y: 0 },
    fuel_tank: { x: -0.9, y: -1 },
    crew_compartment: { x: 0, y: 0.5 },
    turret_drive: { x: 0, y: 1 },
    gun_barrel: { x: 0, y: 2 },
    tracks: { x: 0, y: -2.2 },
    optics: { x: 0.3, y: 1 },
    transmission: { x: 0, y: 2 },
  };
  return m[id] ?? null;
}

function moduleName(id: string): string {
  const m: Record<string, string> = {
    engine: '引擎', ammo_rack: '弹药架', fuel_tank: '油箱',
    crew_compartment: '乘员舱', turret_drive: '座圈', gun_barrel: '炮管',
    tracks: '履带', optics: '观瞄', transmission: '变速箱',
  };
  return m[id] ?? id;
}

function stateLabel(s: number): string {
  return ['完好', '轻损', '中损', '重损', '摧毁'][s] ?? '?';
}

function crewName(r: string): string {
  const m: Record<string, string> = {
    commander: '车长', gunner: '炮手', driver: '驾驶',
    loader: '装填', mgunner: '机枪',
  };
  return m[r] ?? r;
}

function eventColor(type: string): string {
  switch (type) {
    case 'kill': return 'text-warn';
    case 'ammo_detonation': return 'text-warn font-bold';
    case 'penetration': return 'text-caution';
    case 'fire': return 'text-orange-400';
    case 'ricochet': return 'text-ash';
    case 'module': return 'text-yellow-500';
    default: return 'text-bone';
  }
}
