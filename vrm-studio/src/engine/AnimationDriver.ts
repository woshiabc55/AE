import * as THREE from "three";
import type { PresetAnimation, PresetAnimationTrack } from "@/types";
import { valueToQuat, slerp } from "@/utils/math";
import type { BoneController } from "./BoneController";
import { boneController } from "./BoneController";

/**
 * 动作驱动器：驱动预设动画播放
 * 通过预设关键帧轨道，按时间插值出骨骼旋转
 */
export class AnimationDriver {
  private bones: BoneController;
  private current: PresetAnimation | null = null;
  private playing = false;
  private loop = false;
  private elapsed = 0; // 秒
  private speed = 1;

  /** 缓存每根骨骼的初始旋转，用于动作停止时还原 */
  private basePose: Map<string, THREE.Quaternion> = new Map();

  constructor(bones: BoneController) {
    this.bones = bones;
  }

  /** 设置当前要播放的预设动作 */
  setAnimation(anim: PresetAnimation | null, captureBase = true): void {
    if (captureBase) {
      this.captureBasePose();
    }
    this.current = anim;
    this.elapsed = 0;
    this.loop = anim?.loop ?? false;
  }

  getAnimation(): PresetAnimation | null {
    return this.current;
  }

  play(): void {
    if (this.current) this.playing = true;
  }

  pause(): void {
    this.playing = false;
  }

  stop(): void {
    this.playing = false;
    this.elapsed = 0;
    this.restoreBasePose();
  }

  setSpeed(speed: number): void {
    this.speed = Math.max(0.1, speed);
  }

  setLoop(loop: boolean): void {
    this.loop = loop;
  }

  isPlaying(): boolean {
    return this.playing;
  }

  /** 获取归一化进度 0~1 */
  getProgress(): number {
    if (!this.current || this.current.duration <= 0) return 0;
    return this.elapsed / this.current.duration;
  }

  /** 跳转到指定归一化进度 */
  seek(progress: number): void {
    if (!this.current) return;
    this.elapsed = progress * this.current.duration;
    this.applyAt(this.getProgress());
  }

  captureBasePose(): void {
    this.basePose.clear();
    const names = this.bones.getBoneNames();
    for (const name of names) {
      const rot = this.bones.getBoneRotation(name);
      if (rot) this.basePose.set(name, valueToQuat(rot));
    }
  }

  restoreBasePose(): void {
    this.basePose.forEach((q, name) => {
      this.bones.setBoneRotation(name, q);
    });
  }

  /** 每帧更新（deltaTime 秒）。返回是否仍在播放 */
  update(deltaTime: number): boolean {
    if (!this.playing || !this.current) return false;
    this.elapsed += deltaTime * this.speed;
    let progress = this.current.duration > 0 ? this.elapsed / this.current.duration : 0;
    if (progress >= 1) {
      if (this.loop) {
        this.elapsed = this.elapsed % this.current.duration;
        progress = this.elapsed / this.current.duration;
      } else {
        progress = 1;
        this.playing = false;
      }
    }
    this.applyAt(progress);
    return this.playing;
  }

  /** 在指定归一化进度应用动作 */
  applyAt(progress: number): void {
    if (!this.current) return;
    const p = Math.max(0, Math.min(1, progress));
    for (const track of this.current.tracks) {
      const q = this.sampleTrack(track, p);
      this.bones.setBoneRotation(track.bone, q);
    }
  }

  /** 在轨道上采样：找到前后两个关键帧并 slerp */
  private sampleTrack(track: PresetAnimationTrack, t: number): THREE.Quaternion {
    const keys = track.keyframes;
    if (keys.length === 0) return new THREE.Quaternion();
    if (keys.length === 1) return valueToQuat(keys[0].rotation);
    if (t <= keys[0].time) return valueToQuat(keys[0].rotation);
    if (t >= keys[keys.length - 1].time) return valueToQuat(keys[keys.length - 1].rotation);

    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i];
      const b = keys[i + 1];
      if (t >= a.time && t <= b.time) {
        const span = b.time - a.time || 1;
        const localT = (t - a.time) / span;
        return slerp(valueToQuat(a.rotation), valueToQuat(b.rotation), localT);
      }
    }
    return valueToQuat(keys[keys.length - 1].rotation);
  }
}

/** 单例：依赖 boneController */
export const animationDriver = new AnimationDriver(boneController);
