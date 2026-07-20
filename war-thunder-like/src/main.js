import * as THREE from 'three';
import { GameScene } from './game/scene.js';
import { Tank } from './game/tank.js';
import { Bot } from './game/bot.js';
import { Input } from './game/input.js';
import { UI } from './game/ui.js';

const scene = new GameScene();
const input = new Input();
const ui = new UI();

const player = new Tank({
  scene: scene.scene,
  position: new THREE.Vector3(0, 0.5, 0),
  isPlayer: true,
  color: 0x4a7c59
});

const bots = [
  new Bot({ scene: scene.scene, position: new THREE.Vector3(25, 0.5, 25), target: player, color: 0x8b3a3a }),
  new Bot({ scene: scene.scene, position: new THREE.Vector3(-25, 0.5, 25), target: player, color: 0x8b3a3a }),
  new Bot({ scene: scene.scene, position: new THREE.Vector3(25, 0.5, -25), target: player, color: 0x8b3a3a }),
];

scene.setTarget(player.mesh);

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.1);

  if (player.hp > 0) {
    player.update(dt, input, scene.camera);
    bots.forEach(bot => bot.update(dt));
    scene.update(dt);
    ui.update(player, bots);
  } else if (!ui.gameOverShown) {
    ui.showMessage('你被击毁！刷新页面重试');
  }
}

animate();
