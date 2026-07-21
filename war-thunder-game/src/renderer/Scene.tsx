// src/renderer/Scene.tsx
import { Canvas } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useGameStore } from '../store/gameStore';
import { TankModel } from './TankModel';
import { Terrain } from './Terrain';
import { Projectiles } from './Projectiles';
import { Effects } from './Effects';
import { VEHICLES_DB } from '../data/vehicles';

interface Props {
  canvasRef: (el: HTMLCanvasElement | null) => void;
}

export function Scene({ canvasRef }: Props) {
  const state = useGameStore(s => s.state);
  const cameraMode = useGameStore(s => s.cameraMode);

  return (
    <Canvas
      shadows
      camera={{ fov: 55, near: 0.1, far: 2000, position: [0, 30, -30] }}
      gl={{ antialias: true }}
      onCreated={({ gl }) => {
        gl.setClearColor('#0a0c08');
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.0;
        canvasRef(gl.domElement);
      }}
    >
      <fog attach="fog" args={['#0a0c08', 300, 900]} />
      <ambientLight intensity={0.4} color="#9090a0" />
      <directionalLight
        position={[100, 200, 100]}
        intensity={1.2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={600}
        shadow-camera-left={-300}
        shadow-camera-right={300}
        shadow-camera-top={300}
        shadow-camera-bottom={-300}
      />
      <hemisphereLight args={['#8090a0', '#3a3020', 0.4]} />

      <Terrain />

      {state && state.vehicles.map(v => (
        <TankModel
          key={v.id}
          vehicle={v}
          isPlayer={v.id === state.playerVehicleId}
        />
      ))}

      {state && <Projectiles projectiles={state.projectiles} />}
      {state && <Effects effects={state.effects} />}

      <CameraRig cameraMode={cameraMode} />
    </Canvas>
  );
}

import { useThree, useFrame } from '@react-three/fiber';

function CameraRig({ cameraMode }: { cameraMode: 'third' | 'gunner' }) {
  const { camera } = useThree();
  const state = useGameStore(s => s.state);
  useFrame(() => {
    if (!state) return;
    const player = state.vehicles.find(v => v.id === state.playerVehicleId);
    if (!player) return;
    if (cameraMode === 'third') {
      // 第三人称：跟随玩家后方上方
      const yaw = (player.heading * Math.PI) / 180;
      const dist = 14;
      const height = 7;
      const targetX = player.position.x - Math.sin(yaw) * dist;
      const targetZ = player.position.z - Math.cos(yaw) * dist;
      camera.position.lerp(new THREE.Vector3(targetX, player.position.y + height, targetZ), 0.12);
      camera.lookAt(player.position.x, player.position.y + 1.5, player.position.z);
    } else {
      // 炮手视角：炮口位置 + 朝向
      const totalYaw = (player.heading + player.turretAngle) * Math.PI / 180;
      const elevRad = player.gunElevation * Math.PI / 180;
      const eyePos = new THREE.Vector3(
        player.position.x + Math.sin(totalYaw) * 1.5,
        player.position.y + 2.4,
        player.position.z + Math.cos(totalYaw) * 1.5
      );
      const lookAt = new THREE.Vector3(
        eyePos.x + Math.sin(totalYaw) * Math.cos(elevRad) * 100,
        eyePos.y + Math.sin(elevRad) * 100,
        eyePos.z + Math.cos(totalYaw) * Math.cos(elevRad) * 100
      );
      camera.position.copy(eyePos);
      camera.lookAt(lookAt);
    }
  });
  return null;
}
