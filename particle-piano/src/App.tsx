import { useRef, useCallback, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { Piano3D } from './components/Piano3D/Piano3D';
import { ParticleField } from './components/Particles/ParticleField';
import { PlaybackBar } from './components/AudioControls/PlaybackBar';
import { EQPanel } from './components/EQPanel/EQPanel';
import { MixerPanel } from './components/MixerPanel/MixerPanel';
import { Panel } from './components/UI/Panel';
import { useAppStore } from './store/useAppStore';
import { audioEngine } from './audio/AudioEngine';
import { pianoSynth } from './audio/PianoSynth';
import type { ParticleMode } from './types';

const PARTICLE_MODES: { mode: ParticleMode; label: string }[] = [
  { mode: 'nebula', label: 'NEBULA' },
  { mode: 'wave', label: 'WAVE' },
  { mode: 'spiral', label: 'SPIRAL' },
  { mode: 'pulse', label: 'PULSE' },
];

function Scene() {
  const controlsRef = useRef<any>(null);

  return (
    <>
      <ambientLight intensity={0.15} color="#1a1a3e" />
      <directionalLight
        position={[5, 8, 3]}
        intensity={0.6}
        color="#00d4ff"
        castShadow
      />
      <directionalLight
        position={[-5, 3, -2]}
        intensity={0.3}
        color="#ff2d95"
      />
      <pointLight position={[0, 3, 2]} intensity={0.4} color="#39ff14" />

      <Piano3D />
      <ParticleField />

      <OrbitControls
        ref={controlsRef}
        target={[0, 0.5, 1.5]}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 2.2}
        minDistance={4}
        maxDistance={15}
        enableDamping
        dampingFactor={0.08}
      />

      <EffectComposer>
        <Bloom
          luminanceThreshold={0.3}
          luminanceSmoothing={0.9}
          height={300}
          intensity={0.8}
        />
      </EffectComposer>
    </>
  );
}

// 键盘映射
const KEYBOARD_MAP: Record<string, number> = {};
(() => {
  const baseNotes = [48, 50, 52, 53, 55, 57, 59, 60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83];
  const keyRows = ['zsxdcvgbhnjm', 'q2w3er5t6y7u', 'i9o0p'];
  let idx = 0;
  for (const row of keyRows) {
    for (const ch of row) {
      if (idx < baseNotes.length) {
        KEYBOARD_MAP[ch] = baseNotes[idx];
        idx++;
      }
    }
  }
})();

export default function App() {
  const [webglError, setWebglError] = useState(false);
  const showEQPanel = useAppStore((s) => s.showEQPanel);
  const showMixerPanel = useAppStore((s) => s.showMixerPanel);
  const toggleEQPanel = useAppStore((s) => s.toggleEQPanel);
  const toggleMixerPanel = useAppStore((s) => s.toggleMixerPanel);
  const particleMode = useAppStore((s) => s.particleMode);
  const setParticleMode = useAppStore((s) => s.setParticleMode);
  const addActiveNote = useAppStore((s) => s.addActiveNote);
  const removeActiveNote = useAppStore((s) => s.removeActiveNote);

  // 初始化音频引擎
  const handleCanvasClick = useCallback(() => {
    audioEngine.init();
  }, []);

  // WebGL 错误处理
  const handleCreated = useCallback((state: any) => {
    const gl = state.gl;
    if (!gl) {
      setWebglError(true);
    }
  }, []);

  // 键盘事件
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const note = KEYBOARD_MAP[e.key.toLowerCase()];
      if (note !== undefined) {
        e.preventDefault();
        audioEngine.resume();
        addActiveNote(note);
        pianoSynth.playNote(note);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const note = KEYBOARD_MAP[e.key.toLowerCase()];
      if (note !== undefined) {
        e.preventDefault();
        removeActiveNote(note);
        pianoSynth.releaseNote(note);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [addActiveNote, removeActiveNote]);

  return (
    <div className="app-container">
      {/* 3D 场景 */}
      <div className="canvas-container" onClick={handleCanvasClick}>
        {webglError ? (
          <div className="webgl-error">
            <h2>WebGL 不可用</h2>
            <p>您的浏览器或当前环境不支持 WebGL，无法渲染 3D 场景。</p>
            <p>请使用支持 WebGL 的现代浏览器（Chrome / Edge / Firefox）。</p>
          </div>
        ) : (
          <Canvas
            camera={{ position: [0, 5, 8], fov: 50 }}
            gl={{
              antialias: true,
              alpha: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.2,
              failIfMajorPerformanceCaveat: false,
            }}
            onCreated={handleCreated}
            style={{ background: 'radial-gradient(ellipse at center, #0a0a2e 0%, #050510 100%)' }}
          >
            <Scene />
          </Canvas>
        )}

        {/* 粒子模式切换 */}
        <div className="particle-modes">
          {PARTICLE_MODES.map(({ mode, label }) => (
            <button
              key={mode}
              className={`btn-mode ${particleMode === mode ? 'active' : ''}`}
              onClick={() => setParticleMode(mode)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* 标题 */}
      <div className="app-title">
        <h1>PARTICLE PIANO</h1>
        <span className="subtitle">粒子律动钢琴</span>
      </div>

      {/* 右侧面板按钮 */}
      <div className="panel-buttons">
        <button
          className={`btn-panel-toggle ${showEQPanel ? 'active' : ''}`}
          onClick={toggleEQPanel}
          title="EQ 均衡器"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="4" y1="21" x2="4" y2="14" />
            <line x1="4" y1="10" x2="4" y2="3" />
            <line x1="12" y1="21" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12" y2="3" />
            <line x1="20" y1="21" x2="20" y2="16" />
            <line x1="20" y1="12" x2="20" y2="3" />
            <line x1="1" y1="14" x2="7" y2="14" />
            <line x1="9" y1="8" x2="15" y2="8" />
            <line x1="17" y1="16" x2="23" y2="16" />
          </svg>
        </button>
        <button
          className={`btn-panel-toggle ${showMixerPanel ? 'active' : ''}`}
          onClick={toggleMixerPanel}
          title="混音器"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="4" y1="21" x2="4" y2="14" />
            <line x1="4" y1="10" x2="4" y2="3" />
            <line x1="12" y1="21" x2="12" y2="12" />
            <line x1="12" y1="8" x2="12" y2="3" />
            <line x1="20" y1="21" x2="20" y2="16" />
            <line x1="20" y1="12" x2="20" y2="3" />
            <circle cx="4" cy="12" r="2" />
            <circle cx="12" cy="10" r="2" />
            <circle cx="20" cy="14" r="2" />
          </svg>
        </button>
      </div>

      {/* 滑出面板 */}
      <Panel
        show={showEQPanel}
        onClose={toggleEQPanel}
        title="EQUALIZER"
        position="right"
        accentColor="#00d4ff"
      >
        <EQPanel />
      </Panel>

      <Panel
        show={showMixerPanel}
        onClose={toggleMixerPanel}
        title="MIXER"
        position="right"
        accentColor="#ff2d95"
      >
        <MixerPanel />
      </Panel>

      {/* 播放控制栏 */}
      <PlaybackBar />
    </div>
  );
}