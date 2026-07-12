// main.js — 入口: 游戏循环 + UI事件绑定
import { Game, STATE } from './game.js';
import { Input } from './input.js';

const canvas = document.getElementById('scene');
const game = new Game(canvas);
const input = new Input(canvas);
game.input = input;

// ============ 画布尺寸 ============
function resize() {
  // 渲染分辨率 (适当降采样以提升性能, CSS拉伸到全屏)
  const scale = 0.85;
  const w = Math.floor(window.innerWidth * scale);
  const h = Math.floor(window.innerHeight * scale);
  game.resize(w, h);
}
window.addEventListener('resize', resize);
resize();

// ============ UI 事件绑定 ============
const $ = (id) => document.getElementById(id);

$('btnStart').addEventListener('click', () => {
  game.startGame();
  // 点击画布以锁定鼠标
  canvas.requestPointerLock?.();
});

$('btnHowTo').addEventListener('click', () => game.setState(STATE.HOWTO));
$('btnHowToBack').addEventListener('click', () => game.setState(STATE.MENU));

$('btnResume').addEventListener('click', () => game.setState(STATE.PLAYING));
$('btnQuit').addEventListener('click', () => {
  game.setState(STATE.MENU);
  document.exitPointerLock?.();
});

$('btnNext').addEventListener('click', () => game.nextLevel());

$('btnRetry').addEventListener('click', () => game.retry());
$('btnMenu').addEventListener('click', () => game.setState(STATE.MENU));

$('btnVictoryMenu').addEventListener('click', () => game.setState(STATE.MENU));

// 暂停 (ESC)
window.addEventListener('keydown', (e) => {
  if (e.code === 'Escape') {
    if (game.state === STATE.PLAYING || game.state === STATE.PAUSED) {
      game.togglePause();
    }
  }
  if (e.code === 'KeyP') {
    if (game.state === STATE.PLAYING || game.state === STATE.PAUSED) {
      game.togglePause();
    }
  }
});

// 武器槽点击
document.querySelectorAll('.wslot').forEach((slot) => {
  slot.addEventListener('click', (e) => {
    e.stopPropagation();
    const w = parseInt(slot.dataset.w);
    game.weapons.switchTo(w);
  });
});

// ============ 游戏循环 ============
let lastTime = performance.now();
let acc = 0;
const FIXED_DT = 1 / 120; // 逻辑步长 (可累积, 保证稳定)

function loop(now) {
  let dt = (now - lastTime) / 1000;
  lastTime = now;
  // 限制单帧最大时间 (避免切后台后大跳)
  if (dt > 0.1) dt = 0.1;

  if (game.state === STATE.PLAYING) {
    acc += dt;
    while (acc >= FIXED_DT) {
      game.update(FIXED_DT);
      acc -= FIXED_DT;
    }
  }
  game.render();
  input.endFrame();

  requestAnimationFrame(loop);
}

// 隐藏加载界面, 显示菜单
setTimeout(() => {
  $('loading').classList.add('hidden');
}, 600);

requestAnimationFrame(loop);
