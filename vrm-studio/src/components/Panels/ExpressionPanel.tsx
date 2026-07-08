import { Panel } from "@/components/common/Panel";
import { SliderRow } from "@/components/common/SliderRow";
import { useModelStore } from "@/store/useModelStore";
import { usePoseStore } from "@/store/usePoseStore";
import { PRESET_EXPRESSIONS, VRM_EXPRESSION_PRESETS, VRM_VOWEL_PRESETS, VRM_BLINK_PRESETS } from "@/presets/expressions";
import { Smile, RotateCcw } from "lucide-react";
import type { ExpressionValueMap } from "@/types";

export function ExpressionPanel() {
  const hasModel = useModelStore((s) => s.modelRoot) !== null;
  const expressionNames = usePoseStore((s) => s.expressionNames);
  const expressionValues = usePoseStore((s) => s.expressionValues);
  const setExpression = usePoseStore((s) => s.setExpression);
  const applyExpressionPreset = usePoseStore((s) => s.applyExpressionPreset);
  const resetExpressions = usePoseStore((s) => s.resetExpressions);

  if (!hasModel) {
    return (
      <Panel title="表情控制" icon={<Smile className="w-3.5 h-3.5" />}>
        <div className="p-4 text-center text-xs text-ink-300">请先导入 VRM 模型</div>
      </Panel>
    );
  }

  // 分类：预设表情 / 口型 / 眨眼 / 自定义
  const presetExprs = expressionNames.filter((n) =>
    (VRM_EXPRESSION_PRESETS as readonly string[]).includes(n),
  );
  const vowelExprs = expressionNames.filter((n) =>
    (VRM_VOWEL_PRESETS as readonly string[]).includes(n),
  );
  const blinkExprs = expressionNames.filter((n) =>
    (VRM_BLINK_PRESETS as readonly string[]).includes(n),
  );
  const customExprs = expressionNames.filter(
    (n) =>
      !(VRM_EXPRESSION_PRESETS as readonly string[]).includes(n) &&
      !(VRM_VOWEL_PRESETS as readonly string[]).includes(n) &&
      !(VRM_BLINK_PRESETS as readonly string[]).includes(n),
  );

  return (
    <Panel
      title="表情控制"
      icon={<Smile className="w-3.5 h-3.5" />}
      actions={
        <button onClick={resetExpressions} className="btn-tool text-[10px]" title="重置表情">
          <RotateCcw className="w-3 h-3" />
        </button>
      }
    >
      <div className="p-3 flex flex-col gap-4">
        {/* 预设表情组合 */}
        <div className="flex flex-col gap-2">
          <span className="label">预设表情</span>
          <div className="grid grid-cols-3 gap-1.5">
            {PRESET_EXPRESSIONS.map((preset) => (
              <button
                key={preset.id}
                onClick={() => applyExpressionPreset(preset.values as ExpressionValueMap)}
                className="px-2 py-1.5 rounded-md text-[11px] bg-space-700/50 border border-transparent text-ink-100 hover:border-magenta/40 hover:bg-magenta/10 hover:text-magenta transition-all"
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>

        <div className="divider" />

        {/* 主表情滑块 */}
        {presetExprs.length > 0 && (
          <SliderGroup title="主表情" names={presetExprs} values={expressionValues} onChange={setExpression} accent="cyan" />
        )}

        {/* 口型滑块 */}
        {vowelExprs.length > 0 && (
          <SliderGroup title="口型" names={vowelExprs} values={expressionValues} onChange={setExpression} accent="magenta" />
        )}

        {/* 眨眼滑块 */}
        {blinkExprs.length > 0 && (
          <SliderGroup title="眨眼" names={blinkExprs} values={expressionValues} onChange={setExpression} accent="cyan" />
        )}

        {/* 自定义表情 */}
        {customExprs.length > 0 && (
          <SliderGroup title="自定义" names={customExprs} values={expressionValues} onChange={setExpression} accent="cyan" />
        )}
      </div>
    </Panel>
  );
}

function SliderGroup({
  title,
  names,
  values,
  onChange,
  accent,
}: {
  title: string;
  names: string[];
  values: Record<string, number>;
  onChange: (name: string, value: number) => void;
  accent: "cyan" | "magenta";
}) {
  return (
    <div className="flex flex-col gap-2">
      <span className={`label ${accent === "magenta" ? "text-magenta/80" : ""}`}>{title}</span>
      {names.map((name) => (
        <SliderRow
          key={name}
          label={name.toUpperCase()}
          value={values[name] ?? 0}
          min={0}
          max={1}
          step={0.01}
          onChange={(v) => onChange(name, v)}
        />
      ))}
    </div>
  );
}
