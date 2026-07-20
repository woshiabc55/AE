import * as THREE from 'three';

export class Projectile {
  constructor({ scene, origin, direction, owner, speed = 80, damage = 25, maxLife = 3 }) {
    this.scene = scene;
    this.owner = owner;
    this.speed = speed;
    this.damage = damage;
    this.life = maxLife;
    this.active = true;

    this.mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffff00 })
    );
    this.mesh.position.copy(origin);
    this.scene.add(this.mesh);

    this.velocity = direction.clone().normalize().multiplyScalar(speed);
  }

  update(dt) {
    if (!this.active) return;

    const step = this.velocity.clone().multiplyScalar(dt);
    this.mesh.position.add(step);
    this.life -= dt;

    this.checkCollisions();
  }

  checkCollisions() {
    const pos = this.mesh.position;

    const targets = [];
    this.scene.traverse(obj => {
      if (obj.userData?.tank && obj.userData.tank !== this.owner && obj.userData.tank.hp > 0) {
        targets.push(obj.userData.tank);
      }
      if (obj.userData?.isObstacle) {
        const box = new THREE.Box3().setFromObject(obj);
        if (box.containsPoint(pos)) {
          this.hit(null, pos);
          return;
        }
      }
    });

    for (const tank of targets) {
      const box = new THREE.Box3().setFromObject(tank.mesh);
      if (box.containsPoint(pos)) {
        this.hit(tank, pos);
        return;
      }
    }

    if (pos.y < 0) this.hit(null, pos);
  }

  hit(target, pos) {
    this.active = false;
    this.life = 0;
    if (target) target.takeDamage(this.damage);
  }

  dispose() {
    this.scene.remove(this.mesh);
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
