import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import type { Meme } from '@/data/memes'
import { memeImageUrl } from '@/lib/image'

const categoryColor: Record<string, string> = {
  自嘲: 'bg-primary/10 text-primary border-primary/30',
  职场: 'bg-blue-500/10 text-blue-700 border-blue-500/30',
  文化: 'bg-amber-500/10 text-amber-700 border-amber-600/40',
  情绪: 'bg-pink-500/10 text-pink-700 border-pink-500/30',
  称赞: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/30',
  科技: 'bg-indigo-500/10 text-indigo-700 border-indigo-500/30',
  生活: 'bg-teal-500/10 text-teal-700 border-teal-500/30',
}

export function MemeCard({
  meme,
  index,
  onOpen,
}: {
  meme: Meme
  index: number
  onOpen: () => void
}) {
  return (
    <button
      onClick={onOpen}
      style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
      className="group animate-fade-up relative flex flex-col overflow-hidden rounded-sm border border-border bg-card text-left shadow-sm transition-all hover:-translate-y-1 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {/* 配图 */}
      <div className="relative aspect-square overflow-hidden bg-muted">
        <img
          src={memeImageUrl(meme.prompt, 'square')}
          alt={meme.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {/* 年份印章 */}
        <div className="seal absolute right-2 top-2 px-2 py-0.5 text-xs font-bold">
          {meme.year}
        </div>
        {meme.stillPopular && (
          <div className="absolute left-2 top-2 rounded-sm bg-foreground/80 px-1.5 py-0.5 text-[10px] font-medium text-background backdrop-blur">
            仍流行
          </div>
        )}
        {/* 名字浮层 */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-3 pt-8">
          <h3 className="font-serif-cn text-xl font-bold leading-tight text-white drop-shadow">
            {meme.name}
          </h3>
          <p className="mt-0.5 text-xs text-white/70">{meme.pinyin}</p>
        </div>
      </div>

      {/* 内容 */}
      <div className="flex flex-1 flex-col gap-2 p-3">
        <div className="flex items-center justify-between gap-2">
          <Badge
            variant="outline"
            className={`text-[11px] ${categoryColor[meme.category] ?? ''}`}
          >
            {meme.category}
          </Badge>
          <span className="text-[11px] text-muted-foreground">
            热度 {meme.popularity}
          </span>
        </div>

        <p className="line-clamp-2 text-sm leading-relaxed text-foreground/80">
          <span className="font-serif-cn font-semibold text-primary">
            「{meme.tagline}」
          </span>
        </p>

        <p className="line-clamp-3 text-xs leading-relaxed text-muted-foreground">
          {meme.meaning}
        </p>

        <div className="mt-auto pt-2">
          <Progress value={meme.popularity} className="h-1" />
        </div>
      </div>
    </button>
  )
}
