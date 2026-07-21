// src/renderer/Terrain.tsx
import { useMemo } from 'react';
import * as THREE from 'three';
import { terrainHeight } from '@engine/physics';
import { MAP_POLAND } from '../data/map';

export function Terrain() {
  const map = MAP_POLAND;

  // 生成地形顶点（高度采样）
  const { geometry, texture } = useMemo(() => {
    const size = map.size;
    const segments = 80;
    const geo = new THREE.PlaneGeometry(size, size, segments, segments);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, terrainHeight(x, z));
    }
    geo.computeVertexNormals();

    // 简单纹理：绿色基底 + 噪点
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#3a4226';
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2000; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const r = Math.random() * 3;
      ctx.fillStyle = Math.random() > 0.5 ? '#4a5230' : '#2a3018';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(20, 20);
    return { geometry: geo, texture: tex };
  }, []);

  return (
    <group>
      <mesh geometry={geometry} receiveShadow>
        <meshStandardMaterial map={texture} roughness={0.95} metalness={0} />
      </mesh>
      {/* 网格线 */}
      <gridHelper args={[map.size, 50, 0x2a3018, 0x1a1f10]} position={[0, 0.05, 0]} />
      {/* 障碍物 */}
      {map.obstacles.map((o, i) => (
        <Obstacle key={i} obstacle={o} />
      ))}
      {/* 据点标记 */}
      {[
        { id: 'A', pos: [-200, 0, -150], color: '#d6a636' },
        { id: 'B', pos: [0, 0, 0], color: '#7cc043' },
        { id: 'C', pos: [200, 0, 150], color: '#d6a636' },
      ].map(cp => (
        <group key={cp.id} position={[cp.pos[0], terrainHeight(cp.pos[0], cp.pos[2]), cp.pos[2]]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[28, 32, 32]} />
            <meshBasicMaterial color={cp.color} transparent opacity={0.4} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]}>
            <ringGeometry args={[34, 36, 32]} />
            <meshBasicMaterial color={cp.color} transparent opacity={0.2} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Obstacle({ obstacle }: { obstacle: any }) {
  const y = terrainHeight(obstacle.position.x, obstacle.position.z);
  if (obstacle.type === 'rock') {
    return (
      <mesh position={[obstacle.position.x, y + obstacle.size.y / 2, obstacle.position.z]} castShadow>
        <dodecahedronGeometry args={[obstacle.size.x * 0.6]} />
        <meshStandardMaterial color="#5a554a" roughness={0.95} />
      </mesh>
    );
  }
  if (obstacle.type === 'building') {
    return (
      <group position={[obstacle.position.x, y, obstacle.position.z]} rotation={[0, (obstacle.rotation * Math.PI) / 180, 0]}>
        <mesh position={[0, obstacle.size.y / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[obstacle.size.x, obstacle.size.y, obstacle.size.z]} />
          <meshStandardMaterial color="#6b3a2a" roughness={0.95} />
        </mesh>
        <mesh position={[0, obstacle.size.y + 0.3, 0]}>
          <boxGeometry args={[obstacle.size.x + 0.4, 0.6, obstacle.size.z + 0.4]} />
          <meshStandardMaterial color="#3a2818" roughness={0.95} />
        </mesh>
      </group>
    );
  }
  if (obstacle.type === 'tree') {
    return (
      <group position={[obstacle.position.x, y, obstacle.position.z]}>
        <mesh position={[0, obstacle.size.y / 2, 0]} castShadow>
          <cylinderGeometry args={[0.15, 0.25, obstacle.size.y, 6]} />
          <meshStandardMaterial color="#3a2818" roughness={0.95} />
        </mesh>
        <mesh position={[0, obstacle.size.y, 0]} castShadow>
          <coneGeometry args={[1.5, 3, 8]} />
          <meshStandardMaterial color="#3a4a20" roughness={0.95} />
        </mesh>
      </group>
    );
  }
  if (obstacle.type === 'ridge') {
    return (
      <mesh position={[obstacle.position.x, y + obstacle.size.y / 2, obstacle.position.z]} castShadow receiveShadow>
        <boxGeometry args={[obstacle.size.x, obstacle.size.y, obstacle.size.z]} />
        <meshStandardMaterial color="#4a3a28" roughness={0.95} />
      </mesh>
    );
  }
  if (obstacle.type === 'water') {
    return (
      <mesh position={[obstacle.position.x, y + 0.1, obstacle.position.z]} rotation={[0, (obstacle.rotation * Math.PI) / 180, 0]} receiveShadow>
        <boxGeometry args={[obstacle.size.x, 0.2, obstacle.size.z]} />
        <meshStandardMaterial color="#1a3a5a" roughness={0.1} metalness={0.6} transparent opacity={0.8} />
      </mesh>
    );
  }
  return null;
}
