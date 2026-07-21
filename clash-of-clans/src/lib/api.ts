// 前端 API 客户端 —— 携带 JWT 调用后端
const BASE = '/api'

export function getToken(): string | null {
  return localStorage.getItem('coc_token')
}
export function setToken(t: string | null) {
  if (t) localStorage.setItem('coc_token', t)
  else localStorage.removeItem('coc_token')
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()
  const headers: Record<string, string> = { 'Content-Type': 'application/json', ...(options.headers as any) }
  if (token) headers.Authorization = `Bearer ${token}`
  const res = await fetch(`${BASE}${path}`, { ...options, headers })
  const json = await res.json()
  if (!res.ok || !json.success) {
    throw new Error(json.error || `请求失败 (${res.status})`)
  }
  return json.data as T
}

export const api = {
  register: (username: string, password: string) =>
    request<{ token: string; user: User }>('/auth/register', { method: 'POST', body: JSON.stringify({ username, password }) }),
  login: (username: string, password: string) =>
    request<{ token: string; user: User }>('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  me: () => request<User>('/auth/me'),
  getVillage: () => request<VillageState>('/village'),
  build: (type: string, x: number, y: number) =>
    request<Building>('/village/build', { method: 'POST', body: JSON.stringify({ type, x, y }) }),
  upgrade: (buildingId: number) =>
    request<Building>('/village/upgrade', { method: 'POST', body: JSON.stringify({ buildingId }) }),
  move: (buildingId: number, x: number, y: number) =>
    request<Building>('/village/move', { method: 'POST', body: JSON.stringify({ buildingId, x, y }) }),
  collectAll: () => request<{ goldGain: number; elixirGain: number; village: Village }>('/village/collect', { method: 'POST' }),
  train: (troopType: string, count: number) =>
    request<{ troops: Troop[]; capacity: { used: number; cap: number } }>('/troops/train', { method: 'POST', body: JSON.stringify({ troopType, count }) }),
  listTroops: () => request<{ troops: Troop[]; capacity: { used: number; cap: number } }>('/troops'),
  match: () => request<TargetSnapshot>('/attack/match', { method: 'POST' }),
  submitResult: (targetId: number, stars: number, destruction: number, army: { type: string; count: number }[]) =>
    request<AttackResult>('/attack/result', { method: 'POST', body: JSON.stringify({ targetId, stars, destruction, army }) }),
  leaderboard: (limit = 50) => request<{ entries: LeaderEntry[] }>(`/leaderboard?limit=${limit}`),
  profile: () => request<Profile>('/attack/profile'),
}

export interface User {
  id: number
  username: string
  trophies: number
  created_at?: string
}
export interface Village {
  id: number
  user_id: number
  town_hall_level: number
  gold: number
  elixir: number
  gems: number
  builder_huts: number
  attacks_won: number
  attacks_lost: number
  defenses_won: number
  defenses_lost: number
  best_destruction: number
}
export interface Building {
  id: number
  village_id: number
  type: string
  level: number
  grid_x: number
  grid_y: number
  state: string
  complete_at: string | null
  last_collected: string
}
export interface Troop {
  type: string
  count: number
}
export interface VillageState {
  village: Village
  buildings: Building[]
  troops: Troop[]
  storageCap: { gold: number; elixir: number }
}
export interface TargetSnapshot {
  targetId: number
  username: string
  trophies: number
  townHallLevel: number
  gold: number
  elixir: number
  buildings: { id: number; type: string; level: number; grid_x: number; grid_y: number }[]
}
export interface AttackResult {
  stars: number
  destruction: number
  rewardGold: number
  rewardElixir: number
  trophyDelta: number
  attackerTrophies: number
}
export interface LeaderEntry {
  id: number
  username: string
  trophies: number
  thLevel: number
  rank: number
}
export interface Profile {
  user: User
  village: Village
  recent: { stars: number; destruction: number; loot_gold: number; loot_elixir: number; trophy_delta: number; created_at: string; target: string }[]
}
