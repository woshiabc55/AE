import { useCallback, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { PerspectiveCamera } from "three";
import { Upload, Box, Camera as CameraIcon, RotateCcw } from "lucide-react";
import { SceneEnvironment } from "./SceneEnvironment";
import { VRMModel } from "./VRMModel";
import { BoneGizmo } from "./BoneGizmo";
import { FrameUpdater } from "./FrameUpdater";
import { useModelStore, bvhRetargeter } from "@/store/useModelStore";
import { useUIStore } from "@/store/useUIStore";
import { detectModelFormat, isBVHFile } from "@/utils/file";
import { setRenderContext } from "@/engine/renderContext";

const CAMERA_PRESETS: {
  id: string;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}[] = [
  { id: "perspective", label: "透视", position: [0, 1.2, 3], target: [0, 1.0, 0] },
  { id: "front", label: "正视", position: [0, 1.2, 4], target: [0, 1.0, 0] },
  { id: "side", label: "侧视", position: [4, 1.2, 0], target: [0, 1.0, 0] },
  { id: "top", label: "俯视", position: [0, 4, 0.01], target: [0, 0, 0] },
];

export function ViewportCanvas() {
  const [dragOver, setDragOver] = useState(false);
  const [activePreset, setActivePreset] = useState("perspective");
  const loadModelFromFile = useModelStore((s) => s.loadModelFromFile);
  const meta = useModelStore((s) => s.meta);
  const loading = useModelStore((s) => s.loading);

  const handleFiles = useCallback(
    async (files: FileList | null) => {
      if (!files || files.length === 0) return;
      const file = files[0];
      const fmt = detectModelFormat(file.name);
      if (fmt) {
        await loadModelFromFile(file);
      } else if (isBVHFile(file.name)) {
        try {
          const vrm = useModelStore.getState().vrm;
          if (!vrm) {
            useUIStore.getState().showToast("请先导入 VRM 模型再加载 BVH 动作");
            return;
          }
          await bvhRetargeter.loadFromFile(file);
          bvhRetargeter.bindVRM(vrm);
          useUIStore.getState().setBVHStatus(true, file.name);
          useUIStore.getState().showToast(`BVH 已加载：${file.name}`);
        } catch (e) {
          useUIStore
            .getState()
            .showToast(`BVH 加载失败：${e instanceof Error ? e.message : String(e)}`);
        }
      } else {
        useUIStore.getState().showToast("不支持的文件类型");
      }
    },
    [loadModelFromFile],
  );

  return (
    <div className="relative w-full h-full overflow-hidden">
      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
          preserveDrawingBuffer: true,
        }}
        camera={{ fov: 35, near: 0.1, far: 100, position: [0, 1.2, 3] }}
        onCreated={({ gl, scene, camera }) => {
          gl.setClearColor(new THREE.Color("#0a0a0f"));
          setRenderContext(gl, scene, camera as PerspectiveCamera);
        }}
      >
        <SceneEnvironment />
        <VRMModel />
        <BoneGizmo />
        <FrameUpdater />
        <CameraRig preset={activePreset} />
        <OrbitControls
          makeDefault
          enablePan
          minDistance={0.5}
          maxDistance={20}
          maxPolarAngle={Math.PI * 0.95}
          target={[0, 1, 0]}
        />
      </Canvas>

      {/* 左下：视角预设 */}
      <div className="absolute bottom-3 left-3 flex gap-1 glass-panel rounded-lg p-1">
        {CAMERA_PRESETS.map((p) => (
          <button
            key={p.id}
            onClick={() => setActivePreset(p.id)}
            className={`btn-tool text-xs ${activePreset === p.id ? "active" : ""}`}
            title={p.label}
          >
            <CameraIcon className="w-3.5 h-3.5" />
            <span className="ml-1">{p.label}</span>
          </button>
        ))}
      </div>

      {/* 顶部：模型信息 */}
      {meta && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 glass-panel rounded-full px-4 py-1.5 flex items-center gap-3">
          <Box className="w-3.5 h-3.5 text-cyan" />
          <span className="font-display text-xs text-ink-50">{meta.name}</span>
          <span className="text-[10px] text-ink-200 font-mono">VRM {meta.vrmVersion}</span>
          <span className="text-[10px] text-ink-300">·</span>
          <span className="text-[10px] text-ink-200">{meta.boneCount} 骨</span>
          <span className="text-[10px] text-ink-300">·</span>
          <span className="text-[10px] text-ink-200">{meta.expressionCount} 表情</span>
        </div>
      )}

      {/* 拖拽导入蒙层 */}
      <div
        className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-all duration-200 ${
          dragOver ? "bg-cyan/10 backdrop-blur-sm" : ""
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          void handleFiles(e.dataTransfer.files);
        }}
      >
        {dragOver && (
          <div className="flex flex-col items-center gap-3 text-cyan">
            <Upload className="w-12 h-12 animate-pulse" />
            <span className="font-display text-lg">释放以导入模型 / BVH</span>
            <span className="text-xs text-ink-200 font-mono">支持 .vrm .gltf .glb .bvh</span>
          </div>
        )}
      </div>

      {/* 加载中蒙层 */}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-space-900/60 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3 text-cyan">
            <RotateCcw className="w-8 h-8 animate-spin" />
            <span className="font-display text-sm">加载模型中...</span>
          </div>
        </div>
      )}
    </div>
  );
}

/** 相机预设控制器：切换预设时平滑过渡相机位置与目标 */
function CameraRig({ preset }: { preset: string }) {
  const { camera, controls } = useThree() as {
    camera: PerspectiveCamera;
    controls: { target: THREE.Vector3; update: () => void } | null;
  };
  const target = CAMERA_PRESETS.find((p) => p.id === preset);
  const anim = useRef<{ active: boolean; t: number; fromPos: THREE.Vector3; fromTgt: THREE.Vector3 }>({
    active: false,
    t: 0,
    fromPos: new THREE.Vector3(),
    fromTgt: new THREE.Vector3(),
  });
  // 记录上次 preset，变化时启动动画
  const lastPreset = useRef(preset);

  useFrame((_, delta) => {
    if (!target || !controls) return;
    if (lastPreset.current !== preset) {
      lastPreset.current = preset;
      anim.current.active = true;
      anim.current.t = 0;
      anim.current.fromPos.copy(camera.position);
      anim.current.fromTgt.copy(controls.target);
    }
    if (!anim.current.active) return;
    anim.current.t = Math.min(1, anim.current.t + delta * 3);
    const eased = 1 - Math.pow(1 - anim.current.t, 3);
    camera.position.lerpVectors(
      anim.current.fromPos,
      new THREE.Vector3(...target.position),
      eased,
    );
    controls.target.lerpVectors(
      anim.current.fromTgt,
      new THREE.Vector3(...target.target),
      eased,
    );
    controls.update();
    if (anim.current.t >= 1) {
      anim.current.active = false;
    }
  });

  return null;
}
