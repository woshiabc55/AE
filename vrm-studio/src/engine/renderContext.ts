import type * as THREE from "three";
import type { PerspectiveCamera } from "three";

/**
 * 渲染上下文：由 ViewportCanvas 在 onCreated 时填充
 * 供渲染导出器（ExportPanel）在 Canvas 外部访问 renderer/scene/camera
 */
export const renderContext: {
  gl: THREE.WebGLRenderer | null;
  scene: THREE.Scene | null;
  camera: PerspectiveCamera | null;
} = {
  gl: null,
  scene: null,
  camera: null,
};

export function setRenderContext(
  gl: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: PerspectiveCamera,
): void {
  renderContext.gl = gl;
  renderContext.scene = scene;
  renderContext.camera = camera;
}
