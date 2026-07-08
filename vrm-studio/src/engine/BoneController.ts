import * as THREE from "three";
import type { VRM } from "@pixiv/three-vrm";
import type { VRMHumanBoneName } from "@pixiv/three-vrm";
import type { BoneRotationMap, PoseData, QuaternionValue, BoneTreeNode } from "@/types";
import { valueToQuat, quatToValue, slerp } from "@/utils/math";

/**
 * 骨骼控制器：管理 VRM humanoid 骨骼的层级与旋转
 */
export class BoneController {
  private vrm: VRM | null = null;
  private root: THREE.Group | null = null;
  /** 缓存每根骨骼的初始旋转（T-Pose），用于重置 */
  private initialRotations: Map<string, THREE.Quaternion> = new Map();

  /** 骨骼分组：左右镜像用 */
  private static readonly MIRROR_MAP: Record<string, string> = {
    leftShoulder: "rightShoulder",
    leftUpperArm: "rightUpperArm",
    leftLowerArm: "rightLowerArm",
    leftHand: "rightHand",
    leftUpperLeg: "rightUpperLeg",
    leftLowerLeg: "rightLowerLeg",
    leftFoot: "rightFoot",
    leftToes: "rightToes",
    rightShoulder: "leftShoulder",
    rightUpperArm: "leftUpperArm",
    rightLowerArm: "leftLowerArm",
    rightHand: "leftHand",
    rightUpperLeg: "leftUpperLeg",
    rightLowerLeg: "leftLowerLeg",
    rightFoot: "leftFoot",
    rightToes: "leftToes",
    leftEye: "rightEye",
    rightEye: "leftEye",
  };

  setModel(root: THREE.Group, vrm: VRM | null): void {
    this.root = root;
    this.vrm = vrm;
    this.captureInitialPose();
  }

  clear(): void {
    this.vrm = null;
    this.root = null;
    this.initialRotations.clear();
  }

  /** 捕获当前姿态为初始（T-Pose） */
  captureInitialPose(): void {
    this.initialRotations.clear();
    if (!this.vrm?.humanoid) return;
    const humanoid = this.vrm.humanoid;
    const bones = humanoid.humanBones;
    for (const name of Object.keys(bones)) {
      const bone = bones[name as VRMHumanBoneName]?.node;
      if (bone) {
        this.initialRotations.set(name, bone.quaternion.clone());
      }
    }
  }

  /** 获取骨骼节点 */
  getBone(name: string): THREE.Object3D | null {
    if (!this.vrm?.humanoid) return null;
    const node = this.vrm.humanoid.humanBones[name as VRMHumanBoneName]?.node;
    return node ?? null;
  }

  /** 获取所有骨骼名（VRM humanoid） */
  getBoneNames(): string[] {
    if (!this.vrm?.humanoid) return [];
    return Object.keys(this.vrm.humanoid.humanBones);
  }

  /** 构建骨骼树（按层级） */
  buildBoneTree(): BoneTreeNode[] {
    if (!this.vrm?.humanoid) return [];
    const bones = this.vrm.humanoid.humanBones;
    const nodes: BoneTreeNode[] = [];
    const boneSet = new Set(Object.keys(bones));

    // 找到 hips 作为根，否则取第一个骨骼
    const rootName = boneSet.has("hips") ? "hips" : Object.keys(bones)[0];
    if (!rootName) return [];

    const buildNode = (name: string): BoneTreeNode => {
      const bone = bones[name as VRMHumanBoneName]?.node as THREE.Object3D | undefined;
      const children: BoneTreeNode[] = [];
      if (bone) {
        for (const child of bone.children) {
          // 在 humanoid 集合中查找对应名
          for (const candidateName of boneSet) {
            if (candidateName === name) continue;
            const candidateBone = bones[candidateName as VRMHumanBoneName]?.node;
            if (candidateBone === child) {
              children.push(buildNode(candidateName));
            }
          }
        }
      }
      return { name, displayName: prettifyBoneName(name), children };
    };

    nodes.push(buildNode(rootName));
    return nodes;
  }

  /** 设置单根骨骼旋转（四元数） */
  setBoneRotation(name: string, q: THREE.Quaternion): void {
    const bone = this.getBone(name);
    if (bone) bone.quaternion.copy(q);
  }

