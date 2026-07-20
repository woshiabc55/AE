import * as THREE from 'three';
import { Tank } from './tank.js';

export class Bot extends Tank {
  constructor({ scene, position, target, color = 0x883333 }) {
    super({ scene, position, isPlayer: false, color });
    this.target = target;
    this.state = 'chase';
    this.stateTimer = 0;
    this.aimError = (Math.random() - 0.5) * 0.3;
  }

  update(dt) {
    if (this.dead) return;
    super.update(dt);

    if (this.reloadTimer > 0) this.reloadTimer -= dt;
    this.stateTimer -= dt;

    if (!this.target || this.target.hp <= 0) {
      this.patrol(dt);
      return;
    }

    const distance = this.mesh.position.distanceTo(this.target.mesh.position);

    if (distance > 40) {
      this.chase(dt);
    } else if (distance > 12) {
      this.aimAndFire(dt);
      this.chase(dt);
    } else {
      this.aimAndFire(dt);
    }
  }

  chase(dt) {
    const dir = new THREE.Vector3().subVectors(this.target.mesh.position, this.mesh.position).normalize();
    const targetAngle = Math.atan2(dir.x, dir.z);
    let diff = targetAngle - this.mesh.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;

    if (Math.abs(diff) > 0.1) {
      this.mesh.rotation.y += Math.sign(diff) * this.turnSpeed * dt;
    } else {
      this.mesh.translateZ(this.speed * dt);
    }
  }

  aimAndFire(dt) {
    const local = this.mesh.worldToLocal(this.target.mesh.position.clone());
    const angle = Math.atan2(local.x, local.z) + this.aimError;
    const diff = angle - this.turret.rotation.y;
    this.turret.rotation.y += THREE.MathUtils.clamp(diff, -this.turretTurnSpeed * dt, this.turretTurnSpeed * dt);

    if (Math.abs(diff) < 0.1 && this.reloadTimer <= 0) {
      this.fire();
    }
  }

  patrol(dt) {
    this.mesh.rotation.y += this.turnSpeed * 0.3 * dt;
    this.mesh.translateZ(this.speed * 0.5 * dt);
  }
}
