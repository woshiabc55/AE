import { useMemo, useState } from "react";
import { inventory, type PlayerProfile } from "@/lib/inventory";
import {
  WEAPONS,
  WEAPON_LIST,
  type WeaponDef,
} from "@/game/operators";
import {
  ATTACHMENTS,
  WEAPON_SLOTS,
  SLOT_LABEL,
  SLOT_ICON,
  NO_ATTACHMENT,
  applyAttachments,
  type AttachmentMods,
  type AttachmentType,
  type WeaponAttachmentConfig,
} from "@/game/attachments";
import { PixelButton } from "./PixelButton";
import { useGameStore } from "@/store/useGameStore";
import { makeWeaponSprite } from "@/game/textures";

const TYPE_LABEL: Record<string, string> = {
  ar: "突击步枪",
  dmr: "战术步枪",
  lmg: "轻机枪",
  smg: "冲锋枪",
  sniper: "狙击枪",
  shotgun: "霰弹枪",
  pistol: "手枪",
};

const TIER_COLOR: Record<number, string> = {
  1: "text-tac-400",
  2: "text-alpha-400",
  3: "text-gold",
};

// 统计行定义：label + 取值函数 + 格式化 + 是否越高越好
interface StatRow {
  key: string;
  label: string;
  get: (w: WeaponDef) => number;
  fmt: (v: number) => string;
  higherBetter: boolean;
}

const STAT_ROWS: StatRow[] = [
  { key: "damage", label: "伤害", get: (w) => w.damage, fmt: (v) => v.toFixed(0), higherBetter: true },
  { key: "magSize", label: "弹匣", get: (w) => w.magSize, fmt: (v) => v.toFixed(0), higherBetter: true },
  { key: "reserveAmmo", label: "备弹", get: (w) => w.reserveAmmo, fmt: (v) => v.toFixed(0), higherBetter: true },
  { key: "rpm", label: "射速", get: (w) => 60 / w.fireDelay, fmt: (v) => `${v.toFixed(0)}rpm`, higherBetter: true },
  { key: "range", label: "射程", get: (w) => w.range, fmt: (v) => `${v.toFixed(0)}m`, higherBetter: true },
  { key: "baseSpread", label: "散布", get: (w) => w.baseSpread, fmt: (v) => v.toFixed(4), higherBetter: false },
  { key: "recoil", label: "后坐力", get: (w) => w.recoil, fmt: (v) => v.toFixed(4), higherBetter: false },
  { key: "bloom", label: "枪口扩散", get: (w) => w.bloom, fmt: (v) => v.toFixed(4), higherBetter: false },
  { key: "adsFov", label: "瞄准FOV", get: (w) => w.adsFov, fmt: (v) => `${v.toFixed(0)}°`, higherBetter: false },
  { key: "adsSpreadMult", label: "瞄准散布", get: (w) => w.adsSpreadMult, fmt: (v) => v.toFixed(2), higherBetter: false },
  { key: "moveSpreadMult", label: "移动散布", get: (w) => w.moveSpreadMult, fmt: (v) => v.toFixed(2), higherBetter: false },
  {
    key: "reloadTime",
    label: "装弹",
    get: (w) => w.reloadTime || 1.8,
    fmt: (v) => `${v.toFixed(2)}s`,
    higherBetter: false,
  },
];

function deltaColor(delta: number, higherBetter: boolean): string {
  if (Math.abs(delta) < 1e-6) return "text-tac-400/40";
  const improved = higherBetter ? delta > 0 : delta < 0;
  return improved ? "text-tac-400 text-glow-tac" : "text-bravo-400";
}

function deltaArrow(delta: number, higherBetter: boolean): string {
  if (Math.abs(delta) < 1e-6) return "·";
  const improved = higherBetter ? delta > 0 : delta < 0;
  return improved ? "▲" : "▼";
}

