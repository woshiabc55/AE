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

export class Input {
  private held = new Set<string>();
  private pressedThisFrame = new Set<string>();
  private active = true;
  private onKey: (e: KeyboardEvent) => void;
  private onKeyUp: (e: KeyboardEvent) => void;
  private onBlur: () => void;

  constructor() {
    this.onKey = (e: KeyboardEvent) => {
      if (!this.active) return;
      if (HELD_KEYS.has(e.code) || SKILL_KEY_MAP[e.code]) e.preventDefault();
      if (!this.held.has(e.code)) this.pressedThisFrame.add(e.code);
      this.held.add(e.code);
    };
    this.onKeyUp = (e: KeyboardEvent) => { this.held.delete(e.code); };
    this.onBlur = () => { this.held.clear(); this.pressedThisFrame.clear(); };
    window.addEventListener("keydown", this.onKey);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);
  }

  setActive(v: boolean) { this.active = v; if (!v) { this.held.clear(); this.pressedThisFrame.clear(); } }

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
      interactPressed: this.pressedThisFrame.has("KeyE") || this.pressedThisFrame.has("Enter"),
    };
  }

  endFrame() { this.pressedThisFrame.clear(); }

  destroy() {
    window.removeEventListener("keydown", this.onKey);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.onBlur);
  }
}
