// src/input/InputCollector.ts
// 输入收集器：监听键盘鼠标，转换为 PlayerInput

import { PlayerInput } from '@engine/types';

export class InputCollector {
  private keys = new Set<string>();
  private mouseX = 0;
  private mouseY = 0;
  private mouseButtons = 0;
  private mouseDX = 0;
  private mouseDY = 0;
  private cycleAmmoPending: 1 | 2 | 3 | 4 | null = null;
  private pointerLocked = false;
  private enabled = true;

  // 一次性触发标志
  private cameraTogglePending = false;
  private smokePending = false;
  private repairPending = false;

  constructor(private target: HTMLElement) {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    target.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mouseup', this.onMouseUp);
    window.addEventListener('mousemove', this.onMouseMove);
    target.addEventListener('contextmenu', this.onContext);
    document.addEventListener('pointerlockchange', this.onPointerLockChange);
  }

  dispose() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.target.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mouseup', this.onMouseUp);
    window.removeEventListener('mousemove', this.onMouseMove);
    this.target.removeEventListener('contextmenu', this.onContext);
    document.removeEventListener('pointerlockchange', this.onPointerLockChange);
  }

  setEnabled(v: boolean) {
    this.enabled = v;
    if (!v) this.keys.clear();
  }

  requestPointerLock() {
    if (this.target.requestPointerLock) {
      this.target.requestPointerLock();
    }
  }

  private onContext = (e: Event) => e.preventDefault();

  private onPointerLockChange = () => {
    this.pointerLocked = document.pointerLockElement === this.target;
  };

  private onKeyDown = (e: KeyboardEvent) => {
    if (!this.enabled) return;
    this.keys.add(e.code);
    if (e.code === 'KeyC') this.cameraTogglePending = true;
    if (e.code === 'KeyF') this.smokePending = true;
    if (e.code === 'KeyR') this.repairPending = true;
    if (['Digit1','Digit2','Digit3','Digit4'].includes(e.code)) {
      const n = parseInt(e.code.slice(-1), 10) as 1|2|3|4;
      this.cycleAmmoPending = n;
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private onMouseDown = (e: MouseEvent) => {
    this.mouseButtons |= 1 << e.button;
    if (e.button === 0) {
      // 第一次左键按下时请求指针锁
      if (!this.pointerLocked) this.requestPointerLock();
    }
  };

  private onMouseUp = (e: MouseEvent) => {
    this.mouseButtons &= ~(1 << e.button);
  };

  private onMouseMove = (e: MouseEvent) => {
    if (this.pointerLocked) {
      this.mouseDX += e.movementX;
      this.mouseDY += e.movementY;
    }
  };

  // 收集本帧输入并清空增量
  collect(): PlayerInput {
    const input: PlayerInput = {
      throttle: (this.keys.has('KeyW') ? 1 : 0) - (this.keys.has('KeyS') ? 1 : 0),
      steer: (this.keys.has('KeyD') ? 1 : 0) - (this.keys.has('KeyA') ? 1 : 0),
      turretYawDelta: this.mouseDX,
      gunElevationDelta: this.mouseDY,
      fire: (this.mouseButtons & 1) !== 0,
      fireMg: (this.mouseButtons & 2) !== 0,
      aim: (this.mouseButtons & 4) !== 0,
      cycleAmmo: this.cycleAmmoPending,
      smoke: this.smokePending,
      repair: this.repairPending,
      cameraToggle: this.cameraTogglePending,
    };
    this.mouseDX = 0;
    this.mouseDY = 0;
    this.cycleAmmoPending = null;
    this.cameraTogglePending = false;
    this.smokePending = false;
    this.repairPending = false;
    return input;
  }
}
