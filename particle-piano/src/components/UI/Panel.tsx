import { ReactNode } from 'react';

interface PanelProps {
  show: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  position: 'left' | 'right';
  accentColor: string;
}

export function Panel({ show, onClose, title, children, position, accentColor }: PanelProps) {
  return (
    <>
      {/* 遮罩 */}
      {show && (
        <div className="fixed inset-0 z-40" onClick={onClose} />
      )}
      
      {/* 面板 */}
      <div
        className={`fixed top-0 ${position}-0 h-full w-72 z-50 transition-transform duration-300 ${
          position === 'right' ? 'slide-panel-right' : 'slide-panel-left'
        } ${show ? 'translate-x-0' : position === 'right' ? 'translate-x-full' : '-translate-x-full'}`}
        style={{
          background: 'rgba(10, 10, 20, 0.95)',
          backdropFilter: 'blur(20px)',
          borderLeft: position === 'right' ? `1px solid ${accentColor}22` : 'none',
          borderRight: position === 'left' ? `1px solid ${accentColor}22` : 'none',
          boxShadow: `${position === 'right' ? '-' : ''}4px 0 20px rgba(0,0,0,0.5)`,
        }}
      >
        {/* 标题栏 */}
        <div 
          className="flex items-center justify-between p-4"
          style={{ borderBottom: `1px solid ${accentColor}22` }}
        >
          <h3 className="text-sm font-bold tracking-wider" style={{ color: accentColor }}>
            {title}
          </h3>
          <button
            onClick={onClose}
            className="w-6 h-6 flex items-center justify-center rounded hover:bg-white/10 transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-white/60">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
        
        {/* 内容 */}
        <div className="overflow-y-auto h-[calc(100%-56px)]">
          {children}
        </div>
      </div>
    </>
  );
}