  /** 设置单根骨骼旋转（欧拉角度） */
  setBoneRotationEuler(name: string, xDeg: number, yDeg: number, zDeg: number): void {
    const e = new THREE.Euler(
      (xDeg * Math.PI) / 180,
      (yDeg * Math.PI) / 180,
      (zDeg * Math.PI) / 180,
      "XYZ",
    );
    const q = new THREE.Quaternion().setFromEuler(e);
    this.setBoneRotation(name, q);
  }

  /** 获取骨骼当前旋转（四元数纯对象） */
  getBoneRotation(name: string): QuaternionValue | null {
    const bone = this.getBone(name);
    if (!bone) return null;
    return quatToValue(bone.quaternion);
  }

  /** 重置到 T-Pose */
  resetToTPose(): void {
    if (!this.vrm?.humanoid) return;
    this.initialRotations.forEach((q, name) => {
      const bone = this.getBone(name);
      if (bone) bone.quaternion.copy(q);
    });
  }

  /** 镜像左右姿态（X 轴翻转） */
  mirrorPose(): void {
    const rotations: BoneRotationMap = this.captureCurrentRotations();
    this.resetToTPose();
    for (const [name, rot] of Object.entries(rotations)) {
      const mirror = BoneController.MIRROR_MAP[name];
      if (mirror) {
        const q = valueToQuat(rot);
        // X 轴镜像：y、z 取反
        const mirrored = new THREE.Quaternion(q.x, -q.y, -q.z, q.w);
        this.setBoneRotation(mirror, mirrored);
      } else {
        this.setBoneRotation(name, valueToQuat(rot));
      }
    }
  }

  /** 捕获当前所有骨骼旋转 */
  captureCurrentRotations(): BoneRotationMap {
    const result: BoneRotationMap = {};
    if (!this.vrm?.humanoid) return result;
    const bones = this.vrm.humanoid.humanBones;
    for (const name of Object.keys(bones)) {
      const rot = this.getBoneRotation(name);
      if (rot) result[name] = rot;
    }
    return result;
  }

  /** 应用完整姿态 */
  applyPose(pose: PoseData): void {
    if (!this.vrm?.humanoid) return;
    for (const [name, rot] of Object.entries(pose.boneRotations)) {
      this.setBoneRotation(name, valueToQuat(rot));
    }
  }

  /** 在两个姿态间插值（t∈[0,1]） */
  blendPoses(poseA: PoseData, poseB: PoseData, t: number): PoseData {
    const boneRotations: BoneRotationMap = {};
    const allBones = new Set([
      ...Object.keys(poseA.boneRotations),
      ...Object.keys(poseB.boneRotations),
    ]);
    for (const name of allBones) {
      const a = poseA.boneRotations[name];
      const b = poseB.boneRotations[name];
      if (a && b) {
        boneRotations[name] = quatToValue(slerp(valueToQuat(a), valueToQuat(b), t));
      } else if (b) {
        boneRotations[name] = b;
      } else if (a) {
        boneRotations[name] = a;
      }
    }
    const expressionValues: Record<string, number> = {};
    const allExpr = new Set([
      ...Object.keys(poseA.expressionValues),
      ...Object.keys(poseB.expressionValues),
    ]);
    for (const name of allExpr) {
      const a = poseA.expressionValues[name] ?? 0;
      const b = poseB.expressionValues[name] ?? 0;
      expressionValues[name] = a + (b - a) * t;
    }
    return { boneRotations, expressionValues };
  }
}

/** 把骨骼名转为可读名称 */
export function prettifyBoneName(name: string): string {
  const dict: Record<string, string> = {
    hips: "髋部",
    spine: "脊柱",
    chest: "胸部",
    upperChest: "上胸",
    neck: "颈部",
    head: "头部",
    leftEye: "左眼",
    rightEye: "右眼",
    jaw: "下巴",
    leftShoulder: "左肩",
    leftUpperArm: "左大臂",
    leftLowerArm: "左小臂",
    leftHand: "左手",
    rightShoulder: "右肩",
    rightUpperArm: "右大臂",
    rightLowerArm: "右小臂",
    rightHand: "右手",
    leftUpperLeg: "左大腿",
    leftLowerLeg: "左小腿",
    leftFoot: "左脚",
    leftToes: "左脚趾",
    rightUpperLeg: "右大腿",
    rightLowerLeg: "右小腿",
    rightFoot: "右脚",
    rightToes: "右脚趾",
  };
  return dict[name] ?? name;
}

/** 单例 */
export const boneController = new BoneController();
