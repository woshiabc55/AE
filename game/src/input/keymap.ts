// 按键映射
export const KEYS = {
  forward: ["KeyW", "ArrowUp"],
  back: ["KeyS", "ArrowDown"],
  left: ["KeyA", "ArrowLeft"],
  right: ["KeyD", "ArrowRight"],
  shoot: "Mouse0",
  reload: "KeyR",
  weapon1: "Digit1",
  weapon2: "Digit2",
  weapon3: "Digit3",
  pause: "Escape",
} as const;

export const WEAPON_KEYS: Record<string, 1 | 2 | 3> = {
  Digit1: 1,
  Digit2: 2,
  Digit3: 3,
};
