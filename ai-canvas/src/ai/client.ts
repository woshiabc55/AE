// OpenAI 兼容客户端
import type { AIConfig, ChatMessage, ChatMode, AICommand } from '@/types';
import { getSystemPrompt, buildCanvasContext } from './prompts';

export interface AIResponse {
  reply: string;
  commands: AICommand[];
  raw: string;
}

interface CallOptions {
  config: AIConfig;
  messages: ChatMessage[];
  mode: ChatMode;
  canvasNodes: { id: string; data: { label: string; type: string }; position: { x: number; y: number } }[];
  canvasEdges: { source: string; target: string; label?: string }[];
  signal?: AbortSignal;
  onChunk?: (chunk: string) => void;
}

// 容错解析 AI 返回的 JSON
function parseAIResponse(raw: string): AIResponse {
  let text = raw.trim();
  // 去除 ```json ... ``` 包裹
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) text = fence[1].trim();

  // 尝试直接 JSON.parse
  try {
    const obj = JSON.parse(text);
    return {
      reply: String(obj.reply ?? ''),
      commands: Array.isArray(obj.commands) ? obj.commands : [],
      raw,
    };
  } catch {
    /* 继续下面的提取 */
  }

  // 提取第一个 { 到最后一个 }
  const first = text.indexOf('{');
  const last = text.lastIndexOf('}');
  if (first !== -1 && last !== -1 && last > first) {
    const slice = text.slice(first, last + 1);
    try {
      const obj = JSON.parse(slice);
      return {
        reply: String(obj.reply ?? ''),
        commands: Array.isArray(obj.commands) ? obj.commands : [],
        raw,
      };
    } catch {
      /* 继续兜底 */
    }
  }

  // 完全无法解析，把原文当 reply
  return {
    reply: raw,
    commands: [],
    raw,
  };
}

export async function callAI(opts: CallOptions): Promise<AIResponse> {
  const { config, messages, mode, canvasNodes, canvasEdges, signal, onChunk } = opts;

  const sysPrompt = getSystemPrompt(mode) + (mode === 'analyze' || mode === 'operate'
    ? buildCanvasContext(canvasNodes, canvasEdges)
    : '');

  // 取最近 10 条消息作为上下文
  const recent = messages.slice(-10).map((m) => ({
    role: m.role,
    content: m.content,
  }));

  const payload = {
    model: config.model,
    messages: [
      { role: 'system', content: sysPrompt },
      ...recent,
    ],
    temperature: config.temperature,
    stream: !!onChunk,
  };

  const url = `${config.baseUrl.replace(/\/$/, '')}/chat/completions`;
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (config.apiKey) {
    headers['Authorization'] = `Bearer ${config.apiKey}`;
  }

  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
    signal,
  });

  if (!res.ok) {
    let errText = '';
    try {
      errText = await res.text();
    } catch {
      /* ignore */
    }
    throw new Error(`AI 接口错误 ${res.status}: ${errText.slice(0, 200) || res.statusText}`);
  }

  // 非流式
  if (!onChunk) {
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content ?? '';
    return parseAIResponse(content);
  }

  // 流式
  const reader = res.body?.getReader();
  if (!reader) {
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content ?? '';
    return parseAIResponse(content);
  }
  const decoder = new TextDecoder();
  let full = '';
  let buffer = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith('data:')) continue;
      const json = trimmed.slice(5).trim();
      if (json === '[DONE]') continue;
      try {
        const obj = JSON.parse(json);
        const delta = obj?.choices?.[0]?.delta?.content ?? '';
        if (delta) {
          full += delta;
          onChunk(delta);
        }
      } catch {
        /* ignore malformed chunk */
      }
    }
  }
  return parseAIResponse(full);
}

// 测试连接
export async function testConnection(config: AIConfig): Promise<{ ok: boolean; message: string }> {
  try {
    const r = await callAI({
      config,
      messages: [{ id: 't', role: 'user', content: '回复 ok', timestamp: Date.now() }],
      mode: 'ask',
      canvasNodes: [],
      canvasEdges: [],
    });
    return { ok: true, message: `连接成功，模型回复：${r.reply.slice(0, 60)}` };
  } catch (e) {
    return { ok: false, message: (e as Error).message };
  }
}
