// FlowForge 核心类型定义

export type NodeCategory = "event" | "function" | "variable" | "control" | "ai";

export type DataType = "string" | "number" | "boolean" | "object" | "any";

/** 引脚（连接点）定义 */
export interface PinDef {
  id: string;
  name: string;
  kind: "exec" | "data";
  dataType?: DataType;
}

/** 参数类型（用于属性检查器渲染表单） */
export type ParamType =
  | "string"
  | "number"
  | "boolean"
  | "textarea"
  | "select";

export interface ParamDef {
  key: string;
  label: string;
  type: ParamType;
  default: unknown;
  options?: { label: string; value: string }[];
  placeholder?: string;
}

/** 节点定义（注册表项） */
export interface NodeDefinition {
  type: string;
  category: NodeCategory;
  label: string;
  description: string;
  icon: string; // lucide 图标名
  inputs: PinDef[];
  outputs: PinDef[];
  params: ParamDef[];
}

export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: number;
  updatedAt: number;
  thumbnail?: string;
}

export interface CodeFile {
  id: string;
  projectId: string;
  name: string;
  language: "javascript" | "typescript" | "json";
  content: string;
}

/** React Flow 节点 data 载荷 */
export interface BlueprintNodeData {
  defType: string; // 对应 NodeDefinition.type
  category: NodeCategory;
  label: string;
  icon: string;
  params: Record<string, unknown>;
  inputs: PinDef[];
  outputs: PinDef[];
  [key: string]: unknown;
}

export type FlowNode = {
  id: string;
  type: string; // React Flow node type = "blueprint"
  position: { x: number; y: number };
  data: BlueprintNodeData;
};

export type FlowEdge = {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string | null;
  targetHandle?: string | null;
  kind: "exec" | "data";
  animated?: boolean;
  type?: string;
  data?: { kind: "exec" | "data"; color?: string };
};

/** AI 生成结果 */
export interface GeneratedGraph {
  nodes: FlowNode[];
  edges: FlowEdge[];
}

/** 项目导出包 */
export interface ProjectExport {
  project: Project;
  files: CodeFile[];
  nodes: FlowNode[];
  edges: FlowEdge[];
}

export const CATEGORY_META: Record<
  NodeCategory,
  { label: string; color: string; cssVar: string }
> = {
  event: { label: "事件", color: "#FF3D71", cssVar: "var(--cat-event)" },
  function: { label: "函数", color: "#448AFF", cssVar: "var(--cat-function)" },
  variable: { label: "变量", color: "#1DE9B6", cssVar: "var(--cat-variable)" },
  control: { label: "控制流", color: "#B388FF", cssVar: "var(--cat-control)" },
  ai: { label: "AI", color: "#FF8C00", cssVar: "var(--cat-ai)" },
};

export const DATA_TYPE_COLORS: Record<DataType, string> = {
  string: "#448AFF",
  number: "#1DE9B6",
  boolean: "#FF3D71",
  object: "#B388FF",
  any: "#9AA6B2",
};
