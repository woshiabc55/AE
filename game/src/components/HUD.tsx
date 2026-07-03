import { useGame } from "@/state/gameStore";
import { BarGauge } from "./ui/BarGauge";
import { Crosshair } from "./Crosshair";

export function HUD() {
  const hud = useGame((s) => s.hud);
  const subtitle = useGame((s) => s.levelSubtitle);

  return (
    <div className="pointer-events-none absolute inset-0 z-30 select-none crt-scanlines crt-vignette">
      <Crosshair reloading={hud.reloading} />

      {/* 顶部中央：关卡名 + 击杀计数 */}
      <div className="absolute left-1/2 top-3 -translate-x-1/2 flex flex-col items-center gap-1">
        <span className="font-pixel text-[9px] text-hud-amber/80 tracking-widest">
          {subtitle}
        </span>
        <div className="flex items-center gap-2 font-mono-pixel text-xl text-hud-white">
          <span className="text-hud-red">✖</span>
          <span>{hud.kills}</span>
          <span className="text-hud-white/40 text-base">/ {hud.totalEnemies}</span>
          <span className="ml-3 text-hud-amber text-base">
            剩余 {hud.enemiesLeft}
          </span>
        </div>
      </div>

      {/* 左下：血量 + 护甲 */}
      <div className="absolute bottom-4 left-4 w-64 space-y-2">
        <BarGauge
          value={hud.hp}
          max={100}
          color="#3dd23a"
          segments={20}
          label="HP"
        />
        <BarGauge
          value={hud.armor}
          max={100}
          color="#3aa6ff"
          segments={20}
          label="AR"
        />
        <div className="flex justify-between font-mono-pixel text-lg">
          <span className="text-hud-green">{hud.hp}</span>
          <span className="text-hud-blue">{hud.armor}</span>
        </div>
      </div>

      {/* 右下：武器 + 弹药 */}
      <div className="absolute bottom-4 right-4 text-right">
        <div className="font-pixel text-[10px] text-hud-amber mb-1">
          {hud.weaponName}
        </div>
        <div className="font-mono-pixel text-5xl leading-none text-hud-white text-stroke-sm">
          {hud.magAmmo}
          <span className="text-2xl text-hud-white/50"> / {hud.ammo}</span>
        </div>
        <div className="mt-1 flex justify-end gap-1">
          {Array.from({ length: 3 }).map((_, i) => (
            <span
              key={i}
              className={`inline-block w-6 h-2 border border-hud-amber/50 ${
                ["pistol", "rifle", "shotgun"][i] === hud.weapon
                  ? "bg-hud-amber"
                  : "bg-transparent"
              }`}
            />
          ))}
        </div>
      </div>

      {/* 低血警告 */}
      {hud.hp <= 25 && hud.hp > 0 && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 mt-24">
          <span className="font-pixel text-xs text-hud-red animate-flicker">
            ⚠ 危险 ⚠
          </span>
        </div>
      )}
    </div>
  );
}
