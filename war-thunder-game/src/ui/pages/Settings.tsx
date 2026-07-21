// src/ui/pages/Settings.tsx
import { usePlayerStore } from '../../store/playerStore';
import { useUIStore } from '../../store/uiStore';

export function Settings() {
  const { settings, updateSettings, save } = usePlayerStore();
  const goto = useUIStore(s => s.goto);

  return (
    <div className="w-screen h-screen flex items-center justify-center bg-steel-900 grid-bg">
      <div className="panel p-6 w-[480px]">
        <div className="text-stencil text-2xl text-brass-light mb-4 text-center tracking-wider">设置</div>

        <div className="space-y-4 text-mono text-sm">
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-ash">鼠标灵敏度</span>
              <span className="text-brass-light">{settings.mouseSensitivity.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="3"
              step="0.05"
              value={settings.mouseSensitivity}
              onChange={e => updateSettings({ mouseSensitivity: parseFloat(e.target.value) })}
              className="w-full"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="text-ash">主音量</span>
              <span className="text-brass-light">{Math.floor(settings.masterVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.masterVolume}
              onChange={e => updateSettings({ masterVolume: parseFloat(e.target.value) })}
              className="w-full"
            />
          </div>

          <div className="flex items-center justify-between border-t border-steel-500/30 pt-3">
            <span className="text-ash">显示损伤透视</span>
            <button
              className={`btn-mil text-xs ${settings.showDamageOverlay ? 'primary' : ''}`}
              onClick={() => updateSettings({ showDamageOverlay: !settings.showDamageOverlay })}
            >
              {settings.showDamageOverlay ? '已开启' : '已关闭'}
            </button>
          </div>
        </div>

        <div className="mt-6 border-t border-steel-500/30 pt-3">
          <div className="text-xs text-ash uppercase mb-2">操作说明</div>
          <div className="grid grid-cols-2 gap-1 text-xs text-mono">
            <Key k="W / S" v="加速 / 减速" />
            <Key k="A / D" v="左转 / 右转" />
            <Key k="鼠标移动" v="炮塔瞄准" />
            <Key k="鼠标左键" v="主炮射击" />
            <Key k="鼠标右键" v="机枪射击" />
            <Key k="1 - 4" v="切换弹种" />
            <Key k="C" v="切换视角" />
            <Key k="ESC" v="暂停" />
          </div>
        </div>

        <div className="mt-6 flex gap-2 justify-end">
          <button className="btn-mil" onClick={() => goto('menu')}>返回</button>
          <button
            className="btn-mil primary"
            onClick={() => {
              save();
              goto('hangar');
            }}
          >
            保存并返回
          </button>
        </div>
      </div>
    </div>
  );
}

function Key({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-brass-light">{k}</span>
      <span className="text-ash">{v}</span>
    </div>
  );
}
