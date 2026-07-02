// 存档管理器：localStorage 持久化圣痕晶 / 永久天赋 / 图鉴

import type { SaveData } from "@/data/types";

const KEY = "pixel-knight-2-save";

const DEFAULT_SAVE: SaveData = {
  stigmataShards: 0,
  unlockedPermas: [],
  codex: { affixes: [], enemies: [], bosses: [] },
  bestRun: { chapter: 0, kills: 0, combo: 0 },
};

export class SaveManager {
  private data: SaveData = { ...DEFAULT_SAVE };

  load(): SaveData {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        this.data = { ...DEFAULT_SAVE, ...JSON.parse(raw) };
      } else {
        this.data = { ...DEFAULT_SAVE };
      }
    } catch {
      this.data = { ...DEFAULT_SAVE };
    }
    return this.data;
  }

  save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(this.data));
    } catch {
      // 存储失败忽略
    }
  }

  get(): SaveData { return this.data; }

  addShards(n: number) {
    this.data.stigmataShards += n;
    this.save();
  }

  spendShards(n: number): boolean {
    if (this.data.stigmataShards < n) return false;
    this.data.stigmataShards -= n;
    this.save();
    return true;
  }

  unlockPerma(id: string) {
    if (!this.data.unlockedPermas.includes(id)) {
      this.data.unlockedPermas.push(id);
      this.save();
    }
  }

  isPermaUnlocked(id: string) {
    return this.data.unlockedPermas.includes(id);
  }

  discoverAffix(id: string) {
    if (!this.data.codex.affixes.includes(id)) {
      this.data.codex.affixes.push(id);
      this.save();
    }
  }

  discoverEnemy(id: string) {
    if (!this.data.codex.enemies.includes(id)) {
      this.data.codex.enemies.push(id);
      this.save();
    }
  }

  discoverBoss(id: string) {
    if (!this.data.codex.bosses.includes(id)) {
      this.data.codex.bosses.push(id);
      this.save();
    }
  }

  updateBestRun(chapter: number, kills: number, combo: number) {
    const b = this.data.bestRun;
    if (chapter > b.chapter || (chapter === b.chapter && kills > b.kills)) {
      this.data.bestRun = { chapter, kills, combo: Math.max(b.combo, combo) };
      this.save();
    }
  }
}
