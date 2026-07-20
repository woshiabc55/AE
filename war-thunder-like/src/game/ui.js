export class UI {
  constructor() {
    this.hpEl = document.getElementById('hp');
    this.killsEl = document.getElementById('kills');
    this.ammoEl = document.getElementById('ammo');
    this.messageEl = document.getElementById('message');
    this.gameOverShown = false;
  }

  update(player, bots) {
    this.hpEl.textContent = Math.max(0, Math.ceil(player.hp));
    const kills = bots.filter(b => b.hp <= 0).length;
    this.killsEl.textContent = kills;
  }

  showMessage(text) {
    this.gameOverShown = true;
    this.messageEl.textContent = text;
    this.messageEl.style.display = 'block';
  }
}
