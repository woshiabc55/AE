// 全局类型定义
import type { Edge, Node, Viewport } from '@xyflow/react';

// 重导出便于其他模块统一引用
export type { Viewport } from '@xyflow/react';

// 节点类型
export type NodeType =
  | 'process'   // 流程节点（矩形）
  | 'decision'  // 判断节点（菱形）
  | 'note'      // 注释节点（便签）
  | 'mind'      // 思维导图节点（圆角胶囊）
  | 'input'     // 输入节点
  | 'output';   // 输出节点

// 自定义节点数据
export interface FlowNodeData {
  label: string;
  type: NodeType;
  note?: string;        // 备注
  color?: string;       // 自定义颜色
  [key: string]: unknown;
}

export type FlowNode = Node<FlowNodeData>;
export type FlowEdge = Edge;

// 画布快照
export interface CanvasSnapshot {
  nodes: FlowNode[];
  edges: FlowEdge[];
  viewport: Viewport;
}

// AI 命令
export type AIAction =
  | 'add_node'
  | 'add_edge'
  | 'update_node'
  | 'delete_node'
  | 'auto_layout'
  | 'set_style'
  | 'clear';

export interface AICommand {
  action: AIAction;
  data: AddNodeData | AddEdgeData | UpdateNodeData | DeleteNodeData | AutoLayoutData | SetStyleData | ClearData;
}

export interface AddNodeData {
  id: string;
  label: string;
  type?: NodeType;
  position?: { x: number; y: number };
  color?: string;
  note?: string;
}

export interface AddEdgeData {
  source: string;
  target: string;
  label?: string;
  id?: string;
}

export interface UpdateNodeData {
  id: string;
  label?: string;
  type?: NodeType;
  color?: string;
  note?: string;
}

export interface DeleteNodeData {
  id: string;
}

export interface AutoLayoutData {
  algorithm: 'dagre' | 'tree' | 'radial';
  direction?: 'LR' | 'TB' | 'RL' | 'BT';
}

export interface SetStyleData {
  target: 'node' | 'edge';
  id: string;
  style?: Record<string, unknown>;
  color?: string;
}

export interface ClearData {}

// 命令执行结果
export interface CommandResult {
  action: AIAction;
  success: boolean;
  message: string;
  affected?: string[];
}

// 聊天消息
export type ChatRole = 'user' | 'assistant' | 'system';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  timestamp: number;
  mode?: ChatMode;
  commands?: AICommand[];
  results?: CommandResult[];
  error?: string;
  pending?: boolean;
}

export type ChatMode = 'operate' | 'ask' | 'generate' | 'analyze';

// AI 配置
export interface AIConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
  temperature: number;
  useCustomConfig: boolean;
  proxyIndex: number;
}

// 存档
export interface Archive {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  thumbnail: string;
  data: {
    nodes: FlowNode[];
    edges: FlowEdge[];
    viewport: Viewport;
    messages: ChatMessage[];
  };
}

// 历史快照（撤销/重做）
export interface HistorySnapshot {
  nodes: FlowNode[];
  edges: FlowEdge[];
}
