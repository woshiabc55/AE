import { Grid, GizmoHelper, GizmoViewport } from "@react-three/drei";
import * as THREE from "three";
import { useUIStore } from "@/store/useUIStore";

/** 场景环境：网格地面、坐标轴、光源 */
export function SceneEnvironment() {
  const sceneConfig = useUIStore((s) => s.sceneConfig);

  return (
    <>
      {/* 环境光 */}
      <ambientLight intensity={sceneConfig.ambientIntensity} color="#fff5e6" />
      {/* 主光：右上方 45°，开启阴影 */}
      <directionalLight
        position={[4, 6, 4]}
        intensity={sceneConfig.mainLightIntensity}
        color="#ffffff"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3}
        shadow-camera-bottom={-3}
        shadow-camera-near={0.5}
        shadow-camera-far={20}
        shadow-bias={-0.0005}
      />
      {/* 补光：左下方，冷蓝色 */}
      <directionalLight
        position={[-3, 2, -3]}
        intensity={sceneConfig.fillLightIntensity}
        color="#88ccff"
      />
      {/* 顶部柔光 */}
      <hemisphereLight args={["#aaccff", "#332244", 0.3]} />

      {/* 网格地面 */}
      {sceneConfig.showGrid && (
        <>
          <Grid
            args={[20, 20]}
            cellSize={0.5}
            cellThickness={0.5}
            cellColor="#1a3a4a"
            sectionSize={2.5}
            sectionThickness={1}
            sectionColor="#00d9ff"
            fadeDistance={25}
            fadeStrength={1.5}
            infiniteGrid
            position={[0, 0, 0]}
          />
          {/* 阴影接收平面 */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
            <planeGeometry args={[20, 20]} />
            <shadowMaterial transparent opacity={0.35} color="#000000" />
          </mesh>
        </>
      )}

      {/* 坐标轴指示器（右下角） */}
      <GizmoHelper alignment="bottom-right" margin={[72, 72]}>
        <GizmoViewport
          axisColors={["#ff2e88", "#00ff88", "#00d9ff"]}
          labelColor="#e8e8f0"
        />
      </GizmoHelper>

      {/* 背景色 */}
      <color attach="background" args={[sceneConfig.backgroundColor]} />
    </>
  );
}

/** 工具：将 hex 颜色转 THREE.Color，供其他组件使用 */
export function toColor(hex: string): THREE.Color {
  return new THREE.Color(hex);
}
