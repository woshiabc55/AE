import * as THREE from "three";
import { BVHLoader } from "three/examples/jsm/loaders/BVHLoader.js";
import type { VRM } from "@pixiv/three-vrm";
import type { BoneController } from "./BoneController";
import { boneController } from "./BoneController";
import { slerp } from "@/utils/math";

interface BVHTrackData {
  times: number[];
  rotations: THREE.Quaternion[];
}

interface BVHParsedResult {
  duration: number;
  tracks: Map<string, BVHTrackData>; // bvhBoneName -> track
  frameCount: number;
  frameTime: number;
}

/**
 * BVH 骨骼重定向器
 * 解析 BVH 动画，将旋转数据手动采样并映射到 VRM humanoid 骨骼
 */
export class BVHRetargeter {
  private bones: BoneController;
  private parsed: BVHParsedResult | null = null;
  private vrm: VRM | null = null;
  /** VRM 骨名 -> BVH 骨名 */
  private boneMapping: Map<string, string> = new Map();
  /** 缓存每根 VRM 骨骼的初始旋转，用于停止时还原 */
  private basePose: Map<string, THREE.Quaternion> = new Map();

  private playing = false;
  private elapsed = 0;
  private loop = true;
  private speed = 1;
  private skeletonBones: string[] = [];

  constructor(bones: BoneController) {
    this.bones = bones;
  }

  /** 从文本解析 BVH */
  async loadFromText(text: string): Promise<BVHParsedResult> {
    const loader = new BVHLoader();
    const result = loader.parse(text);
    const clip = result.clip as THREE.AnimationClip;
    const skeleton = result.skeleton as THREE.Skeleton;

    // 从 track times 推断 duration 与 frameTime
    let maxTime = 0;
    let frameTime = 0.0166; // 默认 60fps
    const tracks = new Map<string, BVHTrackData>();

    for (const track of clip.tracks) {
      if (!(track instanceof THREE.QuaternionKeyframeTrack)) continue;
      const trackName = track.name;
      const dotIndex = trackName.indexOf(".");
      const boneName = dotIndex >= 0 ? trackName.substring(0, dotIndex) : trackName;
      const times = Array.from(track.times);
      const values = Array.from(track.values);
      const rotations: THREE.Quaternion[] = [];
      for (let i = 0; i < times.length; i++) {
        const idx = i * 4;
        rotations.push(
          new THREE.Quaternion(values[idx], values[idx + 1], values[idx + 2], values[idx + 3]),
        );
      }
      if (times.length > 0) {
        const last = times[times.length - 1];
        if (last > maxTime) maxTime = last;
        if (times.length > 1) {
          frameTime = times[1] - times[0];
        }
      }
      tracks.set(boneName, { times, rotations });
    }

    const duration = maxTime > 0 ? maxTime : clip.duration;
    const frameCount = frameTime > 0 ? Math.ceil(duration / frameTime) : 1;
    this.parsed = { duration, tracks, frameCount, frameTime };
    // 暂存 skeleton 以便 buildBoneMapping（实际只用到 bone 名）
    this.skeletonBones = skeleton.bones.map((b) => b.name);
    this.buildBoneMapping();
    return this.parsed;
  }

  /** 从 File 加载 */
  async loadFromFile(file: File): Promise<BVHParsedResult> {
    const text = await file.text();
    return this.loadFromText(text);
  }

  hasBVH(): boolean {
    return this.parsed !== null;
  }

  getFrameTime(): number {
    return this.parsed?.frameTime ?? 0;
  }

  getFrameCount(): number {
    return this.parsed?.frameCount ?? 0;
  }

  getDuration(): number {
    return this.parsed?.duration ?? 0;
  }

  /** 建立 BVH 骨名 -> VRM humanBone 名 映射（按名称启发式匹配） */
  private buildBoneMapping(): void {
    this.boneMapping.clear();
    if (!this.skeletonBones.length) return;
    const lowerMap = new Map<string, string>();
    this.skeletonBones.forEach((n) => lowerMap.set(n.toLowerCase().replace(/\s+/g, ""), n));

    const candidates: Record<string, string[]> = {
      hips: ["hips", "hip", "pelvis", "root", "hip"],
      spine: ["spine", "spine1", "spine01"],
      chest: ["chest", "spine2", "upperchest", "upperchest"],
      upperChest: ["upperchest", "chest"],
      neck: ["neck", "neck01"],
      head: ["head", "head01"],
      leftShoulder: ["leftshoulder", "l_shoulder", "leftshoulder01"],
      leftUpperArm: ["leftarm", "leftupperarm", "l_upperarm", "leftarm"],
      leftLowerArm: ["leftforearm", "leftlowerarm", "l_forearm", "leftforearm"],
      leftHand: ["lefthand", "l_hand", "lefthand"],
      rightShoulder: ["rightshoulder", "r_shoulder", "rightshoulder01"],
      rightUpperArm: ["rightarm", "rightupperarm", "r_upperarm", "rightarm"],
      rightLowerArm: ["rightforearm", "rightlowerarm", "r_forearm", "rightforearm"],
      rightHand: ["righthand", "r_hand", "righthand"],
      leftUpperLeg: ["leftupleg", "leftthigh", "l_upperleg", "leftupleg"],
      leftLowerLeg: ["leftleg", "leftshin", "l_lowerleg", "leftleg"],
      leftFoot: ["leftfoot", "l_foot", "leftfoot"],
      rightUpperLeg: ["rightupleg", "rightthigh", "r_upperleg", "rightupleg"],
      rightLowerLeg: ["rightleg", "rightshin", "r_lowerleg", "rightleg"],
      rightFoot: ["rightfoot", "r_foot", "rightfoot"],
    };

    for (const [vrmName, bvhNames] of Object.entries(candidates)) {
      for (const candidate of bvhNames) {
        const realName = lowerMap.get(candidate);
        if (realName) {
          this.boneMapping.set(vrmName, realName);
          break;
        }
      }
    }
  }

