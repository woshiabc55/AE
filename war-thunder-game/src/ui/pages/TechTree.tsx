// src/ui/pages/TechTree.tsx
import { usePlayerStore } from '../../store/playerStore';
import { useUIStore } from '../../store/uiStore';
import { VEHICLES_DB } from '../../data/vehicles';
import { TECH_TREE } from '../../data/techTree';
import { researchProgress } from '@engine/progression';

export function TechTree() {
  const { rp, ownedVehicles, researchedNotPurchased, silver, addRP, purchaseVehicle, selectVehicle } = usePlayerStore();
  const goto = useUIStore(s => s.goto);

  return (
    <div className="w-screen h-screen flex flex-col bg-steel-900 grid-bg overflow-hidden">
      <div className="px-6 py-3 flex justify-between items-center border-b border-steel-500/30 panel">
        <div className="flex items-center gap-4">
          <button className="btn-mil" onClick={() => goto('hangar')}>← 车库</button>
          <div className="text-stencil text-xl text-brass-light tracking-wider">研发树</div>
          <div className="text-mono text-xs text-ash">/ TECH TREE</div>
        </div>
        <div className="text-mono">
          <span className="text-ash text-xs">银鹰:</span>
          <span className="text-brass-light ml-2">{silver.toLocaleString()}</span>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 flex flex-col gap-6">
        {TECH_TREE.map(branch => (
          <div key={branch.nation + branch.branch} className="panel">
            <div className="panel-header flex justify-between">
              <span>{nationName(branch.nation)} · {branch.branch}</span>
              <span className="text-ash text-xs">{branch.nodes.length} 节点</span>
            </div>
            <div className="p-4 flex gap-4 overflow-x-auto">
              {branch.nodes.map(node => {
                const def = VEHICLES_DB[node.vehicleId];
                if (!def) return null;
                const owned = ownedVehicles.includes(def.id);
                const researched = researchedNotPurchased.includes(def.id);
                const canResearch = node.prerequisites.every(p => ownedVehicles.includes(p));
                const rpCur = rp[def.id] ?? 0;
                const progress = researchProgress(rpCur, def.rpCost);
                const isLocked = !owned && !researched && !canResearch;
                return (
                  <div
                    key={def.id}
                    className={`relative border p-3 w-56 transition-all ${
                      owned
                        ? 'border-military bg-military/5'
                        : researched
                        ? 'border-caution bg-caution/5'
                        : isLocked
                        ? 'border-steel-500/20 opacity-50'
                        : 'border-steel-500/50'
                    }`}
                  >
                    <div className="text-mono text-sm text-bone">{def.name}</div>
                    <div className="text-xs text-ash mt-1">BR {def.br.toFixed(1)} · Tier {def.tier}</div>
                    <div className="text-xs text-ash">{typeName(def.type)}</div>

                    {/* 进度 */}
                    <div className="mt-2 bar-track">
                      <div className="bar-fill" style={{ width: `${progress * 100}%` }} />
                    </div>
                    <div className="text-xs text-ash mt-1 flex justify-between">
                      <span>{rpCur.toLocaleString()} / {def.rpCost.toLocaleString()} RP</span>
                      {owned && <span className="text-military">已拥有</span>}
                      {researched && <span className="text-caution">可购买</span>}
                    </div>

                    {/* 操作按钮 */}
                    <div className="mt-3 flex flex-col gap-1">
                      {!owned && !researched && canResearch && (
                        <button
                          className="btn-mil text-xs py-1"
                          onClick={() => addRP(def.id, 5000)}
                        >
                          +5000 RP 研发
                        </button>
                      )}
                      {researched && (
                        <button
                          className="btn-mil primary text-xs py-1"
                          onClick={() => {
                            if (purchaseVehicle(def.id)) {
                              selectVehicle(def.id);
                              goto('hangar');
                            }
                          }}
                          disabled={silver < def.cost}
                        >
                          购买 ({def.cost.toLocaleString()} SL)
                        </button>
                      )}
                      {owned && (
                        <button
                          className="btn-mil text-xs py-1"
                          onClick={() => { selectVehicle(def.id); goto('hangar'); }}
                        >
                          选择
                        </button>
                      )}
                    </div>
                    {isLocked && (
                      <div className="absolute inset-0 flex items-center justify-center bg-steel-900/70">
                        <span className="text-mono text-xs text-ash">🔒 需前置</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function nationName(n: string): string {
  const m: Record<string,string> = { ussr: '苏联', germany: '德国', usa: '美国', uk: '英国', japan: '日本' };
  return m[n] ?? n;
}
function typeName(t: string): string {
  const m: Record<string,string> = { light_tank: '轻型坦克', medium_tank: '中型坦克', heavy_tank: '重型坦克' };
  return m[t] ?? t;
}
