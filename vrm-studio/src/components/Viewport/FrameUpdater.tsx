import { useFrame } from "@react-three/fiber";
import { useModelStore, animationDriver, bvhRetargeter } from "@/store/useModelStore";
import { useTimelineStore } from "@/store/useTimelineStore";

/**
 * 帧更新器：每帧驱动动画与时间轴
 * 这是一个无可见输出的组件，仅用于在 R3F 渲染循环中执行逻辑
 */
export function FrameUpdater() {
  const modelRoot = useModelStore((s) => s.modelRoot);

  useFrame((_, delta) => {
    if (!modelRoot) return;
    const dt = Math.min(delta, 0.1); // 防止 tab 切换后大跳

    // 1. 预设动作驱动
    if (animationDriver.isPlaying()) {
      animationDriver.update(dt);
    }

    // 2. BVH 动作驱动
    if (bvhRetargeter.isPlaying()) {
      bvhRetargeter.update(dt);
    }

    // 3. 时间轴关键帧播放
    const tl = useTimelineStore.getState();
    if (tl.isPlaying && tl.keyframes.length >= 2) {
      const duration = tl.config.duration;
      const nextProgress = tl.progress + (dt * tl.config.speed) / duration;
      let p = nextProgress;
      let stillPlaying = true;
      if (p >= 1) {
        if (tl.config.loop) {
          p = p % 1;
        } else {
          p = 1;
          stillPlaying = false;
        }
      }
      tl.setProgress(p);
      tl.applyAtProgress(p);
      if (!stillPlaying) {
        tl.pause();
      }
    }
  });

  return null;
}
