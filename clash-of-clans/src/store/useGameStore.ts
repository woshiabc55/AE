import { create } from 'zustand'
import { api, setToken, type Building, type Troop, type Village, type TargetSnapshot } from '@/lib/api'
import { BUILDINGS } from '@shared/gameData'

type BuildMode = { type: string } | { buildingId: number; type: string } | null

interface GameState {
  // auth
  token: string | null
  user: { id: number; username: string; trophies: number } | null
  authLoading: boolean
  // village
  village: Village | null
  buildings: Building[]
  troops: Troop[]
  storageCap: { gold: number; elixir: number }
  loading: boolean
  // ui
  selectedBuildingId: number | null
  buildMode: BuildMode // null | { type } 新建 | { buildingId, type } 移动
  showBuildMenu: boolean
  showTrainMenu: boolean
  error: string | null
  toast: string | null

  // actions
  init: () => Promise<void>
  register: (u: string, p: string) => Promise<boolean>
  login: (u: string, p: string) => Promise<boolean>
  logout: () => void
  loadVillage: () => Promise<void>
  refreshUser: () => Promise<void>
  placeBuilding: (x: number, y: number) => Promise<boolean>
  upgradeBuilding: (id: number) => Promise<void>
  startMove: (id: number) => void
  cancelBuildMode: () => void
  collectAll: () => Promise<void>
  train: (troopType: string, count: number) => Promise<void>
  selectBuilding: (id: number | null) => void
  match: () => Promise<TargetSnapshot | null>
  setError: (e: string | null) => void
  setToast: (t: string | null) => void
}

export const useGameStore = create<GameState>((set, get) => ({
  token: null,
  user: null,
  authLoading: true,
  village: null,
  buildings: [],
  troops: [],
  storageCap: { gold: 0, elixir: 0 },
  loading: false,
  selectedBuildingId: null,
  buildMode: null,
  showBuildMenu: false,
  showTrainMenu: false,
  error: null,
  toast: null,

  init: async () => {
    const token = localStorage.getItem('coc_token')
    if (!token) {
      set({ authLoading: false })
      return
    }
    setToken(token)
    try {
      const user = await api.me()
      set({ token, user, authLoading: false })
      await get().loadVillage()
    } catch {
      setToken(null)
      set({ token: null, user: null, authLoading: false })
    }
  },

  register: async (u, p) => {
    try {
      const { token, user } = await api.register(u, p)
      setToken(token)
      set({ token, user, error: null })
      await get().loadVillage()
      return true
    } catch (e: any) {
      set({ error: e.message })
      return false
    }
  },

  login: async (u, p) => {
    try {
      const { token, user } = await api.login(u, p)
      setToken(token)
      set({ token, user, error: null })
      await get().loadVillage()
      return true
    } catch (e: any) {
      set({ error: e.message })
      return false
    }
  },

  logout: () => {
    setToken(null)
    set({ token: null, user: null, village: null, buildings: [], troops: [], selectedBuildingId: null, buildMode: null, showBuildMenu: false, showTrainMenu: false })
  },

  loadVillage: async () => {
    set({ loading: true })
    try {
      const s = await api.getVillage()
      set({ village: s.village, buildings: s.buildings, troops: s.troops, storageCap: s.storageCap, loading: false })
    } catch (e: any) {
      set({ loading: false, error: e.message })
    }
  },

  refreshUser: async () => {
    try {
      const user = await api.me()
      set({ user })
    } catch {}
  },

  placeBuilding: async (x, y) => {
    const mode = get().buildMode
    if (!mode) return false
    try {
      if ('buildingId' in mode) {
        const b = await api.move(mode.buildingId, x, y)
        set((s) => ({ buildings: s.buildings.map((x2) => (x2.id === b.id ? b : x2)), buildMode: null, selectedBuildingId: b.id }))
      } else {
        const b = await api.build(mode.type, x, y)
        set((s) => ({ buildings: [...s.buildings, b], buildMode: null, selectedBuildingId: b.id }))
        get().setToast(`已开始建造 ${BUILDINGS[b.type].name}`)
      }
      await get().loadVillage()
      return true
    } catch (e: any) {
      get().setError(e.message)
      return false
    }
  },

  upgradeBuilding: async (id) => {
    try {
      await api.upgrade(id)
      get().setToast('升级已开始')
      await get().loadVillage()
    } catch (e: any) {
      get().setError(e.message)
    }
  },

  startMove: (id) => {
    const b = get().buildings.find((x) => x.id === id)
    if (!b) return
    set({ buildMode: { buildingId: id, type: b.type }, selectedBuildingId: null })
  },

  cancelBuildMode: () => set({ buildMode: null }),

  collectAll: async () => {
    try {
      const r = await api.collectAll()
      set({ village: r.village })
      if (r.goldGain > 0 || r.elixirGain > 0) get().setToast(`收集 +${r.goldGain} 金币 +${r.elixirGain} 圣水`)
    } catch (e: any) {
      get().setError(e.message)
    }
  },

  train: async (troopType, count) => {
    try {
      const r = await api.train(troopType, count)
      set({ troops: r.troops })
      get().setToast('训练完成')
    } catch (e: any) {
      get().setError(e.message)
    }
  },

  selectBuilding: (id) => set({ selectedBuildingId: id }),

  match: async () => {
    try {
      return await api.match()
    } catch (e: any) {
      get().setError(e.message)
      return null
    }
  },

  setError: (e) => set({ error: e }),
  setToast: (t) => {
    set({ toast: t })
    if (t) setTimeout(() => set({ toast: null }), 2800)
  },
}))
