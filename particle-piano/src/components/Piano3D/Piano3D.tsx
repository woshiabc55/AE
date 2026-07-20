import { useRef, useMemo, useCallback } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore } from '../../store/useAppStore';
import { pianoSynth } from '../../audio/PianoSynth';
import { audioEngine } from '../../audio/AudioEngine';
import type { PianoKeyData } from '../../types';

// 生成钢琴键数据 (3个八度: C3-B5, 共36键)
function generatePianoKeys(): PianoKeyData[] {
  const keys: PianoKeyData[] = [];
  const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const blackKeys = new Set([1, 3, 6, 8, 10]); // C#, D#, F#, G#, A#
  
  let whiteIndex = 0;
  for (let i = 0; i < 36; i++) {
    const note = 48 + i; // MIDI note: C3=48
    const octave = Math.floor(i / 12) + 3;
    const noteName = noteNames[i % 12];
    const isBlack = blackKeys.has(i % 12);
    
    keys.push({
      note,
      isBlack,
      label: `${noteName}${octave}`,
      frequency: 440 * Math.pow(2, (note - 69) / 12),
    });
    
    if (!isBlack) whiteIndex++;
  }
  return keys;
}

const WHITE_KEY_WIDTH = 0.92;
const BLACK_KEY_WIDTH = 0.55;
const WHITE_KEY_DEPTH = 3.5;
const BLACK_KEY_DEPTH = 2.1;
const KEY_HEIGHT = 0.35;
const BLACK_KEY_HEIGHT = 0.55;

interface WhiteKeyProps {
  position: [number, number, number];
  note: number;
  isActive: boolean;
  onPress: (note: number) => void;
  onRelease: (note: number) => void;
}

function WhiteKey({ position, note, isActive, onPress, onRelease }: WhiteKeyProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const targetY = position[1] - (isActive ? 0.08 : 0);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.position.y += (targetY - meshRef.current.position.y) * delta * 20;
    }
  });

  const handlePointerDown = useCallback((e: any) => {
    e.stopPropagation?.();
    e.nativeEvent?.preventDefault?.();
    audioEngine.resume();
    onPress(note);
    pianoSynth.playNote(note);
  }, [note, onPress]);

  const handlePointerUp = useCallback((e: any) => {
    e.stopPropagation?.();
    onRelease(note);
    pianoSynth.releaseNote(note);
  }, [note, onRelease]);

  const handlePointerEnter = useCallback((e: any) => {
    e.stopPropagation?.();
    if (e.nativeEvent?.buttons & 1) {
      audioEngine.resume();
      onPress(note);
      pianoSynth.playNote(note);
    }
  }, [note, onPress]);

  const handlePointerLeave = useCallback(() => {
    onRelease(note);
    pianoSynth.releaseNote(note);
  }, [note, onRelease]);

  return (
    <mesh
      ref={meshRef}
      position={position}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      <boxGeometry args={[WHITE_KEY_WIDTH, KEY_HEIGHT, WHITE_KEY_DEPTH]} />
      <meshStandardMaterial
        color={isActive ? '#00d4ff' : '#f0f0f5'}
        emissive={isActive ? '#00d4ff' : '#000000'}
        emissiveIntensity={isActive ? 0.8 : 0}
        metalness={0.1}
        roughness={0.3}
      />
    </mesh>
  );
}

interface BlackKeyProps {
  position: [number, number, number];
  note: number;
  isActive: boolean;
  onPress: (note: number) => void;
  onRelease: (note: number) => void;
}

function BlackKey({ position, note, isActive, onPress, onRelease }: BlackKeyProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const targetY = position[1] - (isActive ? 0.06 : 0);

  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.position.y += (targetY - meshRef.current.position.y) * delta * 20;
    }
  });

  const handlePointerDown = useCallback((e: any) => {
    e.stopPropagation?.();
    e.nativeEvent?.preventDefault?.();
    audioEngine.resume();
    onPress(note);
    pianoSynth.playNote(note);
  }, [note, onPress]);

  const handlePointerUp = useCallback((e: any) => {
    e.stopPropagation?.();
    onRelease(note);
    pianoSynth.releaseNote(note);
  }, [note, onRelease]);

  const handlePointerEnter = useCallback((e: any) => {
    e.stopPropagation?.();
    if (e.nativeEvent?.buttons & 1) {
      audioEngine.resume();
      onPress(note);
      pianoSynth.playNote(note);
    }
  }, [note, onPress]);

  const handlePointerLeave = useCallback(() => {
    onRelease(note);
    pianoSynth.releaseNote(note);
  }, [note, onRelease]);

  return (
    <mesh
      ref={meshRef}
      position={position}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      <boxGeometry args={[BLACK_KEY_WIDTH, BLACK_KEY_HEIGHT, BLACK_KEY_DEPTH]} />
      <meshStandardMaterial
        color={isActive ? '#ff2d95' : '#1a1a2e'}
        emissive={isActive ? '#ff2d95' : '#000000'}
        emissiveIntensity={isActive ? 0.6 : 0}
        metalness={0.3}
        roughness={0.2}
      />
    </mesh>
  );
}

