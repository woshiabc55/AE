import * as THREE from "three";
import { makeWeaponSprite, makeMuzzleFlash, makeMuzzleFlashWithEffect, type SkinPalette } from "./textures";
import type { WeaponDef, WeaponType } from "./operators";
import type { WeaponAttachmentConfig } from "./attachments";
import type { EffectDef } from "./skins";

export class Weapon {
  viewmodel: THREE.Sprite;
  muzzle: THREE.Sprite;
  ammo: number; // 弹匣内
  magSize: number;
  reserveAmmo: number; // 备弹
  damage: number;
  fireDelay: number;
  weaponType: WeaponType;
  weaponName: string;
  headMult: number;
  range: number;
  private vmMat: THREE.SpriteMaterial;
  private muzzleMat: THREE.SpriteMaterial;
  private cooldown = 0;
  private muzzleTimer = 0;
  private recoilKick = 0;
  private bobPhase = 0;
  private swayPhase = Math.random() * Math.PI * 2; // 呼吸晃动相位
  private basePos = new THREE.Vector3(0.42, -0.34, -0.85);
  private muzzleBase = new THREE.Vector3(0.42, -0.08, -0.98);
  private baseScale = 0.6;
  private reloading = false;
  private reloadTimer = 0;
  reloadTime = 1.8;
  firePulse = 0;

  // —— 枪械设计：散布 / 后坐力 / 瞄准 ——
  private baseSpread: number;
  private bloomStep: number;
  private bloomMax: number;
  private bloomRecover: number;
  private recoilStep: number;
  private recoilRecover: number;
  private recoilYawStep: number; // 水平后坐力幅度
  private swayBase: number; // 静止呼吸晃动幅度
  adsFov: number;
  private adsSpreadMult: number;
  private moveSpreadMult: number;
  bloom = 0; // 当前累积散布(弧度)
  recoilPitch = 0; // 当前累积后坐力上抬(弧度，作用于 pitch)
  recoilYaw = 0; // 当前累积水平后坐力(弧度，作用于 yaw)
  adsT = 0; // 瞄准插值 0..1

  constructor(
    camera: THREE.Camera,
    w: WeaponDef,
    attCfg?: WeaponAttachmentConfig,
    skinPalette?: SkinPalette,
    effect?: EffectDef,
  ) {
    this.magSize = w.magSize;
    this.ammo = w.magSize;
    this.reserveAmmo = w.reserveAmmo;
    this.damage = w.damage;
    this.fireDelay = w.fireDelay;
    this.weaponType = w.weaponType;
    this.weaponName = w.name;
    this.headMult = w.headMult;
    this.range = w.range;
    this.reloadTime = w.reloadTime;
    this.baseSpread = w.baseSpread;
    this.bloomStep = w.bloom;
    this.bloomMax = w.bloomMax;
    this.bloomRecover = w.bloomRecover;
    this.recoilStep = w.recoil;
    this.recoilRecover = w.recoilRecover;
    this.recoilYawStep = w.recoilYaw;
    this.swayBase = w.swayBase;
    this.adsFov = w.adsFov;
    this.adsSpreadMult = w.adsSpreadMult;
    this.moveSpreadMult = w.moveSpreadMult;

    this.vmMat = new THREE.SpriteMaterial({
      map: makeWeaponSprite(w.weaponType, attCfg, skinPalette),
      transparent: true,
      fog: false,
      depthTest: false,
      depthWrite: false,
    });
    this.viewmodel = new THREE.Sprite(this.vmMat);
    this.viewmodel.scale.set(this.baseScale, this.baseScale, 1);
    this.viewmodel.position.copy(this.basePos);
    this.viewmodel.renderOrder = 999;
    camera.add(this.viewmodel);

    // 枪口火光：有特效则按特效配色生成，否则用默认
    const muzzleTex = effect ? makeMuzzleFlashWithEffect(effect) : makeMuzzleFlash();
    this.muzzleMat = new THREE.SpriteMaterial({
      map: muzzleTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      fog: false,
      depthTest: false,
      depthWrite: false,
    });
    this.muzzle = new THREE.Sprite(this.muzzleMat);
    this.muzzle.scale.set(0.42, 0.42, 1);
    this.muzzle.position.copy(this.muzzleBase);
    this.muzzle.visible = false;
    this.muzzle.renderOrder = 1000;
    camera.add(this.muzzle);
  }

  get reloadingNow() {
    return this.reloading;
  }

  // 当前实际散布(弧度)，考虑移动/瞄准/bloom
  getSpread(moving: boolean, aiming: boolean): number {
    let s = this.baseSpread + this.bloom;
    if (moving) s *= this.moveSpreadMult;
    if (aiming) s *= this.adsSpreadMult;
    return s;
  }

  canFire() {
    return this.cooldown <= 0 && this.ammo > 0 && !this.reloading;
  }

  startReload() {
    if (this.reloading) return false;
    if (this.ammo >= this.magSize) return false;
    if (this.reserveAmmo <= 0) return false;
    this.reloading = true;
    this.reloadTimer = this.reloadTime;
    return true;
  }

  fire(): boolean {
    if (!this.canFire()) return false;
    this.ammo--;
    this.cooldown = this.fireDelay;
    this.muzzleTimer = 0.06;
    this.muzzle.visible = true;
    this.recoilKick = 1;
    this.firePulse = 1;
    // 累积散布与后坐力
    this.bloom = Math.min(this.bloomMax, this.bloom + this.bloomStep);
    this.recoilPitch += this.recoilStep;
    // 水平后坐力：随机左右偏移(累积，方向带轻微连续性)
    const yawDir = Math.random() < 0.5 ? -1 : 1;
    this.recoilYaw += yawDir * this.recoilYawStep * (0.7 + Math.random() * 0.6);
    return true;
  }

