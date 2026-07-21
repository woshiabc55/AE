// src/ui/pages/Hangar.tsx
import { usePlayerStore } from '../../store/playerStore';
import { useUIStore } from '../../store/uiStore';
import { VEHICLES_DB } from '../../data/vehicles';
import { TECH_TREE } from '../../data/techTree';
import { useState } from 'react';

export function Hangar() {
  const { ownedVehicles, selectedVehicle, selectVehicle, silver } = usePlayerStore();
  const goto = useUIStore(s => s.goto);
  const [filter, setFilter] = useState<'all' | 'light' | 'medium' | 'heavy'>('all');

  const selectedDef = VEHICLES_DB[selectedVehicle];
  const ownedList = ownedVehicles
    .map(id => VEHICLES_DB[id])
    .filter(v => filter === 'all' || v.type.includes(filter));

  return (
    <div className="w-screen h-screen flex flex-col bg-steel-900 grid-bg overflow-hidden">
      {/* 顶栏 */}
      <div className="px-6 py-3 flex justify-between items-center border-b border-steel-500/30 panel">
        <div className="flex items-center gap-4">
          <button className="btn-mil" onClick={() => goto('menu')}>← 主菜单</button>
          <div className="text-stencil text-xl text-brass-light tracking-wider">车库</div>
          <div className="text-mono text-xs text-ash">/ HANGAR</div>
        </div>
        <div className="flex items-center gap-6 text-mono">
          <div className="text-brass-light">
            <span className="text-ash text-xs">银鹰 SL</span>
            <div className="text-lg">{silver.toLocaleString()}</div>
          </div>
          <button className="btn-mil" onClick={() => goto('techtree')}>研发树</button>
          <button className="btn-mil" onClick={() => goto('settings')}>设置</button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* 左：载具列表 */}
        <div className="w-72 border-r border-steel-500/30 panel flex flex-col">
          <div className="panel-header flex justify-between items-center">
            <span>载具库</span>
            <span className="text-ash text-xs">OWNED: {ownedVehicles.length}</span>
          </div>
          <div className="flex gap-1 px-2 py-2 border-b border-steel-500/20">
            {(['all', 'light', 'medium', 'heavy'] as const).map(t => (
              <button
                key={t}
                className={`px-2 py-1 text-xs uppercase tracking-wider ${filter === t ? 'text-brass-light border-b border-brass' : 'text-ash'}`}
                onClick={() => setFilter(t)}
              >
                {t === 'all' ? '全部' : t === 'light' ? '轻坦' : t === 'medium' ? '中坦' : '重坦'}
              </button>
            ))}
          </div>
          <div className="flex-1 overflow-auto p-2 flex flex-col gap-1">
            {ownedList.map(v => (
              <button
                key={v.id}
                onClick={() => selectVehicle(v.id)}
                className={`text-left p-2 border transition-all ${
                  v.id === selectedVehicle
                    ? 'border-brass bg-brass/10 shadow-glow-brass'
                    : 'border-steel-500/30 hover:border-steel-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-mono text-bone text-sm">{v.name}</span>
                  <span className="text-xs text-brass">BR {v.br.toFixed(1)}</span>
                </div>
                <div className="text-xs text-ash mt-0.5">{nationName(v.nation)} · {typeName(v.type)}</div>
              </button>
            ))}
          </div>
        </div>

        {/* 中：载具预览（2D 装甲示意图） */}
        <div className="flex-1 flex flex-col bg-steel-800 relative">
          <VehiclePreview def={selectedDef} />
        </div>

        {/* 右：数据卡 */}
        <div className="w-80 border-l border-steel-500/30 panel flex flex-col">
          <div className="panel-header">数据卡 / DATA CARD</div>
          <div className="flex-1 overflow-auto p-3 flex flex-col gap-3 text-mono text-sm">
            <DataCard def={selectedDef} />
          </div>
        </div>
      </div>

      {/* 底部：出击 */}
      <div className="px-6 py-4 border-t border-steel-500/30 panel flex justify-between items-center">
        <div className="text-mono text-xs text-ash">
          <div>已选择: <span className="text-brass-light">{selectedDef.name}</span></div>
          <div>战斗等级: BR {selectedDef.br.toFixed(1)} · {nationName(selectedDef.nation)}</div>
        </div>
        <button
          className="btn-mil primary text-lg px-12 py-3"
          onClick={() => goto('battle')}
        >
          ▶ 出击 / BATTLE
        </button>
      </div>
    </div>
  );
}

function VehiclePreview({ def }: { def: any }) {
  return (
    <div className="flex-1 flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-30" />
      <div className="absolute inset-0 scanline pointer-events-none" />
      {/* 顶视示意图 */}
      <svg viewBox="-3 -3 6 6" className="w-2/3 h-2/3 max-w-xl">
        {/* 车体 */}
        <rect x="-1.3" y="-2.5" width="2.6" height="5" fill="#3a4226" stroke="#9c8c4a" strokeWidth="0.05" />
        {/* 履带 */}
        <rect x="-1.5" y="-2.5" width="0.3" height="5" fill="#1a1a14" />
        <rect x="1.2" y="-2.5" width="0.3" height="5" fill="#1a1a14" />
        {/* 炮塔 */}
        <circle cx="0" cy="0.5" r="0.8" fill="#5a6638" stroke="#9c8c4a" strokeWidth="0.04" />
        {/* 炮管 */}
        <rect x="-0.1" y="1.3" width="0.2" height="2" fill="#222" />
        <circle cx="0" cy="3.2" r="0.15" fill="#1a1a14" />
        {/* 装甲面标注 */}
        <text x="0" y="-2.7" textAnchor="middle" fontSize="0.25" fill="#c4b370" fontFamily="monospace">
          {def.armor[0].thickness}mm / {60}°
        </text>
        <text x="-2" y="0" textAnchor="middle" fontSize="0.2" fill="#8a8472" fontFamily="monospace" transform="rotate(-90, -2, 0)">
          {def.armor[2].thickness}mm
        </text>
        <text x="2" y="0" textAnchor="middle" fontSize="0.2" fill="#8a8472" fontFamily="monospace" transform="rotate(90, 2, 0)">
          {def.armor[3].thickness}mm
        </text>
        <text x="0" y="2.7" textAnchor="middle" fontSize="0.2" fill="#8a8472" fontFamily="monospace">
          {def.armor[1].thickness}mm
        </text>
      </svg>

      <div className="absolute top-4 left-4 text-mono">
        <div className="text-stencil text-2xl text-bone">{def.name}</div>
        <div className="text-xs text-ash mt-1">{nationName(def.nation)} · {typeName(def.type)} · BR {def.br.toFixed(1)}</div>
      </div>
      <div className="absolute bottom-4 right-4 text-mono text-xs text-ash">
        <div>HP: {def.hp}</div>
        <div>乘员: {def.crew}</div>
        <div>极速: {def.maxSpeed} km/h</div>
      </div>
    </div>
  );
}

function DataCard({ def }: { def: any }) {
  return (
    <>
      <div className="border border-steel-500/30 p-2">
        <div className="text-xs text-ash uppercase mb-1">主武器</div>
        {def.weapons.filter((w: any) => w.type === 'cannon').map((w: any) => (
          <div key={w.id} className="text-bone">
            <div className="flex justify-between">
              <span>{w.caliber}mm 主炮</span>
              <span className="text-ash">{w.reloadTime}s</span>
            </div>
            <div className="text-xs text-ash mt-1">可用弹种:</div>
            <div className="flex gap-1 mt-1 flex-wrap">
              {w.ammo.map((a: string) => (
                <span key={a} className="text-xs px-1.5 py-0.5 border border-steel-500/30 text-brass-light">
                  {a.split('_')[0].toUpperCase()}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="border border-steel-500/30 p-2">
        <div className="text-xs text-ash uppercase mb-1">装甲 / ARMOR</div>
        <div className="grid grid-cols-2 gap-1 text-xs">
          <div className="flex justify-between">
            <span className="text-ash">首上</span>
            <span className="text-bone">{def.armor[0].thickness}mm</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ash">炮塔前</span>
            <span className="text-bone">{def.armor[6]?.thickness ?? 0}mm</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ash">侧面</span>
            <span className="text-bone">{def.armor[2].thickness}mm</span>
          </div>
          <div className="flex justify-between">
            <span className="text-ash">后部</span>
            <span className="text-bone">{def.armor[1].thickness}mm</span>
          </div>
        </div>
      </div>

      <div className="border border-steel-500/30 p-2">
        <div className="text-xs text-ash uppercase mb-1">机动 / MOBILITY</div>
        <div className="grid grid-cols-2 gap-1 text-xs">
          <div className="flex justify-between"><span className="text-ash">极速</span><span className="text-bone">{def.maxSpeed} km/h</span></div>
          <div className="flex justify-between"><span className="text-ash">质量</span><span className="text-bone">{(def.mass/1000).toFixed(1)} t</span></div>
          <div className="flex justify-between"><span className="text-ash">炮塔转速</span><span className="text-bone">{def.turret?.rotationSpeed ?? 0}°/s</span></div>
          <div className="flex justify-between"><span className="text-ash">俯仰</span><span className="text-bone">{def.turret?.elevationRange[0] ?? 0}° / +{def.turret?.elevationRange[1] ?? 0}°</span></div>
        </div>
      </div>

      <div className="border border-steel-500/30 p-2">
        <div className="text-xs text-ash uppercase mb-1">模块 / MODULES</div>
        <div className="grid grid-cols-2 gap-1 text-xs">
          {def.modules.map((m: any) => (
            <div key={m.id} className="flex justify-between">
              <span className="text-ash">{moduleName(m.id)}</span>
              <span className={m.critical ? 'text-warn' : 'text-bone'}>{m.hp}HP{m.critical ? ' ⚠' : ''}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function nationName(n: string): string {
  const m: Record<string,string> = {
    ussr: '苏联', germany: '德国', usa: '美国', uk: '英国', japan: '日本', china: '中国',
    italy: '意大利', france: '法国',
  };
  return m[n] ?? n;
}

function typeName(t: string): string {
  const m: Record<string,string> = {
    light_tank: '轻型坦克', medium_tank: '中型坦克', heavy_tank: '重型坦克',
    tank_destroyer: '坦克歼击车', spaa: '自行防空炮',
    fighter: '战斗机', attacker: '攻击机', bomber: '轰炸机',
  };
  return m[t] ?? t;
}

function moduleName(id: string): string {
  const m: Record<string,string> = {
    engine: '引擎', ammo_rack: '弹药架', fuel_tank: '油箱',
    crew_compartment: '乘员舱', turret_drive: '炮塔座圈', gun_barrel: '炮管',
    tracks: '履带', optics: '观瞄', transmission: '变速箱',
  };
  return m[id] ?? id;
}
