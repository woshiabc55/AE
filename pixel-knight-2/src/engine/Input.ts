// 输入系统：键盘事件 → InputState，支持边沿触发（pressed）与持续（held）

import type { InputState } from "@/data/types";

const HELD_KEYS = new Set([
  "KeyA", "KeyD", "KeyW", "KeyS", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown",
  "Space", "KeyJ", "ShiftLeft",
]);

const SKILL_KEY_MAP: Record<string, string> = {
  KeyQ: "KeyQ", KeyE: "KeyE", KeyR: "KeyR", KeyF: "KeyF",
  KeyV: "KeyV", KeyC: "KeyC", KeyX: "KeyX", KeyZ: "KeyZ",
};

// 数字键 / Enter / ESC / P 边沿触发（pause、菜单选择用）
const MENU_KEYS = new Set([
  "Escape", "KeyP", "Enter", "Digit1", "Digit2", "Digit3", "Digit4",
]);

export class Input {
  private held = new Set<string>();
  private pressedThisFrame = new Set<string>();
  private active = true;
  private onKey: (e: KeyboardEvent) => void;
  private onKeyUp: (e: KeyboardEvent) => void;
  private onBlur: () => void;

  constructor() {
    this.onKey = (e: KeyboardEvent) => {
      if (!this.active) {
        // 暂停键始终响应（即便 active=false 时也能唤出暂停/恢复）
        if (e.code === "Escape" || e.code === "KeyP") {
          if (!this.pressedThisFrame.has(e.code)) this.pressedThisFrame.add(e.code);
        }
        return;
      }
      if (HELD_KEYS.has(e.code) || SKILL_KEY_MAP[e.code]) e.preventDefault();
      if (!this.held.has(e.code)) this.pressedThisFrame.add(e.code);
      this.held.add(e.code);
    };
    this.onKeyUp = (e: KeyboardEvent) => { this.held.delete(e.code); };
    this.onBlur = () => { this.held.clear(); };
    window.addEventListener("keydown", this.onKey);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);
  }

  setActive(v: boolean) { this.active = v; if (!v) { this.held.clear(); } }

  /** 查询某键是否在本帧被按下（边沿触发，菜单/暂停用） */
  isPressed(code: string): boolean { return this.pressedThisFrame.has(code); }

  poll(): InputState {
    const left = this.held.has("KeyA") || this.held.has("ArrowLeft");
    const right = this.held.has("KeyD") || this.held.has("ArrowRight");
    const up = this.held.has("KeyW") || this.held.has("ArrowUp");
    const down = this.held.has("KeyS") || this.held.has("ArrowDown");
    const jumpHeld = this.held.has("Space");
    const attackHeld = this.held.has("KeyJ");
    const dashHeld = this.held.has("ShiftLeft");
    const jumpPressed = this.pressedThisFrame.has("Space");
    const attackPressed = this.pressedThisFrame.has("KeyJ");
    const dashPressed = this.pressedThisFrame.has("ShiftLeft");

    const skillPressed: Record<string, boolean> = {};
    for (const [code, id] of Object.entries(SKILL_KEY_MAP)) {
      skillPressed[id] = this.pressedThisFrame.has(code);
    }

    return {
      left, right, up, down,
      jumpHeld, attackHeld, dashHeld,
      jumpPressed, attackPressed, dashPressed,
      skillPressed,
      interactPressed: this.pressedThisFrame.has("Enter"),
    };
  }

  endFrame() { this.pressedThisFrame.clear(); }
  static get MENU_KEYS() { return MENU_KEYS; }

  destroy() {
    window.removeEventListener("keydown", this.onKey);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.onBlur);
  }
}
