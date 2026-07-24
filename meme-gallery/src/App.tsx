import { useMemo, useState } from 'react'
import { Search, Sparkles, TrendingUp, Calendar, Filter, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { memes, categories, yearList, type Category, type Meme } from '@/data/memes'
import { MemeCard } from '@/components/MemeCard'
import { MemeDetailDialog } from '@/components/MemeDetailDialog'

type SortKey = 'year-desc' | 'year-asc' | 'popularity-desc' | 'popularity-asc'

const sortOptions: { value: SortKey; label: string }[] = [
  { value: 'year-desc', label: '年份 最新' },
  { value: 'year-asc', label: '年份 最早' },
  { value: 'popularity-desc', label: '热度 最高' },
  { value: 'popularity-asc', label: '热度 最低' },
]

function App() {
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState<Category | '全部'>('全部')
  const [activeYear, setActiveYear] = useState<number | '全部'>('全部')
  const [onlyPopular, setOnlyPopular] = useState(false)
  const [sort, setSort] = useState<SortKey>('year-desc')
  const [selected, setSelected] = useState<Meme | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    let list = memes.filter((m) => {
      if (activeCategory !== '全部' && m.category !== activeCategory) return false
      if (activeYear !== '全部' && m.year !== activeYear) return false
      if (onlyPopular && !m.stillPopular) return false
      if (!q) return true
      return (
        m.name.toLowerCase().includes(q) ||
        m.pinyin.toLowerCase().includes(q) ||
        m.tagline.toLowerCase().includes(q) ||
        m.meaning.toLowerCase().includes(q) ||
        m.origin.toLowerCase().includes(q) ||
        m.emotion.toLowerCase().includes(q)
      )
    })
    list = [...list].sort((a, b) => {
      switch (sort) {
        case 'year-desc':
          return b.year - a.year || b.popularity - a.popularity
        case 'year-asc':
          return a.year - b.year || b.popularity - a.popularity
        case 'popularity-desc':
          return b.popularity - a.popularity
        case 'popularity-asc':
          return a.popularity - b.popularity
      }
    })
    return list
  }, [query, activeCategory, activeYear, onlyPopular, sort])

  const stats = useMemo(() => {
    const total = memes.length
    const popular = memes.filter((m) => m.stillPopular).length
    const years = yearList.length
    const avgPop = Math.round(
      memes.reduce((s, m) => s + m.popularity, 0) / total,
    )
    return { total, popular, years, avgPop }
  }, [])

  const openDetail = (m: Meme) => {
    setSelected(m)
    setDetailOpen(true)
  }

  const resetFilters = () => {
    setQuery('')
    setActiveCategory('全部')
    setActiveYear('全部')
    setOnlyPopular(false)
    setSort('year-desc')
  }

  const hasFilter =
    query !== '' ||
    activeCategory !== '全部' ||
    activeYear !== '全部' ||
    onlyPopular ||
    sort !== 'year-desc'

  return (
    <div className="min-h-screen bg-background">
      {/* 顶部跑马灯 */}
      <div className="overflow-hidden border-b border-border bg-primary text-primary-foreground">
        <div className="flex whitespace-nowrap py-1.5 animate-marquee">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="flex shrink-0 items-center">
              {memes.slice(0, 15).map((m) => (
                <span
                  key={m.id}
                  className="mx-4 text-xs font-medium tracking-wide"
                >
                  #{m.name}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Hero */}
      <header className="relative overflow-hidden border-b border-border">
        <div className="paper-grain absolute inset-0 opacity-60" />
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-20">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <div className="mb-5 flex items-center gap-3">
                <div className="seal px-3 py-1 text-sm">第 2019–2026 辑</div>
                <span className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
                  Internet Slang Archive
                </span>
              </div>
              <h1 className="font-display text-5xl font-black leading-none text-foreground sm:text-6xl md:text-7xl">
                热梗
                <span className="text-primary">档案馆</span>
              </h1>
              <p className="mt-4 max-w-2xl font-serif-cn text-lg leading-relaxed text-foreground/80">
                收录 {stats.total} 条中国互联网年度热门梗，附配图、出处、用法与情绪内核。
                <br />
                从「躺平」到「背手负鼠」，每一个梗都是一代人的集体情绪切片。
              </p>
              {/* 搜索框 */}
              <div className="mt-7 flex max-w-xl items-center gap-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="搜索梗名 / 拼音 / 出处 / 情绪…"
                    className="rounded-sm pl-9"
                  />
                </div>
                {hasFilter && (
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={resetFilters}
                    title="重置筛选"
                  >
                    <X className="size-4" />
                  </Button>
                )}
              </div>
            </div>

            {/* 统计面板 */}
            <div className="grid grid-cols-2 gap-3 md:grid-cols-1 md:gap-2">
              {[
                { label: '收录梗数', value: stats.total, icon: Sparkles },
                { label: '仍在流行', value: stats.popular, icon: TrendingUp },
                { label: '覆盖年份', value: stats.years, icon: Calendar },
                { label: '平均热度', value: stats.avgPop, icon: Filter },
              ].map(({ label, value, icon: Icon }) => (
                <div
                  key={label}
                  className="flex items-center gap-3 border border-border bg-card px-4 py-3"
                >
                  <Icon className="size-4 text-primary" />
                  <div>
                    <div className="font-serif-cn text-2xl font-bold leading-none">
                      {value}
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {label}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* 筛选栏 */}
      <div className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/70">
        <div className="mx-auto max-w-7xl space-y-3 px-4 py-3 sm:px-6">
          {/* 年份筛选 */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
              <Calendar className="size-3" /> 年份
            </span>
            <button
              onClick={() => setActiveYear('全部')}
              className={`rounded-sm px-2.5 py-1 text-xs transition-colors ${
                activeYear === '全部'
                  ? 'bg-foreground text-background'
                  : 'bg-muted hover:bg-muted/70'
              }`}
            >
              全部
            </button>
            {yearList.map((y) => (
              <button
                key={y}
                onClick={() => setActiveYear(y)}
                className={`rounded-sm px-2.5 py-1 text-xs transition-colors ${
                  activeYear === y
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted hover:bg-muted/70'
                }`}
              >
                {y}
              </button>
            ))}
          </div>

          {/* 分类 + 排序 */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <Filter className="size-3" /> 分类
              </span>
              <button
                onClick={() => setActiveCategory('全部')}
                className={`rounded-sm px-2.5 py-1 text-xs transition-colors ${
                  activeCategory === '全部'
                    ? 'bg-foreground text-background'
                    : 'bg-muted hover:bg-muted/70'
                }`}
              >
                全部
              </button>
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setActiveCategory(c)}
                  className={`rounded-sm px-2.5 py-1 text-xs transition-colors ${
                    activeCategory === c
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted hover:bg-muted/70'
                  }`}
                >
                  {c}
                </button>
              ))}
              <Separator orientation="vertical" className="mx-1 h-5" />
              <button
                onClick={() => setOnlyPopular((v) => !v)}
                className={`rounded-sm px-2.5 py-1 text-xs transition-colors ${
                  onlyPopular
                    ? 'bg-emerald-600 text-white'
                    : 'bg-muted hover:bg-muted/70'
                }`}
              >
                仅看仍流行
              </button>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="outline" className="font-mono">
                共 {filtered.length} 条
              </Badge>
              <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
                <SelectTrigger className="h-8 w-[130px] rounded-sm text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map((o) => (
                    <SelectItem key={o.value} value={o.value} className="text-xs">
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      {/* 卡片网格 */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
            <div className="seal px-3 py-1 text-sm">未命中</div>
            <p className="font-serif-cn text-lg">没找到匹配的梗</p>
            <p className="text-sm text-muted-foreground">
              换个关键词或重置筛选试试
            </p>
            <Button variant="outline" onClick={resetFilters} className="mt-2">
              重置筛选
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {filtered.map((m, i) => (
              <MemeCard
                key={m.id}
                meme={m}
                index={i}
                onOpen={() => openDetail(m)}
              />
            ))}
          </div>
        )}
      </main>

      {/* 页脚 */}
      <footer className="border-t border-border bg-muted/40">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <div>
              <div className="flex items-center gap-2">
                <div className="seal px-2 py-0.5 text-xs">热梗档案馆</div>
                <span className="font-serif-cn text-sm font-bold">
                  Meme Archive of China
                </span>
              </div>
              <p className="mt-2 max-w-md text-xs leading-relaxed text-muted-foreground">
                本图鉴整理 2019–2026 年中国互联网热门梗，配图由 AI
                根据梗的语义生成，仅作示意用途；原始梗素材版权归原作者及出处平台所有。
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <Badge key={c} variant="secondary" className="text-xs">
                  {c}
                </Badge>
              ))}
            </div>
          </div>
          <Separator className="my-5" />
          <p className="text-center text-xs text-muted-foreground">
            数据来源：网络公开资料整理 · 配图由 AI 文生图模型生成 · 仅供学习参考
          </p>
        </div>
      </footer>

      <MemeDetailDialog
        meme={selected}
        open={detailOpen}
        onOpenChange={setDetailOpen}
      />
    </div>
  )
}

export default App
