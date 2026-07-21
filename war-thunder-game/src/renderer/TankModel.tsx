// src/renderer/TankModel.tsx
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { VehicleInstance, VehicleDef } from '@engine/types';
import { VEHICLES_DB } from '../data/vehicles';

interface Props {
  vehicle: VehicleInstance;
  isPlayer?: boolean;
}

// 简化的坦克模型（程序化几何）
export function TankModel({ vehicle, isPlayer }: Props) {
  const groupRef = useRef<THREE.Group>(null);
  const turretRef = useRef<THREE.Group>(null);
  const barrelRef = useRef<THREE.Group>(null);

  const def: VehicleDef = VEHICLES_DB[vehicle.defId];

  const bodyColor = useMemo(() => {
    // 根据阵营染色：红方红色，蓝方蓝色，玩家用阵营色
    if (isPlayer) return new THREE.Color(def.color).lerp(new THREE.Color(0xffffff), 0.1);
    return vehicle.team === 'red'
      ? new THREE.Color(0x6b3a2a).lerp(new THREE.Color(def.color), 0.5)
      : new THREE.Color(0x2a3a5a).lerp(new THREE.Color(def.color), 0.5);
  }, [vehicle.team, def.color, isPlayer]);

  // 状态颜色（损伤）
  const hpRatio = vehicle.hp / vehicle.maxHp;
  const smokeOpacity = vehicle.fire.burning ? 0.3 : 0;
  const isDead = !vehicle.isAlive;

  useFrame(() => {
    if (!groupRef.current) return;
    // 同步位置
    groupRef.current.position.set(
      vehicle.position.x,
      vehicle.position.y,
      vehicle.position.z
    );
    groupRef.current.rotation.y = (vehicle.heading * Math.PI) / 180;
    // 炮塔旋转
    if (turretRef.current) {
      turretRef.current.rotation.y = (vehicle.turretAngle * Math.PI) / 180;
    }
    if (barrelRef.current) {
      barrelRef.current.rotation.x = -(vehicle.gunElevation * Math.PI) / 180;
    }
  });

  if (isDead) {
    // 死亡时显示残骸
    return (
      <group ref={groupRef}>
        <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.6, 1.2, 5]} />
          <meshStandardMaterial color="#2a1a0a" roughness={1} metalness={0.3} />
        </mesh>
        {vehicle.fire.burning && (
          <mesh position={[0, 1.5, 0]}>
            <coneGeometry args={[0.6, 1.5, 8]} />
            <meshBasicMaterial color="#ff6020" transparent opacity={0.8} />
          </mesh>
        )}
        <mesh position={[0, 3, 0]}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshBasicMaterial color="#333" transparent opacity={0.4} />
        </mesh>
      </group>
    );
  }

  return (
    <group ref={groupRef}>
      {/* 履带 */}
      <mesh position={[-1.3, 0.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.4, 0.8, 5]} />
        <meshStandardMaterial color="#1a1a14" roughness={0.9} />
      </mesh>
      <mesh position={[1.3, 0.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.4, 0.8, 5]} />
        <meshStandardMaterial color="#1a1a14" roughness={0.9} />
      </mesh>
      {/* 车体 */}
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.6, 1.2, 5]} />
        <meshStandardMaterial color={bodyColor} roughness={0.6} metalness={0.4} />
      </mesh>
      {/* 前倾斜装甲 */}
      <mesh position={[0, 1.4, 2.6]} rotation={[Math.PI / 6, 0, 0]} castShadow>
        <boxGeometry args={[2.6, 1.4, 0.2]} />
        <meshStandardMaterial color={bodyColor} roughness={0.5} metalness={0.5} />
      </mesh>
      {/* 炮塔组 */}
      <group ref={turretRef} position={[0, 1.9, 0.3]}>
        {/* 炮塔本体 */}
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[1.3, 1.5, 0.9, 12]} />
          <meshStandardMaterial color={bodyColor} roughness={0.5} metalness={0.5} />
        </mesh>
        {/* 炮塔顶 */}
        <mesh position={[0, 0.5, 0]} castShadow>
          <cylinderGeometry args={[0.4, 0.6, 0.3, 8]} />
          <meshStandardMaterial color={bodyColor} roughness={0.5} metalness={0.4} />
        </mesh>
        {/* 炮管 */}
        <group position={[0, 0.1, 1]} ref={barrelRef}>
          <mesh position={[0, 0, 1.4]} castShadow rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.12, 0.14, 3, 12]} />
            <meshStandardMaterial color="#222" roughness={0.4} metalness={0.8} />
          </mesh>
          {/* 炮口制退器 */}
          <mesh position={[0, 0, 3]} castShadow rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 0.4, 12]} />
            <meshStandardMaterial color="#1a1a14" roughness={0.4} metalness={0.8} />
          </mesh>
        </group>
      </group>
      {/* 标识：阵营三角 */}
      <mesh position={[0, 3.2, 0]}>
        <coneGeometry args={[0.3, 0.5, 4]} />
        <meshBasicMaterial color={vehicle.team === 'red' ? 0xff5050 : 0x5070ff} />
      </mesh>
      {/* 玩家高亮 */}
      {isPlayer && (
        <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.6, 2.8, 24]} />
          <meshBasicMaterial color={0x7cc043} transparent opacity={0.6} />
        </mesh>
      )}
      {/* 燃烧效果 */}
      {vehicle.fire.burning && (
        <mesh position={[0, 2.5, 0]}>
          <coneGeometry args={[0.6, 1.5, 8]} />
          <meshBasicMaterial color="#ff6020" transparent opacity={0.9} />
        </mesh>
      )}
    </group>
  );
}
