import { useState } from "react";
import { Panel } from "@/components/common/Panel";
import { SliderRow } from "@/components/common/SliderRow";
import { useModelStore } from "@/store/useModelStore";
import { usePoseStore } from "@/store/usePoseStore";
import { prettifyBoneName } from "@/engine/BoneController";
import type { BoneTreeNode } from "@/types";
import { Bone, RotateCcw, FlipHorizontal, ChevronRight, ChevronDown } from "lucide-react";

export function BonePanel() {
  const hasModel = useModelStore((s) => s.modelRoot) !== null;
  const boneTree = usePoseStore((s) => s.boneTree);
  const selectedBone = usePoseStore((s) => s.selectedBone);
  const selectBone = usePoseStore((s) => s.selectBone);
  const selectedBoneEuler = usePoseStore((s) => s.selectedBoneEuler);
  const setBoneEuler = usePoseStore((s) => s.setBoneEuler);
  const resetPose = usePoseStore((s) => s.resetPose);
  const mirrorPose = usePoseStore((s) => s.mirrorPose);

  if (!hasModel) {
    return (
      <Panel title="骨骼控制" icon={<Bone className="w-3.5 h-3.5" />}>
        <div className="p-4 text-center text-xs text-ink-300">
          请先导入 VRM 模型
        </div>
      </Panel>
    );
  }

  return (
    <Panel title="骨骼控制" icon={<Bone className="w-3.5 h-3.5" />}>
      <div className="p-3 flex flex-col gap-3">
        {/* 姿态操作按钮 */}
        <div className="flex gap-2">
          <button
            onClick={resetPose}
            className="btn-tool border-cyan/20 flex-1 flex items-center justify-center gap-1.5"
            title="重置到 T-Pose"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="text-xs">重置</span>
          </button>
          <button
            onClick={mirrorPose}
            className="btn-tool border-cyan/20 flex-1 flex items-center justify-center gap-1.5"
            title="镜像左右姿态"
          >
            <FlipHorizontal className="w-3.5 h-3.5" />
            <span className="text-xs">镜像</span>
          </button>
        </div>

        <div className="divider" />

        {/* 骨骼树 */}
        <div className="flex flex-col gap-1">
          <span className="label">骨骼层级</span>
          <div className="max-h-[280px] overflow-auto pr-1 -mr-1">
            {boneTree.map((node) => (
              <BoneTreeItem
                key={node.name}
                node={node}
                depth={0}
                selectedBone={selectedBone}
                onSelect={selectBone}
              />
            ))}
            {boneTree.length === 0 && (
              <span className="text-[11px] text-ink-300 px-2 py-1">无可用骨骼</span>
            )}
          </div>
        </div>

        {/* 选中骨骼的旋转控制 */}
        {selectedBone && selectedBoneEuler && (
          <>
            <div className="divider" />
            <div className="flex flex-col gap-2">
              <span className="label">
                旋转 · {prettifyBoneName(selectedBone)}
              </span>
              <SliderRow
                label="X 轴"
                value={selectedBoneEuler.x}
                min={-180}
                max={180}
                step={1}
                onChange={(v) => setBoneEuler(selectedBone, "x", v)}
                suffix="°"
              />
              <SliderRow
                label="Y 轴"
                value={selectedBoneEuler.y}
                min={-180}
                max={180}
                step={1}
                onChange={(v) => setBoneEuler(selectedBone, "y", v)}
                suffix="°"
              />
              <SliderRow
                label="Z 轴"
                value={selectedBoneEuler.z}
                min={-180}
                max={180}
                step={1}
                onChange={(v) => setBoneEuler(selectedBone, "z", v)}
                suffix="°"
              />
              <button
                onClick={() => setBoneEulerXYZLocal(selectedBone, setBoneEuler)}
                className="btn-tool border-cyan/20 text-[11px] justify-center"
              >
                归零旋转
              </button>
            </div>
          </>
        )}
      </div>
    </Panel>
  );
}

function setBoneEulerXYZLocal(
  name: string,
  setBoneEuler: (name: string, axis: "x" | "y" | "z", deg: number) => void,
) {
  setBoneEuler(name, "x", 0);
  setBoneEuler(name, "y", 0);
  setBoneEuler(name, "z", 0);
}

function BoneTreeItem({
  node,
  depth,
  selectedBone,
  onSelect,
}: {
  node: BoneTreeNode;
  depth: number;
  selectedBone: string | null;
  onSelect: (name: string) => void;
}) {
  const [expanded, setExpanded] = useState(depth < 1);
  const hasChildren = node.children.length > 0;
  const isSelected = selectedBone === node.name;

  return (
    <div>
      <button
        onClick={() => onSelect(node.name)}
        className={`w-full flex items-center gap-1 px-1.5 py-1 rounded text-xs transition-colors ${
          isSelected
            ? "bg-cyan/20 text-cyan border border-cyan/40"
            : "text-ink-100 hover:bg-cyan/5 border border-transparent"
        }`}
        style={{ paddingLeft: `${depth * 12 + 6}px` }}
      >
        {hasChildren ? (
          <span
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(!expanded);
            }}
            className="cursor-pointer"
          >
            {expanded ? (
              <ChevronDown className="w-3 h-3" />
            ) : (
              <ChevronRight className="w-3 h-3" />
            )}
          </span>
        ) : (
          <span className="w-3" />
        )}
        <span className="truncate">{node.displayName}</span>
        <span className="ml-auto text-[9px] text-ink-300 font-mono">{node.name}</span>
      </button>
      {expanded &&
        node.children.map((child) => (
          <BoneTreeItem
            key={child.name}
            node={child}
            depth={depth + 1}
            selectedBone={selectedBone}
            onSelect={onSelect}
          />
        ))}
    </div>
  );
}
