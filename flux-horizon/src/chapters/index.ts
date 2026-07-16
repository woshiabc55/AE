import type { ChapterRenderer } from '../types';
import { genesisRenderer } from './chapter01_genesis';
import { pulseRenderer } from './chapter02_pulse';
import { fissionRenderer } from './chapter03_fission';
import { tidesRenderer } from './chapter04_tides';
import { crystallizationRenderer } from './chapter05_crystallization';
import { dissolutionRenderer } from './chapter06_dissolution';
import { returnRenderer } from './chapter07_return';

export const renderers: ChapterRenderer[] = [
  genesisRenderer,
  pulseRenderer,
  fissionRenderer,
  tidesRenderer,
  crystallizationRenderer,
  dissolutionRenderer,
  returnRenderer,
];

export function getRendererById(id: string): ChapterRenderer | undefined {
  return renderers.find((r) => r.id === id);
}
