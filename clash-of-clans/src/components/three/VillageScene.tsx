import { useState, useRef, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera, ContactShadows } from '@react-three/drei'
import * as THREE from 'three'
import { BUILDINGS, VILLAGE_SIZE } from '@shared/gameData'
import { useGameStore } from '@/store/useGameStore'
import { worldToTile, inBounds } from '@/engine/grid'
import Building3D from './Building3D'

function tilesOf(type: string, x: number, y: number): string[] {
  const size = BUILDINGS[type]?.size ?? 1
  const t: string[] = []
  for (let dx = 0; dx < size; dx++) for (let dy = 0; dy < size; dy++) t.push(`${x + dx},${y + dy}`)
  return t
}

function isValidPlacement(
  type: string,
  x: number,
  y: number,
  buildings: { type: string; grid_x: number; grid_y: number }[],
  ignoreId?: number,
): boolean {
  const def = BUILDINGS[type]
  if (!def) return false
  const size = def.size
  if (x < 0 || y < 0 || x + size > VILLAGE_SIZE || y + size > VILLAGE_SIZE) return false
  const tiles = new Set(tilesOf(type, x, y))
  for (const b of buildings) {
    if ((b as any).id === ignoreId) continue
    for (const t of tilesOf(b.type, b.grid_x, b.grid_y)) if (tiles.has(t)) return false
  }
  return true
}

function Terrain({ onHover, onPlace }: { onHover: (t: [number, number] | null) => void; onPlace: (t: [number, number]) => void }) {
  return (
    <group>
      {/* 草地 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow
        onPointerMove={(e) => { e.stopPropagation(); onHover(worldToTile(e.point.x, e.point.z)) }}
        onPointerDown={(e) => { e.stopPropagation(); onPlace(worldToTile(e.point.x, e.point.z)) }}
        onPointerLeave={() => onHover(null)}
      >
        <planeGeometry args={[VILLAGE_SIZE, VILLAGE_SIZE]} />
        <meshStandardMaterial color="#6fae4a" />
      </mesh>
      {/* 网格线 */}
      <gridHelper args={[VILLAGE_SIZE, VILLAGE_SIZE, '#4f8a32', '#5a9a3a']} position={[0, 0, 0]} />
      {/* 边界 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 0]}>
        <ringGeometry args={[VILLAGE_SIZE / 2, VILLAGE_SIZE / 2 + 0.3, 4]} />
        <meshBasicMaterial color="#3a2a1a" />
      </mesh>
      {/* 装饰树 */}
      {DECOR_TREES.map((p, i) => (
        <group key={i} position={p}>
          <mesh castShadow position={[0, 0.4, 0]}><cylinderGeometry args={[0.12, 0.16, 0.8, 6]} /><meshStandardMaterial color="#5a3a1a" /></mesh>
          <mesh castShadow position={[0, 1.1, 0]}><coneGeometry args={[0.5, 1, 7]} /><meshStandardMaterial color="#3a6a2a" /></mesh>
        </group>
      ))}
    </group>
  )
}

const DECOR_TREES: [number, number, number][] = [
  [-13, 0, -11], [-14, 0, 6], [12, 0, -13], [13, 0, 11], [-12, 0, 12], [11, 0, -10], [-13, 0, -2], [10, 0, 13],
]

