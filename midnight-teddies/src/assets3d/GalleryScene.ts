import * as THREE from "three";
import type { AnimatronicId } from "@/types";
import { buildAnimatronic } from "./builders";

// 为图鉴页构建可旋转的实时 3D 预览场景
// 返回清理函数
export function createGalleryScene(
  canvas: HTMLCanvasElement,
  id: AnimatronicId,
): () => void {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setClearColor(0x0a0a0f, 1);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();
  scene.add(new THREE.AmbientLight(0x3a3a48, 0.7));

  const key = new THREE.DirectionalLight(0xfff0d8, 1.3);
  key.position.set(2, 4, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xc41e3a, 0.7);
  rim.position.set(-2, 2, -3);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0x6a4c93, 0.4);
  fill.position.set(-3, 1, 2);
  scene.add(fill);

  // 地面圆台
  const podium = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.25, 0.18, 28),
    new THREE.MeshStandardMaterial({ color: 0x1a1a22, roughness: 0.6, metalness: 0.3 }),
  );
  podium.position.y = -0.95;
  scene.add(podium);

  const model = buildAnimatronic(id);
  scene.add(model);

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 1.1, 4.4);
  camera.lookAt(0, 0.9, 0);

  function resize(): void {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w === 0 || h === 0) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  let raf = 0;
  let active = true;

  function frame(): void {
    if (!active) return;
    model.rotation.y += 0.006;
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  frame();

  return () => {
    active = false;
    cancelAnimationFrame(raf);
    ro.disconnect();
    scene.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      if (Array.isArray(m.material)) m.material.forEach((x) => x.dispose());
      else if (m.material) (m.material as THREE.Material).dispose();
    });
    renderer.dispose();
  };
}
