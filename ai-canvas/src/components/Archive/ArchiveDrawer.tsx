// 存档管理抽屉
import { useEffect, useState } from 'react';
import { X, Plus, Trash2, FileText, Search } from 'lucide-react';
import { useArchiveStore } from '@/store/useArchiveStore';
import { useCanvasStore } from '@/store/useCanvasStore';
import { useChatStore } from '@/store/useChatStore';
import { Button } from '@/components/common/Button';
import { cn, formatTime } from '@/lib/utils';

interface ArchiveDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function ArchiveDrawer({ open, onClose }: ArchiveDrawerProps) {
  const list = useArchiveStore((s) => s.list);
  const refresh = useArchiveStore((s) => s.refresh);
  const remove = useArchiveStore((s) => s.remove);
  const create = useArchiveStore((s) => s.create);
  const save = useArchiveStore((s) => s.save);
  const setCurrent = useArchiveStore((s) => s.setCurrent);
  const currentId = useArchiveStore((s) => s.currentId);

  const [query, setQuery] = useState('');

  useEffect(() => {
    if (open) refresh();
  }, [open, refresh]);

  const filtered = list.filter((a) =>
    a.name.toLowerCase().includes(query.toLowerCase())
  );

  const handleNew = async () => {
    const arc = await create(`未命名画布 ${list.length + 1}`);
    // 清空当前画布
    useCanvasStore.getState().clear();
    useChatStore.getState().clear();
    setCurrent(arc.id);
    onClose();
  };

  const handleLoad = (id: string) => {
    const arc = list.find((a) => a.id === id);
    if (!arc) return;
    const cs = useCanvasStore.getState();
    cs.setNodes(arc.data.nodes);
    cs.setEdges(arc.data.edges);
    cs.setViewport(arc.data.viewport);
    useChatStore.getState().setMessages(arc.data.messages ?? []);
    setCurrent(id);
    setTimeout(() => cs.fitView(), 100);
    onClose();
  };

  const handleSaveCurrent = async () => {
    const cs = useCanvasStore.getState();
    const ms = useChatStore.getState().messages;
    const id = currentId ?? `arc_${Date.now()}`;
    const existing = list.find((a) => a.id === id);
    const now = Date.now();
    await save({
      id,
      name: existing?.name ?? `画布 · ${new Date().toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}`,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      thumbnail: '',
      data: { nodes: cs.nodes, edges: cs.edges, viewport: cs.viewport, messages: ms },
    });
    await refresh();
  };

  return (
    <div
      className={cn(
        'fixed inset-0 z-40 flex transition-all',
        open ? 'visible' : 'invisible'
      )}
    >
      <div
        className={cn(
          'absolute inset-0 bg-space-950/60 backdrop-blur-sm transition-opacity',
          open ? 'opacity-100' : 'opacity-0'
        )}
        onClick={onClose}
      />
      <div
        className={cn(
          'relative w-[360px] h-full bg-space-900 border-r border-space-700 shadow-panel flex flex-col transition-transform duration-300',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* 头部 */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-space-700">
          <h3 className="font-display font-semibold text-space-100 text-sm">存档管理</h3>
          <button onClick={onClose} className="text-space-300 hover:text-white p-1 rounded hover:bg-white/5">
            <X size={16} />
          </button>
        </div>

        {/* 操作 */}
        <div className="p-3 space-y-2 border-b border-space-700">
          <div className="flex gap-2">
            <Button size="sm" variant="primary" onClick={handleNew} className="flex-1">
              <Plus size={13} />
              新建画布
            </Button>
            <Button size="sm" variant="outline" onClick={handleSaveCurrent} className="flex-1">
              保存当前
            </Button>
          </div>
          <div className="relative">
            <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-space-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索存档…"
              className="w-full pl-7 pr-2 py-1.5 text-xs bg-space-800 border border-space-600 rounded text-space-100 placeholder-space-400 focus:outline-none focus:border-cyan-glow/50"
            />
          </div>
        </div>

        {/* 列表 */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
          {filtered.length === 0 ? (
            <div className="text-center text-space-400 text-xs py-12">
              {query ? '没有匹配的存档' : '暂无存档，点击「新建画布」开始'}
            </div>
          ) : (
            filtered.map((a) => (
              <div
                key={a.id}
                className={cn(
                  'group rounded-md border p-2.5 cursor-pointer transition',
                  a.id === currentId
                    ? 'bg-cyan-glow/10 border-cyan-glow/40'
                    : 'bg-space-800/50 border-space-700 hover:border-space-500 hover:bg-space-800'
                )}
                onClick={() => handleLoad(a.id)}
              >
                <div className="flex items-start gap-2">
                  <FileText size={14} className="text-cyan-glow mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-space-100 truncate font-medium">{a.name}</div>
                    <div className="text-[10px] text-space-400 mt-0.5 flex items-center gap-2">
                      <span>{a.data.nodes.length} 节点</span>
                      <span>·</span>
                      <span>{formatTime(a.updatedAt)}</span>
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`删除存档「${a.name}」？`)) remove(a.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-space-400 hover:text-coral-400 p-1 transition"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="px-3 py-2 border-t border-space-700 text-[10px] text-space-400">
          存档保存在浏览器本地（IndexedDB）
        </div>
      </div>
    </div>
  );
}
