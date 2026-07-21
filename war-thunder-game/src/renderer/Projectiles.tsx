// src/renderer/Projectiles.tsx
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Projectile } from '@engine/types';

interface Props {
  projectiles: Projectile[];
}

// 用 InstancedMesh 渲染所有弹丸（高性能）
export function Projectiles({ projectiles }: Props) {
  const tracerRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);

  useFrame(() => {
    if (!tracerRef.current) return;
    for (let i = 0; i < projectiles.length; i++) {
      const p = projectiles[i];
      if (i >= tracerRef.current.count) break;
      dummy.position.set(p.position.x, p.position.y, p.position.z);
      const dir = new THREE.Vector3(p.velocity.x, p.velocity.y, p.velocity.z).normalize();
      // 朝向速度方向
      dummy.lookAt(dummy.position.clone().add(dir));
      dummy.scale.set(0.05, 0.05, 1.5);
      dummy.updateMatrix();
      tracerRef.current.setMatrixAt(i, dummy.matrix);
      const c = p.tracerColor ?? 0xffe070;
      color.set(c);
      tracerRef.current.setColorAt(i, color);
    }
    // 隐藏多余实例
    for (let i = projectiles.length; i < 100; i++) {
      dummy.scale.set(0, 0, 0);
      dummy.updateMatrix();
      tracerRef.current.setMatrixAt(i, dummy.matrix);
    }
    tracerRef.current.instanceMatrix.needsUpdate = true;
    if (tracerRef.current.instanceColor) tracerRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={tracerRef} args={[undefined, undefined, 200]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color="#ffe070" toneMapped={false} />
    </instancedMesh>
  );
}
