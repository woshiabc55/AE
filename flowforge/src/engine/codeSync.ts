import type { FlowNode, FlowEdge } from "@/types";

/**
 * 代码同步：从事件节点出发，沿 exec 连线拓扑遍历，生成可读 JavaScript。
 * 单向：蓝图 -> 代码。
 */
export function generateCode(
  nodes: FlowNode[],
  edges: FlowEdge[]
): string {
  if (nodes.length === 0) {
    return "// 暂无节点\n// 在右侧画布添加节点，或在下方 AI 输入栏描述需求\n";
  }

  const byId = new Map(nodes.map((n) => [n.id, n]));
  const execOut = new Map<string, FlowEdge[]>(); // source -> exec edges
  const dataIn = new Map<string, FlowEdge[]>(); // target -> data edges (incoming)

  for (const e of edges) {
    if (!byId.has(e.source) || !byId.has(e.target)) continue;
    if (e.kind === "exec") {
      const arr = execOut.get(e.source) ?? [];
      arr.push(e);
      execOut.set(e.source, arr);
    } else {
      const arr = dataIn.get(e.target) ?? [];
      arr.push(e);
      dataIn.set(e.target, arr);
    }
  }

  const lines: string[] = [];
  lines.push("// FlowForge 自动生成 — 由蓝图同步而来");
  lines.push("// 手动编辑不会回写蓝图");
  lines.push("");

  const events = nodes.filter((n) => n.data.category === "event");
  const starts = events.length ? events : nodes;

  let blockIndex = 0;
  for (const ev of starts) {
    if (blockIndex > 0) lines.push("");
    blockIndex++;
    emitEvent(ev, lines, execOut, dataIn, byId, new Set());
  }

  return lines.join("\n");
}

function emitEvent(
  ev: FlowNode,
  lines: string[],
  execOut: Map<string, FlowEdge[]>,
  dataIn: Map<string, FlowEdge[]>,
  byId: Map<string, FlowNode>,
  visited: Set<string>
) {
  const decl = eventDecl(ev);
  lines.push(decl);
  lines.push("  // ----- 流程开始 -----");
  const next = execOut.get(ev.id) ?? [];
  for (const e of next) {
    const tgt = byId.get(e.target);
    if (tgt && !visited.has(tgt.id)) {
      visited.add(tgt.id);
      emitNode(tgt, lines, 1, execOut, dataIn, byId, visited, e.targetHandle ?? "exec");
      visited.delete(tgt.id);
    }
  }
  lines.push("});");
}

function eventDecl(ev: FlowNode): string {
  const p = ev.data.params;
  switch (ev.data.defType) {
    case "event.onStart":
      return `flow.onStart(async (ctx) => {`;
    case "event.onTimer":
      return `flow.onTimer(${p.interval ?? 5000}, async (ctx) => {`;
    case "event.onClick":
      return `flow.onClick(${str(p.selector)}, async (ctx) => {`;
    case "event.onInput":
      return `flow.onInput(${str(p.selector)}, async (ctx, value) => {`;
    default:
      return `flow.onStart(async (ctx) => {`;
  }
}

