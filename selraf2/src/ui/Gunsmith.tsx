// 枪匠：深度改装系统，8 槽位配件
import { useGameStore } from "@/store/useGameStore";
import { inventory } from "@/lib/inventory";
import { WEAPONS } from "@/content/weapons";
import { ATTACHMENTS, ATTACHMENT_LIST, attachmentsBySlot, NO_ATTACHMENT } from "@/content/attachments";
import { PixelButton } from "./PixelButton";
import type { AttachmentSlot } from "@/types";
import { useState } from "react";

const SLOTS: AttachmentSlot[] = ["scope", "magazine", "barrel", "grip", "stock", "muzzle", "laser", "underbarrel"];
const SLOT_NAME: Record<AttachmentSlot, string> = {
  scope: "瞄准镜", magazine: "弹匣", barrel: "枪管", grip: "握把",
  stock: "枪托", muzzle: "枪口", laser: "激光", underbarrel: "下挂",
};

export function Gunsmith() {
  const goTo = useGameStore((s) => s.goTo);
  const selectedOp = useGameStore((s) => s.selectedOp);
  const equipped = inventory.equippedWeapon(selectedOp);
  const weapon = WEAPONS[equipped];
  const profile = inventory.get();
  const [activeSlot, setActiveSlot] = useState<AttachmentSlot | null>(null);
  const [, forceUpdate] = useState(0);
  const attCfg = inventory.getAttachments(equipped);

  return (
    <div className="relative h-full w-full overflow-y-auto bg-void-950 p-6">
      <div className="pointer-events-none absolute inset-0 bg-void-grid opacity-20" />
      <div className="relative z-10 max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-pixel text-lg text-tac-400 text-glow-tac">枪匠改装</h2>
            <p className="font-term text-base text-tac-400/60 mt-1">{weapon?.name}</p>
          </div>
          <PixelButton variant="ghost" onClick={() => goTo("menu")}>◀ 返回</PixelButton>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-6">
          {/* 左：槽位列表 */}
          <div className="space-y-2">
            {SLOTS.filter((s) => weapon?.attachmentSlots.includes(s)).map((slot) => {
              const attId = attCfg[slot] ?? NO_ATTACHMENT;
              const att = attId !== NO_ATTACHMENT ? ATTACHMENTS[attId] : null;
              return (
                <button
                  key={slot}
                  onClick={() => setActiveSlot(slot)}
                  className={`w-full text-left border-2 p-3 transition-all ${activeSlot === slot ? "border-tac-500 bg-tac-600/20" : "border-tac-700/40 bg-void-900/60 hover:border-tac-500/50"}`}
                >
                  <p className="font-pixel text-[10px] text-tac-400">{SLOT_NAME[slot]}</p>
                  <p className="font-term text-base text-tac-400/60 mt-0.5">{att ? att.name : "未装备"}</p>
                </button>
              );
            })}
          </div>

          {/* 右：配件选择 */}
          <div className="border-2 border-tac-700/50 bg-void-900/70 p-4">
            {activeSlot ? (
              <>
                <h3 className="font-pixel text-[10px] text-heretic-400 mb-3">{SLOT_NAME[activeSlot]} 配件</h3>
                <div className="space-y-2">
                  {/* 无配件选项 */}
                  <button
                    onClick={() => {
                      inventory.setAttachment(equipped, activeSlot, NO_ATTACHMENT);
                      forceUpdate((n) => n + 1);
                    }}
                    className={`w-full text-left border p-2 transition-all ${(attCfg[activeSlot] ?? NO_ATTACHMENT) === NO_ATTACHMENT ? "border-tac-500 bg-tac-600/20" : "border-tac-700/40 bg-void-800/60 hover:border-tac-500/50"}`}
                  >
                    <span className="font-term text-base text-tac-400/60">无配件</span>
                  </button>
                  {attachmentsBySlot(activeSlot).map((att) => {
                    const unlocked = profile.unlockedAttachments.includes(att.id) || profile.cheatMode;
                    const isActive = attCfg[activeSlot] === att.id;
                    return (
                      <button
                        key={att.id}
                        disabled={!unlocked}
                        onClick={() => {
                          inventory.setAttachment(equipped, activeSlot, att.id);
                          forceUpdate((n) => n + 1);
                        }}
                        className={`w-full text-left border p-2 transition-all ${isActive ? "border-tac-500 bg-tac-600/20" : unlocked ? "border-tac-700/40 bg-void-800/60 hover:border-tac-500/50" : "border-void-600 opacity-40"}`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-pixel text-[10px] text-tac-400">{att.name}</span>
                          <span className="font-term text-sm text-gold-400">{att.price} CR</span>
                        </div>
                        <p className="font-term text-base text-tac-400/70 mt-0.5">{att.desc}</p>
                        {/* 词条 */}
                        <div className="flex flex-wrap gap-2 mt-1">
                          {Object.entries(att.stats).map(([k, v]) => (
                            <span key={k} className={`font-term text-xs ${v > 0 ? "text-tac-400" : "text-bravo-400"}`}>
                              {k}: {typeof v === "number" ? (v > 0 ? "+" : "") + v : v}
                            </span>
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="font-term text-lg text-tac-400/40">← 选择配件槽位</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
