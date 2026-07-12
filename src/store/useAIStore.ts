// AI 对话状态管理 + 对话编排（系统提示词 / 消息流转 / 动作执行）

import { create } from "zustand";
import { chatCompletion, type ChatMessage } from "@/ai/client";
import {
  executeAction,
  getCanvasSummary,
  TOOL_DEFS,
  type AIAction,
  type ActionResult,
} from "@/ai/tools";

/** 单条对话消息（UI 展示用） */
export interface AIMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  /** 该条助手消息触发的动作执行结果 */
  actions?: Array<{ action: AIAction; result: ActionResult }>;
  /** 是否正在生成中（仅助手消息） */
  pending?: boolean;
  /** 是否出错 */
  error?: boolean;
  ts: number;
}

interface AIState {
  messages: AIMessage[];
  isOpen: boolean;
  thinking: boolean;
  /** 已初始化系统提示词 */
  initialized: boolean;

  setOpen: (open: boolean) => void;
  toggle: () => void;
  clear: () => void;
  send: (text: string) => Promise<void>;
  /** 取消当前请求 */
  abort: () => void;
}

let abortController: AbortController | null = null;

function newId(): string {
  return `msg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

/** 构建系统提示词：定义 AI 角色、工具清单、输出格式 */
function buildSystemPrompt(): string {
  const toolList = TOOL_DEFS.map(
    (t) => `- ${t.name}: ${t.description}\n  参数示例: ${t.params}`,
  ).join("\n");

  return `你「拼豆工坊 AI 助手」，住在一款像素拼豆画布创作工具里。你能与用户对话，并通过调用工具来直接操作画布。

【你的能力】
1. 用中文与用户自然对话，给出创作建议、解释操作。
2. 通过调用工具直接操作画布服务（设色、绘制几何、生成像素图、切换模式等）——这是你的"手"。
3. 当用户描述一个图案需求时，优先用 generate_art 工具生成；简单图形用 fill_rect/fill_circle/draw_line/draw_preset。

【画布坐标系】
- 网格坐标从 0 开始，x 向右，y 向下，最大为 gridSize-1。
- 当前画布状态会在每次用户消息后提供，请基于实际状态操作。

【可用工具】
${toolList}

【输出格式 —— 必须严格遵守】
每次回复只能输出一个 JSON 对象，不要输出 markdown 代码块、不要输出 JSON 以外的文字。结构如下：
{
  "reply": "对用户说的话（自然中文，简洁友好）",
  "actions": [
    {"tool": "工具名", "args": {参数}}
  ]
}
- 如果只是聊天不需要操作，actions 为空数组 []。
- 可以一次调用多个工具，它们会按顺序执行。
- 不要编造不存在的工具或参数。
- 颜色必须为 #rrggbb 小写格式。
- generate_art 的 prompt 用简洁的中文/英文描述主体即可，不要包含风格词（系统会自动补充像素风）。`;
}

/** 把 UI 消息历史转为发送给 API 的 ChatMessage[] */
function toApiMessages(messages: AIMessage[]): ChatMessage[] {
  const out: ChatMessage[] = [{ role: "system", content: buildSystemPrompt() }];
  // 携带最近 10 条对话，避免上下文过长
  const recent = messages.slice(-10);
  for (const m of recent) {
    if (m.error) continue;
    if (m.role === "user") {
      out.push({ role: "user", content: m.content });
    } else {
      // 助手消息：还原为它当时的 JSON 决策
      const actions = (m.actions ?? []).map(
        (a) => a.action,
      );
      const payload = JSON.stringify({ reply: m.content, actions });
      out.push({ role: "assistant", content: payload });
    }
  }
  return out;
}

/** 解析助手返回的 JSON（容错：去除 markdown 围栏、提取首个 JSON 对象） */
function parseAIResponse(raw: string): { reply: string; actions: AIAction[] } {
  let text = raw.trim();
  // 去除 ```json ... ``` 围栏
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) text = fence[1].trim();
  // 提取首个 { 到匹配的 }
  const start = text.indexOf("{");
  if (start === -1) return { reply: raw, actions: [] };
  let depth = 0;
  let end = -1;
  for (let i = start; i < text.length; i++) {
    if (text[i] === "{") depth++;
    else if (text[i] === "}") {
      depth--;
      if (depth === 0) {
        end = i;
        break;
      }
    }
  }
  if (end === -1) return { reply: raw, actions: [] };
  const jsonStr = text.slice(start, end + 1);
  try {
    const obj = JSON.parse(jsonStr);
    const reply = typeof obj.reply === "string" ? obj.reply : "";
    const actions = Array.isArray(obj.actions) ? obj.actions.filter(isValidAction) : [];
    return { reply, actions };
  } catch {
    return { reply: raw, actions: [] };
  }
}

function isValidAction(a: unknown): a is AIAction {
  if (!a || typeof a !== "object") return false;
  const o = a as Record<string, unknown>;
  return typeof o.tool === "string" && typeof o.args === "object" && o.args !== null;
}

const WELCOME: AIMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "你好！我是拼豆工坊的 AI 助手。告诉我你想画什么，我可以直接在画布上帮你创作——比如「画一个爱心」「帮我生成一只小猫」「用薄荷绿画个圆」「清空画布」等。也可以问我怎么用骨架和动画功能。",
  ts: Date.now(),
};

export const useAIStore = create<AIState>((set, get) => ({
  messages: [WELCOME],
  isOpen: false,
  thinking: false,
  initialized: true,

  setOpen: (open) => set({ isOpen: open }),
  toggle: () => set((s) => ({ isOpen: !s.isOpen })),
  clear: () => set({ messages: [WELCOME] }),

  abort: () => {
    if (abortController) {
      abortController.abort();
      abortController = null;
    }
    set({ thinking: false });
    // 把 pending 的助手消息标记为已取消
    set((s) => ({
      messages: s.messages.map((m) =>
        m.pending
          ? { ...m, pending: false, content: m.content || "（已取消）", error: true }
          : m,
      ),
    }));
  },

  send: async (text) => {
    const trimmed = text.trim();
    if (!trimmed || get().thinking) return;

    const userMsg: AIMessage = {
      id: newId(),
      role: "user",
      content: trimmed,
      ts: Date.now(),
    };
    const pendingId = newId();
    const pendingMsg: AIMessage = {
      id: pendingId,
      role: "assistant",
      content: "",
      pending: true,
      ts: Date.now(),
    };
    set((s) => ({
      messages: [...s.messages, userMsg, pendingMsg],
      thinking: true,
    }));

    abortController = new AbortController();

    // 组装 API 消息：附上当前画布状态作为上下文
    const summary = getCanvasSummary();
    const apiMessages = toApiMessages(get().messages.slice(0, -1)); // 不含 pending
    apiMessages.push({
      role: "user",
      content: `${trimmed}\n\n[当前画布状态] ${summary}`,
    });

    try {
      const raw = await chatCompletion(apiMessages, abortController.signal);
      const { reply, actions } = parseAIResponse(raw);

      // 顺序执行所有动作
      const results: Array<{ action: AIAction; result: ActionResult }> = [];
      for (const action of actions) {
        const result = await executeAction(action);
        results.push({ action, result });
      }

      const finalReply =
        reply ||
        (results.length > 0
          ? "已完成操作～"
          : "（未理解指令，换个说法试试？）");

      set((s) => ({
        messages: s.messages.map((m) =>
          m.id === pendingId
            ? {
                ...m,
                pending: false,
                content: finalReply,
                actions: results,
              }
            : m,
        ),
        thinking: false,
      }));
    } catch (err) {
      const e = err as Error;
      const isAbort = e.name === "AbortError";
      set((s) => ({
        messages: s.messages.map((m) =>
          m.id === pendingId
            ? {
                ...m,
                pending: false,
                error: true,
                content: isAbort
                  ? "（已取消）"
                  : `出错了：${e.message || "请求失败"}。请稍后重试，或在设置中切换 AI 接入。`,
              }
            : m,
        ),
        thinking: false,
      }));
    } finally {
      abortController = null;
    }
  },
}));
