// src/ui/hud/DamageOverlay.tsx
import { useGameStore } from '../../store/gameStore';
import { VEHICLES_DB } from '../../data/vehicles';

interface Props {
  state: any;
}

// 损伤透视：玩家被命中时显示弹道穿透示意图
export function DamageOverlay({ state }: Props) {
  const time = useGameStore(s => s.damageOverlayTime);
  const lastEvent = useGameStore(s => s.lastDamageEvent);
  if (time <= 0 || !lastEvent) return null;

  const player = state.vehicles.find((v: any) => v.id === state.playerVehicleId);
  if (!player) return null;
  const def = VEHICLES_DB[player.defId];

  const opacity = Math.min(1, time / 0.5);
  const isRicochet = lastEvent.type === 'ricochet';
  const isPenetration = lastEvent.type === 'penetration';

  return (
    <div
      className="absolute inset-0 flex items-center justify-center pointer-events-none"
      style={{ opacity }}
    >
      {/* 红色边框闪烁 */}
      <div
        className="absolute inset-0"
        style={{
          boxShadow: `inset 0 0 100px ${isRicochet ? 'rgba(214,166,54,0.4)' : 'rgba(196,69,69,0.6)'}`,
        }}
      />

      {/* 中央载具线框透视 */}
      <div className="relative">
        <svg viewBox="-3 -3 6 6" className="w-80 h-80">
          {/* 车体 */}
          <rect x="-1.3" y="-2.5" width="2.6" height="5" fill="none" stroke="#5a6638" strokeWidth="0.04" />
          {/* 炮塔 */}
          <circle cx="0" cy="0.5" r="0.8" fill="none" stroke="#5a6638" strokeWidth="0.04" />
          {/* 弹道射线 */}
          {isPenetration && (
            <>
              <line
                x1="-2"
                y1="0"
                x2="2"
                y2="0"
                stroke="#c44545"
                strokeWidth="0.06"
                strokeDasharray="0.2 0.1"
              >
                <animate attributeName="stroke-dashoffset" from="0" to="1" dur="0.5s" repeatCount="indefinite" />
              </line>
              {/* 入射点 */}
              <circle cx="-2" cy="0" r="0.15" fill="#ffe070" />
              {/* 破片锥 */}
              <line x1="-1" y1="0" x2="0.5" y2="-0.8" stroke="#c44545" strokeWidth="0.02" opacity="0.6" />
              <line x1="-1" y1="0" x2="0.5" y2="0" stroke="#c44545" strokeWidth="0.02" opacity="0.6" />
              <line x1="-1" y1="0" x2="0.5" y2="0.8" stroke="#c44545" strokeWidth="0.02" opacity="0.6" />
            </>
          )}
          {isRicochet && (
            <>
              <line x1="-2" y1="-1" x2="-1.3" y2="0" stroke="#d6a636" strokeWidth="0.06" />
              <path d="M -1.3 0 L 0.5 -2" stroke="#d6a636" strokeWidth="0.06" fill="none" />
              <circle cx="-1.3" cy="0" r="0.15" fill="#d6a636" />
            </>
          )}
          {/* 模块状态 */}
          {Object.entries(player.moduleStates).map(([id, ms]: [string, any]) => {
            const pos = modulePos(id);
            if (!pos) return null;
            const color = ms.state === 0 ? '#7cc043' : ms.state === 4 ? '#1a1a14' : '#c44545';
            return (
              <rect
                key={id}
                x={pos.x - 0.2}
                y={pos.y - 0.2}
                width="0.4"
                height="0.4"
                fill={color}
                opacity="0.6"
              />
            );
          })}
        </svg>
      </div>

      {/* 提示文字 */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 text-stencil text-3xl">
        {isRicochet ? (
          <span className="text-caution">跳弹！</span>
        ) : isPenetration ? (
          <span className="text-warn">被穿透！</span>
        ) : (
          <span className="text-warn">受击</span>
        )}
      </div>
    </div>
  );
}

function modulePos(id: string): { x: number; y: number } | null {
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
