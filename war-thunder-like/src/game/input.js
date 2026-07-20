export class Input {
  constructor() {
    this.keys = {};
    this.mouse = { x: 0, y: 0, down: false, justClicked: false };

    window.addEventListener('keydown', (e) => this.keys[e.code] = true);
    window.addEventListener('keyup', (e) => this.keys[e.code] = false);
    window.addEventListener('mousemove', (e) => {
      this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });
    window.addEventListener('mousedown', () => {
      this.mouse.down = true;
      this.mouse.justClicked = true;
    });
    window.addEventListener('mouseup', () => this.mouse.down = false);
  }

  get forward() { return this.keys['KeyW'] || this.keys['ArrowUp']; }
  get backward() { return this.keys['KeyS'] || this.keys['ArrowDown']; }
  get left() { return this.keys['KeyA'] || this.keys['ArrowLeft']; }
  get right() { return this.keys['KeyD'] || this.keys['ArrowRight']; }

  consumeClick() {
    const clicked = this.mouse.justClicked;
    this.mouse.justClicked = false;
    return clicked;
  }
}
