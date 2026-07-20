import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore } from '../../store/useAppStore';
import type { ParticleMode, SpectrumData } from '../../types';

const PARTICLE_COUNT = 6000;

export function ParticleField() {
  const pointsRef = useRef<THREE.Points>(null);
  const spectrumData = useAppStore((s) => s.spectrumData);
  const particleMode = useAppStore((s) => s.particleMode);
  const activeNotes = useAppStore((s) => s.activeNotes);

  const { positions, colors, sizes } = useMemo(() => {
    const pos = new Float32Array(PARTICLE_COUNT * 3);
    const col = new Float32Array(PARTICLE_COUNT * 3);
    const siz = new Float32Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // 初始分布：球体
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const radius = 2.5 + Math.random() * 3;
      pos[i * 3] = Math.cos(theta) * Math.sin(phi) * radius;
      pos[i * 3 + 1] = Math.sin(phi) * radius + 0.5;
      pos[i * 3 + 2] = Math.cos(phi) * radius;

      // 初始颜色：电光蓝到品红渐变
      const t = Math.random();
      col[i * 3] = 0 + t * 1.0;     // R: 0 -> 1.0
      col[i * 3 + 1] = 0.2 + t * 0.15; // G: 0.2 -> 0.35
      col[i * 3 + 2] = 1.0 - t * 0.4;  // B: 1.0 -> 0.6

      siz[i] = Math.random() * 0.04 + 0.015;
    }
    return { positions: pos, colors: col, sizes: siz };
  }, []);

  const basePositions = useRef(new Float32Array(positions));
  const timeRef = useRef(0);

  useFrame((_, delta) => {
    if (!pointsRef.current) return;
    timeRef.current += delta;

    const posArr = pointsRef.current.geometry.attributes.position.array as Float32Array;
    const colArr = pointsRef.current.geometry.attributes.color.array as Float32Array;
    const sizeArr = pointsRef.current.geometry.attributes.size.array as Float32Array;
    const base = basePositions.current;
    const sd = spectrumData;

    const energy = sd ? (sd.lowEnergy + sd.midEnergy + sd.highEnergy) / 3 : 0;
    const hasActiveNotes = activeNotes.size > 0;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const bx = base[i3];
      const by = base[i3 + 1];
      const bz = base[i3 + 2];
      const dist = Math.sqrt(bx * bx + by * by + bz * bz);

      switch (particleMode) {
        case 'wave': {
          const wave = Math.sin(timeRef.current * 3 + dist * 1.5) * energy * 1.5;
          posArr[i3] = bx + wave * 0.5;
          posArr[i3 + 1] = by + Math.cos(timeRef.current * 2 + dist) * energy * 0.8;
          posArr[i3 + 2] = bz + Math.sin(timeRef.current * 2.5 + dist * 0.8) * energy * 0.5;
          break;
        }
        case 'spiral': {
          const angle = Math.atan2(bz, bx) + timeRef.current * (1 + energy * 3);
          const r = Math.sqrt(bx * bx + bz * bz);
          posArr[i3] = Math.cos(angle) * r * (1 + energy * 0.3);
          posArr[i3 + 1] = by + Math.sin(timeRef.current * 2 + i * 0.01) * energy * 1.5;
          posArr[i3 + 2] = Math.sin(angle) * r * (1 + energy * 0.3);
          break;
        }
        case 'pulse': {
          const pulse = 1 + Math.sin(timeRef.current * 4 + dist * 2) * energy * 0.5;
          posArr[i3] = bx * pulse;
          posArr[i3 + 1] = by * pulse;
          posArr[i3 + 2] = bz * pulse;
          break;
        }
        case 'nebula':
        default: {
          const noise = Math.sin(timeRef.current * 0.5 + i * 0.1) * 0.3;
          const energyScale = 1 + energy * 0.5 + noise;
          posArr[i3] = bx * energyScale;
          posArr[i3 + 1] = by * energyScale;
          posArr[i3 + 2] = bz * energyScale;
          break;
        }
      }

      // 颜色随能量变化
      const colorT = energy;
      colArr[i3] = colorT * 0.8 + 0.1;       // R
      colArr[i3 + 1] = colorT * 0.3 + 0.15;    // G
      colArr[i3 + 2] = 1.0 - colorT * 0.5;     // B

      // 大小随能量变化
      sizeArr[i] = (0.015 + energy * 0.06) * (0.8 + Math.random() * 0.4);
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true;
    pointsRef.current.geometry.attributes.color.needsUpdate = true;
    pointsRef.current.geometry.attributes.size.needsUpdate = true;
  });

  const particleTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d')!;
    const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.2, 'rgba(255,255,255,0.8)');
    gradient.addColorStop(0.5, 'rgba(100,200,255,0.3)');
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 32, 32);
    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  }, []);

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={PARTICLE_COUNT}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={PARTICLE_COUNT}
          array={colors}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-size"
          count={PARTICLE_COUNT}
          array={sizes}
          itemSize={1}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.06}
        map={particleTexture}
        vertexColors
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        transparent
        opacity={0.8}
      />
    </points>
  );
}