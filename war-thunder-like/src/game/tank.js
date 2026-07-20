import * as THREE from 'three';
import { Projectile } from './projectile.js';

export class Tank {
  constructor({ scene, position, isPlayer = false, color = 0x557755 }) {
    this.scene = scene;
    this.isPlayer = isPlayer;
    this.hp = 100;
    this.maxHp = 100;
    this.speed = 12;
    this.turnSpeed = 2.0;
    this.turretTurnSpeed = 3.0;
    this.reloadTime = 2.0;
    this.reloadTimer = 0;
    this.dead = false;

    this.createMesh(color);
    this.mesh.position.copy(position);
    this.mesh.userData.tank = this;

    this.projectiles = [];
  }

  createMesh(color) {
    const bodyMat = new THREE.MeshStandardMaterial({ color });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x333333 });

    this.mesh = new THREE.Group();

    const hull = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1, 4), bodyMat);
    hull.position.y = 0.7;
    hull.castShadow = true;
    hull.receiveShadow = true;
    this.mesh.add(hull);

    this.turret = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.8, 1.8), bodyMat);
    this.turret.position.y = 1.5;
    this.turret.castShadow = true;
    this.mesh.add(this.turret);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.5), darkMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0, 1.4);
    this.turret.add(barrel);

    const trackL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.8, 4), darkMat);
    trackL.position.set(-1.3, 0.5, 0);
    this.mesh.add(trackL);

    const trackR = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.8, 4), darkMat);
    trackR.position.set(1.3, 0.5, 0);
    this.mesh.add(trackR);

    this.scene.add(this.mesh);
  }

  update(dt, input = null, camera = null) {
    if (this.dead) return;

    if (this.isPlayer && input && camera) {
      this.handlePlayerInput(dt, input, camera);
    }

    if (this.reloadTimer > 0) this.reloadTimer -= dt;

    this.projectiles = this.projectiles.filter(p => {
      p.update(dt);
      if (p.life <= 0) {
        p.dispose();
        return false;
      }
      return true;
    });
  }

  handlePlayerInput(dt, input, camera) {
    if (input.forward) this.mesh.translateZ(this.speed * dt);
    if (input.backward) this.mesh.translateZ(-this.speed * 0.5 * dt);
    if (input.left) this.mesh.rotation.y += this.turnSpeed * dt;
    if (input.right) this.mesh.rotation.y -= this.turnSpeed * dt;

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(input.mouse, camera);
    const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const target = new THREE.Vector3();
    raycaster.ray.intersectPlane(ground, target);

    if (target) {
      const localTarget = this.mesh.worldToLocal(target.clone());
      const angle = Math.atan2(localTarget.x, localTarget.z);
      const diff = angle - this.turret.rotation.y;
      this.turret.rotation.y += THREE.MathUtils.clamp(diff, -this.turretTurnSpeed * dt, this.turretTurnSpeed * dt);
    }

    if (input.consumeClick() && this.reloadTimer <= 0) {
      this.fire();
    }
  }

  fire() {
    this.reloadTimer = this.reloadTime;
    const origin = new THREE.Vector3(0, 0, 2.6);
    origin.applyMatrix4(this.turret.matrixWorld);
    const direction = new THREE.Vector3(0, 0, 1);
    direction.applyQuaternion(this.turret.getWorldQuaternion(new THREE.Quaternion()));

    const projectile = new Projectile({
      scene: this.scene,
      origin,
      direction,
      owner: this,
      speed: 80,
      damage: 25
    });
    this.projectiles.push(projectile);
  }

  takeDamage(amount) {
    this.hp -= amount;
    if (this.hp <= 0 && !this.dead) {
      this.dead = true;
      this.mesh.rotation.z = Math.PI / 2;
    }
  }
}
