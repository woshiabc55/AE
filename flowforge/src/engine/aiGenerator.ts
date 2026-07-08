import type { FlowNode, FlowEdge, GeneratedGraph } from "@/types";
import { createNode } from "./nodeRegistry";
import { layeredLayout } from "./layout";
import { uid } from "@/db/database";

/**
 * 本地 AI 蓝图生成器：基于关键词意图匹配，组合节点模板链。
 * 接口签名 generateBlueprint(prompt) 预留 LLM 替换。
 */

interface Intent {
  event?: string; // event.* type
  chain: string[]; // 顺序动作节点 defType
  params?: Record<string, Record<string, unknown>>; // nodeType -> params 覆盖
}

const has = (text: string, ...keys: string[]) =>
  keys.some((k) => text.includes(k));

function detectIntent(prompt: string): Intent {
  const t = prompt.toLowerCase();

  // 事件判定
  let event = "event.onStart";
  if (has(t, "定时", "每隔", "周期", "定时器", "timer")) event = "event.onTimer";
  else if (has(t, "点击", "click", "按钮")) event = "event.onClick";
  else if (has(t, "输入", "input", "搜索框")) event = "event.onInput";

  const chain: string[] = [];
  const params: Record<string, Record<string, unknown>> = {};

  // 动作链
  if (has(t, "抓取", "获取", "查询", "提取", "抓", "get", "fetch", "查询元素")) {
    chain.push("function.domQuery");
    if (has(t, "图片", "img", "image"))
      params["function.domQuery"] = { selector: "img" };
    else if (has(t, "链接", "a标签", "link"))
      params["function.domQuery"] = { selector: "a" };
  }

  if (has(t, "请求", "http", "api", "接口")) {
    chain.push("function.http");
  }

  if (has(t, "ai", "生成", "总结", "写", "润色", "sparkle")) {
    chain.push("ai.generate");
  } else if (has(t, "分类", "classify", "情感")) {
    chain.push("ai.classify");
  } else if (has(t, "抽取", "提取信息", "实体", "extract")) {
    chain.push("ai.extract");
  }

  if (has(t, "遍历", "循环", "每个", "所有", "loop", "each")) {
    chain.push("control.loop");
  }

  if (has(t, "下载", "download", "保存文件")) {
    chain.push("function.download");
  }

  if (has(t, "延迟", "等待", "delay", "wait")) {
    chain.push("control.delay");
  }

  if (has(t, "分支", "如果", "判断", "条件", "branch", "if")) {
    chain.push("control.branch");
  }

  // 兜底：至少一个动作
  if (chain.length === 0) {
    chain.push("function.log");
    params["function.log"] = { level: "info" };
  }

  // 末尾追加日志（若没有）
  if (chain[chain.length - 1] !== "function.log") chain.push("function.log");

  return { event, chain, params };
}

/** 流式生成：逐步 yield 节点，模拟 AI 打字效果 */
export async function* streamGenerate(
  prompt: string,
  signal?: AbortSignal
): AsyncGenerator<{ nodes: FlowNode[]; edges: FlowEdge[]; done: boolean }> {
  const intent = detectIntent(prompt);
  const allNodes: FlowNode[] = [];
  const allEdges: FlowEdge[] = [];

  // 事件节点
  const ev = createNode(intent.event);
  applyParams(ev, intent.params);
  allNodes.push(ev);
  yield { nodes: [...allNodes], edges: [...allEdges], done: false };
  await delay(260, signal);

  // 顺序动作链
  let prev = ev;
  for (const defType of intent.chain) {
    const node = createNode(defType);
    applyParams(node, intent.params);
    allNodes.push(node);
    // 连 exec：取上一节点首个 exec 输出 -> 本节点 exec 输入
    const srcOut = firstExecPin(prev.data.outputs);
    const tgtIn = firstExecPin(node.data.inputs);
    if (srcOut && tgtIn) {
      allEdges.push(makeExecEdge(prev.id, node.id, srcOut.id, tgtIn.id));
    }
    // 数据连接：若本节点有数据输入且上一节点有数据输出，尝试连一个
    const dataOut = firstDataPin(prev.data.outputs);
    const dataIn = firstDataPin(node.data.inputs);
    if (dataOut && dataIn) {
      allEdges.push(makeDataEdge(prev.id, node.id, dataOut.id, dataIn.id));
    }
    // 重新布局
    const laid = layeredLayout(allNodes, allEdges);
    for (let i = 0; i < allNodes.length; i++) allNodes[i].position = laid[i].position;
    yield { nodes: [...allNodes], edges: [...allEdges], done: false };
    await delay(220, signal);
    prev = node;
  }

  yield { nodes: [...allNodes], edges: [...allEdges], done: true };
}

export async function generateBlueprint(prompt: string): Promise<GeneratedGraph> {
  const intent = detectIntent(prompt);
  const nodes: FlowNode[] = [];
  const edges: FlowEdge[] = [];
  const ev = createNode(intent.event);
  applyParams(ev, intent.params);
  nodes.push(ev);
  let prev = ev;
  for (const defType of intent.chain) {
    const node = createNode(defType);
    applyParams(node, intent.params);
    nodes.push(node);
    const srcOut = firstExecPin(prev.data.outputs);
    const tgtIn = firstExecPin(node.data.inputs);
    if (srcOut && tgtIn)
      edges.push(makeExecEdge(prev.id, node.id, srcOut.id, tgtIn.id));
    const dataOut = firstDataPin(prev.data.outputs);
    const dataIn = firstDataPin(node.data.inputs);
    if (dataOut && dataIn)
      edges.push(makeDataEdge(prev.id, node.id, dataOut.id, dataIn.id));
    prev = node;
  }
  const laid = layeredLayout(nodes, edges);
  return { nodes: laid, edges };
}

function applyParams(node: FlowNode, params?: Record<string, Record<string, unknown>>) {
  const p = params?.[node.data.defType];
  if (p) node.data.params = { ...node.data.params, ...p };
}

function firstExecPin(pins: { kind: string; id: string }[]) {
  return pins.find((p) => p.kind === "exec");
}
function firstDataPin(pins: { kind: string; id: string }[]) {
  return pins.find((p) => p.kind === "data");
}

function makeExecEdge(
  source: string,
  target: string,
  sourceHandle: string,
  targetHandle: string
): FlowEdge {
  return {
    id: uid("e"),
    source,
    target,
    sourceHandle,
    targetHandle,
    kind: "exec",
    type: "flow",
    animated: true,
    data: { kind: "exec" },
  };
}

function makeDataEdge(
  source: string,
  target: string,
  sourceHandle: string,
  targetHandle: string
): FlowEdge {
  return {
    id: uid("e"),
    source,
    target,
    sourceHandle,
    targetHandle,
    kind: "data",
    type: "flow",
    data: { kind: "data", color: "var(--cat-variable)" },
  };
}

function delay(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (signal?.aborted) return reject(new DOMException("Aborted", "AbortError"));
    const t = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(t);
      reject(new DOMException("Aborted", "AbortError"));
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

/** 建议 prompt 芯片 */
export const AI_SUGGESTIONS = [
  "抓取页面所有图片并下载",
  "定时请求 API 并记录日志",
  "点击按钮后提交表单",
  "用 AI 总结请求返回的内容",
  "遍历所有链接并分类",
];
