import type { PoseData, BoneRotationMap, ExpressionValueMap } from "@/types";
import type { boneController } from "./BoneController";
import type { expressionController } from "./ExpressionController";

/**
 * 姿态序列化：从控制器捕获当前姿态，或反向应用
 * 用于关键帧录制与项目存档
 */
export class PoseSerializer {
  /** 从控制器捕获当前完整姿态 */
  static capture(
    bones: typeof boneController,
    expressions: typeof expressionController,
  ): PoseData {
    return {
      boneRotations: bones.captureCurrentRotations() as BoneRotationMap,
      expressionValues: expressions.captureCurrentValues() as ExpressionValueMap,
    };
  }

  /** 应用姿态到控制器 */
  static apply(
    pose: PoseData,
    bones: typeof boneController,
    expressions: typeof expressionController,
  ): void {
    bones.applyPose(pose);
    expressions.applyExpressions(pose.expressionValues ?? {});
  }

  /** 创建空姿态 */
  static empty(): PoseData {
    return { boneRotations: {}, expressionValues: {} };
  }

  /** 深拷贝姿态 */
  static clone(pose: PoseData): PoseData {
    return {
      boneRotations: { ...pose.boneRotations },
      expressionValues: { ...pose.expressionValues },
    };
  }

  /** 序列化为 JSON 字符串 */
  static toJSON(pose: PoseData): string {
    return JSON.stringify(pose);
  }

  /** 从 JSON 字符串反序列化 */
  static fromJSON(json: string): PoseData | null {
    try {
      const obj = JSON.parse(json);
      if (
        obj &&
        typeof obj === "object" &&
        typeof obj.boneRotations === "object" &&
        typeof obj.expressionValues === "object"
      ) {
        return obj as PoseData;
      }
      return null;
    } catch {
      return null;
    }
  }
}
