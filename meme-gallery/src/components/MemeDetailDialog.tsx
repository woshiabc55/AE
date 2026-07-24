import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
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

function Field({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2">
        <span className="seal px-1.5 py-0.5 text-[10px]">{label}</span>
      </div>
      <p className="text-sm leading-relaxed text-foreground/90">{children}</p>
    </div>
  )
}

export function MemeDetailDialog({
  meme,
  open,
  onOpenChange,
}: {
  meme: Meme | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  if (!meme) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-hidden p-0 sm:rounded-sm">
        <DialogHeader className="sr-only">
          <DialogTitle>{meme.name}</DialogTitle>
          <DialogDescription>{meme.tagline}</DialogDescription>
        </DialogHeader>

        <div className="grid max-h-[90vh] grid-cols-1 overflow-hidden md:grid-cols-2">
          {/* 配图 */}
          <div className="relative max-h-[40vh] overflow-hidden bg-muted md:max-h-none">
            <img
              src={memeImageUrl(meme.prompt, 'portrait_4_3')}
              alt={meme.name}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent md:bg-gradient-to-r" />
            <div className="absolute bottom-4 left-4 right-4 md:bottom-6 md:left-6">
              <div className="seal mb-2 inline-block px-2 py-1 text-xs">
                {meme.year} 年度热梗
              </div>
              <h2 className="font-serif-cn text-3xl font-black text-white drop-shadow-lg md:text-4xl">
                {meme.name}
              </h2>
              <p className="mt-1 text-sm text-white/80">{meme.pinyin}</p>
            </div>
          </div>

          {/* 详情 */}
          <ScrollArea className="max-h-[50vh] md:max-h-[90vh]">
            <div className="space-y-5 p-6">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="outline"
                  className={categoryColor[meme.category] ?? ''}
                >
                  {meme.category}
                </Badge>
                {meme.stillPopular && (
                  <Badge className="bg-emerald-600/15 text-emerald-700">
                    仍在流行
                  </Badge>
                )}
                <Badge variant="secondary" className="font-mono">
                  热度 {meme.popularity}/100
                </Badge>
              </div>

              <div>
                <p className="font-serif-cn text-lg font-semibold leading-relaxed text-primary">
                  「{meme.tagline}」
                </p>
              </div>

              <Separator />

              <Field label="释义">{meme.meaning}</Field>

              <Field label="出处">
                <span className="text-muted-foreground">{meme.origin}</span>
              </Field>

              <Field label="用法">
                <span className="italic text-foreground/80">{meme.usage}</span>
              </Field>

              <Field label="情绪内核">
                <span className="font-medium text-foreground">{meme.emotion}</span>
              </Field>

              <Separator />

              <div className="rounded-sm bg-muted/60 p-3">
                <p className="text-xs text-muted-foreground">原素材配图提示词</p>
                <p className="mt-1 font-mono text-xs leading-relaxed text-foreground/70">
                  {meme.prompt}
                </p>
              </div>
            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  )
}
