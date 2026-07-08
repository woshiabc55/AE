import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { VRMLoaderPlugin, VRMUtils, VRM, VRMHumanBoneName } from "@pixiv/three-vrm";
import type { ModelMeta, SupportedModelFormat } from "@/types";

export interface LoadedVRMModel {
  root: THREE.Group;
  vrm: VRM | null;
  meta: ModelMeta;
  isVRM: boolean;
}

/**
 * VRM / glTF 模型加载器
 * 支持 VRM 1.0 与 0.x（通过 @pixiv/three-vrm）以及标准 glTF / glb
 */
export class VRMLoader {
  private gltfLoader: GLTFLoader;

  constructor() {
    this.gltfLoader = new GLTFLoader();
    this.gltfLoader.register((parser) => new VRMLoaderPlugin(parser));
  }

  /** 从 ArrayBuffer 加载模型 */
  async loadFromArrayBuffer(
    buffer: ArrayBuffer,
    format: SupportedModelFormat,
  ): Promise<LoadedVRMModel> {
    const gltf = await this.gltfLoader.parseAsync(buffer, "");
    const scene = gltf.scene as THREE.Group;

    const vrm: VRM | null = gltf.userData?.vrm ?? null;
    const isVRM = format === "vrm" && vrm != null;

    if (isVRM && vrm) {
      // 优化网格（VRM 1.0 推荐做法）
      VRMUtils.removeUnnecessaryVertices(scene);
      VRMUtils.combineSkeletons(scene);
      // 阴影开启
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
          const mesh = obj as THREE.Mesh;
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => {
              (m as THREE.Material).toneMapped = false;
            });
          } else if (mesh.material) {
            (mesh.material as THREE.Material).toneMapped = false;
          }
        }
      });
    }

    const meta = this.extractMeta(vrm, format, scene);

    return { root: scene, vrm, meta, isVRM };
  }

  /** 从 File 加载 */
  async loadFromFile(file: File, format: SupportedModelFormat): Promise<LoadedVRMModel> {
    const buffer = await file.arrayBuffer();
    return this.loadFromArrayBuffer(buffer, format);
  }

  private extractMeta(vrm: VRM | null, format: SupportedModelFormat, scene: THREE.Group): ModelMeta {
    let boneCount = 0;
    scene.traverse((obj) => {
      if ((obj as THREE.Bone).isBone) boneCount++;
    });

    if (vrm && vrm.meta) {
      const meta = vrm.meta as
        | {
            metaVersion: "0" | "1";
            version?: string;
            name?: string;
            title?: string;
            authors?: string[];
            author?: string;
            copyrightInformation?: string;
            licenseName?: string;
            thumbnailImage?: HTMLImageElement;
            texture?: THREE.Texture;
          }
        | undefined;
      if (!meta) {
        return this.fallbackMeta(format, scene, boneCount, 0);
      }

      const isV1 = meta.metaVersion === "1";
      const version = isV1 ? "1.0" : "0.x";
      const name = (isV1 ? meta.name : meta.title) ?? "未命名模型";
      const author = isV1
        ? (meta.authors?.join(", ") || "未知")
        : (meta.author || "未知");
      const copyright = isV1
        ? (meta.copyrightInformation ?? "")
        : (meta.licenseName ?? "");

      // 缩略图：VRM1 是 HTMLImageElement，VRM0 是 THREE.Texture
      let thumbnail = "";
      if (isV1 && meta.thumbnailImage) {
        thumbnail = meta.thumbnailImage.src ?? "";
      } else if (!isV1 && meta.texture) {
        const img = meta.texture.image as HTMLImageElement | undefined;
        thumbnail = img?.src ?? "";
      }

      const expressionCount = vrm.expressionManager
        ? vrm.expressionManager.expressions.length
        : 0;

      return {
        vrmVersion: version,
        name,
        author,
        copyright,
        thumbnail,
        boneCount,
        expressionCount,
        sourceFormat: format,
      };
    }

    return this.fallbackMeta(format, scene, boneCount, 0);
  }

  private fallbackMeta(
    format: SupportedModelFormat,
    scene: THREE.Group,
    boneCount: number,
    expressionCount: number,
  ): ModelMeta {
    return {
      vrmVersion: "gltf",
      name: scene.name || "glTF 模型",
      author: "未知",
      copyright: "",
      thumbnail: "",
      boneCount,
      expressionCount,
      sourceFormat: format,
    };
  }
}

/** 单例加载器 */
export const vrmLoader = new VRMLoader();

/** VRM humanoid 标准骨骼名列表（用于骨骼面板展示） */
export const VRM_HUMAN_BONE_NAMES: VRMHumanBoneName[] = [
  "hips",
  "spine",
  "chest",
  "upperChest",
  "neck",
  "head",
  "leftEye",
  "rightEye",
  "jaw",
  "leftShoulder",
  "leftUpperArm",
  "leftLowerArm",
  "leftHand",
  "rightShoulder",
  "rightUpperArm",
  "rightLowerArm",
  "rightHand",
  "leftUpperLeg",
  "leftLowerLeg",
  "leftFoot",
  "leftToes",
  "rightUpperLeg",
  "rightLowerLeg",
  "rightFoot",
  "rightToes",
  "leftThumbMetacarpal",
  "leftThumbProximal",
  "leftThumbDistal",
  "leftIndexProximal",
  "leftIndexIntermediate",
  "leftIndexDistal",
  "leftMiddleProximal",
  "leftMiddleIntermediate",
  "leftMiddleDistal",
  "leftRingProximal",
  "leftRingIntermediate",
  "leftRingDistal",
  "leftLittleProximal",
  "leftLittleIntermediate",
  "leftLittleDistal",
  "rightThumbMetacarpal",
  "rightThumbProximal",
  "rightThumbDistal",
  "rightIndexProximal",
  "rightIndexIntermediate",
  "rightIndexDistal",
  "rightMiddleProximal",
  "rightMiddleIntermediate",
  "rightMiddleDistal",
  "rightRingProximal",
  "rightRingIntermediate",
  "rightRingDistal",
  "rightLittleProximal",
  "rightLittleIntermediate",
  "rightLittleDistal",
];
