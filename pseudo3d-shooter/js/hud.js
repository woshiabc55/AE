// hud.js — HUD 状态更新 (操作DOM元素)

export class HUD {
  constructor() {
    this.el = document.getElementById('hud');
    this.healthBar = document.getElementById('healthBar');
    this.healthText = document.getElementById('healthText');
    this.armorBar = document.getElementById('armorBar');
    this.levelNum = document.getElementById('levelNum');
    this.killCount = document.getElementById('killCount');
    this.scoreVal = document.getElementById('scoreVal');
    this.weaponName = document.getElementById('weaponName');
    this.ammoCur = document.getElementById('ammoCur');
    this.ammoMax = document.getElementById('ammoMax');
    this.objective = document.getElementById('objective');
    this.damageVignette = document.getElementById('damageVignette');
    this.pickupToast = document.getElementById('pickupToast');
    this.weaponSlots = document.querySelectorAll('.wslot');
    this.crosshair = document.getElementById('crosshair');
  }

  show() { this.el.classList.remove('hidden'); }
  hide() { this.el.classList.add('hidden'); }

  update(player, weapons, level, levelIdx, kills, score, enemiesLeft) {
    // 生命
    const hpRatio = Math.max(0, player.health / player.maxHealth);
    this.healthBar.style.width = (hpRatio * 100) + '%';
    this.healthText.textContent = Math.ceil(player.health);
    // 护甲
    this.armorBar.style.width = (player.armor / player.maxArmor * 100) + '%';
    // 关卡
    this.levelNum.textContent = String(levelIdx + 1).padStart(2, '0');
    this.killCount.textContent = kills;
    this.scoreVal.textContent = score;
    // 武器
    this.weaponName.textContent = weapons.def.name;
    this.ammoCur.textContent = weapons.ammoInMag;
    this.ammoMax.textContent = weapons.ammoReserve;
    // 任务
    this.objective.textContent = enemiesLeft > 0
      ? `肃清敌人 剩余 ${enemiesLeft}`
      : '前往出口 ESC';

    // 武器槽
    this.weaponSlots.forEach((slot, i) => {
      slot.classList.toggle('active', i === weapons.current);
      slot.style.opacity = weapons.unlocked[i] ? '1' : '0.3';
    });

    // 弹药不足时数字变红
    this.ammoCur.style.color = weapons.ammoInMag === 0 ? '#ff2d4a' : '';
  }

  showDamage() {
    this.damageVignette.classList.add('hit');
    clearTimeout(this._dmgTimer);
    this._dmgTimer = setTimeout(() => this.damageVignette.classList.remove('hit'), 300);
  }

  showPickup(text) {
    this.pickupToast.textContent = text;
    this.pickupToast.classList.remove('hidden');
    // 重置动画
    this.pickupToast.style.animation = 'none';
    void this.pickupToast.offsetWidth;
    this.pickupToast.style.animation = '';
    clearTimeout(this._pkTimer);
    this._pkTimer = setTimeout(() => this.pickupToast.classList.add('hidden'), 1400);
  }

  // 射击时准星收缩动画
  pulseCrosshair() {
    this.crosshair.style.transform = 'translate(-50%, -50%) scale(1.3)';
    clearTimeout(this._chTimer);
    this._chTimer = setTimeout(() => {
      this.crosshair.style.transform = 'translate(-50%, -50%) scale(1)';
    }, 80);
  }
}
