import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { VRM } from "@pixiv/three-vrm";
import { useModelStore, usePoseStore, useTimelineStore } from "@/store";
import { animationDriver, bvhRetargeter } from "@/store/useModelStore";

/**
 * VRM 模型渲染组件
 * 将加载好的模型 Group 挂载到场景，并每帧调用 vrm.update
 */
export function VRMModel() {
  const modelRoot = useModelStore((s) => s.modelRoot);
  const vrm = useModelStore((s) => s.vrm);
  const groupRef = useRef<THREE.Group>(null);

  // 模型挂载到场景
  useEffect(() => {
    if (!modelRoot || !groupRef.current) return;
    const group = groupRef.current;
    // 清理旧的子节点
    while (group.children.length > 0) {
      group.remove(group.children[0]);
    }
    group.add(modelRoot);
    return () => {
      group.remove(modelRoot);
    };
  }, [modelRoot]);

  // 每帧更新 VRM（spring bone / 表情 / lookAt）
  useFrame((_, delta) => {
    if (vrm) {
      (vrm as VRM).update(delta);
    }
  });

  // 首次加载模型后刷新骨骼树与表情列表
  const refreshBones = usePoseStore((s) => s.refreshBones);
  useEffect(() => {
    if (modelRoot) {
      refreshBones();
      // 重置姿态
      usePoseStore.getState().resetPose();
      usePoseStore.getState().resetExpressions();
      useTimelineStore.getState().clearKeyframes();
    }
  }, [modelRoot, refreshBones]);

  if (!modelRoot) return null;

  return <group ref={groupRef} />;
}
