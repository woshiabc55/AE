import { useMemo } from 'react'
import { BUILDINGS, buildingHp } from '@shared/gameData'
import { buildingCenter } from '@/engine/grid'

interface Props {
  type: string
  level: number
  gx: number
  gy: number
  selected?: boolean
  damaged?: number // 0..1 已损血比例
  destroyed?: boolean
  ghost?: boolean
  onClick?: () => void
}

// 每种建筑的低多边形风格化模型
function Model({ type, level }: { type: string; level: number }) {
  const s = 1 + (level - 1) * 0.04
  switch (type) {
    case 'townhall': {
      const tiers = Math.min(level, 4)
      return (
        <group scale={s}>
          <mesh castShadow position={[0, 0.4, 0]}>
            <boxGeometry args={[3.2, 0.8, 3.2]} />
            <meshStandardMaterial color="#9a9a9a" />
          </mesh>
          {Array.from({ length: tiers }).map((_, i) => (
            <mesh key={i} castShadow position={[0, 0.9 + i * 0.55, 0]}>
              <boxGeometry args={[2.8 - i * 0.4, 0.55, 2.8 - i * 0.4]} />
              <meshStandardMaterial color={i % 2 ? '#a8633a' : '#b5462f'} />
            </mesh>
          ))}
          <mesh castShadow position={[0, 0.9 + tiers * 0.55 + 0.3, 0]}>
            <coneGeometry args={[0.9, 0.9, 4]} />
            <meshStandardMaterial color="#3a6ea8" />
          </mesh>
        </group>
      )
    }
    case 'builderhut':
      return (
        <group scale={s}>
          <mesh castShadow position={[0, 0.35, 0]}>
            <boxGeometry args={[1.2, 0.7, 1.2]} />
            <meshStandardMaterial color="#8a5a2b" />
          </mesh>
          <mesh castShadow position={[0, 0.95, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[1, 0.7, 4]} />
            <meshStandardMaterial color="#c89a5a" />
          </mesh>
        </group>
      )
    case 'goldmine':
      return (
        <group scale={s}>
          <mesh castShadow position={[0, 0.3, 0]}>
            <boxGeometry args={[1.6, 0.6, 1.6]} />
            <meshStandardMaterial color="#6b6b6b" />
          </mesh>
          <mesh castShadow position={[0, 0.75, 0]}>
            <cylinderGeometry args={[0.5, 0.6, 0.5, 12]} />
            <meshStandardMaterial color="#3a3a3a" />
          </mesh>
          <mesh position={[0, 1.05, 0]}>
            <sphereGeometry args={[0.28, 12, 12]} />
            <meshStandardMaterial color="#f4c542" emissive="#7a5a00" emissiveIntensity={0.4} />
          </mesh>
        </group>
      )
    case 'elixircollector':
      return (
        <group scale={s}>
          <mesh castShadow position={[0, 0.3, 0]}>
            <boxGeometry args={[1.6, 0.6, 1.6]} />
            <meshStandardMaterial color="#5a4a6b" />
          </mesh>
          <mesh castShadow position={[0, 0.85, 0]}>
            <cylinderGeometry args={[0.45, 0.45, 0.7, 12]} />
            <meshStandardMaterial color="#3a2a4b" />
          </mesh>
          <mesh position={[0, 1.2, 0]}>
            <octahedronGeometry args={[0.32, 0]} />
            <meshStandardMaterial color="#b14ad8" emissive="#5a1a7a" emissiveIntensity={0.5} />
          </mesh>
        </group>
      )
    case 'goldstorage':
      return (
        <group scale={s}>
          <mesh castShadow position={[0, 0.7, 0]}>
            <cylinderGeometry args={[1, 1.1, 1.4, 16]} />
            <meshStandardMaterial color="#e0b020" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[0, 1.5, 0]}>
            <cylinderGeometry args={[1.05, 1.05, 0.2, 16]} />
            <meshStandardMaterial color="#a87a10" />
          </mesh>
        </group>
      )
    case 'elixirstorage':
      return (
        <group scale={s}>
          <mesh castShadow position={[0, 0.7, 0]}>
            <cylinderGeometry args={[1, 1.1, 1.4, 16]} />
            <meshStandardMaterial color="#9a3ac0" metalness={0.5} roughness={0.3} />
          </mesh>
          <mesh position={[0, 1.5, 0]}>
            <cylinderGeometry args={[1.05, 1.05, 0.2, 16]} />
            <meshStandardMaterial color="#6a1a8a" />
          </mesh>
        </group>
      )
    case 'cannon':
      return (
        <group scale={s}>
          <mesh castShadow position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.7, 0.85, 0.6, 16]} />
            <meshStandardMaterial color="#555" />
          </mesh>
          <mesh castShadow position={[0, 0.6, 0]} rotation={[Math.PI / 2.6, 0, 0]}>
            <cylinderGeometry args={[0.25, 0.3, 1.1, 12]} />
            <meshStandardMaterial color="#333" />
          </mesh>
        </group>
      )
    case 'archertower':
      return (
        <group scale={s}>
          <mesh castShadow position={[0, 1, 0]}>
            <cylinderGeometry args={[0.35, 0.5, 2, 10]} />
            <meshStandardMaterial color="#8a5a2b" />
          </mesh>
          <mesh castShadow position={[0, 2.1, 0]}>
            <boxGeometry args={[1, 0.5, 1]} />
            <meshStandardMaterial color="#6b4a2b" />
          </mesh>
          <mesh castShadow position={[0, 2.5, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[0.8, 0.6, 4]} />
            <meshStandardMaterial color="#b5462f" />
          </mesh>
        </group>
      )
    case 'mortar':
      return (
        <group scale={s}>
          <mesh castShadow position={[0, 0.35, 0]}>
            <cylinderGeometry args={[1, 1.2, 0.7, 16]} />
            <meshStandardMaterial color="#777" />
          </mesh>
          <mesh castShadow position={[0, 0.9, 0]} rotation={[Math.PI / 2.2, 0, 0]}>
            <cylinderGeometry args={[0.45, 0.5, 0.9, 12]} />
            <meshStandardMaterial color="#444" />
          </mesh>
        </group>
      )
    case 'wizardtower':
      return (
        <group scale={s}>
          <mesh castShadow position={[0, 1, 0]}>
            <cylinderGeometry args={[0.4, 0.6, 2, 10]} />
            <meshStandardMaterial color="#6a5a7a" />
          </mesh>
          <mesh castShadow position={[0, 2.2, 0]}>
            <boxGeometry args={[1, 0.4, 1]} />
            <meshStandardMaterial color="#4a3a5a" />
          </mesh>
          <mesh position={[0, 2.7, 0]}>
            <octahedronGeometry args={[0.4, 0]} />
            <meshStandardMaterial color="#b14ad8" emissive="#5a1a7a" emissiveIntensity={0.6} />
          </mesh>
        </group>
      )
    case 'airdefense':
      return (
        <group scale={s}>
          <mesh castShadow position={[0, 0.4, 0]}>
            <boxGeometry args={[1.4, 0.8, 1.4]} />
            <meshStandardMaterial color="#444" />
          </mesh>
          {[-0.3, 0.3].map((dx, i) => (
            <mesh key={i} castShadow position={[dx, 1, 0]} rotation={[Math.PI / 3, 0, 0]}>
              <cylinderGeometry args={[0.12, 0.12, 0.9, 8]} />
              <meshStandardMaterial color="#c0392b" />
            </mesh>
          ))}
        </group>
      )
    case 'barracks':
      return (
        <group scale={s}>
          <mesh castShadow position={[0, 0.5, 0]}>
            <boxGeometry args={[2.2, 1, 1.6]} />
            <meshStandardMaterial color="#8a5a2b" />
          </mesh>
          <mesh castShadow position={[0, 1.2, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[1.5, 0.7, 4]} />
            <meshStandardMaterial color="#6b4a2b" />
          </mesh>
          <mesh position={[0.9, 1.9, 0]}>
            <boxGeometry args={[0.06, 0.8, 0.06]} />
            <meshStandardMaterial color="#333" />
          </mesh>
          <mesh position={[1.15, 2.1, 0]}>
            <planeGeometry args={[0.5, 0.35]} />
            <meshStandardMaterial color="#c0392b" side={2} />
          </mesh>
        </group>
      )
    case 'armycamp':
      return (
        <group scale={s}>
          <mesh castShadow position={[0, 0.5, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[1.3, 1, 4]} />
            <meshStandardMaterial color="#c89a5a" />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.1, 8]} />
            <meshStandardMaterial color="#ff8c2b" emissive="#a04a00" emissiveIntensity={0.8} />
          </mesh>
        </group>
      )
    case 'laboratory':
      return (
        <group scale={s}>
          <mesh castShadow position={[0, 0.5, 0]}>
            <boxGeometry args={[1.8, 1, 1.8]} />
            <meshStandardMaterial color="#4a3a5a" />
          </mesh>
          <mesh castShadow position={[0, 1.2, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[1.3, 0.6, 4]} />
            <meshStandardMaterial color="#3a2a4a" />
          </mesh>
          <mesh position={[0, 1.7, 0]}>
            <sphereGeometry args={[0.25, 12, 12]} />
            <meshStandardMaterial color="#3fd0c9" emissive="#0a7a72" emissiveIntensity={0.6} transparent opacity={0.85} />
          </mesh>
        </group>
      )
    case 'wall':
      return (
        <mesh castShadow position={[0, 0.35, 0]}>
          <boxGeometry args={[0.9, 0.7, 0.9]} />
          <meshStandardMaterial color="#888" />
        </mesh>
      )
    default:
      return (
        <mesh castShadow position={[0, 0.5, 0]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#aaa" />
        </mesh>
      )
  }
}

export default function Building3D({ type, level, gx, gy, selected, damaged = 0, destroyed, ghost, onClick }: Props) {
  const def = BUILDINGS[type]
  const size = def?.size ?? 1
  const [wx, wz] = buildingCenter(gx, gy, size)
  const hpRatio = useMemo(() => {
    if (!def) return 1
    return 1 - damaged
  }, [damaged, def])

  return (
    <group position={[wx, 0, wz]} onClick={onClick}>
      {ghost && (
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[size, size]} />
          <meshBasicMaterial color="#3fd0c9" transparent opacity={0.4} />
        </mesh>
      )}
      {!destroyed && <Model type={type} level={level} />}
      {selected && !ghost && (
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[size * 0.55, size * 0.7, 32]} />
          <meshBasicMaterial color="#f4c542" />
        </mesh>
      )}
      {damaged > 0 && !destroyed && (
        <group position={[0, def?.isWall ? 1 : 2.4, 0]}>
          <mesh>
            <planeGeometry args={[1.4, 0.16]} />
            <meshBasicMaterial color="#000" transparent opacity={0.6} />
          </mesh>
          <mesh position={[-0.7 + (hpRatio * 1.4) / 2, 0, 0.01]}>
            <planeGeometry args={[hpRatio * 1.4, 0.12]} />
            <meshBasicMaterial color={hpRatio > 0.5 ? '#6fae4a' : hpRatio > 0.25 ? '#f4c542' : '#c0392b'} />
          </mesh>
        </group>
      )}
    </group>
  )
}