function emitNode(
  node: FlowNode,
  lines: string[],
  depth: number,
  execOut: Map<string, FlowEdge[]>,
  dataIn: Map<string, FlowEdge[]>,
  byId: Map<string, FlowNode>,
  visited: Set<string>,
  incomingHandle: string
) {
  const ind = "  ".repeat(depth);
  const p = node.data.params;
  const dataRef = resolveDataInputs(node, dataIn, byId);
  let line = "";

  switch (node.data.defType) {
    case "function.http":
      line = `const ${varName(node)} = await http.request(${str(p.method)}, ${dataRef.url ?? str(p.url)});`;
      break;
    case "function.domQuery":
      line = `const ${varName(node)} = dom.query(${str(p.selector)});`;
      break;
    case "function.dataTransform":
      line = `const ${varName(node)} = evalExpr(${str(p.expression)}, { input: ${dataRef.input ?? "undefined"} });`;
      break;
    case "function.log":
      line = `console.${p.level ?? "info"}(${dataRef.message ?? str(node.data.label)});`;
      break;
    case "function.download":
      line = `await download(${dataRef.url ?? "''"});`;
      break;
    case "variable.get":
      line = `const ${varName(node)} = ctx.vars[${str(p.name)}];`;
      break;
    case "variable.set":
      line = `ctx.vars[${str(p.name)}] = ${dataRef.value ?? "null"};`;
      break;
    case "variable.constant":
      line = `const ${varName(node)} = ${str(p.value)};`;
      break;
    case "control.branch": {
      lines.push(`${ind}if (${dataRef.condition ?? "true"}) {`);
      emitBranch(node, "true", lines, depth + 1, execOut, dataIn, byId, visited);
      lines.push(`${ind}} else {`);
      emitBranch(node, "false", lines, depth + 1, execOut, dataIn, byId, visited);
      lines.push(`${ind}}`);
      return;
    }
    case "control.loop": {
      lines.push(`${ind}for (const [item, index] of loop(${dataRef.array ?? "[]"})) {`);
      const children = (execOut.get(node.id) ?? []).filter((e) => e.sourceHandle === "loop");
      for (const e of children) {
        const tgt = byId.get(e.target);
        if (tgt && !visited.has(tgt.id)) {
          visited.add(tgt.id);
          emitNode(tgt, lines, depth + 1, execOut, dataIn, byId, visited, "loop");
          visited.delete(tgt.id);
        }
      }
      lines.push(`${ind}}`);
      const done = (execOut.get(node.id) ?? []).filter((e) => e.sourceHandle === "done");
      for (const e of done) {
        const tgt = byId.get(e.target);
        if (tgt && !visited.has(tgt.id)) {
          visited.add(tgt.id);
          emitNode(tgt, lines, depth, execOut, dataIn, byId, visited, "done");
          visited.delete(tgt.id);
        }
      }
      return;
    }
    case "control.delay":
      line = `await delay(${p.ms ?? 1000});`;
      break;
    case "ai.generate":
      line = `const ${varName(node)} = await ai.generate(${str(p.prompt)}, { context: ${dataRef.context ?? "undefined"} });`;
      break;
    case "ai.classify":
      line = `const ${varName(node)} = await ai.classify(${str(p.labels)}, ${dataRef.text ?? "''"});`;
      break;
    case "ai.extract":
      line = `const ${varName(node)} = await ai.extract(${str(p.schema)}, ${dataRef.text ?? "''"});`;
      break;
    default:
      line = `${ind}// ${node.data.label}`;
  }
  if (line) lines.push(ind + line);

  // 默认沿 exec 输出继续
  const next = (execOut.get(node.id) ?? []).filter(
    (e) => e.sourceHandle === incomingHandle || e.sourceHandle === "exec"
  );
  for (const e of next) {
    const tgt = byId.get(e.target);
    if (tgt && !visited.has(tgt.id)) {
      visited.add(tgt.id);
      emitNode(tgt, lines, depth, execOut, dataIn, byId, visited, e.targetHandle ?? "exec");
      visited.delete(tgt.id);
    }
  }
}

function emitBranch(
  node: FlowNode,
  handle: string,
  lines: string[],
  depth: number,
  execOut: Map<string, FlowEdge[]>,
  dataIn: Map<string, FlowEdge[]>,
  byId: Map<string, FlowNode>,
  visited: Set<string>
) {
  const children = (execOut.get(node.id) ?? []).filter((e) => e.sourceHandle === handle);
  for (const e of children) {
    const tgt = byId.get(e.target);
    if (tgt && !visited.has(tgt.id)) {
      visited.add(tgt.id);
      emitNode(tgt, lines, depth, execOut, dataIn, byId, visited, e.targetHandle ?? handle);
      visited.delete(tgt.id);
    }
  }
}

function resolveDataInputs(
  node: FlowNode,
  dataIn: Map<string, FlowEdge[]>,
  byId: Map<string, FlowNode>
): Record<string, string> {
  const out: Record<string, string> = {};
  const incoming = dataIn.get(node.id) ?? [];
  for (const e of incoming) {
    const src = byId.get(e.source);
    if (!src) continue;
    out[e.targetHandle ?? "value"] = varName(src);
  }
  return out;
}

function varName(node: FlowNode): string {
  const slug = node.data.label
    .replace(/[^a-zA-Z0-9]/g, "")
    .replace(/^[A-Z]/, (c) => c.toLowerCase()) || "node";
  return `${slug}_${node.id.slice(-4)}`;
}

function str(v: unknown): string {
  if (v === undefined || v === null) return `""`;
  if (typeof v === "number") return String(v);
  return `"${String(v).replace(/"/g, '\\"')}"`;
}
