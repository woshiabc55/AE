// 顶部工具栏
import { useState, useRef } from 'react';
import {
  Plus, LayoutGrid, Undo2, Redo2, Save, Download, Trash2,
  Square, Diamond, StickyNote, Circle, LogIn, LogOut, ChevronDown, Settings,
} from 'lucide-react';
import { Button } from '@/components/common/Button';
import { useCanvasActions } from './FlowCanvas';
import { useArchiveStore } from '@/store/useArchiveStore';
import { useChatStore } from '@/store/useChatStore';
import { useCanvasStore } from '@/store/useCanvasStore';
import { exportJSON, exportMarkdown } from '@/engine/export';
import { cn, uid } from '@/lib/utils';
import type { NodeType } from '@/types';

interface ToolbarProps {
  onOpenSettings: () => void;
  onOpenArchive: () => void;
}

const NODE_OPTIONS: { type: NodeType; label: string; icon: typeof Square; color: string }[] = [
  { type: 'process', label: '流程', icon: Square, color: '#3b82f6' },
  { type: 'decision', label: '判断', icon: Diamond, color: '#facc15' },
  { type: 'note', label: '注释', icon: StickyNote, color: '#22c55e' },
  { type: 'mind', label: '思维', icon: Circle, color: '#a855f7' },
  { type: 'input', label: '输入', icon: LogIn, color: '#06b6d4' },
  { type: 'output', label: '输出', icon: LogOut, color: '#ec4899' },
];

const LAYOUT_OPTIONS = [
  { algorithm: 'dagre' as const, direction: 'TB' as const, label: '分层(TB)' },
  { algorithm: 'dagre' as const, direction: 'LR' as const, label: '分层(LR)' },
  { algorithm: 'tree' as const, direction: 'LR' as const, label: '树形(LR)' },
  { algorithm: 'tree' as const, direction: 'TB' as const, label: '树形(TB)' },
  { algorithm: 'radial' as const, direction: 'TB' as const, label: '径向' },
];

