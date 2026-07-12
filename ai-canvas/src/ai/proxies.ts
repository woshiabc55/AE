// 免费公共 AI 代理列表
// 注意：免费公共代理不稳定，仅供演示。生产请使用用户自填 Key。
// 这些代理使用 OpenAI 兼容接口，可在设置中切换或自定义。
import type { AIConfig } from '@/types';

export interface FreeProxy {
  name: string;
  baseUrl: string;
  apiKey: string;
  model: string;
  description: string;
  homepage?: string;
}

export const FREE_PROXIES: FreeProxy[] = [
  {
    name: '夜萄 API (gpt-4o-mini)',
    baseUrl: 'https://api.chatanywhere.tech/v1',
    apiKey: 'sk-free-chatanywhere',
    model: 'gpt-4o-mini',
    description: '公共免费 OpenAI 代理，每日有限额，仅演示用',
    homepage: 'https://api.chatanywhere.tech',
  },
  {
    name: '夜萄 API (gpt-3.5-turbo)',
    baseUrl: 'https://api.chatanywhere.tech/v1',
    apiKey: 'sk-free-chatanywhere',
    model: 'gpt-3.5-turbo',
    description: '更稳定的 3.5 模型，速率较慢',
    homepage: 'https://api.chatanywhere.tech',
  },
  {
    name: 'OpenAI 兼容占位',
    baseUrl: 'https://api.openai.com/v1',
    apiKey: '',
    model: 'gpt-4o-mini',
    description: '需在设置中填入自己的 OpenAI Key',
    homepage: 'https://platform.openai.com',
  },
];

// 默认配置：取第一个代理
export function defaultConfig(): AIConfig {
  const p = FREE_PROXIES[0];
  return {
    baseUrl: p.baseUrl,
    apiKey: p.apiKey,
    model: p.model,
    temperature: 0.6,
    useCustomConfig: false,
    proxyIndex: 0,
  };
}