  /** 绑定到 VRM 模型（捕获初始姿态作为基准） */
  bindVRM(vrm: VRM): boolean {
    if (!this.parsed || !vrm.humanoid) return false;
    this.vrm = vrm;
    this.captureBasePose();
    return true;
  }

  /** 捕获当前 VRM 骨骼姿态作为基准 */
  captureBasePose(): void {
    this.basePose.clear();
    if (!this.vrm) return;
    const names = this.bones.getBoneNames();
    for (const name of names) {
      const rot = this.bones.getBoneRotation(name);
      if (rot) this.basePose.set(name, new THREE.Quaternion(rot.x, rot.y, rot.z, rot.w));
    }
  }

  restoreBasePose(): void {
    this.basePose.forEach((q, name) => {
      this.bones.setBoneRotation(name, q);
    });
  }

  play(): void {
    if (this.parsed) {
      this.playing = true;
    }
  }

  pause(): void {
    this.playing = false;
  }

  resume(): void {
    if (this.parsed) this.playing = true;
  }

  stop(): void {
    this.playing = false;
    this.elapsed = 0;
    this.restoreBasePose();
  }

  setLoop(loop: boolean): void {
    this.loop = loop;
  }

  setSpeed(speed: number): void {
    this.speed = Math.max(0.1, speed);
  }

  isPlaying(): boolean {
    return this.playing;
  }

  getProgress(): number {
    if (!this.parsed || this.parsed.duration <= 0) return 0;
    return this.elapsed / this.parsed.duration;
  }

  seek(progress: number): void {
    if (!this.parsed) return;
    this.elapsed = progress * this.parsed.duration;
    this.applyAt(this.getProgress());
  }

  /** 每帧更新 */
  update(deltaTime: number): boolean {
    if (!this.playing || !this.parsed) return false;
    this.elapsed += deltaTime * this.speed;
    let progress = this.parsed.duration > 0 ? this.elapsed / this.parsed.duration : 0;
    if (progress >= 1) {
      if (this.loop) {
        this.elapsed = this.elapsed % this.parsed.duration;
        progress = this.elapsed / this.parsed.duration;
      } else {
        progress = 1;
        this.playing = false;
      }
    }
    this.applyAt(progress);
    return this.playing;
  }

  /** 在指定归一化进度应用 BVH 动作到 VRM 骨骼 */
  applyAt(progress: number): void {
    if (!this.parsed || !this.vrm) return;
    const p = Math.max(0, Math.min(1, progress));
    const time = p * this.parsed.duration;
    for (const [vrmName, bvhName] of this.boneMapping) {
      const track = this.parsed.tracks.get(bvhName);
      if (!track) continue;
      const q = this.sampleTrack(track, time);
      this.bones.setBoneRotation(vrmName, q);
    }
  }

  private sampleTrack(track: BVHTrackData, time: number): THREE.Quaternion {
    const { times, rotations } = track;
    if (rotations.length === 0) return new THREE.Quaternion();
    if (rotations.length === 1) return rotations[0].clone();
    if (time <= times[0]) return rotations[0].clone();
    if (time >= times[times.length - 1]) return rotations[rotations.length - 1].clone();
    for (let i = 0; i < times.length - 1; i++) {
      if (time >= times[i] && time <= times[i + 1]) {
        const span = times[i + 1] - times[i] || 1;
        const t = (time - times[i]) / span;
        return slerp(rotations[i], rotations[i + 1], t);
      }
    }
    return rotations[rotations.length - 1].clone();
  }

  clear(): void {
    this.stop();
    this.vrm = null;
    this.parsed = null;
    this.boneMapping.clear();
    this.basePose.clear();
    this.skeletonBones = [];
  }
}

/** 单例：依赖 boneController */
export const bvhRetargeter = new BVHRetargeter(boneController);
