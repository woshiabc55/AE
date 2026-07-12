// 导出为 PNG / JSON / Markdown
import type { FlowNode, FlowEdge, ChatMessage } from '@/types';
import type { Viewport } from '@xyflow/react';
import { serialize, toMarkdown } from './serialize';
import { downloadText, downloadBlob } from '@/lib/utils';

export function exportJSON(
  nodes: FlowNode[],
  edges: FlowEdge[],
  viewport: Viewport,
  messages: ChatMessage[],
  filename = 'flowmind.json'
) {
  const data = serialize(nodes, edges, viewport, messages);
  downloadText(JSON.stringify(data, null, 2), filename, 'application/json');
}

export function exportMarkdown(nodes: FlowNode[], edges: FlowEdge[], filename = 'flowmind.md') {
  const md = toMarkdown(nodes, edges);
  downloadText(md, filename, 'text/markdown');
}

// 从 ReactFlow 实例导出 PNG
export function exportPNG(getCanvasElement: () => HTMLElement | null, filename = 'flowmind.png') {
  // 使用 html-to-image 思路：把节点 DOM 序列化为 SVG foreignObject
  // 这里使用更简单的截图方案：通过 ReactFlow 的 toCanvas API
  // 由于不引入额外依赖，我们用浏览器原生 canvas 绘制简化版
  const el = getCanvasElement();
  if (!el) {
    alert('画布未就绪，无法导出 PNG');
    return;
  }
  // 退化方案：用 SVG foreignObject 把画布 DOM 绘到 canvas
  // 注意：跨域图片会污染 canvas。这里节点都是纯 CSS，应该可行。
  const rect = el.getBoundingClientRect();
  const w = Math.max(800, Math.floor(rect.width));
  const h = Math.max(600, Math.floor(rect.height));
  const clone = el.cloneNode(true) as HTMLElement;
  clone.style.background = '#0f1419';
  clone.style.transform = '';
  clone.style.position = 'relative';
  clone.style.left = '0';
  clone.style.top = '0';
  const serializer = new XMLSerializer();
  const svgStr = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <foreignObject width="100%" height="100%">
      ${serializer.serializeToString(clone).replace(/#/g, '%23')}
    </foreignObject>
  </svg>`;
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#0f1419';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0);
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, filename);
    }, 'image/png');
  };
  img.onerror = () => {
    alert('PNG 导出失败（浏览器跨域限制）。请尝试导出 JSON 或 Markdown。');
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr);
}
