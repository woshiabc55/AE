// 武器控制器 —— 射击节奏、换弹、后坐力、武器切换
import type { Player, WeaponId } from "@/types";
import { WEAPONS } from "@/data/weapons";
import { sound } from "@/data/sound";

export class WeaponController {
  fireCooldown = 0; // 秒
  reloadTimer = 0; // 秒，>0 表示正在换弹
  recoil = 0; // 视角武器上抬像素（衰减）
  private switchAnim = 0;

  get reloading() {
    return this.reloadTimer > 0;
  }

  update(dt: number) {
    if (this.fireCooldown > 0) this.fireCooldown = Math.max(0, this.fireCooldown - dt);
    if (this.reloadTimer > 0) {
      this.reloadTimer = Math.max(0, this.reloadTimer - dt);
      if (this.reloadTimer === 0) this.finishReload();
    }
    if (this.recoil > 0) this.recoil = Math.max(0, this.recoil - dt * 60);
    if (this.switchAnim > 0) this.switchAnim = Math.max(0, this.switchAnim - dt);
  }

  canFire(player: Player): boolean {
    return this.fireCooldown <= 0 && this.reloadTimer <= 0 && this.switchAnim <= 0;
  }

  /** 尝试开火，返回是否真正射击 */
  tryFire(player: Player): boolean {
    if (!this.canFire(player)) return false;
    const def = WEAPONS[player.weapon];
    const mag = player.magAmmo[player.weapon];
    if (mag <= 0) {
      sound.emptyClick();
      this.fireCooldown = 0.25;
      // 自动换弹
      this.startReload(player);
      return false;
    }
    player.magAmmo[player.weapon] = mag - 1;
    this.fireCooldown = def.fireRate / 1000;
    this.recoil = 8;
    sound.shoot(player.weapon);
    return true;
  }

  startReload(player: Player) {
    if (this.reloadTimer > 0) return;
    const def = WEAPONS[player.weapon];
    if (player.magAmmo[player.weapon] >= def.magSize) return;
    if (player.ammo[player.weapon] <= 0) return;
    this.reloadTimer = def.reloadTime / 1000;
    sound.reload();
  }

  private finishReload() {
    // 由 Game 调用 applyReload 完成；这里用回调不够干净，改为 Game 在 update 里检测
  }

  /** 换弹完成时补充弹匣 */
  applyReload(player: Player) {
    const def = WEAPONS[player.weapon];
    const need = def.magSize - player.magAmmo[player.weapon];
    const take = Math.min(need, player.ammo[player.weapon]);
    player.magAmmo[player.weapon] += take;
    player.ammo[player.weapon] -= take;
  }

  switchTo(player: Player, weapon: WeaponId) {
    if (!player.owned.includes(weapon) || player.weapon === weapon) return;
    player.weapon = weapon;
    this.reloadTimer = 0;
    this.fireCooldown = 0;
    this.switchAnim = 0.25;
  }

  get switchProgress() {
    return this.switchAnim;
  }
}
