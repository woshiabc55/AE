// 游戏主控 —— 主循环、输入分发、世界更新、渲染编排、胜负判定
import { Renderer, PLANE_LEN } from "@/engine/Renderer";
import { atlas } from "@/engine/TextureAtlas";
import type { RenderSprite } from "@/engine/SpriteRenderer";
import { InputManager } from "@/input/InputManager";
import { KEYS, WEAPON_KEYS } from "@/input/keymap";
import { WeaponController } from "./Weapon";
import { ScreenFX, drawHitMarker } from "@/render/ScreenFX";
import { WeaponSprite } from "@/render/WeaponSprite";
import { drawMinimap } from "@/render/Minimap";
import { updatePlayerMovement } from "./Player";
import { updateEnemyAI } from "./EnemyAI";
import { checkPickups } from "./Pickup";
import { fireWeapon, damagePlayer } from "./Combat";
import { loadWorld, type World, aliveEnemies } from "./Level";
import { LEVELS } from "@/data/maps";
import { WEAPONS } from "@/data/weapons";
import { sound } from "@/data/sound";
import { useGame } from "@/state/gameStore";
import { useSettings } from "@/state/settingsStore";
import { useSave } from "@/state/saveStore";
import type { RunStats } from "@/types";
import type { WeaponAnim } from "@/data/sprites";
import { dist } from "@/utils/math";

