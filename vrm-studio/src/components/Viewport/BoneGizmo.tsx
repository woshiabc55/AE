import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useUIStore } from "@/store/useUIStore";
import { useModelStore, usePoseStore } from "@/store";
import { boneController } from "@/store/useModelStore";

/** 骨骼可视化：关节球 + 连接线 */
export function BoneGizmo() {
  const showBones = useUIStore((s) => s.sceneConfig.showBones);
  const modelRoot = useModelStore((s) => s.modelRoot);
  const selectedBone = usePoseStore((s) => s.selectedBone);

  const groupRef = useRef<THREE.Group>(null);
  const lineRef = useRef<THREE.LineSegments>(null);

  // 预创建材质与几何体
  const { jointGeo, lineMat, jointMat, selectedMat } = useMemo(() => {
    return {
      jointGeo: new THREE.SphereGeometry(0.012, 12, 12),
      lineMat: new THREE.LineBasicMaterial({
        color: 0xffaa00,
        transparent: true,
        opacity: 0.6,
      }),
      jointMat: new THREE.MeshBasicMaterial({
        color: 0xffaa00,
        transparent: true,
        opacity: 0.85,
      }),
      selectedMat: new THREE.MeshBasicMaterial({
        color: 0x00d9ff,
        transparent: true,
        opacity: 1,
      }),
    };
  }, []);

  useFrame(() => {
    const group = groupRef.current;
    const lineSeg = lineRef.current;
    if (!group || !lineSeg) return;

    if (!showBones || !modelRoot) {
      group.visible = false;
      lineSeg.visible = false;
      return;
    }
    group.visible = true;
    lineSeg.visible = true;

    const names = boneController.getBoneNames();
    // 同步关节球数量
    while (group.children.length < names.length) {
      const mesh = new THREE.Mesh(jointGeo, jointMat.clone());
      group.add(mesh);
    }
    while (group.children.length > names.length) {
      group.remove(group.children[group.children.length - 1]);
    }

    // 更新关节球位置
    const positions: number[] = [];
    for (let i = 0; i < names.length; i++) {
      const name = names[i];
      const bone = boneController.getBone(name);
      const mesh = group.children[i] as THREE.Mesh;
      if (bone) {
        bone.getWorldPosition(mesh.position);
        mesh.visible = true;
        const mat = mesh.material as THREE.MeshBasicMaterial;
        if (name === selectedBone) {
          mat.copy(selectedMat);
          mat.color.set(0x00d9ff);
          mesh.scale.setScalar(1.6);
        } else {
          mat.copy(jointMat);
          mat.color.set(0xffaa00);
          mesh.scale.setScalar(1);
        }
        // 收集父子连接
        const parent = bone.parent;
        if (parent) {
          for (const candidateName of names) {
            if (candidateName === name) continue;
            const candidate = boneController.getBone(candidateName);
            if (candidate === parent) {
              positions.push(mesh.position.x, mesh.position.y, mesh.position.z);
              const px = new THREE.Vector3();
              parent.getWorldPosition(px);
              positions.push(px.x, px.y, px.z);
              break;
            }
          }
        }
      } else {
        mesh.visible = false;
      }
    }

    // 更新连接线
    const lineGeo = lineSeg.geometry;
    lineGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3),
    );
    lineGeo.computeBoundingSphere();
  });

  return (
    <>
      <group ref={groupRef} />
      <lineSegments ref={lineRef}>
        <bufferGeometry />
        <primitive object={lineMat} attach="material" />
      </lineSegments>
    </>
  );
}