export function Piano3D() {
  const keys = useMemo(() => generatePianoKeys(), []);
  const activeNotes = useAppStore((s) => s.activeNotes);
  const addActiveNote = useAppStore((s) => s.addActiveNote);
  const removeActiveNote = useAppStore((s) => s.removeActiveNote);

  const whiteKeyPositions = useMemo(() => {
    let whiteIndex = 0;
    return keys.map((key) => {
      if (!key.isBlack) {
        const x = (whiteIndex - 10.5) * WHITE_KEY_WIDTH;
        const pos: [number, number, number] = [x, 0, 0];
        whiteIndex++;
        return pos;
      }
      return null;
    });
  }, [keys]);

  const blackKeyPositions = useMemo(() => {
    let whiteIndex = 0;
    return keys.map((key) => {
      if (!key.isBlack) {
        whiteIndex++;
        return null;
      }
      // 黑键在两个白键之间
      const x = (whiteIndex - 1 - 10.5) * WHITE_KEY_WIDTH + WHITE_KEY_WIDTH * 0.5;
      const pos: [number, number, number] = [x, KEY_HEIGHT / 2 + BLACK_KEY_HEIGHT / 2, WHITE_KEY_DEPTH / 2 - BLACK_KEY_DEPTH / 2];
      return pos;
    });
  }, [keys]);

  const handleKeyPress = useCallback((note: number) => {
    addActiveNote(note);
  }, [addActiveNote]);

  const handleKeyRelease = useCallback((note: number) => {
    removeActiveNote(note);
  }, [removeActiveNote]);

  // 键盘映射
  const keyboardMap = useMemo(() => {
    const map: Record<string, number> = {};
    const baseNotes = [48, 50, 52, 53, 55, 57, 59, 60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83];
    const keyRows = [
      'zsxdcvgbhnjm',
      'q2w3er5t6y7u',
      'i9o0p',
    ];
    let idx = 0;
    for (const row of keyRows) {
      for (const ch of row) {
        if (idx < baseNotes.length) {
          map[ch] = baseNotes[idx];
          idx++;
        }
      }
    }
    return map;
  }, []);

  return (
    <group>
      {/* 钢琴底座 */}
      <mesh position={[0, -0.15, WHITE_KEY_DEPTH / 2 + 0.15]} receiveShadow>
        <boxGeometry args={[keys.filter(k => !k.isBlack).length * WHITE_KEY_WIDTH + 0.5, 0.15, WHITE_KEY_DEPTH + 0.5]} />
        <meshStandardMaterial color="#16213e" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* 钢琴面板 */}
      <mesh position={[0, -0.05, WHITE_KEY_DEPTH + 0.3]} receiveShadow>
        <boxGeometry args={[keys.filter(k => !k.isBlack).length * WHITE_KEY_WIDTH + 0.5, 0.05, 0.6]} />
        <meshStandardMaterial color="#0f3460" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* 白键 */}
      {keys.map((key, i) => {
        if (key.isBlack) return null;
        const pos = whiteKeyPositions[i]!;
        return (
          <WhiteKey
            key={key.note}
            position={[pos[0], pos[1] + KEY_HEIGHT / 2, pos[2] + WHITE_KEY_DEPTH / 2]}
            note={key.note}
            isActive={activeNotes.has(key.note)}
            onPress={handleKeyPress}
            onRelease={handleKeyRelease}
          />
        );
      })}

      {/* 黑键 */}
      {keys.map((key, i) => {
        if (!key.isBlack) return null;
        const pos = blackKeyPositions[i]!;
        return (
          <BlackKey
            key={key.note}
            position={pos}
            note={key.note}
            isActive={activeNotes.has(key.note)}
            onPress={handleKeyPress}
            onRelease={handleKeyRelease}
          />
        );
      })}
    </group>
  );
}