  reset(w: WeaponDef) {
    this.magSize = w.magSize;
    this.ammo = w.magSize;
    this.reserveAmmo = w.reserveAmmo;
    this.damage = w.damage;
    this.fireDelay = w.fireDelay;
    this.cooldown = 0;
    this.recoilKick = 0;
    this.reloading = false;
    this.muzzle.visible = false;
    this.bloom = 0;
    this.recoilPitch = 0;
    this.recoilYaw = 0;
  }

  // 补给备弹（回合开始重置）
  refill(w: WeaponDef) {
    this.ammo = w.magSize;
    this.reserveAmmo = w.reserveAmmo;
    this.reloading = false;
    this.bloom = 0;
    this.recoilPitch = 0;
    this.recoilYaw = 0;
  }

  update(dt: number, moving: boolean, sprinting: boolean, aiming: boolean) {
    this.cooldown = Math.max(0, this.cooldown - dt);
    this.muzzleTimer -= dt;
    if (this.muzzleTimer <= 0) this.muzzle.visible = false;
    this.recoilKick = Math.max(0, this.recoilKick - dt * 6);
    this.firePulse = Math.max(0, this.firePulse - dt * 4);

    // 散布恢复(瞄准时恢复更快)
    const recoverMult = aiming ? 1.6 : 1.0;
    this.bloom = Math.max(0, this.bloom - this.bloomRecover * recoverMult * dt);
    // 后坐力上抬恢复
    this.recoilPitch = Math.max(0, this.recoilPitch - this.recoilRecover * dt);
    // 水平后坐力恢复(向 0 衰减，瞄准时更快)
    const yawRecoverRate = this.recoilRecover * (aiming ? 1.4 : 1.0) * 0.9;
    this.recoilYaw = this.recoilYaw > 0
      ? Math.max(0, this.recoilYaw - yawRecoverRate * dt)
      : Math.min(0, this.recoilYaw + yawRecoverRate * dt);

    // 装弹进度
    if (this.reloading) {
      this.reloadTimer -= dt;
      if (this.reloadTimer <= 0) {
        const need = this.magSize - this.ammo;
        const take = Math.min(need, this.reserveAmmo);
        this.ammo += take;
        this.reserveAmmo -= take;
        this.reloading = false;
      }
    }

    // 瞄准插值(ADS 时收枪至屏幕中、放大)
    const adsTarget = aiming && !sprinting ? 1 : 0;
    this.adsT += (adsTarget - this.adsT) * Math.min(1, dt * 10);

    const bobSpeed = sprinting ? 14 : 9;
    if (moving) this.bobPhase += dt * bobSpeed;
    // 呼吸晃动：始终缓慢进行，瞄准时大幅衰减，移动/冲刺时增强
    this.swayPhase += dt * (sprinting ? 2.2 : moving ? 1.6 : 1.1);
    const swayAmp = this.swayBase * (aiming ? 0.25 : moving ? 1.5 : 1.0);
    const swayX = Math.sin(this.swayPhase) * swayAmp;
    const swayY = Math.cos(this.swayPhase * 0.7) * swayAmp * 0.7;

    const bobX = Math.sin(this.bobPhase) * 0.012;
    const bobY = Math.abs(Math.sin(this.bobPhase)) * 0.012;
    const kickY = this.recoilKick * 0.07;
    const kickZ = this.recoilKick * 0.1;
    // 水平后坐力造成的 viewmodel 横向偏移(视觉反馈)
    const kickX = this.recoilYaw * 1.4;
    // 装弹时下沉
    const reloadDrop = this.reloading ? Math.sin((1 - this.reloadTimer / this.reloadTime) * Math.PI) * 0.18 : 0;

    // ADS：viewmodel 移向屏幕中心并放大
    const adsX = this.adsT * -0.42; // 0.42 -> 0
    const adsY = this.adsT * 0.30; // -0.34 -> -0.04
    const adsScale = this.baseScale * (1 + this.adsT * 0.55);

    this.viewmodel.position.set(
      this.basePos.x + bobX + adsX + swayX + kickX,
      this.basePos.y + bobY - kickY - reloadDrop + adsY + swayY,
      this.basePos.z + kickZ,
    );
    this.viewmodel.scale.set(adsScale, adsScale, 1);
    // 呼吸晃动也让 viewmodel 微微旋转(更生动)
    this.viewmodel.material.rotation = swayX * 0.6 + this.recoilYaw * 0.5;
    this.muzzle.position.set(
      this.muzzleBase.x + bobX + adsX + swayX + kickX,
      this.muzzleBase.y + bobY - kickY - reloadDrop + adsY + swayY,
      this.muzzleBase.z + kickZ,
    );
    if (this.muzzle.visible) {
      this.muzzle.scale.setScalar(0.34 + Math.random() * 0.14);
      this.muzzle.material.rotation = Math.random() * Math.PI;
    }
  }

  setVisibility(v: boolean) {
    this.viewmodel.visible = v;
    if (!v) this.muzzle.visible = false;
  }

  dispose(camera: THREE.Camera) {
    camera.remove(this.viewmodel);
    camera.remove(this.muzzle);
    this.vmMat.map?.dispose();
    this.vmMat.dispose();
    this.muzzleMat.map?.dispose();
    this.muzzleMat.dispose();
  }
}
