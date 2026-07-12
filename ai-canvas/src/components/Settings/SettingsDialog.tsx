// AI 设置弹窗
import { useState } from 'react';
import { Zap, KeyRound, Server, Thermometer, CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { Dialog } from '@/components/common/Dialog';
import { Button } from '@/components/common/Button';
import { useConfigStore } from '@/store/useConfigStore';
import { FREE_PROXIES } from '@/ai/proxies';
import { testConnection } from '@/ai/client';
import { cn } from '@/lib/utils';

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
}

export function SettingsDialog({ open, onClose }: SettingsDialogProps) {
  const config = useConfigStore();
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    const r = await testConnection({
      baseUrl: config.baseUrl,
      apiKey: config.apiKey,
      model: config.model,
      temperature: config.temperature,
      useCustomConfig: config.useCustomConfig,
      proxyIndex: config.proxyIndex,
    });
    setTestResult(r);
    setTesting(false);
  };

  return (
    <Dialog open={open} onClose={onClose} title="AI 接口设置" width="md">
      <div className="p-5 space-y-5">
        {/* 免费代理 */}
        <section>
          <div className="flex items-center gap-2 mb-2.5">
            <Zap size={14} className="text-cyan-glow" />
            <h4 className="text-sm font-semibold text-space-100">免费公共代理</h4>
            <span className="text-[10px] text-coral-400 bg-coral-500/10 px-1.5 py-0.5 rounded">
              不稳定 · 仅演示
            </span>
          </div>
          <div className="space-y-1.5">
            {FREE_PROXIES.map((p, i) => (
              <button
                key={i}
                onClick={() => config.useProxy(i)}
                className={cn(
                  'w-full text-left p-2.5 rounded-md border transition',
                  config.proxyIndex === i && !config.useCustomConfig
                    ? 'bg-cyan-glow/10 border-cyan-glow/40'
                    : 'bg-space-800/50 border-space-700 hover:border-space-500'
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-space-100">{p.name}</span>
                  {config.proxyIndex === i && !config.useCustomConfig && (
                    <CheckCircle2 size={14} className="text-cyan-glow" />
                  )}
                </div>
                <div className="text-[11px] text-space-400 mt-0.5">{p.description}</div>
                <div className="text-[10px] text-space-500 mt-1 font-mono">
                  {p.baseUrl} · {p.model}
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 自定义配置 */}
        <section className="pt-2 border-t border-space-700">
          <label className="flex items-center gap-2 mb-3 cursor-pointer">
            <input
              type="checkbox"
              checked={config.useCustomConfig}
              onChange={(e) => config.set({ useCustomConfig: e.target.checked })}
              className="w-3.5 h-3.5 accent-cyan-glow"
            />
            <span className="text-sm text-space-100">使用自定义配置（推荐生产环境）</span>
          </label>

          {config.useCustomConfig && (
            <div className="space-y-3">
              <Field
                label="接口地址"
                icon={<Server size={12} />}
                placeholder="https://api.deepseek.com/v1"
                value={config.baseUrl}
                onChange={(v) => config.set({ baseUrl: v })}
              />
              <Field
                label="API Key"
                icon={<KeyRound size={12} />}
                placeholder="sk-..."
                type="password"
                value={config.apiKey}
                onChange={(v) => config.set({ apiKey: v })}
              />
              <Field
                label="模型名"
                icon={<Zap size={12} />}
                placeholder="deepseek-chat / gpt-4o-mini / glm-4-flash"
                value={config.model}
                onChange={(v) => config.set({ model: v })}
              />
              <div>
                <div className="flex items-center gap-1.5 mb-1.5 text-xs text-space-300">
                  <Thermometer size={12} />
                  温度（{config.temperature.toFixed(2)}）
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={config.temperature}
                  onChange={(e) => config.set({ temperature: parseFloat(e.target.value) })}
                  className="w-full accent-cyan-glow"
                />
                <div className="flex justify-between text-[10px] text-space-500 mt-0.5">
                  <span>精确</span>
                  <span>平衡</span>
                  <span>创意</span>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* 连接测试 */}
        <section className="pt-2 border-t border-space-700">
          <Button size="sm" variant="outline" onClick={handleTest} disabled={testing}>
            {testing ? <Loader2 size={13} className="animate-spin" /> : <Zap size={13} />}
            测试连接
          </Button>
          {testResult && (
            <div
              className={cn(
                'mt-2 flex items-start gap-2 p-2.5 rounded-md text-xs',
                testResult.ok
                  ? 'bg-green-500/10 text-green-400 border border-green-500/30'
                  : 'bg-coral-500/10 text-coral-400 border border-coral-500/30'
              )}
            >
              {testResult.ok ? <CheckCircle2 size={13} className="mt-0.5 flex-shrink-0" /> : <XCircle size={13} className="mt-0.5 flex-shrink-0" />}
              <span className="break-all">{testResult.message}</span>
            </div>
          )}
        </section>

        {/* 提示 */}
        <div className="text-[11px] text-space-400 leading-relaxed bg-space-800/40 p-3 rounded-md border border-space-700">
          <strong className="text-space-200">推荐免费方案：</strong>
          国内厂商如 DeepSeek、智谱 GLM、Kimi 均有免费额度，注册后在控制台获取 API Key，
          接口地址填 <code className="text-cyan-glow">https://api.deepseek.com/v1</code>（示例），
          模型填 <code className="text-cyan-glow">deepseek-chat</code> 即可。Key 仅保存在本机浏览器。
        </div>
      </div>

      <div className="flex justify-end gap-2 px-5 py-3 border-t border-space-700 bg-space-950/40">
        <Button size="sm" variant="ghost" onClick={onClose}>关闭</Button>
      </div>
    </Dialog>
  );
}

function Field({
  label,
  icon,
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  label: string;
  icon: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <div className="flex items-center gap-1.5 mb-1.5 text-xs text-space-300">
        {icon}
        {label}
      </div>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-1.5 text-sm bg-space-800 border border-space-600 rounded text-space-100 placeholder-space-500 focus:outline-none focus:border-cyan-glow/50 font-mono"
      />
    </div>
  );
}