export function Toolbar({ onOpenSettings, onOpenArchive }: ToolbarProps) {
  const actions = useCanvasActions();
  const saveArchive = useArchiveStore((s) => s.save);
  const currentId = useArchiveStore((s) => s.currentId);
  const list = useArchiveStore((s) => s.list);
  const refresh = useArchiveStore((s) => s.refresh);
  const messages = useChatStore((s) => s.messages);
  const viewport = useCanvasStore((s) => s.viewport);
  const nodes = useCanvasStore((s) => s.nodes);
  const edges = useCanvasStore((s) => s.edges);

  const [addOpen, setAddOpen] = useState(false);
  const [layoutOpen, setLayoutOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const addRef = useRef<HTMLDivElement>(null);
  const layoutRef = useRef<HTMLDivElement>(null);
  const exportRef = useRef<HTMLDivElement>(null);

  // 简单的点击外部关闭
  useClickOutside(addRef, () => setAddOpen(false));
  useClickOutside(layoutRef, () => setLayoutOpen(false));
  useClickOutside(exportRef, () => setExportOpen(false));

  const handleSave = async () => {
    const id = currentId ?? uid('arc');
    const existing = list.find((a) => a.id === id);
    const now = Date.now();
    await saveArchive({
      id,
      name: existing?.name ?? `画布 · ${new Date().toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })}`,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      thumbnail: '',
      data: { nodes, edges, viewport, messages },
    });
    refresh();
  };

  return (
    <header className="h-12 flex items-center px-3 gap-2 border-b border-space-700 bg-space-900/80 backdrop-blur-md relative z-30">
      {/* Logo */}
      <div className="flex items-center gap-2 px-2 mr-1">
        <div className="w-6 h-6 rounded-md bg-gradient-to-br from-cyan-glow to-node-mind flex items-center justify-center shadow-glow">
          <div className="w-2 h-2 rounded-full bg-white" />
        </div>
        <span className="font-display font-semibold text-space-100 text-sm hidden sm:inline">
          FlowMind
        </span>
      </div>

      <div className="w-px h-6 bg-space-700" />

      {/* 添加节点 */}
      <div ref={addRef} className="relative">
        <Button size="sm" variant="primary" onClick={() => setAddOpen((v) => !v)}>
          <Plus size={14} />
          添加节点
          <ChevronDown size={12} className={cn('transition-transform', addOpen && 'rotate-180')} />
        </Button>
        {addOpen && (
          <div className="absolute top-full mt-1 left-0 w-40 bg-space-800 border border-space-600 rounded-md shadow-panel py-1 z-40 animate-fade-in">
            {NODE_OPTIONS.map((opt) => (
              <button
                key={opt.type}
                onClick={() => {
                  actions.addTypedNode(opt.type);
                  setAddOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-1.5 text-sm text-space-100 hover:bg-white/5 transition"
              >
                <opt.icon size={14} style={{ color: opt.color }} />
                {opt.label}节点
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 布局 */}
      <div ref={layoutRef} className="relative">
        <Button size="sm" variant="outline" onClick={() => setLayoutOpen((v) => !v)}>
          <LayoutGrid size={14} />
          自动布局
          <ChevronDown size={12} className={cn('transition-transform', layoutOpen && 'rotate-180')} />
        </Button>
        {layoutOpen && (
          <div className="absolute top-full mt-1 left-0 w-36 bg-space-800 border border-space-600 rounded-md shadow-panel py-1 z-40 animate-fade-in">
            {LAYOUT_OPTIONS.map((opt) => (
              <button
                key={opt.label}
                onClick={() => {
                  actions.doLayout(opt.algorithm, opt.direction);
                  setLayoutOpen(false);
                }}
                className="w-full text-left px-3 py-1.5 text-sm text-space-100 hover:bg-white/5 transition"
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 撤销/重做 */}
      <Button size="icon" variant="ghost" onClick={actions.undo} disabled={!actions.canUndo} title="撤销">
        <Undo2 size={15} />
      </Button>
      <Button size="icon" variant="ghost" onClick={actions.redo} disabled={!actions.canRedo} title="重做">
        <Redo2 size={15} />
      </Button>

      <Button size="icon" variant="ghost" onClick={actions.fitView} title="适应视图">
        <Maximize2 />
      </Button>

      <div className="flex-1" />

      {/* 右侧操作 */}
      <Button size="sm" variant="ghost" onClick={onOpenArchive} title="存档">
        <Archive2 size={14} />
        <span className="hidden md:inline">存档</span>
      </Button>

      <div ref={exportRef} className="relative">
        <Button size="sm" variant="outline" onClick={() => setExportOpen((v) => !v)}>
          <Download size={14} />
          导出
          <ChevronDown size={12} className={cn('transition-transform', exportOpen && 'rotate-180')} />
        </Button>
        {exportOpen && (
          <div className="absolute top-full mt-1 right-0 w-36 bg-space-800 border border-space-600 rounded-md shadow-panel py-1 z-40 animate-fade-in">
            <button
              onClick={() => {
                exportJSON(nodes, edges, viewport, messages);
                setExportOpen(false);
              }}
              className="w-full text-left px-3 py-1.5 text-sm text-space-100 hover:bg-white/5 transition"
            >
              导出 JSON
            </button>
            <button
              onClick={() => {
                exportMarkdown(nodes, edges);
                setExportOpen(false);
              }}
              className="w-full text-left px-3 py-1.5 text-sm text-space-100 hover:bg-white/5 transition"
            >
              导出 Markdown
            </button>
          </div>
        )}
      </div>

      <Button size="sm" variant="primary" onClick={handleSave}>
        <Save size={14} />
        保存
      </Button>

      <Button size="icon" variant="ghost" onClick={onOpenSettings} title="AI 设置">
        <Settings size={15} />
      </Button>
    </header>
  );
}

// 简易图标（避免再引依赖）
function Maximize2() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 3H5a2 2 0 0 0-2 2v3" />
      <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
      <path d="M3 16v3a2 2 0 0 0 2 2h3" />
      <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
    </svg>
  );
}
function Archive2({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="5" x="2" y="3" rx="1" />
      <path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
      <path d="M10 12h4" />
    </svg>
  );
}

// 点击外部关闭 hook
function useClickOutside(ref: React.RefObject<HTMLElement | null>, onClose: () => void) {
  if (typeof window === 'undefined') return;
  setTimeout(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, 0);
}
