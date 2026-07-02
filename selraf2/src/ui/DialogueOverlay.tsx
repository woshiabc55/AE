// 剧情对话覆盖层
import { useGameStore } from "@/store/useGameStore";
import { PixelButton } from "./PixelButton";

export function DialogueOverlay() {
  const dialogue = useGameStore((s) => s.dialogue);
  const dialogueIndex = useGameStore((s) => s.dialogueIndex);
  const advanceDialogue = useGameStore((s) => s.advanceDialogue);

  if (!dialogue || dialogue.length === 0) return null;
  const line = dialogue[dialogueIndex];
  if (!line) return null;

  return (
    <div className="absolute inset-0 z-30 flex items-end justify-center pb-12 bg-void-950/40">
      <div className="border-2 border-heretic-500/60 bg-void-900/95 p-5 max-w-2xl w-full mx-4 animate-quest-pop">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 border-2 border-heretic-500 flex items-center justify-center shrink-0">
            <span className="font-pixel text-lg text-heretic-400">{line.speaker[0]}</span>
          </div>
          <div className="flex-1">
            <p className="font-pixel text-[10px] text-heretic-400 mb-2 text-glow-heretic">{line.speaker}</p>
            <p className="font-term text-xl text-tac-400/90 leading-snug">{line.text}</p>
          </div>
        </div>
        <div className="flex items-center justify-between mt-4">
          <span className="font-term text-base text-tac-400/40">{dialogueIndex + 1} / {dialogue.length}</span>
          <PixelButton variant="primary" onClick={advanceDialogue}>
            {dialogueIndex + 1 >= dialogue.length ? "结束 ▶" : "继续 ▶"}
          </PixelButton>
        </div>
      </div>
    </div>
  );
}
