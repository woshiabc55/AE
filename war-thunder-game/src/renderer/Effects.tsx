// src/renderer/Effects.tsx
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { VisualEffect } from '@engine/types';

interface Props {
  effects: VisualEffect[];
}

export function Effects({ effects }: Props) {
  return (
    <group>
      {effects.map(e => (
        <EffectSprite key={e.id} effect={e} />
      ))}
    </group>
  );
}

function EffectSprite({ effect }: { effect: VisualEffect }) {
  const ref = useRef<THREE.Mesh>(null);
  const scale = useRef(effect.scale);

  useFrame(() => {
    if (!ref.current) return;
    const t = effect.ttl / effect.maxTtl;
    const s = effect.scale * (1.2 - t * 0.5);
    ref.current.scale.setScalar(s);
    const mat = ref.current.material as THREE.MeshBasicMaterial;
    mat.opacity = t;
  });

  if (effect.type === 'explosion') {
    return (
      <mesh ref={ref} position={[effect.position.x, effect.position.y + 1.5, effect.position.z]}>
        <sphereGeometry args={[1, 12, 12]} />
        <meshBasicMaterial color={effect.color ?? 0xff8030} transparent opacity={1} toneMapped={false} />
      </mesh>
    );
  }
  if (effect.type === 'fire') {
    return (
      <mesh ref={ref} position={[effect.position.x, effect.position.y, effect.position.z]}>
        <coneGeometry args={[0.5, 1.5, 8]} />
        <meshBasicMaterial color={effect.color ?? 0xff6020} transparent opacity={1} toneMapped={false} />
      </mesh>
    );
  }
  // hit_spark / ricochet
  return (
    <mesh ref={ref} position={[effect.position.x, effect.position.y, effect.position.z]}>
      <sphereGeometry args={[0.3, 6, 6]} />
      <meshBasicMaterial color={effect.color ?? 0xffe070} transparent opacity={1} toneMapped={false} />
    </mesh>
  );
}
