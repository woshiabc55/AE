// 局内 HUD：HP/护甲/弹药/警戒度/任务目标/击杀连击
import { useGameStore } from "@/store/useGameStore";
import { OPERATORS } from "@/content/operators";
import { inventory } from "@/lib/inventory";

export function HUD() {
  const hp = useGameStore((s) => s.hp);
  const maxHp = useGameStore((s) => s.maxHp);
  const armorPoints = useGameStore((s) => s.armorPoints);
  const maxArmor = useGameStore((s) => s.maxArmor);
  const ammo = useGameStore((s) => s.ammo);
  const magSize = useGameStore((s) => s.magSize);
  const reserveAmmo = useGameStore((s) => s.reserveAmmo);
  const reloading = useGameStore((s) => s.reloading);
  const alertLevel = useGameStore((s) => s.alertLevel);
  const alertState = useGameStore((s) => s.alertState);
  const killStreak = useGameStore((s) => s.killStreak);
  const objectives = useGameStore((s) => s.objectives);
  const banner = useGameStore((s) => s.banner);
  const damageFlash = useGameStore((s) => s.damageFlash);
  const hitMarker = useGameStore((s) => s.hitMarker);
  const killMarker = useGameStore((s) => s.killMarker);
  const cheatMode = useGameStore((s) => s.cheatMode);
  const selectedOp = useGameStore((s) => s.selectedOp);
  const opDef = OPERATORS[selectedOp];

  const hpPct = (hp / maxHp) * 100;
  const armorPct = maxArmor > 0 ? (armorPoints / maxArmor) * 100 : 0;
  const alertColor = alertState === "hunted" ? "#ff3b5c" : alertState === "detected" ? "#ff8a3d" : alertState === "suspicious" ? "#ffd86b" : "#4fd6c2";
  const now = performance.now();

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      {/* 受伤红屏 */}
      {damageFlash > 0 && (
        <div className="absolute inset-0 bg-bravo-500" style={{ opacity: damageFlash * 0.4 }} />
      )}

      {/* 左下：HP + 护甲 */}
      <div className="absolute left-4 bottom-4 w-64">
        <div className="mb-1 flex items-center justify-between">
          <span className="font-pixel text-[9px] text-tac-400/60">{opDef.name}</span>
          <span className="font-pixel text-[9px] text-tac-400">{Math.round(hp)}/{maxHp}</span>
        </div>
        <div className="h-2 border border-tac-700/60 bg-void-900/80 mb-2">
          <div className="h-full bg-bravo-500 transition-all" style={{ width: `${hpPct}%` }} />
        </div>
        <div className="flex items-center justify-between mb-1">
          <span className="font-term text-base text-tac-400/50">护甲</span>
          <span className="font-term text-base text-tac-400">{Math.round(armorPoints)}/{maxArmor}</span>
        </div>
        <div className="h-1.5 border border-tac-700/60 bg-void-900/80">
          <div className="h-full bg-tac-500 transition-all" style={{ width: `${armorPct}%` }} />
        </div>
      </div>

      {/* 右下：弹药 */}
      <div className="absolute right-4 bottom-4 text-right">
        {reloading ? (
          <p className="font-pixel text-sm text-warn-400 animate-flicker">装弹中...</p>
        ) : (
          <p className="font-pixel text-2xl text-tac-400 text-glow-tac">
            {ammo}<span className="text-tac-400/40 text-base"> / {magSize}</span>
          </p>
        )}
        <p className="font-term text-lg text-tac-400/50">备弹 {reserveAmmo}</p>
      </div>

      {/* 左上：警戒度 */}
      <div className="absolute left-4 top-4 w-48">
        <div className="flex items-center justify-between mb-1">
          <span className="font-pixel text-[9px]" style={{ color: alertColor }}>警戒度</span>
          <span className="font-term text-base" style={{ color: alertColor }}>{Math.round(alertLevel)}%</span>
        </div>
        <div className="h-1.5 border border-tac-700/60 bg-void-900/80">
          <div className="h-full transition-all" style={{ width: `${alertLevel}%`, background: alertColor }} />
        </div>
        {alertState !== "clear" && (
          <p className="font-pixel text-[8px] mt-1 animate-alert-pulse" style={{ color: alertColor }}>
            {alertState === "hunted" ? "⚠ 全员追击" : alertState === "detected" ? "⚠ 已被发现" : "? 可疑"}
          </p>
        )}
      </div>

      {/* 右上：击杀连击 + 作弊 */}
      <div className="absolute right-4 top-4 text-right">
        {killStreak >= 2 && (
          <p className="font-pixel text-sm text-gold-400 text-glow-gold animate-heartbeat">
            {killStreak} 连击
          </p>
        )}
        {cheatMode && (
          <p className="font-pixel text-[8px] text-gold-400 mt-1 animate-flicker">作弊模式</p>
        )}
      </div>

      {/* 中上：任务目标 */}
      <div className="absolute left-1/2 top-4 -translate-x-1/2 w-80">
        <div className="border border-tac-700/50 bg-void-900/70 p-2">
          {objectives.map((o) => (
            <div key={o.id} className="flex items-center gap-2 font-term text-base">
              <span className={o.completed ? "text-gold-400" : "text-tac-400/70"}>
                {o.completed ? "✓" : "○"}
              </span>
              <span className={o.completed ? "text-gold-400 line-through" : "text-tac-400/80"}>
                {o.text}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 命中标记 */}
      {now - hitMarker < 200 && (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="w-6 h-6 border-2 border-tac-400 rotate-45" style={{ borderColor: now - killMarker < 200 ? "#ffd86b" : "#4fd6c2" }} />
        </div>
      )}

      {/* 横幅 */}
      {banner && (
        <div className="absolute left-1/2 bottom-24 -translate-x-1/2 text-center animate-fade-in">
          <p className="font-pixel text-xs text-tac-400 text-glow-tac">{banner}</p>
        </div>
      )}
    </div>
  );
}
