// 输入管理 —— 键盘状态、鼠标移动增量、鼠标按键、指针锁
export class InputManager {
  private keys = new Set<string>();
  private mouseButtons = new Set<number>();
  mouseDX = 0;
  mouseDY = 0;
  locked = false;
  /** 单次触发的按键事件队列（数字键、R、ESC 等用） */
  private pressed = new Set<string>();
  private justClicked = false;

  private onKeyDown = (e: KeyboardEvent) => {
    if (!this.keys.has(e.code)) this.pressed.add(e.code);
    this.keys.add(e.code);
    // 防止页面滚动
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      e.preventDefault();
    }
  };
  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };
  private onMouseDown = (e: MouseEvent) => {
    this.mouseButtons.add(e.button);
    if (e.button === 0) this.justClicked = true;
  };
  private onMouseUp = (e: MouseEvent) => {
    this.mouseButtons.delete(e.button);
  };
  private onMouseMove = (e: MouseEvent) => {
    if (this.locked) {
      this.mouseDX += e.movementX;
      this.mouseDY += e.movementY;
    }
  };
  private onPointerLockChange = () => {
    this.locked = document.pointerLockElement === this.canvas;
  };
  private onContext = (e: Event) => e.preventDefault();

  constructor(private canvas: HTMLCanvasElement) {}

  attach() {
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    this.canvas.addEventListener("mousedown", this.onMouseDown);
    window.addEventListener("mouseup", this.onMouseUp);
    window.addEventListener("mousemove", this.onMouseMove);
    document.addEventListener("pointerlockchange", this.onPointerLockChange);
    this.canvas.addEventListener("contextmenu", this.onContext);
  }

  detach() {
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    this.canvas.removeEventListener("mousedown", this.onMouseDown);
    window.removeEventListener("mouseup", this.onMouseUp);
    window.removeEventListener("mousemove", this.onMouseMove);
    document.removeEventListener("pointerlockchange", this.onPointerLockChange);
    this.canvas.removeEventListener("contextmenu", this.onContext);
    this.exitLock();
  }

  requestLock() {
    if (!this.locked) this.canvas.requestPointerLock();
  }

  exitLock() {
    if (this.locked) document.exitPointerLock();
  }

  isDown(code: string): boolean {
    return this.keys.has(code);
  }
  anyDown(codes: readonly string[]): boolean {
    return codes.some((c) => this.keys.has(c));
  }
  isMouseDown(button = 0): boolean {
    return this.mouseButtons.has(button);
  }
  /** 按键是否在本帧被按下（消费式） */
  consumePressed(code: string): boolean {
    return this.pressed.delete(code);
  }

  /** 每帧末调用：清零鼠标增量与单次事件 */
  endFrame() {
    this.mouseDX = 0;
    this.mouseDY = 0;
    this.pressed.clear();
    this.justClicked = false;
  }

  get clicked() {
    return this.justClicked;
  }
}
