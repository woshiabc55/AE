// 主工作台
import { useEffect, useState } from 'react';
import { FlowCanvas } from '@/components/Canvas/FlowCanvas';
import { Toolbar } from '@/components/Canvas/Toolbar';
import { ChatPanel } from '@/components/Chat/ChatPanel';
import { ArchiveDrawer } from '@/components/Archive/ArchiveDrawer';
import { SettingsDialog } from '@/components/Settings/SettingsDialog';
import { ReactFlowProvider } from '@xyflow/react';
import { useArchiveStore } from '@/store/useArchiveStore';

export default function Studio() {
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const refresh = useArchiveStore((s) => s.refresh);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <ReactFlowProvider>
      <div className="h-screen w-screen flex flex-col bg-space-900 overflow-hidden">
        <Toolbar
          onOpenArchive={() => setArchiveOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
        />
        <div className="flex-1 flex min-h-0 relative">
          <main className="flex-1 relative bg-space-900">
            <FlowCanvas />
          </main>
          <ChatPanel />
        </div>
      </div>
      <ArchiveDrawer open={archiveOpen} onClose={() => setArchiveOpen(false)} />
      <SettingsDialog open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </ReactFlowProvider>
  );
}
