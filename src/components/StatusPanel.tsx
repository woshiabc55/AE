import { useGameStore } from "@/store/useGameStore";
import { OPERATORS } from "@/game/operators";
import { MODES } from "@/game/modes";
import { MAPS } from "@/game/maps";
import { inventory } from "@/lib/inventory";
import { SKINS, EFFECTS } from "@/game/skins";

// 局内状态浮游面板（3渲2 风格）
// 按 Tab 键唤出/收起，展示干员/武器/护甲/弹药/装备/对局信息
// 采用半透明浮游面板 + 像素边框 + 扫描线，营造全息战术投影感
export function StatusPanel() {
  const show = useGameStore((s) => s.showStatusPanel);
  const selectedOp = useGameStore((s) => s.selectedOp);
  const hp = useGameStore((s) => s.hp);
  const maxHp = useGameStore((s) => s.maxHp);
  const armorPoints = useGameStore((s) => s.armorPoints);
  const maxArmor = useGameStore((s) => s.maxArmor);
  const ammo = useGameStore((s) => s.ammo);
  const magSize = useGameStore((s) => s.magSize);
  const reserveAmmo = useGameStore((s) => s.reserveAmmo);
  const kills = useGameStore((s) => s.kills);
  const deaths = useGameStore((s) => s.deaths);
  const weaponName = useGameStore((s) => s.weaponName);
  const match = useGameStore((s) => s.match);
  const selectedMode = useGameStore((s) => s.selectedMode);
  const selectedMap = useGameStore((s) => s.selectedMap);
  const cheatMode = useGameStore((s) => s.cheatMode);

  if (!show) return null;

  const op = OPERATORS[selectedOp];
  const modeDef = MODES[match.mode];
  const mapDef = MAPS[selectedMap];
  const profile = inventory.load();
  const skin = SKINS[profile.equippedSkin];
  const effect = EFFECTS[profile.equippedEffect];

  const hpPct = Math.max(0, (hp / maxHp) * 100);
  const armorPct = maxArmor > 0 ? Math.max(0, (armorPoints / maxArmor) * 100) : 0;
  const ammoPct = magSize > 0 ? (ammo / magSize) * 100 : 0;
  const kd = deaths > 0 ? (kills / deaths).toFixed(2) : kills.toFixed(2);

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
      {/* 半透明背景遮罩 */}
      <div className="absolute inset-0 bg-void-950/40" />

      {/* 浮游面板主体 */}
      <div className="relative w-[min(94vw,520px)] animate-fade-in">
        {/* 3渲2 全息边框：多层边框 + 角标 + 扫描线 */}
        <div className="relative border-2 border-tac-500/80 bg-void-900/90 shadow-glowTac backdrop-blur-sm">
          {/* 扫描线叠层 */}
          <div className="pointer-events-none absolute inset-0 crt-scanlines opacity-30" />
          {/* 四角装饰 */}
          <div className="absolute left-0 top-0 h-3 w-3 border-l-2 border-t-2 border-tac-400" />
          <div className="absolute right-0 top-0 h-3 w-3 border-r-2 border-t-2 border-tac-400" />
          <div className="absolute left-0 bottom-0 h-3 w-3 border-l-2 border-b-2 border-tac-400" />
          <div className="absolute right-0 bottom-0 h-3 w-3 border-r-2 border-b-2 border-tac-400" />

          <div className="relative p-4">
            {/* 标题栏 */}
            <div className="flex items-center justify-between border-b border-tac-700/50 pb-2 mb-3">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 bg-tac-400 animate-flicker" />
                <span className="font-pixel text-[10px] text-tac-400 text-glow-tac tracking-widest">
                  TACTICAL STATUS
                </span>
              </div>
              <span className="font-pixel text-[8px] text-tac-400/50">[ TAB 关闭 ]</span>
            </div>

            {/* 干员信息 */}
            <div className="flex items-start gap-3 mb-3">
              {/* 干员头像块（像素方块） */}
              <div
                className="h-14 w-14 border-2 border-tac-700 flex-shrink-0 flex items-center justify-center"
                style={{ background: `${op.color}22` }}
              >
                <span className="font-pixel text-xl" style={{ color: op.color }}>
                  {op.name[0]}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="font-pixel text-sm text-tac-400">{op.name}</span>
                  <span className="font-pixel text-[9px] text-tac-400/50">{op.role}</span>
                </div>
                <p className="font-term text-xs text-tac-400/60 leading-snug mt-0.5">{op.desc}</p>
                <div className="flex gap-3 mt-1 font-pixel text-[8px] text-tac-400/50">
                  <span>HP {op.maxHp}</span>
                  <span>SPD {op.speed}</span>
                  <span>ARM {Math.round(op.armor * 100)}%</span>
                </div>
              </div>
            </div>

            {/* 状态条组：HP / 护甲 / 弹药 */}
            <div className="space-y-2 mb-3">
              <StatusBar label="生命" value={hp} max={maxHp} pct={hpPct} color="bg-tac-500" low={hpPct <= 30} />
              <StatusBar label="护甲" value={Math.round(armorPoints)} max={maxArmor} pct={armorPct} color="bg-alpha-500" />
              <StatusBar label="弹匣" value={ammo} max={magSize} pct={ammoPct} color="bg-gold-500" />
            </div>

            {/* 武器 + 装备 */}
            <div className="grid grid-cols-2 gap-2 mb-3">
              <InfoBlock label="武器" value={weaponName} sub={`备弹 ${reserveAmmo}`} />
              <InfoBlock label="模式" value={modeDef.name} sub={modeDef.code} />
              <InfoBlock label="战区" value={mapDef.name} sub={`${mapDef.rows.length}×${mapDef.rows[0].length}`} />
              <InfoBlock label="皮肤" value={skin?.name ?? "原厂"} sub={effect?.name ?? "标准"} />
            </div>

            {/* 战绩 */}
            <div className="border-t border-tac-700/50 pt-2">
              <div className="grid grid-cols-4 gap-2 text-center">
                <StatBox label="击杀" value={kills} color="text-gold" />
                <StatBox label="阵亡" value={deaths} color="text-bravo-400" />
                <StatBox label="K/D" value={kd} color="text-tac-400" />
                <StatBox label="回合" value={`${match.round}/${modeDef.matchTarget}`} color="text-alpha-400" />
              </div>
            </div>

            {/* 底部状态行 */}
            <div className="flex items-center justify-between mt-3 pt-2 border-t border-tac-700/50">
              <span className="font-pixel text-[8px] text-tac-400/40">
                LV.{profile.level} · {profile.currency} CR
              </span>
              <span className="font-pixel text-[8px] text-tac-400/40">
                {match.phase === "prep" ? "准备阶段" : match.phase === "roundOver" ? "回合结算" : "交战中"}
              </span>
            </div>

            {/* 作弊模式状态（~ 键切换） */}
            {cheatMode && (
              <div className="mt-2 border border-gold-500/50 bg-gold-500/10 px-2 py-1 flex items-center justify-between">
                <span className="font-pixel text-[9px] text-gold-400 text-glow-gold">
                  作弊模式 · 无限金币 · 全武器解锁
                </span>
                <span className="font-term text-[10px] text-gold-400/60">离线专用</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// 状态条子组件
function StatusBar({
  label,
  value,
  max,
  pct,
  color,
  low,
}: {
  label: string;
  value: number;
  max: number;
  pct: number;
  color: string;
  low?: boolean;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-0.5">
        <span className={`font-pixel text-[9px] ${low ? "text-bravo-500 animate-flicker" : "text-tac-400/70"}`}>
          {label}
        </span>
        <span className="font-term text-sm text-tac-400/70">
          {value} / {max}
        </span>
      </div>
      <div className="h-2 w-full border border-void-600 bg-void-800">
        <div className={`h-full ${color} transition-all`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

// 信息块子组件
function InfoBlock({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="border border-void-600 bg-void-800/60 p-2">
      <div className="font-pixel text-[8px] text-tac-400/40 mb-0.5">{label}</div>
      <div className="font-pixel text-[10px] text-tac-400 truncate">{value}</div>
      <div className="font-term text-xs text-tac-400/50 truncate">{sub}</div>
    </div>
  );
}

// 统计盒子子组件
function StatBox({ label, value, color }: { label: string; value: string | number; color: string }) {
  return (
    <div className="border border-void-600 bg-void-800/60 py-1">
      <div className="font-pixel text-[8px] text-tac-400/40">{label}</div>
      <div className={`font-term text-lg ${color} leading-none`}>{value}</div>
    </div>
  );
}
