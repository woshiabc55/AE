import type {
  NodeDefinition,
  NodeCategory,
  FlowNode,
  BlueprintNodeData,
  PinDef,
} from "@/types";
import { uid } from "@/db/database";

/** 全部节点定义（数据驱动） */
export const NODE_DEFINITIONS: NodeDefinition[] = [
  // ===== 事件 =====
  {
    type: "event.onStart",
    category: "event",
    label: "OnStart",
    description: "流程启动时触发",
    icon: "Play",
    inputs: [],
    outputs: [{ id: "exec", name: "", kind: "exec" }],
    params: [],
  },
  {
    type: "event.onClick",
    category: "event",
    label: "OnClick",
    description: "点击指定元素时触发",
    icon: "MousePointerClick",
    inputs: [],
    outputs: [{ id: "exec", name: "", kind: "exec" }],
    params: [
      {
        key: "selector",
        label: "选择器",
        type: "string",
        default: "button",
        placeholder: "CSS 选择器",
      },
    ],
  },
  {
    type: "event.onTimer",
    category: "event",
    label: "OnTimer",
    description: "定时触发",
    icon: "Timer",
    inputs: [],
    outputs: [{ id: "exec", name: "", kind: "exec" }],
    params: [
      {
        key: "interval",
        label: "间隔 (ms)",
        type: "number",
        default: 5000,
      },
    ],
  },
  {
    type: "event.onInput",
    category: "event",
    label: "OnInput",
    description: "输入框内容变化时触发",
    icon: "TextCursorInput",
    inputs: [],
    outputs: [
      { id: "exec", name: "", kind: "exec" },
      { id: "value", name: "value", kind: "data", dataType: "string" },
    ],
    params: [
      {
        key: "selector",
        label: "选择器",
        type: "string",
        default: "input",
      },
    ],
  },

  // ===== 函数 =====
  {
    type: "function.http",
    category: "function",
    label: "HTTPRequest",
    description: "发送 HTTP 请求",
    icon: "Globe",
    inputs: [
      { id: "exec", name: "", kind: "exec" },
      { id: "url", name: "url", kind: "data", dataType: "string" },
    ],
    outputs: [
      { id: "exec", name: "", kind: "exec" },
      { id: "response", name: "response", kind: "data", dataType: "object" },
    ],
    params: [
      {
        key: "method",
        label: "方法",
        type: "select",
        default: "GET",
        options: ["GET", "POST", "PUT", "DELETE"].map((v) => ({
          label: v,
          value: v,
        })),
      },
      { key: "url", label: "URL", type: "string", default: "" },
    ],
  },
  {
    type: "function.domQuery",
    category: "function",
    label: "DOMQuery",
    description: "查询 DOM 元素集合",
    icon: "Search",
    inputs: [{ id: "exec", name: "", kind: "exec" }],
    outputs: [
      { id: "exec", name: "", kind: "exec" },
      { id: "elements", name: "elements", kind: "data", dataType: "object" },
    ],
    params: [
      {
        key: "selector",
        label: "选择器",
        type: "string",
        default: "img",
      },
    ],
  },
  {
    type: "function.dataTransform",
    category: "function",
    label: "DataTransform",
    description: "对数据执行表达式变换",
    icon: "Shuffle",
    inputs: [
      { id: "exec", name: "", kind: "exec" },
      { id: "input", name: "input", kind: "data", dataType: "any" },
    ],
    outputs: [
      { id: "exec", name: "", kind: "exec" },
      { id: "output", name: "output", kind: "data", dataType: "any" },
    ],
    params: [
      {
        key: "expression",
        label: "表达式",
        type: "textarea",
        default: "input",
        placeholder: "如 input.map(x => x.src)",
      },
    ],
  },
  {
    type: "function.log",
    category: "function",
    label: "Log",
    description: "输出日志到控制台",
    icon: "Terminal",
    inputs: [
      { id: "exec", name: "", kind: "exec" },
      { id: "message", name: "message", kind: "data", dataType: "any" },
    ],
    outputs: [{ id: "exec", name: "", kind: "exec" }],
    params: [
      {
        key: "level",
        label: "级别",
        type: "select",
        default: "info",
        options: ["info", "warn", "error"].map((v) => ({
          label: v,
          value: v,
        })),
      },
    ],
  },
  {
    type: "function.download",
    category: "function",
    label: "Download",
    description: "下载指定 URL 资源",
    icon: "Download",
    inputs: [
      { id: "exec", name: "", kind: "exec" },
      { id: "url", name: "url", kind: "data", dataType: "string" },
    ],
    outputs: [{ id: "exec", name: "", kind: "exec" }],
    params: [],
  },

  // ===== 变量 =====
  {
    type: "variable.get",
    category: "variable",
    label: "GetVar",
    description: "读取变量值",
    icon: "ArrowUpFromLine",
    inputs: [],
    outputs: [{ id: "value", name: "value", kind: "data", dataType: "any" }],
    params: [
      { key: "name", label: "变量名", type: "string", default: "data" },
    ],
  },
  {
    type: "variable.set",
    category: "variable",
    label: "SetVar",
    description: "写入变量值",
    icon: "ArrowDownToLine",
    inputs: [
      { id: "exec", name: "", kind: "exec" },
      { id: "value", name: "value", kind: "data", dataType: "any" },
    ],
    outputs: [{ id: "exec", name: "", kind: "exec" }],
    params: [
      { key: "name", label: "变量名", type: "string", default: "data" },
    ],
  },
  {
    type: "variable.constant",
    category: "variable",
    label: "Constant",
    description: "常量值",
    icon: "Hash",
    inputs: [],
    outputs: [{ id: "value", name: "value", kind: "data", dataType: "any" }],
    params: [
      { key: "value", label: "值", type: "string", default: "" },
    ],
  },

  // ===== 控制流 =====
  {
    type: "control.branch",
    category: "control",
    label: "Branch",
    description: "条件分支",
    icon: "Split",
    inputs: [
      { id: "exec", name: "", kind: "exec" },
      { id: "condition", name: "condition", kind: "data", dataType: "boolean" },
    ],
    outputs: [
      { id: "true", name: "true", kind: "exec" },
      { id: "false", name: "false", kind: "exec" },
    ],
    params: [],
  },
  {
    type: "control.loop",
    category: "control",
    label: "Loop",
    description: "遍历集合",
    icon: "Repeat",
    inputs: [
      { id: "exec", name: "", kind: "exec" },
      { id: "array", name: "array", kind: "data", dataType: "object" },
    ],
    outputs: [
      { id: "loop", name: "loop", kind: "exec" },
      { id: "done", name: "done", kind: "exec" },
      { id: "item", name: "item", kind: "data", dataType: "any" },
      { id: "index", name: "index", kind: "data", dataType: "number" },
    ],
    params: [],
  },
  {
    type: "control.delay",
    category: "control",
    label: "Delay",
    description: "延迟执行",
    icon: "Clock",
    inputs: [{ id: "exec", name: "", kind: "exec" }],
    outputs: [{ id: "exec", name: "", kind: "exec" }],
    params: [{ key: "ms", label: "毫秒", type: "number", default: 1000 }],
  },
  {
    type: "control.sequence",
    category: "control",
    label: "Sequence",
    description: "顺序执行多个分支",
    icon: "ListOrdered",
    inputs: [{ id: "exec", name: "", kind: "exec" }],
    outputs: [
      { id: "0", name: "0", kind: "exec" },
      { id: "1", name: "1", kind: "exec" },
      { id: "2", name: "2", kind: "exec" },
    ],
    params: [],
  },

  // ===== AI =====
  {
    type: "ai.generate",
    category: "ai",
    label: "AIGenerate",
    description: "AI 文本生成",
    icon: "Sparkles",
    inputs: [
      { id: "exec", name: "", kind: "exec" },
      { id: "context", name: "context", kind: "data", dataType: "any" },
    ],
    outputs: [
      { id: "exec", name: "", kind: "exec" },
      { id: "text", name: "text", kind: "data", dataType: "string" },
    ],
    params: [
      {
        key: "prompt",
        label: "提示词",
        type: "textarea",
        default: "总结以下内容",
      },
    ],
  },
  {
    type: "ai.classify",
    category: "ai",
    label: "Classify",
    description: "AI 文本分类",
    icon: "Tags",
    inputs: [
      { id: "exec", name: "", kind: "exec" },
      { id: "text", name: "text", kind: "data", dataType: "string" },
    ],
    outputs: [
      { id: "exec", name: "", kind: "exec" },
      { id: "label", name: "label", kind: "data", dataType: "string" },
      { id: "scores", name: "scores", kind: "data", dataType: "object" },
    ],
    params: [
      {
        key: "labels",
        label: "标签 (逗号分隔)",
        type: "string",
        default: "正面,负面,中性",
      },
    ],
  },
  {
    type: "ai.extract",
    category: "ai",
    label: "Extract",
    description: "AI 信息抽取",
    icon: "ScanText",
    inputs: [
      { id: "exec", name: "", kind: "exec" },
      { id: "text", name: "text", kind: "data", dataType: "string" },
    ],
    outputs: [
      { id: "exec", name: "", kind: "exec" },
      { id: "entity", name: "entity", kind: "data", dataType: "object" },
    ],
    params: [
      {
        key: "schema",
        label: "抽取结构",
        type: "textarea",
        default: "name, email, phone",
      },
    ],
  },
];

const DEF_MAP = new Map<string, NodeDefinition>(
  NODE_DEFINITIONS.map((d) => [d.type, d])
);

export function getDef(type: string): NodeDefinition | undefined {
  return DEF_MAP.get(type);
}

export function listByCategory(category: NodeCategory): NodeDefinition[] {
  return NODE_DEFINITIONS.filter((d) => d.category === category);
}

/** 默认参数取值 */
export function defaultParams(def: NodeDefinition): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const p of def.params) out[p.key] = p.default;
  return out;
}

/** 从定义创建一个 React Flow 节点（位置可选） */
export function createNode(
  defType: string,
  position = { x: 0, y: 0 },
  id?: string
): FlowNode {
  const def = getDef(defType);
  if (!def) throw new Error(`未知节点类型: ${defType}`);
  const data: BlueprintNodeData = {
    defType: def.type,
    category: def.category,
    label: def.label,
    icon: def.icon,
    params: defaultParams(def),
    inputs: def.inputs.map(clonePin),
    outputs: def.outputs.map(clonePin),
  };
  return { id: id ?? uid("n"), type: "blueprint", position, data };
}

function clonePin(p: PinDef): PinDef {
  return { ...p };
}