export class Game {
  private renderer: Renderer;
  private input: InputManager;
  private weapon = new WeaponController();
  private fx = new ScreenFX();
  private weaponSprite = new WeaponSprite();
  private world: World | null = null;
  private levelIndex = 0;
  private rafId = 0;
  private lastTime = 0;
  private running = false;
  private finished = false;
  private fireAnim = 0; // 武器开火动画计时
  private stepTimer = 0;
  private lastHud = "";

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new Renderer(canvas.getContext("2d")!);
    this.input = new InputManager(canvas);
    atlas.build();
  }

  start() {
    if (this.running) return;
    this.input.attach();
    document.addEventListener("pointerlockchange", this.onLockChange);
    this.running = true;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.rafId);
    document.removeEventListener("pointerlockchange", this.onLockChange);
    this.input.detach();
    this.input.exitLock();
  }

  private onLockChange = () => {
    const locked = this.input.locked;
    useGame.getState().setLocked(locked);
    if (!locked && !this.finished) {
      const scene = useGame.getState().scene;
      if (scene === "PLAYING") this.pause();
    }
  };

  resize() {
    const c = this.renderer.main.canvas;
    c.width = c.clientWidth;
    c.height = c.clientHeight;
    this.renderer.resize();
  }

  requestLock() {
    this.input.requestLock();
  }

  /** 加载并开始某一关 */
  loadLevel(index: number) {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const level = LEVELS[this.levelIndex];
    this.world = loadWorld(level);
    this.finished = false;
    this.weapon = new WeaponController();
    this.fx = new ScreenFX();
    this.fireAnim = 0;
    sound.init();
    const g = useGame.getState();
    g.startLevel(this.levelIndex, level.name, level.subtitle, level.enemies.length);
    // 短暂加载后进入战斗
    setTimeout(() => {
      useGame.getState().setScene("PLAYING");
      this.requestLock();
    }, 400);
  }

  /** 从暂停恢复 */
  resume() {
    useGame.getState().setScene("PLAYING");
    this.requestLock();
  }

  /** 重开当前关 */
  restart() {
    this.loadLevel(this.levelIndex);
  }

  private loop = (ts: number) => {
    if (!this.running) return;
    let dt = (ts - this.lastTime) / 1000;
    this.lastTime = ts;
    if (dt > 0.05) dt = 0.05; // 钳制

    const scene = useGame.getState().scene;
    if (scene === "PLAYING" && this.input.locked) {
      this.update(dt);
    }
    this.render(ts);

    this.input.endFrame();
    this.rafId = requestAnimationFrame(this.loop);
  };

  private update(dt: number) {
    const world = this.world;
    if (!world || this.finished) return;
    const player = world.player;
    const settings = useSettings.getState();

    // 暂停
    if (this.input.consumePressed(KEYS.pause)) {
      this.pause();
      return;
    }

    // 武器切换
    for (const code of [KEYS.weapon1, KEYS.weapon2, KEYS.weapon3]) {
      if (this.input.consumePressed(code)) {
        const idx = WEAPON_KEYS[code];
        const w = (["pistol", "rifle", "shotgun"] as const)[idx - 1];
        this.weapon.switchTo(player, w);
        sound.reload();
      }
    }
    // 换弹
    if (this.input.consumePressed(KEYS.reload)) {
      this.weapon.startReload(player);
    }

    // 移动/转向
    updatePlayerMovement(player, this.input, world.grid, dt, settings);
    this.fx.update(dt);
    this.weapon.update(dt);
    if (this.fireAnim > 0) this.fireAnim = Math.max(0, this.fireAnim - dt);

    // 换弹完成补充
    if (this.weapon.reloadTimer === 0 && this.weaponWasReloading) {
      this.weapon.applyReload(player);
    }
    this.weaponWasReloading = this.weapon.reloadTimer > 0;

    // 射击
    const def = WEAPONS[player.weapon];
    let wantFire = false;
    if (def.auto) {
      if (this.input.isMouseDown(0)) wantFire = true;
    } else {
      if (this.input.clicked) wantFire = true;
    }
    if (wantFire && this.weapon.canFire(player)) {
      if (this.weapon.tryFire(player)) {
        world.shotsFired += def.pellets ?? 1;
        this.fireAnim = 0.06;
        this.fx.addShake(def.id === "shotgun" ? 5 : 2);
        const hits = fireWeapon(player, world.enemies, world.grid);
        if (hits.length > 0) {
          world.shotsHit += hits.length;
          this.fx.addHit();
          for (const h of hits) {
            if (h.killed) {
              this.fx.addKill();
              world.kills++;
            }
          }
        }
      }
    }

    // 敌人 AI
    for (const e of world.enemies) {
      if (e.state !== "DEAD") {
        updateEnemyAI(e, {
          player,
          grid: world.grid,
          dt,
          damagePlayer: (amt) => {
            damagePlayer(player, amt);
            this.fx.addShake(3);
            this.fx.addHurt();
            sound.hurt();
          },
        });
      } else {
        e.deadTimer += dt;
      }
    }

    // 拾取
    checkPickups(world.pickups, player);

    // 胜负
    if (player.hp <= 0) {
      this.finish(false);
      return;
    }
    if (aliveEnemies(world).length === 0) {
      this.finish(true);
      return;
    }

    this.pushHud();
  }
  private weaponWasReloading = false;

  private pause() {
    useGame.getState().setScene("PAUSED");
    this.input.exitLock();
  }

  private finish(victory: boolean) {
    if (this.finished || !this.world) return;
    this.finished = true;
    const w = this.world;
    const time = (performance.now() - w.startTime) / 1000;
    const accuracy = w.shotsFired > 0 ? w.shotsHit / w.shotsFired : 0;
    let rank: RunStats["rank"];
    if (!victory) {
      rank = "C";
    } else {
      const score = accuracy * 0.5 + Math.max(0, 1 - time / 100) * 0.3 + 0.2;
      if (score >= 0.82) rank = "S";
      else if (score >= 0.65) rank = "A";
      else if (score >= 0.48) rank = "B";
      else rank = "C";
    }
    const stats: RunStats = {
      kills: w.kills,
      totalEnemies: w.level.enemies.length,
      time,
      hits: w.shotsHit,
      shots: w.shotsFired,
      rank,
    };
    const r = useSave.getState().submit(w.level.name, time, w.kills);
    const rec = { time: r.newBestTime, kills: r.newBestKills };
    useGame.getState().finishRun(stats, rec, victory ? "VICTORY" : "DEFEAT");
    this.input.exitLock();
    if (victory) sound.victory();
    else sound.defeat();
  }

  private pushHud() {
    const w = this.world;
    if (!w) return;
    const p = w.player;
    const def = WEAPONS[p.weapon];
    const enemiesLeft = aliveEnemies(w).length;
    const snap = `${p.hp}|${p.armor}|${p.weapon}|${p.magAmmo[p.weapon]}|${p.ammo[p.weapon]}|${w.kills}|${enemiesLeft}|${this.weapon.reloading}`;
    if (snap === this.lastHud) return;
    this.lastHud = snap;
    useGame.getState().setHud({
      hp: Math.ceil(p.hp),
      armor: Math.ceil(p.armor),
      weapon: p.weapon,
      weaponName: def.name,
      magAmmo: p.magAmmo[p.weapon],
      ammo: p.ammo[p.weapon],
      kills: w.kills,
      enemiesLeft,
      reloading: this.weapon.reloading,
    });
  }

  private buildSprites(): RenderSprite[] {
    const w = this.world!;
    const p = w.player;
    const list: RenderSprite[] = [];
    for (const e of w.enemies) {
      if (e.state === "DEAD" && e.deadTimer > 2.5) continue;
      const frame: "walk0" | "walk1" | "dead" =
        e.state === "DEAD" ? "dead" : Math.floor(e.animPhase) % 2 ? "walk1" : "walk0";
      const canvas = atlas.getEnemy(e.type, frame, e.hurtFlash > 0);
      list.push({ x: e.pos.x, y: e.pos.y, canvas, scale: 0.92, bob: 0 });
    }
    for (const pk of w.pickups) {
      if (pk.taken) continue;
      const canvas = atlas.getPickup(pk.type);
      list.push({
        x: pk.pos.x,
        y: pk.pos.y,
        canvas,
        scale: 0.5,
        bob: Math.sin(pk.animPhase) * 3,
      });
    }
    // 远→近
    list.sort((a, b) => dist(b, p.pos) - dist(a, p.pos));
    return list;
  }

  private render(time: number) {
    const w = this.world;
    if (!w || !this.renderer.main.canvas.width) return;
    const p = w.player;
    const settings = useSettings.getState();
    this.renderer.scale = Math.min(this.renderer.scale, settings.pixelSize);

    const pitchPx = p.pitch * 200; // 俯仰像素偏移
    const sprites = this.buildSprites();

    this.renderer.render({
      cam: { x: p.pos.x, y: p.pos.y, dir: p.dir, planeLen: PLANE_LEN },
      grid: w.grid,
      pitchPx,
      sprites,
      fx: this.fx.toPostFX(p.hp / 100),
      time,
    });

    // 武器视图
    const scene = useGame.getState().scene;
    if (scene === "PLAYING" || scene === "PAUSED") {
      let anim: WeaponAnim = "idle";
      if (this.weapon.reloading) anim = "reload";
      else if (this.fireAnim > 0) anim = "fire";
      this.weaponSprite.draw(this.renderer.main, p.weapon, anim, this.weapon.recoil);
      drawMinimap(this.renderer.main, w);
      drawHitMarker(this.renderer.main, this.fx);
    }
  }
}
