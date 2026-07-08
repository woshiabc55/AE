import * as THREE from "three";
import type { ExportSettings } from "@/types";
import { downloadDataURL, downloadBlob, timestampedName } from "@/utils/file";

const RESOLUTION_MAP: Record<ExportSettings["resolution"], { width: number; height: number }> = {
  "1080p": { width: 1920, height: 1080 },
  "2k": { width: 2560, height: 1440 },
  "4k": { width: 3840, height: 2160 },
};

/**
 * 渲染导出器：将当前视口导出为 PNG 或 WebM 视频
 */
export class RenderExporter {
  /**
   * 导出当前帧为 PNG
   */
  async exportPNG(
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera,
    settings: ExportSettings,
  ): Promise<string> {
    const size = renderer.getSize(new THREE.Vector2());
    const targetSize = RESOLUTION_MAP[settings.resolution];

    const renderTarget = new THREE.WebGLRenderTarget(targetSize.width, targetSize.height, {
      format: THREE.RGBAFormat,
      type: THREE.UnsignedByteType,
    });

    const tempCamera = camera.clone();
    tempCamera.aspect = targetSize.width / targetSize.height;
    tempCamera.updateProjectionMatrix();

    const oldBackground = scene.background;
    if (settings.transparentBackground) {
      scene.background = null;
    }

    renderer.setRenderTarget(renderTarget);
    renderer.clear();
    renderer.render(scene, tempCamera);
    const buffer = new Uint8Array(targetSize.width * targetSize.height * 4);
    renderer.readRenderTargetPixels(
      renderTarget,
      0,
      0,
      targetSize.width,
      targetSize.height,
      buffer,
    );

    // 翻转 Y 轴
    const flipped = this.flipY(buffer, targetSize.width, targetSize.height);

    const dataURL = this.arrayToDataURL(flipped, targetSize.width, targetSize.height);

    renderer.setRenderTarget(null);
    scene.background = oldBackground;
    renderTarget.dispose();

    const filename = timestampedName("vrm_studio", "png");
    downloadDataURL(dataURL, filename);
    return filename;
  }

  /**
   * 导出动画为 WebM 视频
   * @param onFrame 每帧调用，参数为归一化时间 0~1，需在此驱动模型姿态
   * @param onProgress 进度回调 0~1
   */
  async exportWebM(
    renderer: THREE.WebGLRenderer,
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera,
    settings: ExportSettings,
    durationSec: number,
    onFrame: (progress: number) => void,
    onProgress?: (progress: number) => void,
  ): Promise<string> {
    const canvas = renderer.domElement;
    const stream = canvas.captureStream(settings.fps);
    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
      ? "video/webm;codecs=vp9"
      : "video/webm";
    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: 8_000_000,
    });

    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    return new Promise<string>((resolve) => {
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "video/webm" });
        const filename = timestampedName("vrm_studio", "webm");
        downloadBlob(blob, filename);
        resolve(filename);
      };

      recorder.start();
      const totalFrames = Math.ceil(durationSec * settings.fps);
      let frame = 0;

      const renderFrame = () => {
        if (frame >= totalFrames) {
          recorder.stop();
          return;
        }
        const progress = frame / Math.max(1, totalFrames - 1);
        onFrame(progress);
        renderer.render(scene, camera);
        onProgress?.(progress);
        frame++;
        // 使用 setTimeout 让浏览器有时间编码帧
        setTimeout(renderFrame, 1000 / settings.fps);
      };
      renderFrame();
    });
  }

  /** 翻转 ImageData 的 Y 轴 */
  private flipY(buffer: Uint8Array, width: number, height: number): Uint8Array {
    const flipped = new Uint8Array(buffer.length);
    const rowSize = width * 4;
    for (let y = 0; y < height; y++) {
      const srcStart = y * rowSize;
      const dstStart = (height - 1 - y) * rowSize;
      flipped.set(buffer.subarray(srcStart, srcStart + rowSize), dstStart);
    }
    return flipped;
  }

  /** Uint8Array RGBA -> PNG dataURL */
  private arrayToDataURL(buffer: Uint8Array, width: number, height: number): string {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("无法获取 2D context");
    const imageData = ctx.createImageData(width, height);
    imageData.data.set(buffer);
    ctx.putImageData(imageData, 0, 0);
    return canvas.toDataURL("image/png");
  }
}

/** 单例 */
export const renderExporter = new RenderExporter();
