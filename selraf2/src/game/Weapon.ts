// 武器：射击逻辑 + 散布 + 后坐力 + 装弹 + 配件应用
import * as THREE from "three";
import type { WeaponDef, WeaponStats, AttachmentSlot } from "@/types";
import { applyAttachments } from "@/content/attachments";
import type { EffectDef } from "@/content/skins";
import { makeWeaponSprite, makeMuzzleFlashWithEffect } from "@/core/textures";

export class Weapon {
  private camera: THREE.PerspectiveCamera;
  private def: WeaponDef;
  private stats: WeaponStats;
  ammo: number;
  reserveAmmo: number;
  fireDelay: number;
  magSize: number;
  private lastFireTime = 0;
  private bloom = 0;
  private reloadStart = 0;
  reloadingNow = false;
  recoilPitch = 0;
  recoilYaw = 0;
  damage: number;
  headMult: number;
  range: number;
  adsFov: number;
  adsSpreadMult: number;
  moveSpreadMult: number;
  private viewmodel: THREE.Sprite;
  private muzzleSprite: THREE.Sprite;
  private muzzleFlashTime = 0;
  private muzzleTex: THREE.Texture;

  constructor(camera: THREE.PerspectiveCamera, def: WeaponDef, attCfg: Partial<Record<AttachmentSlot, string>>, effect: EffectDef) {
    this.camera = camera;
    this.def = def;
    // 基础属性
    const base: WeaponStats = {
      damage: def.damage,
      fireDelay: def.fireDelay,
      magSize: def.magSize,
      reserveAmmo: def.reserveAmmo,
      baseSpread: def.baseSpread,
      bloom: def.bloom,
      bloomMax: def.bloomMax,
      bloomRecover: def.bloomRecover,
      recoil: def.recoil,
      recoilRecover: def.recoilRecover,
      recoilYaw: def.recoilYaw,
      adsFov: def.adsFov,
      adsSpeed: 1,
      adsSpreadMult: def.adsSpreadMult,
      moveSpreadMult: def.moveSpreadMult,
      reloadTime: def.reloadTime,
      range: def.range,
      swayBase: def.swayBase,
      headMult: def.headMult,
    };
    this.stats = applyAttachments(base, attCfg);
    this.ammo = this.stats.magSize;
    this.reserveAmmo = this.stats.reserveAmmo;
    this.fireDelay = this.stats.fireDelay;
    this.magSize = this.stats.magSize;
    this.damage = this.stats.damage;
    this.headMult = this.stats.headMult;
    this.range = this.stats.range;
    this.adsFov = this.stats.adsFov;
    this.adsSpreadMult = this.stats.adsSpreadMult;
    this.moveSpreadMult = this.stats.moveSpreadMult;
    this.muzzleTex = makeMuzzleFlashWithEffect(effect);

    // viewmodel：武器贴图 sprite 跟随相机
    const viewTex = makeWeaponSprite(def.weaponType, effect.palette);
    const viewMat = new THREE.SpriteMaterial({ map: viewTex, fog: false, depthTest: false });
    this.viewmodel = new THREE.Sprite(viewMat);
    this.viewmodel.scale.set(1.2, 0.8, 1);
    this.viewmodel.position.set(0.35, -0.3, -0.8);
    this.camera.add(this.viewmodel);

    // 枪口火光
    const muzzleMat = new THREE.SpriteMaterial({ map: this.muzzleTex, fog: false, depthTest: false, transparent: true, opacity: 0 });
    this.muzzleSprite = new THREE.Sprite(muzzleMat);
    this.muzzleSprite.scale.set(0.5, 0.5, 1);
    this.muzzleSprite.position.set(0.35, -0.15, -1.2);
    this.camera.add(this.muzzleSprite);
  }

  fire(): boolean {
    const now = performance.now() / 1000;
    if (now - this.lastFireTime < this.fireDelay) return false;
    if (this.reloadingNow) return false;
    if (this.ammo <= 0) return false;
    this.lastFireTime = now;
    this.ammo--;
    // 散布增长
    this.bloom = Math.min(this.stats.bloomMax, this.bloom + this.stats.bloom);
    // 后坐力
    this.recoilPitch = this.stats.recoil;
    this.recoilYaw = (Math.random() - 0.5) * this.stats.recoilYaw * 2;
    // 枪口火光
    this.muzzleFlashTime = 0.05;
    (this.muzzleSprite.material as THREE.SpriteMaterial).opacity = 1;
    return true;
  }

  startReload() {
    if (this.reloadingNow) return;
    if (this.ammo >= this.stats.magSize) return;
    if (this.reserveAmmo <= 0) return;
    this.reloadingNow = true;
    this.reloadStart = performance.now() / 1000;
  }

  update(dt: number, moving: boolean, sprinting: boolean, aiming: boolean) {
    // 装弹完成
    if (this.reloadingNow) {
      const now = performance.now() / 1000;
      if (now - this.reloadStart >= this.stats.reloadTime) {
        const need = this.stats.magSize - this.ammo;
        const take = Math.min(need, this.reserveAmmo);
        this.ammo += take;
        this.reserveAmmo -= take;
        this.reloadingNow = false;
      }
    }
    // 散布恢复
    this.bloom = Math.max(0, this.bloom - this.stats.bloomRecover * dt);
    // 后坐力恢复
    this.recoilPitch = Math.max(0, this.recoilPitch - dt * 0.5);
    this.recoilYaw *= Math.max(0, 1 - dt * 8);
    // 枪口火光衰减
    if (this.muzzleFlashTime > 0) {
      this.muzzleFlashTime -= dt;
      if (this.muzzleFlashTime <= 0) {
        (this.muzzleSprite.material as THREE.SpriteMaterial).opacity = 0;
      }
    }
    // viewmodel 微动（移动/瞄准时位置偏移）
    const bobX = moving ? Math.sin(performance.now() / 200) * 0.01 : 0;
    const bobY = moving ? Math.cos(performance.now() / 100) * 0.008 : 0;
    const aimOffset = aiming ? 0.15 : 0;
    this.viewmodel.position.x = 0.35 - aimOffset + bobX;
    this.viewmodel.position.y = -0.3 + bobY;
    this.muzzleSprite.position.x = 0.35 - aimOffset + bobX;
    if (sprinting) {
      this.viewmodel.position.y = -0.5;
      this.viewmodel.position.x = 0.5;
    }
  }

  getSpread(moving: boolean, aiming: boolean): number {
    let s = this.stats.baseSpread + this.bloom;
    if (moving) s *= this.moveSpreadMult;
    if (aiming) s *= this.adsSpreadMult;
    return s;
  }

  refill(def: WeaponDef) {
    this.def = def;
    this.ammo = this.stats.magSize;
    this.reserveAmmo = this.stats.reserveAmmo;
    this.reloadingNow = false;
    this.bloom = 0;
  }

  get reloading(): boolean { return this.reloadingNow; }

  dispose(camera: THREE.PerspectiveCamera) {
    camera.remove(this.viewmodel);
    camera.remove(this.muzzleSprite);
    (this.viewmodel.material as THREE.SpriteMaterial).map?.dispose();
    (this.viewmodel.material as THREE.SpriteMaterial).dispose();
    (this.muzzleSprite.material as THREE.SpriteMaterial).map?.dispose();
    (this.muzzleSprite.material as THREE.SpriteMaterial).dispose();
    this.muzzleTex.dispose();
  }
}
