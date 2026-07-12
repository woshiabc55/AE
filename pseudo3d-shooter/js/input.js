// input.js — 键鼠输入管理
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = {};
    this.mouse = { x: 0, y: 0, dx: 0, dy: 0, down: false, locked: false };
    this.justPressed = new Set();
    this.mouseClicked = false; // 鼠标按下边沿触发 (本帧)

    this._bind();
  }

  _bind() {
    window.addEventListener('keydown', (e) => {
      if (!this.keys[e.code]) this.justPressed.add(e.code);
      this.keys[e.code] = true;
      // 防止 WASD/方向键滚动页面
      if (['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) {
        e.preventDefault();
      }
    });
    window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });

    // 鼠标
    this.canvas.addEventListener('mousedown', (e) => {
      if (e.button === 0) {
        if (!this.mouse.down) this.mouseClicked = true;
        this.mouse.down = true;
      }
    });
    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) this.mouse.down = false;
    });

    // 指针锁定 — 用于鼠标转向
    this.canvas.addEventListener('click', () => {
      if (!this.mouse.locked && document.pointerLockElement !== this.canvas) {
        this.canvas.requestPointerLock?.();
      }
    });
    document.addEventListener('pointerlockchange', () => {
      this.mouse.locked = document.pointerLockElement === this.canvas;
    });
    document.addEventListener('mousemove', (e) => {
      if (this.mouse.locked) {
        this.mouse.dx += e.movementX;
        this.mouse.dy += e.movementY;
      }
    });
  }

  // 任意键被按下（持续）
  isDown(code) { return !!this.keys[code]; }

  // 本帧刚刚按下（边沿触发）
  wasPressed(code) {
    const p = this.justPressed.has(code);
    return p;
  }

  // 转向输入：鼠标优先，否则方向键
  getTurn() {
    let turn = 0;
    if (this.isDown('ArrowLeft')) turn -= 1;
    if (this.isDown('ArrowRight')) turn += 1;
    return turn;
  }

  getMove() {
    let x = 0, y = 0;
    if (this.isDown('KeyW') || this.isDown('ArrowUp')) y += 1;
    if (this.isDown('KeyS') || this.isDown('ArrowDown')) y -= 1;
    if (this.isDown('KeyD')) x += 1;
    if (this.isDown('KeyA')) x -= 1;
    return { x, y };
  }

  // 消耗鼠标移动量
  consumeMouseDelta() {
    const dx = this.mouse.dx;
    const dy = this.mouse.dy;
    this.mouse.dx = 0;
    this.mouse.dy = 0;
    return { dx, dy };
  }

  // 每帧结束清理
  endFrame() {
    this.justPressed.clear();
    this.mouseClicked = false;
  }
}
