// AI API 客户端 —— 基于 Pollinations.AI 免费接口（无需 API Key）
// 文本对话：POST https://text.pollinations.ai/openai （OpenAI 兼容格式）
// 图像生成：GET  https://image.pollinations.ai/prompt/{prompt}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

/** 默认免费端点（Pollinations.AI，无需 Key） */
const DEFAULT_TEXT_ENDPOINT = "https://text.pollinations.ai/openai";
const DEFAULT_IMAGE_ENDPOINT = "https://image.pollinations.ai/prompt/";
const DEFAULT_MODEL = "openai";

/** 本地存储键 —— 用户可自定义接入其它 OpenAI 兼容服务 */
const CONFIG_KEY = "bead-ai-config";

export interface AIConfig {
  /** 是否使用自定义端点（默认 false，走 Pollinations 免费） */
  useCustom: boolean;
  textEndpoint: string;
  imageEndpoint: string;
  apiKey: string;
  model: string;
}

export const DEFAULT_CONFIG: AIConfig = {
  useCustom: false,
  textEndpoint: DEFAULT_TEXT_ENDPOINT,
  imageEndpoint: DEFAULT_IMAGE_ENDPOINT,
  apiKey: "",
  model: DEFAULT_MODEL,
};

export function loadConfig(): AIConfig {
  try {
    const raw = localStorage.getItem(CONFIG_KEY);
    if (!raw) return DEFAULT_CONFIG;
    return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export function saveConfig(cfg: AIConfig): void {
  try {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(cfg));
  } catch {
    /* 忽略存储失败 */
  }
}

/**
 * 发送对话请求，返回助手消息文本。
 * 失败时抛出带可读信息的 Error。
 */
export async function chatCompletion(
  messages: ChatMessage[],
  signal?: AbortSignal,
): Promise<string> {
  const cfg = loadConfig();
  const endpoint = cfg.useCustom ? cfg.textEndpoint : DEFAULT_TEXT_ENDPOINT;
  const model = cfg.useCustom && cfg.model ? cfg.model : DEFAULT_MODEL;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (cfg.useCustom && cfg.apiKey) {
    headers["Authorization"] = `Bearer ${cfg.apiKey}`;
  }

  const body = JSON.stringify({
    model,
    messages,
    temperature: 0.6,
    seed: Math.floor(Math.random() * 1e9),
  });

  let resp: Response;
  try {
    resp = await fetch(endpoint, {
      method: "POST",
      headers,
      body,
      signal,
    });
  } catch (err) {
    if ((err as Error).name === "AbortError") throw err;
    throw new Error("网络请求失败，请检查网络连接");
  }

  if (!resp.ok) {
    const text = await resp.text().catch(() => "");
    throw new Error(`AI 服务返回 ${resp.status}：${text.slice(0, 120) || resp.statusText}`);
  }

  // OpenAI 兼容响应格式
  const data = await resp.json().catch(() => null);
  const content =
    data?.choices?.[0]?.message?.content ??
    data?.choices?.[0]?.text ??
    (typeof data === "string" ? data : null);
  if (!content) throw new Error("AI 未返回有效内容");
  return String(content).trim();
}

/**
 * 生成图像 URL（Pollinations 免费）。
 * 直接返回可加载的图片地址，由调用方在 <img> 或 canvas 中使用。
 */
export function generateImageUrl(
  prompt: string,
  opts: { width?: number; height?: number; seed?: number } = {},
): string {
  const { width = 512, height = 512, seed } = opts;
  const cfg = loadConfig();
  const base = cfg.useCustom ? cfg.imageEndpoint : DEFAULT_IMAGE_ENDPOINT;
  const encoded = encodeURIComponent(prompt);
  const params = new URLSearchParams({
    width: String(width),
    height: String(height),
    nologo: "true",
    model: "flux",
  });
  if (seed !== undefined) params.set("seed", String(seed));
  return `${base}${encoded}?${params.toString()}`;
}

/** 将图片 URL 加载为 HTMLImageElement（跨域已开启） */
export function loadImage(url: string, signal?: AbortSignal): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    let settled = false;
    const onDone = (err?: Error) => {
      if (settled) return;
      settled = true;
      if (err) reject(err);
      else resolve(img);
    };
    img.onload = () => onDone();
    img.onerror = () => onDone(new Error("图像加载失败"));
    if (signal) {
      if (signal.aborted) onDone(new Error("AbortError"));
      else signal.addEventListener("abort", () => onDone(new Error("AbortError")));
    }
    img.src = url;
  });
}
