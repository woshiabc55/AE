import type { VRM } from "@pixiv/three-vrm";
import type { ExpressionValueMap } from "@/types";

/**
 * 表情控制器：管理 VRM 1.0 expressionManager 的 BlendShape 权重
 */
export class ExpressionController {
  private vrm: VRM | null = null;
  private expressionNames: string[] = [];

  setModel(vrm: VRM | null): void {
    this.vrm = vrm;
    this.expressionNames = [];
    if (vrm?.expressionManager) {
      this.expressionNames = vrm.expressionManager.expressions.map(
        (e) => e.expressionName,
      );
    }
  }

  clear(): void {
    this.vrm = null;
    this.expressionNames = [];
  }

  /** 获取可用表情名 */
  getExpressionNames(): string[] {
    return this.expressionNames;
  }

  /** 设置单个表情权重（0~1） */
  setExpression(name: string, value: number): void {
    if (!this.vrm?.expressionManager) return;
    const v = Math.max(0, Math.min(1, value));
    this.vrm.expressionManager.setValue(name, v);
  }

  /** 批量应用表情值 */
  applyExpressions(values: ExpressionValueMap): void {
    if (!this.vrm?.expressionManager) return;
    // 先全部清零
    this.vrm.expressionManager.resetValues();
    for (const [name, value] of Object.entries(values)) {
      this.setExpression(name, value);
    }
  }

  /** 获取当前表情值 */
  captureCurrentValues(): ExpressionValueMap {
    const result: ExpressionValueMap = {};
    if (!this.vrm?.expressionManager) return result;
    for (const name of this.expressionNames) {
      const val = this.vrm.expressionManager.getValue(name);
      result[name] = val ?? 0;
    }
    return result;
  }

  /** 重置所有表情为 0 */
  reset(): void {
    this.vrm?.expressionManager?.resetValues();
  }
}

/** 单例 */
export const expressionController = new ExpressionController();