export function Gunsmith() {
  const [profile, setProfile] = useState<PlayerProfile>(() => inventory.load());
  const [weaponId, setWeaponId] = useState<string>(() => {
    const p = inventory.load();
    return p.unlockedWeapons[0] || "ar_vk12";
  });
  const [activeSlot, setActiveSlot] = useState<AttachmentType | null>(null);
  const [msg, setMsg] = useState<string>("");
  const goTo = useGameStore((s) => s.goTo);

  const refresh = () => setProfile(inventory.load());
  const flash = (m: string) => {
    setMsg(m);
    setTimeout(() => setMsg(""), 1800);
  };

  const weapon = WEAPONS[weaponId];
  const slots = WEAPON_SLOTS[weapon.weaponType] || [];

  const ownedAttachments = useMemo(
    () => new Set(profile.unlockedAttachments),
    [profile.unlockedAttachments],
  );

  // 当前配置（从 inventory 读取，保证与持久化一致）
  const cfg: WeaponAttachmentConfig = useMemo(
    () => inventory.getAttachments(weaponId),
    [weaponId, profile],
  );

  // 应用配件后的武器属性
  const modified = useMemo(
    () => applyAttachments(weapon, cfg),
    [weapon, cfg],
  );

  const handleEquip = (slot: AttachmentType, aid: string) => {
    const r = inventory.equipAttachment(weaponId, slot, aid);
    if (r.ok) {
      refresh();
      const name = aid === NO_ATTACHMENT ? "已卸下" : ATTACHMENTS[aid]?.name || "";
      flash(`${SLOT_LABEL[slot]} · ${name}`);
    } else {
      flash(r.reason || "装备失败");
    }
  };

  const handleUnlock = (aid: string) => {
    const r = inventory.unlockAttachment(aid);
    if (r.ok) {
      refresh();
      flash(`已解锁 ${ATTACHMENTS[aid].name}`);
    } else {
      flash(r.reason || "解锁失败");
    }
  };

  const handleClear = () => {
    inventory.clearAttachments(weaponId);
    refresh();
    setActiveSlot(null);
    flash("已清空所有配件");
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-void-950 flex items-center justify-center">
      <div className="pointer-events-none absolute inset-0 bg-void-grid opacity-30" />
      <div className="pointer-events-none absolute inset-0 crt-vignette" />
      <div className="pointer-events-none absolute inset-0 crt-scanlines opacity-40" />

      <div className="relative z-10 w-[min(98vw,1080px)] max-h-[94vh] flex flex-col animate-fade-in">
        {/* 标题 + 货币 */}
        <div className="flex items-end justify-between mb-4 border-b-2 border-void-600 pb-3">
          <div>
            <h2 className="font-pixel text-lg md:text-xl text-tac-400 text-glow-tac">
              枪匠改装
            </h2>
            <p className="font-term text-lg text-tac-400/50">GUNSMITH · WEAPON CUSTOMIZATION</p>
          </div>
          <div className="text-right">
            <div className="font-pixel text-[10px] text-tac-400/60">
              LV.{profile.level} · {profile.displayName}
            </div>
            <div className="font-term text-xl text-gold text-glow-gold">
              {profile.currency} <span className="text-sm text-tac-400/50">CR</span>
            </div>
          </div>
        </div>

        <div className="flex-1 flex gap-4 min-h-0">
          {/* 左：武器列表 */}
          <div className="w-44 shrink-0 flex flex-col">
            <div className="font-pixel text-[10px] text-tac-400/50 mb-2">武器列表</div>
            <div className="flex-1 overflow-y-auto pr-1 space-y-1">
              {WEAPON_LIST.filter((w) => profile.unlockedWeapons.includes(w.id)).map((w) => {
                const isSel = w.id === weaponId;
                return (
                  <button
                    key={w.id}
                    onClick={() => {
                      setWeaponId(w.id);
                      setActiveSlot(null);
                    }}
                    className={`w-full text-left border-2 px-2 py-2 transition-all ${
                      isSel
                        ? "border-tac-500 bg-tac-500/10 text-tac-400"
                        : "border-void-600 bg-void-800/60 text-tac-400/60 hover:border-void-500"
                    }`}
                  >
                    <div className={`font-pixel text-[10px] ${isSel ? "text-tac-400" : TIER_COLOR[w.tier]}`}>
                      {w.name}
                    </div>
                    <div className="font-term text-xs text-tac-400/40 mt-0.5">
                      {TYPE_LABEL[w.weaponType]} · T{w.tier}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 中：槽位 + 配件选择 */}
          <div className="flex-1 min-w-0 flex flex-col gap-3">
            {/* 武器头部 */}
            <div className="border-2 border-void-600 bg-void-800/70 p-3">
              <div className="flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`font-pixel text-sm ${TIER_COLOR[weapon.tier]}`}>
                      {weapon.name}
                    </span>
                    <span className="font-pixel text-[8px] text-tac-400/40 border border-void-600 px-1">
                      {TYPE_LABEL[weapon.weaponType]}
                    </span>
                    <span className={`font-pixel text-[8px] ${TIER_COLOR[weapon.tier]}`}>
                      T{weapon.tier}
                    </span>
                  </div>
                  <p className="font-term text-sm text-tac-400/60 leading-snug mt-1">
                    {weapon.desc}
                  </p>
                </div>
                {/* 武器外观预览（随配件实时变化） */}
                <WeaponPreview weaponType={weapon.weaponType} cfg={cfg} />
              </div>
            </div>

            {/* 槽位网格 */}
            <div className="grid grid-cols-1 gap-2">
              {slots.map((slot) => {
                const aid = cfg[slot] || NO_ATTACHMENT;
                const att = aid !== NO_ATTACHMENT ? ATTACHMENTS[aid] : null;
                const isActive = activeSlot === slot;
                return (
                  <div key={slot} className="border-2 border-void-600 bg-void-800/60">
                    <button
                      onClick={() => setActiveSlot(isActive ? null : slot)}
                      className="w-full flex items-center gap-3 p-2 text-left"
                    >
                      <span className="font-pixel text-base text-tac-400/70 w-5 text-center">
                        {SLOT_ICON[slot]}
                      </span>
                      <span className="font-pixel text-[10px] text-tac-400/60 w-14">
                        {SLOT_LABEL[slot]}
                      </span>
                      <span className="flex-1 min-w-0">
                        {att ? (
                          <span className={`font-pixel text-[10px] ${TIER_COLOR[att.tier]}`}>
                            {att.name}
                          </span>
                        ) : (
                          <span className="font-term text-sm text-tac-400/40">空槽位</span>
                        )}
                      </span>
                      <span className="font-pixel text-[8px] text-tac-400/40">
                        {isActive ? "▼" : "▶"}
                      </span>
                    </button>

                    {isActive && (
                      <div className="border-t border-void-600 p-2 space-y-1 max-h-56 overflow-y-auto">
                        {/* 无配件选项 */}
                        <AttachmentOption
                          selected={aid === NO_ATTACHMENT}
                          owned
                          onClick={() => handleEquip(slot, NO_ATTACHMENT)}
                          name="无配件"
                          tier={0}
                          desc="不安装任何配件"
                          modsText=""
                        />
                        {/* 该槽位可选配件 */}
                        {Object.values(ATTACHMENTS)
                          .filter((a) => a.type === slot)
                          .map((a) => {
                            const isOwned = ownedAttachments.has(a.id);
                            const isEquipped = aid === a.id;
                            return (
                              <AttachmentOption
                                key={a.id}
                                selected={isEquipped}
                                owned={isOwned}
                                price={a.price}
                                onClick={() =>
                                  isOwned
                                    ? handleEquip(slot, a.id)
                                    : handleUnlock(a.id)
                                }
                                name={a.name}
                                tier={a.tier}
                                desc={a.desc}
                                modsText={formatMods(a.mods)}
                              />
                            );
                          })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 右：属性预览 */}
          <div className="w-64 shrink-0 flex flex-col">
            <div className="font-pixel text-[10px] text-tac-400/50 mb-2">属性预览</div>
            <div className="border-2 border-void-600 bg-void-800/70 p-3 flex-1 overflow-y-auto">
              <table className="w-full font-term text-sm">
                <thead>
                  <tr className="text-tac-400/40 text-xs">
                    <th className="text-left font-normal pb-1">属性</th>
                    <th className="text-right font-normal pb-1">基础</th>
                    <th className="text-right font-normal pb-1">当前</th>
                    <th className="text-right font-normal pb-1 w-6">Δ</th>
                  </tr>
                </thead>
                <tbody>
                  {STAT_ROWS.map((row) => {
                    const baseVal = row.get(weapon);
                    const modVal = row.get(modified);
                    const delta = modVal - baseVal;
                    return (
                      <tr key={row.key} className="border-t border-void-600/60">
                        <td className="py-1 text-tac-400/60 text-xs">{row.label}</td>
                        <td className="py-1 text-right text-tac-400/50 text-xs">
                          {row.fmt(baseVal)}
                        </td>
                        <td className={`py-1 text-right text-xs ${deltaColor(delta, row.higherBetter)}`}>
                          {row.fmt(modVal)}
                        </td>
                        <td className={`py-1 text-right text-xs ${deltaColor(delta, row.higherBetter)}`}>
                          {deltaArrow(delta, row.higherBetter)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* 底部操作 */}
        <div className="mt-3 flex items-center justify-between border-t-2 border-void-600 pt-3">
          <div className="font-term text-base text-tac-400/60 h-5">
            {msg && <span className="text-tac-400 text-glow-tac">{msg}</span>}
          </div>
          <div className="flex gap-3">
            <PixelButton variant="warn" onClick={handleClear}>
              清空配件
            </PixelButton>
            <PixelButton variant="ghost" onClick={() => goTo("menu")}>
              返回
            </PixelButton>
          </div>
        </div>
      </div>
    </div>
  );
}

// 武器外观预览：使用 makeWeaponSprite 生成贴图并显示
// 配件变化时实时刷新预览
function WeaponPreview({
  weaponType,
  cfg,
}: {
  weaponType: string;
  cfg: WeaponAttachmentConfig;
}) {
  const dataUrl = useMemo(() => {
    const tex = makeWeaponSprite(
      weaponType as "ar" | "dmr" | "lmg" | "smg" | "sniper" | "shotgun" | "pistol",
      cfg,
    );
    const cv = tex.image as HTMLCanvasElement;
    const url = cv.toDataURL();
    tex.dispose();
    return url;
    // cfg 是对象，按其槽位值序列化为依赖键
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weaponType, JSON.stringify(cfg)]);
  return (
    <div className="shrink-0 flex items-center justify-center bg-void-950/70 border border-void-600 px-2 py-1 w-28 h-16">
      <img
        src={dataUrl}
        alt="weapon preview"
        className="max-h-full max-w-full"
        style={{ imageRendering: "pixelated" }}
        draggable={false}
      />
    </div>
  );
}

// 配件选项卡片
function AttachmentOption({
  selected,
  owned,
  price,
  onClick,
  name,
  tier,
  desc,
  modsText,
}: {
  selected: boolean;
  owned: boolean;
  price?: number;
  onClick: () => void;
  name: string;
  tier: number;
  desc: string;
  modsText: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left border px-2 py-1.5 transition-all ${
        selected
          ? "border-tac-500 bg-tac-500/10"
          : owned
            ? "border-void-600 bg-void-800/60 hover:border-void-500"
            : "border-void-700 bg-void-900/60 hover:border-void-600"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span
            className={`font-pixel text-[10px] ${
              tier === 3 ? "text-gold" : tier === 2 ? "text-alpha-400" : "text-tac-400"
            }`}
          >
            {name}
          </span>
          {selected && (
            <span className="font-pixel text-[8px] text-tac-400 text-glow-tac">[ 装备 ]</span>
          )}
        </div>
        {!owned && price !== undefined && (
          <span className="font-pixel text-[8px] text-gold shrink-0">
            {price} CR
          </span>
        )}
      </div>
      <p className="font-term text-xs text-tac-400/50 leading-snug mt-0.5">{desc}</p>
      {modsText && (
        <p className="font-term text-xs text-tac-400/40 leading-snug mt-0.5">
          {modsText}
        </p>
      )}
    </button>
  );
}

// 格式化配件 mods 为可读文本
function formatMods(mods: AttachmentMods): string {
  const parts: string[] = [];
  const LABELS: Record<string, string> = {
    damage: "伤害",
    magSize: "弹匣",
    reserveAmmo: "备弹",
    fireDelay: "射速",
    baseSpread: "散布",
    bloom: "扩散",
    bloomMax: "扩散上限",
    recoil: "后坐力",
    adsFov: "瞄准FOV",
    adsSpreadMult: "瞄准散布",
    moveSpreadMult: "移动散布",
    range: "射程",
    reloadTime: "装弹",
  };
  for (const key of Object.keys(mods)) {
    const label = LABELS[key];
    if (!label) continue;
    const v = mods[key];
    // magSize 是倍率
    if (key === "magSize") {
      parts.push(`${label} +${Math.round(v * 100)}%`);
    } else if (key === "reloadTime" || key === "fireDelay") {
      parts.push(`${label} ${v > 0 ? "+" : ""}${Math.round(v * 100)}%`);
    } else if (key === "adsSpreadMult" || key === "moveSpreadMult") {
      parts.push(`${label} ${v > 0 ? "+" : ""}${Math.round(v * 100)}%`);
    } else {
      parts.push(`${label} ${v > 0 ? "+" : ""}${v}`);
    }
  }
  return parts.join(" · ");
}
