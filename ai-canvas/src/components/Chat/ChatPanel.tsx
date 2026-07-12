// AI 对话主面板 - 编排 AI 调用与命令执行
import { useCallback } from 'react';
import { useChatStore } from '@/store/useChatStore';
import { useConfigStore } from '@/store/useConfigStore';
import { useCanvasStore } from '@/store/useCanvasStore';
import { callAI } from '@/ai/client';
import { ModeTabs } from './ModeTabs';
import { MessageList } from './MessageList';
import { ChatInput } from './ChatInput';
import { autoLayout } from '@/engine/layout';
import type { AICommand } from '@/types';

export function ChatPanel() {
  const addUserMessage = useChatStore((s) => s.addUserMessage);
  const addAssistantPlaceholder = useChatStore((s) => s.addAssistantPlaceholder);
  const updateAssistantMessage = useChatStore((s) => s.updateAssistantMessage);
  const appendAssistantChunk = useChatStore((s) => s.appendAssistantChunk);
  const setCommands = useChatStore((s) => s.setCommands);
  const setError = useChatStore((s) => s.setError);
  const setLoading = useChatStore((s) => s.setLoading);
  const setAbort = useChatStore((s) => s.setAbort);
  const messages = useChatStore((s) => s.messages);
  const mode = useChatStore((s) => s.mode);

  const onSend = useCallback(async (text: string) => {
    const config = useConfigStore.getState();
    const canvasState = useCanvasStore.getState();

    addUserMessage(text);
    const assistantId = addAssistantPlaceholder();
    setLoading(true);

    const ac = new AbortController();
    setAbort(ac);

    try {
      // 准备画布上下文
      const canvasNodes = canvasState.nodes.map((n) => ({
        id: n.id,
        data: { label: n.data.label, type: n.data.type },
        position: n.position,
      }));
      const canvasEdges = canvasState.edges.map((e) => ({
        source: e.source,
        target: e.target,
        label: typeof e.label === 'string' ? e.label : undefined,
      }));

      const response = await callAI({
        config: {
          baseUrl: config.baseUrl,
          apiKey: config.apiKey,
          model: config.model,
          temperature: config.temperature,
          useCustomConfig: config.useCustomConfig,
          proxyIndex: config.proxyIndex,
        },
        messages: [...messages, { id: 'tmp', role: 'user', content: text, timestamp: Date.now() }],
        mode,
        canvasNodes,
        canvasEdges,
        signal: ac.signal,
        onChunk: (chunk) => {
          appendAssistantChunk(assistantId, chunk);
        },
      });

      // 执行命令
      let results: { action: string; success: boolean; message: string; affected?: string[] }[] = [];
      const layoutCmd = response.commands.find(
        (c: AICommand) => c.action === 'auto_layout'
      ) as
        | { action: 'auto_layout'; data: { algorithm: 'dagre' | 'tree' | 'radial'; direction?: 'LR' | 'TB' | 'RL' | 'BT' } }
        | undefined;

      const nonLayoutCommands = response.commands.filter((c: AICommand) => c.action !== 'auto_layout' && c.action !== 'set_style');
      const styleCommands = response.commands.filter((c: AICommand) => c.action === 'set_style');

      if (nonLayoutCommands.length > 0) {
        const r = useCanvasStore.getState().applyCommands(nonLayoutCommands);
        results = [...results, ...r.results];
      }

      // 处理 set_style
      const currentStore = useCanvasStore.getState();
      let currentNodes = currentStore.nodes;
      for (const cmd of styleCommands) {
        const d = (cmd as { data: { target: 'node' | 'edge'; id: string; color?: string } }).data;
        if (d.target === 'node') {
          currentNodes = currentNodes.map((n) =>
            n.id === d.id ? { ...n, data: { ...n.data, color: d.color ?? n.data.color } } : n
          );
          results.push({ action: 'set_style', success: true, message: `节点 ${d.id} 样式已更新`, affected: [d.id] });
        }
      }
      if (styleCommands.length > 0) {
        currentStore.setNodes(currentNodes);
      }

      // 执行自动布局（最后执行，确保拿到最新节点）
      if (layoutCmd) {
        const d = layoutCmd.data;
        const algo = d.algorithm ?? 'dagre';
        const dir = d.direction ?? 'TB';
        // 拿到最新节点（applyCommands 已修改）
        const latest = useCanvasStore.getState();
        const next = autoLayout(latest.nodes, latest.edges, algo, dir);
        latest.setNodes(next);
        latest.fitView();
        results.push({
          action: 'auto_layout',
          success: true,
          message: `应用 ${algo} 布局 (${dir})`,
        });
      }

      // 如果 reply 为空但有命令执行，给一个默认回复
      let finalReply = response.reply;
      if (!finalReply && results.length > 0) {
        finalReply = `已执行 ${results.length} 条命令。`;
      }
      if (!finalReply) {
        finalReply = '（AI 未返回文本回复）';
      }

      setCommands(assistantId, response.commands, results as never);
      updateAssistantMessage(assistantId, { content: finalReply, pending: false });
    } catch (e) {
      const err = e as Error;
      if (err.name === 'AbortError') {
        updateAssistantMessage(assistantId, {
          content: '已停止。',
          pending: false,
        });
      } else {
        setError(assistantId, err.message);
      }
    } finally {
      setLoading(false);
      setAbort(null);
    }
  }, [
    addUserMessage,
    addAssistantPlaceholder,
    appendAssistantChunk,
    setCommands,
    setError,
    setLoading,
    setAbort,
    updateAssistantMessage,
    messages,
    mode,
  ]);

  return (
    <aside className="w-[380px] flex-shrink-0 flex flex-col border-l border-space-700 bg-space-900/80 backdrop-blur-md">
      <ModeTabs />
      <MessageList />
      <ChatInput onSend={onSend} />
    </aside>
  );
}
