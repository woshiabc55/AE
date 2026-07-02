// 输入系统：键鼠 + 指针锁定 + 瞄准
export class Input {
  private keys: Record<string, boolean> = {};
  private mouseDown = false;
  private rightMouseDown = false;
  private locked = false;
  private mouseDX = 0;
  private mouseDY = 0;
  private fireRequested = false;
  sensitivity = 1.0;
  public onLockChange?: (locked: boolean) => void;
  readonly canvas: HTMLCanvasElement;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.bind();
  }

  private bind() {
    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
    this.canvas.addEventListener("mousedown", this.handleMouseDown);
    window.addEventListener("mouseup", this.handleMouseUp);
    window.addEventListener("contextmenu", this.handleContext);
    document.addEventListener("mousemove", this.handleMouseMove);
    document.addEventListener("pointerlockchange", this.handlePointerLock);
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    this.keys[e.code] = true;
    // 防止 WASD/空格滚动页面
    if (["KeyW", "KeyA", "KeyS", "KeyD", "Space"].includes(e.code)) {
      e.preventDefault();
    }
  };
  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys[e.code] = false;
  };
  private handleMouseDown = (e: MouseEvent) => {
    if (e.button === 0) {
      this.mouseDown = true;
      this.fireRequested = true;
    } else if (e.button === 2) {
      this.rightMouseDown = true;
    }
  };
  private handleMouseUp = (e: MouseEvent) => {
    if (e.button === 0) this.mouseDown = false;
    else if (e.button === 2) this.rightMouseDown = false;
  };
  private handleContext = (e: Event) => e.preventDefault();
  private handleMouseMove = (e: MouseEvent) => {
    if (this.locked) {
      this.mouseDX += e.movementX;
      this.mouseDY += e.movementY;
    }
  };
  private handlePointerLock = () => {
    this.locked = document.pointerLockElement === this.canvas;
    this.onLockChange?.(this.locked);
  };

  isDown(code: string): boolean {
    return !!this.keys[code];
  }
  isAiming(): boolean {
    return this.rightMouseDown;
  }
  consumeFire(): boolean {
    const f = this.fireRequested;
    this.fireRequested = false;
    return f;
  }
  isFiring(): boolean {
    return this.mouseDown;
  }
  consumeMouseDelta(): { dx: number; dy: number } {
    const d = { dx: this.mouseDX * this.sensitivity, dy: this.mouseDY * this.sensitivity };
    this.mouseDX = 0;
    this.mouseDY = 0;
    return d;
  }
  getMove(): { x: number; z: number } {
    let x = 0, z = 0;
    if (this.keys["KeyW"]) z -= 1;
    if (this.keys["KeyS"]) z += 1;
    if (this.keys["KeyA"]) x -= 1;
    if (this.keys["KeyD"]) x += 1;
    const len = Math.hypot(x, z);
    if (len > 0) { x /= len; z /= len; }
    return { x, z };
  }
  isLocked(): boolean {
    return this.locked;
  }
  requestLock() {
    this.canvas.requestPointerLock();
  }

  dispose() {
    window.removeEventListener("keydown", this.handleKeyDown);
    window.removeEventListener("keyup", this.handleKeyUp);
    this.canvas.removeEventListener("mousedown", this.handleMouseDown);
    window.removeEventListener("mouseup", this.handleMouseUp);
    window.removeEventListener("contextmenu", this.handleContext);
    document.removeEventListener("mousemove", this.handleMouseMove);
    document.removeEventListener("pointerlockchange", this.handlePointerLock);
  }
}
