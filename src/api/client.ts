import type { Game, Meme, Skill, CliStatusMap, CliName, ScrapeTask } from '@/types'

const BASE = '/api'

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Network error' }))
    throw new Error(err.error || `HTTP ${res.status}`)
  }
  const json = await res.json()
  return json.data as T
}

export const api = {
  // games
  listGames: (params?: { category?: string; q?: string; platform?: string }) => {
    const q = new URLSearchParams()
    if (params?.category) q.set('category', params.category)
    if (params?.q) q.set('q', params.q)
    if (params?.platform) q.set('platform', params.platform)
    return request<Game[]>(`/games?${q.toString()}`)
  },
  listGameCategories: () => request<string[]>('/games/categories'),

  // memes
  listMemes: (params?: { era?: string; q?: string }) => {
    const q = new URLSearchParams()
    if (params?.era) q.set('era', params.era)
    if (params?.q) q.set('q', params.q)
    return request<Meme[]>(`/memes?${q.toString()}`)
  },
  listMemeEras: () => request<string[]>('/memes/eras'),
  topMemes: (limit = 10) => request<Meme[]>(`/memes/top?limit=${limit}`),

  // skills
  listSkills: (cli?: CliName) =>
    request<Skill[]>(`/skills${cli ? `?cli=${cli}` : ''}`),

  // cli
  getCliStatus: () => request<CliStatusMap>('/cli/status'),
  runCli: (cli: CliName, command: string) =>
    request<{ sessionId: string; cli: CliName; command: string; status: string }>(
      '/cli/run',
      { method: 'POST', body: JSON.stringify({ cli, command }) },
    ),
  subscribeCliStream: (
    sessionId: string,
    handlers: { onData: (t: string) => void; onEnd: (s: string) => void; onHistory?: (lines: string[]) => void },
  ) => {
    const es = new EventSource(`${BASE}/cli/stream/${sessionId}`)
    es.addEventListener('history', (e) => {
      const data = JSON.parse((e as MessageEvent).data)
      handlers.onHistory?.(data.lines || [])
    })
    es.addEventListener('data', (e) => {
      const data = JSON.parse((e as MessageEvent).data)
      handlers.onData(data.text)
    })
    es.addEventListener('end', (e) => {
      const data = JSON.parse((e as MessageEvent).data)
      handlers.onEnd(data.status)
      es.close()
    })
    es.onerror = () => {
      handlers.onEnd('failed')
      es.close()
    }
    return () => es.close()
  },

  // scrape
  listScrapeTasks: () => request<ScrapeTask[]>('/scrape/tasks'),
  createScrapeTask: (type: 'game' | 'meme', targetId: string) =>
    request<ScrapeTask>('/scrape', { method: 'POST', body: JSON.stringify({ type, targetId }) }),
  subscribeScrape: (handlers: {
    onInit?: (tasks: ScrapeTask[]) => void
    onUpdate?: (task: ScrapeTask) => void
    onLog?: (payload: { taskId: string; line: string }) => void
  }) => {
    const es = new EventSource(`${BASE}/scrape/stream`)
    es.addEventListener('init', (e) => {
      const data = JSON.parse((e as MessageEvent).data)
      handlers.onInit?.(data.tasks || [])
    })
    es.addEventListener('update', (e) => {
      const data = JSON.parse((e as MessageEvent).data)
      handlers.onUpdate?.(data)
    })
    es.addEventListener('log', (e) => {
      const data = JSON.parse((e as MessageEvent).data)
      handlers.onLog?.(data)
    })
    return () => es.close()
  },
}
