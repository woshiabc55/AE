// localStorage 存档封装：设置 + 第二代玩家档案（PvE 战役）

export interface GameSettings {
  pixelScale: number; // 1=高(细) 2=中 3=低(粗像素)
  sensitivity: number; // 0.5~2.0
  fogDensity: number; // 0.04~0.14
  sound: boolean;
  music: boolean; // 第二代新增：背景音乐
  masterVolume: number; // 0~1
  sfxVolume: number;
  musicVolume: number;
  // 第二代新增：游戏辅助选项
  showDamageNumbers: boolean;
  showEnemyHealthBar: boolean;
  autoAimAssist: boolean;
}

export const DEFAULT_SETTINGS: GameSettings = {
  pixelScale: 3,
  sensitivity: 1.0,
  fogDensity: 0.075,
  sound: true,
  music: true,
  masterVolume: 0.5,
  sfxVolume: 0.6,
  musicVolume: 0.35,
  showDamageNumbers: true,
  showEnemyHealthBar: true,
  autoAimAssist: false,
};

const KEY_SETTINGS = "selraf2_settings";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) } as T;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore quota */
  }
}

export const storage = {
  loadSettings(): GameSettings {
    return read<GameSettings>(KEY_SETTINGS, DEFAULT_SETTINGS);
  },
  saveSettings(s: GameSettings) {
    write(KEY_SETTINGS, s);
  },
};