function GhostBuilding({ type, x, y, valid }: { type: string; x: number; y: number; valid: boolean }) {
  return (
    <group>
      <mesh position={[x + (BUILDINGS[type]?.size ?? 1) / 2 - VILLAGE_SIZE / 2, 0.05, y + (BUILDINGS[type]?.size ?? 1) / 2 - VILLAGE_SIZE / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[BUILDINGS[type]?.size ?? 1, BUILDINGS[type]?.size ?? 1]} />
        <meshBasicMaterial color={valid ? '#3fd0c9' : '#c0392b'} transparent opacity={0.5} />
      </mesh>
      <group position={[x + (BUILDINGS[type]?.size ?? 1) / 2 - VILLAGE_SIZE / 2, 0, y + (BUILDINGS[type]?.size ?? 1) / 2 - VILLAGE_SIZE / 2]}>
        <Building3D type={type} level={1} gx={x} gy={y} ghost />
      </group>
    </group>
  )
}

export default function VillageScene() {
  const buildings = useGameStore((s) => s.buildings)
  const buildMode = useGameStore((s) => s.buildMode)
  const selectedBuildingId = useGameStore((s) => s.selectedBuildingId)
  const selectBuilding = useGameStore((s) => s.selectBuilding)
  const placeBuilding = useGameStore((s) => s.placeBuilding)
  const cancelBuildMode = useGameStore((s) => s.cancelBuildMode)
  const [hover, setHover] = useState<[number, number] | null>(null)

  const movingId = buildMode && 'buildingId' in buildMode ? buildMode.buildingId : null
  const ghostType = buildMode ? buildMode.type : null

  const ghostPos = useMemo<[number, number] | null>(() => {
    if (!buildMode || !ghostType || !hover) return null
    const size = BUILDINGS[ghostType].size
    let [gx, gy] = hover
    gx = Math.max(0, Math.min(gx, VILLAGE_SIZE - size))
    gy = Math.max(0, Math.min(gy, VILLAGE_SIZE - size))
    return [gx, gy]
  }, [buildMode, ghostType, hover])

  const ghostValid = useMemo(() => {
    if (!ghostPos || !ghostType) return false
    return isValidPlacement(ghostType, ghostPos[0], ghostPos[1], buildings, movingId ?? undefined)
  }, [ghostPos, ghostType, buildings, movingId])

  const handlePlace = (tile: [number, number]) => {
    if (!buildMode || !ghostType) {
      selectBuilding(null)
      return
    }
    const size = BUILDINGS[ghostType].size
    const gx = Math.max(0, Math.min(tile[0], VILLAGE_SIZE - size))
    const gy = Math.max(0, Math.min(tile[1], VILLAGE_SIZE - size))
    if (isValidPlacement(ghostType, gx, gy, buildings, movingId ?? undefined)) {
      placeBuilding(gx, gy)
    }
  }

  return (
    <Canvas shadows dpr={[1, 2]} className="absolute inset-0">
      <color attach="background" args={['#9ec9e8']} />
      <fog attach="fog" args={['#9ec9e8', 30, 60]} />
      <PerspectiveCamera makeDefault position={[16, 18, 16]} fov={42} />
      <OrbitControls
        target={[0, 0, 0]}
        enablePan={false}
        minDistance={12}
        maxDistance={34}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 2.4}
        enableDamping
      />
      <hemisphereLight args={['#cfe8ff', '#5a7a3a', 0.9]} />
      <ambientLight intensity={0.35} />
      <directionalLight
        position={[14, 22, 8]}
        intensity={1.5}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-camera-near={1}
        shadow-camera-far={60}
      />
      <Terrain onHover={setHover} onPlace={handlePlace} />
      <ContactShadows position={[0, 0.01, 0]} opacity={0.35} scale={VILLAGE_SIZE} blur={2.4} far={6} />

      {buildings
        .filter((b) => b.id !== movingId)
        .map((b) => (
          <Building3D
            key={b.id}
            type={b.type}
            level={b.level}
            gx={b.grid_x}
            gy={b.grid_y}
            selected={selectedBuildingId === b.id}
            destroyed={false}
            onClick={() => {
              if (buildMode) return
              selectBuilding(selectedBuildingId === b.id ? null : b.id)
            }}
          />
        ))}

      {buildMode && ghostType && ghostPos && (
        <GhostBuilding type={ghostType} x={ghostPos[0]} y={ghostPos[1]} valid={ghostValid} />
      )}

      {/* 取消建造模式提示 */}
      {buildMode && (
        <CancelRing onCancel={cancelBuildMode} />
      )}
    </Canvas>
  )
}

function CancelRing({ onCancel }: { onCancel: () => void }) {
  // 占位：取消由 UI 按钮处理，此处保留扩展点
  return null
}
