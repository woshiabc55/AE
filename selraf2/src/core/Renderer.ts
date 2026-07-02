// 渲染器核心：2渲3 像素管线（低分辨率 WebGL → 最近邻放大）
import * as THREE from "three";

export class Renderer {
  private renderer: THREE.WebGLRenderer;
  private renderTarget: THREE.WebGLRenderTarget;
  private postScene: THREE.Scene;
  private postCamera: THREE.OrthographicCamera;
  private postMaterial: THREE.ShaderMaterial;
  private quad: THREE.Mesh;
  readonly canvas: HTMLCanvasElement;
  private pixelScale: number;
  private baseWidth = 480; // 低分辨率基准宽度
  private baseHeight = 270;
  private disposed = false;

  constructor(container: HTMLElement, pixelScale: number) {
    this.canvas = document.createElement("canvas");
    this.canvas.className = "canvas-pixel";
    this.canvas.style.width = "100%";
    this.canvas.style.height = "100%";
    this.canvas.style.display = "block";
    container.appendChild(this.canvas);
    this.pixelScale = pixelScale;

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: false,
      powerPreference: "high-performance",
    });
    this.renderer.setPixelRatio(1);
    this.renderer.shadowMap.enabled = false;

    // 后处理：低分辨率渲染目标 → 放大回主画布
    this.renderTarget = new THREE.WebGLRenderTarget(this.baseWidth, this.baseHeight, {
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      depthBuffer: true,
    });

    this.postScene = new THREE.Scene();
    this.postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.postMaterial = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: this.renderTarget.texture },
        uResolution: { value: new THREE.Vector2(this.baseWidth, this.baseHeight) },
        uBloomThreshold: { value: 0.75 },   // 亮度阈值：只有亮于该值的部分辉光
        uBloomIntensity: { value: 0.38 },   // 辉光强度（写实战术风：克制）
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform vec2 uResolution;
        uniform float uBloomThreshold;
        uniform float uBloomIntensity;
        varying vec2 vUv;

        // 亮度提取（避开 Three.js 内置 luminance）
        float bloomLum(vec3 c) {
          return dot(c, vec3(0.299, 0.587, 0.114));
        }

        void main() {
          vec3 col = texture2D(tDiffuse, vUv).rgb;
          // === Bloom 辉光：9 邻域采样提取亮区并模糊 ===
          vec2 texel = 1.0 / uResolution;
          vec3 bloom = vec3(0.0);
          float total = 0.0;
          // 3x3 高斯核近似
          const float weights[9] = float[](0.0625, 0.125, 0.0625, 0.125, 0.25, 0.125, 0.0625, 0.125, 0.0625);
          const vec2 offsets[9] = vec2[](
            vec2(-1.0,-1.0), vec2(0.0,-1.0), vec2(1.0,-1.0),
            vec2(-1.0, 0.0), vec2(0.0, 0.0), vec2(1.0, 0.0),
            vec2(-1.0, 1.0), vec2(0.0, 1.0), vec2(1.0, 1.0)
          );
          for (int i = 0; i < 9; i++) {
            vec3 sampleCol = texture2D(tDiffuse, vUv + offsets[i] * texel).rgb;
            float l = bloomLum(sampleCol);
            // 只提取超过阈值的亮区作为辉光源
            float contrib = max(0.0, l - uBloomThreshold) / max(uBloomThreshold, 0.01);
            bloom += sampleCol * contrib * weights[i];
            total += weights[i];
          }
          bloom = bloom / max(total, 0.01);
          // 加性叠加辉光
          col += bloom * uBloomIntensity;
          // === 扫描线后处理 ===
          float scan = 0.92 + 0.08 * sin(vUv.y * uResolution.y * 3.14159);
          col *= scan;
          // 轻微暗角强化氛围
          vec2 d = vUv - 0.5;
          float vignette = 1.0 - dot(d, d) * 0.6;
          col *= vignette;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.postMaterial);
    this.postScene.add(this.quad);

    this.handleResize();
  }

  setPixelScale(scale: number) {
    this.pixelScale = scale;
    this.handleResize();
  }

  handleResize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (w === 0 || h === 0) return;
    this.renderer.setSize(w, h, false);
    // 低分辨率渲染目标尺寸
    const lowW = Math.max(120, Math.floor(w / this.pixelScale));
    const lowH = Math.max(68, Math.floor(h / this.pixelScale));
    this.baseWidth = lowW;
    this.baseHeight = lowH;
    this.renderTarget.setSize(lowW, lowH);
    this.postMaterial.uniforms.uResolution.value.set(lowW, lowH);
  }

  render(scene: THREE.Scene, camera: THREE.PerspectiveCamera) {
    if (this.disposed) return;
    // 第一遍：渲染场景到低分辨率目标
    this.renderer.setRenderTarget(this.renderTarget);
    this.renderer.render(scene, camera);
    // 第二遍：放大到主画布
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.postScene, this.postCamera);
  }

  updateCameraAspect(camera: THREE.PerspectiveCamera) {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (w === 0 || h === 0) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  dispose() {
    this.disposed = true;
    this.renderTarget.dispose();
    this.postMaterial.dispose();
    this.quad.geometry.dispose();
    this.renderer.dispose();
    if (this.canvas.parentElement) {
      this.canvas.parentElement.removeChild(this.canvas);
    }
  }
}
