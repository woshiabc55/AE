/**
 * 玩家状态管理 — 基于 engine 的 PlayerProfile
 * 持久化到 localStorage（简化版，无需 IndexedDB）
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  PlayerProfile,
  VEHICLE_DATABASE,
  VEHICLE_MAP,
  type VehicleDefinition,
  type Nation,
} from '@engine/index'

interface PlayerState {
  profile: PlayerProfile
  lineup: string[]
  ownedVehicles: string[]
  researchedVehicles: string[]
  lastBattleResult: BattleResult | null

  setLineup: (ids: string[]) => void
  addToLineup: (id: string) => void
  removeFromLineup: (id: string) => void
  researchVehicle: (id: string) => void
  purchaseVehicle: (id: string) => void
  applyBattleResult: (result: BattleResult) => void
  resetProfile: () => void
}

export interface BattleResult {
  victory: boolean
  kills: number
  caps: number
  assists: number
  damage: number
  timeAlive: number
  rp: number
  sl: number
  vehicleId: string
}

/** 初始解锁的载具（每国起始） */
const STARTER_VEHICLES = ['m4_sherman', 'pz_iv_g', 't34_85', 'churchill_mk7', 'chi_ha']

function createInitialProfile(): PlayerProfile {
  const p = new PlayerProfile(80000, 200)
  STARTER_VEHICLES.forEach((id) => {
    p.ownedVehicles.add(id)
    p.researchedVehicles.add(id)
  })
  return p
}

export const usePlayerStore = create<PlayerState>()(
  persist(
    (set, get) => ({
      profile: createInitialProfile(),
      lineup: ['m4_sherman'],
      ownedVehicles: STARTER_VEHICLES,
      researchedVehicles: STARTER_VEHICLES,
      lastBattleResult: null,

      setLineup: (ids) => set({ lineup: ids.slice(0, 5) }),

      addToLineup: (id) => {
        const { lineup, ownedVehicles } = get()
        if (!ownedVehicles.includes(id)) return
        if (lineup.includes(id)) return
        if (lineup.length >= 5) return
        set({ lineup: [...lineup, id] })
      },

      removeFromLineup: (id) => {
        const { lineup } = get()
        set({ lineup: lineup.filter((v) => v !== id) })
      },

      researchVehicle: (id) => {
        const { profile } = get()
        const def = VEHICLE_MAP[id]
        if (!def) return
        if ((profile.researchPoints[id] ?? 0) >= def.cost.rp) {
          profile.completeResearch(id)
          set({
            profile,
            researchedVehicles: [...profile.researchedVehicles],
          })
        }
      },

      purchaseVehicle: (id) => {
        const { profile } = get()
        const def = VEHICLE_MAP[id]
        if (!def) return
        if (profile.purchaseVehicle(id, def.cost.sl)) {
          set({
            profile,
            ownedVehicles: [...profile.ownedVehicles],
          })
        }
      },

      applyBattleResult: (result) => {
        const { profile } = get()
        profile.silverLions += result.sl
        profile.addResearchPoints(result.vehicleId, result.rp)
        set({
          profile,
          lastBattleResult: result,
        })
      },

      resetProfile: () =>
        set({
          profile: createInitialProfile(),
          lineup: ['m4_sherman'],
          ownedVehicles: STARTER_VEHICLES,
          researchedVehicles: STARTER_VEHICLES,
          lastBattleResult: null,
        }),
    }),
    {
      name: 'war-thunder-save',
      partialize: (state) => ({
        silverLions: state.profile.silverLions,
        goldenEagles: state.profile.goldenEagles,
        researchPoints: state.profile.researchPoints,
        researchedVehicles: [...state.profile.researchedVehicles],
        ownedVehicles: [...state.profile.ownedVehicles],
        lineup: state.lineup,
      }),
      merge: (persisted, current) => {
        const p = persisted as any
        if (!p) return current
        const profile = new PlayerProfile(p.silverLions ?? 80000, p.goldenEagles ?? 200)
        profile.researchPoints = p.researchPoints ?? {}
        profile.researchedVehicles = new Set(p.researchedVehicles ?? STARTER_VEHICLES)
        profile.ownedVehicles = new Set(p.ownedVehicles ?? STARTER_VEHICLES)
        return {
          ...current,
          profile,
          lineup: p.lineup ?? ['m4_sherman'],
          ownedVehicles: [...profile.ownedVehicles],
          researchedVehicles: [...profile.researchedVehicles],
        }
      },
    },
  ),
)

/** 国家显示名 */
export const NATION_NAMES: Record<Nation, string> = {
  usa: '美国',
  germany: '德国',
  ussr: '苏联',
  britain: '英国',
  japan: '日本',
  china: '中国',
  france: '法国',
  italy: '意大利',
  sweden: '瑞典',
  israel: '以色列',
}

/** 载具类型显示名 */
export const CLASS_NAMES: Record<string, string> = {
  light_tank: '轻型坦克',
  medium_tank: '中型坦克',
  heavy_tank: '重型坦克',
  tank_destroyer: '坦克歼击车',
  spaa: '自行防空炮',
  spg: '自行火炮',
  fighter: '战斗机',
  attacker: '攻击机',
  bomber: '轰炸机',
  jet: '喷气机',
  heli: '直升机',
}

/** 获取所有可用载具 */
export function getAllVehicles(): VehicleDefinition[] {
  return VEHICLE_DATABASE
}
