import * as THREE from "three";
import { RendererCore } from "./RendererCore";
import { World } from "./World";
import { Player } from "./Player";
import { Weapon } from "./Weapon";
import { Input } from "./Input";
import { BotManager } from "./BotManager";
import { MatchManager } from "./MatchManager";
import { TargetManager } from "./Targets";
import { OPERATORS, WEAPONS, type OperatorClass, type WeaponDef } from "./operators";
import { MODES, type GameMode } from "./modes";
import { MAPS, type MapId } from "./maps";
import { applyAttachments } from "./attachments";
import { makeMuzzleFlashWithEffect } from "./textures";
import type { EffectDef } from "./skins";
import { audio, shootSoundForWeapon } from "./audio";
import { useGameStore } from "@/store/useGameStore";
import { inventory } from "@/lib/inventory";
import type { OpType } from "@/game/operations";

const _origin = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _end = new THREE.Vector3();
const _barrel = new THREE.Vector3();
const _spreadDir = new THREE.Vector3();
const _orthoA = new THREE.Vector3();
const _orthoB = new THREE.Vector3();

export class GameScene {
  private container: HTMLElement;
  private core: RendererCore;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private input: Input;
  private world: World;
  private player: Player;
  private weapon: Weapon;
  private bots: BotManager;
  private match: MatchManager;
  private raf = 0;
  private last = 0;
  private disposed = false;
  private op: OperatorDef_ext;
  private mode: GameMode;
  private mapId: MapId;
  private weaponDef: WeaponDef;
  // 商城：已装备特效（子弹轨道/枪口火光用）
  private equippedEffect: EffectDef | null = null;
  private muzzleTex: THREE.Texture | null = null;
  // 玩家重生票已扣除标记
  private playerDeathCharged = false;
  // 物资拾取状态（与 world.lootSpawns 一一对应）
  private lootCollected: boolean[] = [];
  private isExtraction = false;
  private isRange = false;
  private targets: TargetManager | null = null;
  // 音效：追踪玩家地面状态(用于跳跃/落地音) + 装弹触发 + 脚步节流
  private prevOnGround = true;
  private prevReloading = false;
  private footstepAccum = 0;
  private audioInited = false;
  private prevCaptureOwner: "alpha" | "bravo" | "neutral" = "neutral";
  public onLockChange?: (locked: boolean) => void;

  constructor(container: HTMLElement, opClass: OperatorClass, mode: GameMode, mapId: MapId = "alpha") {
    this.container = container;
    const store = useGameStore.getState();
    this.core = new RendererCore(container, store.settings.pixelScale);
    this.camera = new THREE.PerspectiveCamera(75, 1, 0.05, 200);
    this.input = new Input(this.core.canvas);
    this.input.sensitivity = store.settings.sensitivity;
    this.input.onLockChange = (locked) => {
      this.onLockChange?.(locked);
      const gs = useGameStore.getState();
      if (!locked && gs.gameState === "playing") gs.pause();
      if (locked && gs.gameState === "paused") gs.resume();
    };
    // Tab 键：切换局内状态浮游面板
    this.handleTabKey = (e: KeyboardEvent) => {
      if (e.code === "Tab" && useGameStore.getState().gameState === "playing") {
        e.preventDefault();
        useGameStore.getState().toggleStatusPanel();
      }
      // ~ 键（Backquote）：切换作弊模式（离线专用，无限金币 + 解锁全部）
      if (e.code === "Backquote" && useGameStore.getState().gameState === "playing") {
        e.preventDefault();
        const gs = useGameStore.getState();
        gs.toggleCheatMode();
        const on = useGameStore.getState().cheatMode;
        if (on) {
          inventory.cheatGrantAll();
          gs.showBanner("作弊模式 [ON] · 无限金币 · 全武器解锁", 2600);
          audio.play("pickup");
        } else {
          gs.showBanner("作弊模式 [OFF]", 1800);
        }
      }
    };
    window.addEventListener("keydown", this.handleTabKey);

    this.op = OPERATORS[opClass];
    this.mode = mode;
    this.mapId = mapId;
    this.isExtraction = mode === "extraction";
    this.isRange = mode === "range";
    // 音效：应用设置（开关/音量）
    audio.setEnabled(store.settings.sound);
    // 从仓库读取该干员已装备武器 + 配件配置（联机时由服务端下发 loadout）
    const weaponId = inventory.equippedWeapon(opClass);
    const baseDef = WEAPONS[weaponId];
    const attCfg = inventory.getAttachments(weaponId);
    this.weaponDef = applyAttachments(baseDef, attCfg);
    // 商城：读取已装备的皮肤调色板 + 特效
    const skin = inventory.getEquippedSkin();
    const effect = inventory.getEquippedEffect();
    this.equippedEffect = effect;
    this.muzzleTex = makeMuzzleFlashWithEffect(effect);
    this.world = new World(store.settings.fogDensity, mapId);
    // 非据点模式隐藏据点光柱与占领环
    if (!MODES[mode].hasCapture) {
      this.world.setCaptureVisible(false);
    }
    this.scene.fog = this.world.fog;
    this.scene.background = new THREE.Color(MAPS[mapId].fogColor);
    this.scene.add(this.world.group);
    this.scene.add(this.camera);

    this.player = new Player(this.camera, this.op);
    this.player.team = "alpha";
    this.weapon = new Weapon(this.camera, this.weaponDef, attCfg, skin.palette, effect);
    this.bots = new BotManager(this.world, this.player, effect.spark);
    this.scene.add(this.bots.group);

    // 靶场模式：布置靶标系统
    if (this.isRange) {
      this.targets = new TargetManager();
      this.targets.populateForWorld(this.world);
      this.scene.add(this.targets.group);
    }

    // 物资拾取状态初始化
    this.lootCollected = new Array(this.world.lootSpawns.length).fill(false);

    // MatchManager 注入上下文
    this.match = new MatchManager({
      alphaAlive: () =>
        this.bots.aliveCount("alpha") + (this.player.alive ? 1 : 0),
      bravoAlive: () => this.bots.aliveCount("bravo"),
      captureCount: () => this.bots.countInCapture(this.world.parsed.capture),
      playerInExtraction: () => this.playerInExtractionZone(),
      onRoundStart: () => this.spawnRound(),
      onRoundEnd: (winner) => {
        // 撤离模式：玩家方夺回合时结算物资奖励
        if (this.isExtraction && winner === "alpha") {
          inventory.rewardExtraction(this.match.lootValue);
        }
        // 行动追踪：玩家方赢得回合
        if (winner === "alpha") {
          inventory.trackOperation("wins" as OpType, 1);
          // 据点模式胜利 = 占领据点
          if (MODES[this.mode].hasCapture) {
            inventory.trackOperation("captures" as OpType, 1);
          }
        }
        useGameStore.getState().showBanner(winner === "alpha" ? "回合胜利" : "回合失败", 2600);
      },
      onMatchEnd: (winner) => {
        useGameStore.getState().endMatch(winner, this.player.kills, this.player.deaths);
      },
      onExtractionActivate: () => {
        this.world.setExtractionActive(true);
        useGameStore.getState().showBanner("撤离点已激活 · 前往撤离", 3000);
      },
      onLoot: (value) => {
        // 达到 50% 提示一次
        if (value >= this.match.lootTarget * 0.5 && value < this.match.lootTarget) {
          useGameStore.getState().showBanner(`物资 ${value}/${this.match.lootTarget}`, 1600);
        }
      },
      onExtractionProgress: () => {
        /* 进度由 syncStore 从 snapshot 读取 */
      },
    }, this.mode);

    // bot 回调
    this.bots.onBotKilled = (killer, victim) => {
      // bot 杀 bot：扣 victim 队票
      this.match.consumeTicket(victim.team);
      this.botsSpawnSparksAt(victim.pos, 16);
    };
    this.bots.onPlayerKilled = () => {
      this.player.deaths++;
      if (!this.playerDeathCharged) {
        this.match.consumeTicket("alpha");
        this.playerDeathCharged = true;
      }
    };
    this.bots.onPlayerHit = () => {
      useGameStore.getState().setDamageFlash(1);
      // 音效：玩家受伤
      audio.play("damage");
    };
    this.bots.canRespawn = (team) => this.match.canRespawn(team);
    this.bots.onConsumeTicket = (team) => this.match.consumeTicket(team);
    this.bots.extractionActive = () => this.match.extractionActive;

    // 显式启动首回合（此时 this.match 已赋值，spawnRound 可安全读取）
    this.match.startRound();

    this.updateCameraAspect();
    window.addEventListener("resize", this.handleResize);
    this.last = performance.now();
    this.loop();
  }

  private spawnRound() {
    // 重置玩家
    const spawns = this.world.parsed.alphaSpawns;
    const s = spawns[0];
    this.player.spawn(s.x, s.z);
    this.weapon.refill(this.weaponDef);
    this.playerDeathCharged = false;

    // 重置物资与撤离点（撤离模式）
    if (this.isExtraction) {
      this.world.resetLoot();
      this.world.setExtractionActive(false);
      this.lootCollected = new Array(this.world.lootSpawns.length).fill(false);
    }
    // 重置护甲包（所有模式）
    this.world.resetArmor();

    // 靶场模式：仅重置靶标，不生成 bot
    if (this.isRange) {
      this.bots.resetRound();
      this.targets?.resetAll();
      useGameStore.getState().showBanner(`靶场 · 测试武器与配件`, 2200);
      return;
    }

    // 重置 bot 池
    this.bots.resetRound();

    // 前线大战模式：40v40（39 友军 + 40 敌军），大规模生成
    if (this.mode === "frontline") {
      this.spawnFrontline();
      useGameStore.getState().showBanner(`${MODES[this.mode].name} · 第 ${this.match.round} 回合`, 2200);
      return;
    }

    // 友军小队：3 名 bot（突击/侦察/支援）
    const allyClasses: OperatorClass[] = ["assault", "recon", "support"];
    allyClasses.forEach((c, i) => {
      const sp = spawns[(i + 1) % spawns.length];
      this.bots.spawnBot("alpha", OPERATORS[c], sp.x + (i - 1), sp.z + 1);
    });

    // 敌军：6 名 bot（混职业）
    const enemyClasses: OperatorClass[] = ["assault", "assault", "recon", "support", "assault", "recon"];
    const eSpawns = this.world.parsed.bravoSpawns;
    enemyClasses.forEach((c, i) => {
      const sp = eSpawns[i % eSpawns.length];
      this.bots.spawnBot("bravo", OPERATORS[c], sp.x + (i - 2.5), sp.z - 1);
    });

    useGameStore.getState().showBanner(`${MODES[this.mode].name} · 第 ${this.match.round} 回合`, 2200);
  }

  // 前线大战：40v40 大规模 bot 生成（围绕出生点散布，混职业）
  private spawnFrontline() {
    const aSpawns = this.world.parsed.alphaSpawns;
    const bSpawns = this.world.parsed.bravoSpawns;
    const classes: OperatorClass[] = ["assault", "assault", "recon", "support", "assault", "recon", "support", "assault"];
    // 友军 39 bot（玩家 + 39 = 40）
    for (let i = 0; i < 39; i++) {
      const sp = aSpawns[i % aSpawns.length];
      const cls = classes[i % classes.length];
      // 围绕出生点散布，避免重叠
      const ox = (i % 7 - 3) * 2.2;
      const oz = Math.floor(i / 7) * 2.2 - 6;
      this.bots.spawnBot("alpha", OPERATORS[cls], sp.x + ox, sp.z + oz);
    }
    // 敌军 40 bot
    for (let i = 0; i < 40; i++) {
      const sp = bSpawns[i % bSpawns.length];
      const cls = classes[i % classes.length];
      const ox = (i % 7 - 3) * 2.2;
      const oz = Math.floor(i / 7) * 2.2 - 6;
      this.bots.spawnBot("bravo", OPERATORS[cls], sp.x + ox, sp.z + oz);
    }
  }

  private botsSpawnSparksAt(pos: THREE.Vector3, n: number) {
    // 复用 BotManager 的 sparks（通过 ctx）
    // 直接调用 group 加几个 sprite 即可——但为简洁，这里触发一次 tracer
    void pos;
    void n;
  }

  private loop = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    const now = performance.now();
    let dt = (now - this.last) / 1000;
    this.last = now;
    if (dt > 0.05) dt = 0.05; // 帧率保护

    const gs = useGameStore.getState();
    const canUpdate = gs.gameState === "playing";

    if (canUpdate) {
      // R 装弹
      if (this.input.isDown("KeyR")) this.weapon.startReload();
      // 靶场模式：G 启动计时挑战
      if (this.isRange && this.input.isDown("KeyG") && this.targets && !this.targets.challengeActive) {
        this.targets.startChallenge();
        useGameStore.getState().showBanner("计时挑战开始 · 30 秒", 1800);
      }

      const aiming = this.input.isAiming() && this.player.alive;
      // 设定瞄准 FOV 目标(按干员)
      this.player.setAdsFov(this.weapon.adsFov);
      this.player.update(dt, this.input, this.world, aiming, this.weapon.recoilPitch, this.weapon.recoilYaw);
      const moving = this.input.getMove().x !== 0 || this.input.getMove().z !== 0;
      // 音效：脚步声（移动 + 在地面时按节奏触发）
      if (this.player.alive && moving && this.player.isOnGround && !this.player.isSprinting) {
        this.footstepAccum += dt;
        if (this.footstepAccum >= 0.42) {
          this.footstepAccum = 0;
          audio.play("footstep");
        }
      } else if (this.player.alive && moving && this.player.isSprinting) {
        this.footstepAccum += dt;
        if (this.footstepAccum >= 0.30) {
          this.footstepAccum = 0;
          audio.play("footstep");
        }
      } else {
        this.footstepAccum = 0;
      }
      this.weapon.update(dt, moving, this.player.isSprinting, aiming);

      // 音效：跳跃起跳（onGround: true→false 且非坠落下台）+ 落地（false→true）
      const curOnGround = this.player.isOnGround;
      if (this.prevOnGround && !curOnGround) {
        audio.play("jump");
      } else if (!this.prevOnGround && curOnGround) {
        audio.play("land");
      }
      this.prevOnGround = curOnGround;
      // 音效：装弹开始（边缘触发，避免循环播放）
      if (!this.prevReloading && this.weapon.reloadingNow) {
        audio.play("reload");
      }
      this.prevReloading = this.weapon.reloadingNow;

      // 大规模 Agent 更新（prep 阶段也更新，仅移动不开火由 bot 内部火冷却控制）
      this.bots.update(dt);
      // 遮挡检测：被墙挡住的 bot 半透明战术透视
      if (!this.isRange) {
        this.camera.getWorldPosition(_origin);
        this.bots.updateOcclusion(_origin, this.player);
      }
      // 靶场模式：更新靶标
      if (this.isRange) this.targets?.update(dt, this.world);

      // 玩家开火
      if (this.input.consumeFire() && this.player.alive) this.tryFire();

      // 玩家重生
      if (!this.player.alive) {
        if (this.player.respawnTimer <= 0 && this.match.canRespawn("alpha")) {
          const sp = this.world.parsed.alphaSpawns[0];
          this.player.spawn(sp.x, sp.z);
          this.weapon.refill(this.weaponDef);
          this.playerDeathCharged = false;
        }
      }

      // 据点光柱
      const t = now / 1000;
      this.world.updateCaptureBeacon(t, this.match.captureOwner);
      // 撤离点视觉 + 玩家辅助光跟随
      this.world.updateExtractionBeacon(t, dt);
      this.world.updatePlayerLight(this.player.position);

      // 撤离模式：物资拾取检测
      if (this.isExtraction && this.player.alive) {
        this.checkLootPickup();
      }

      // 推进对局
      this.match.update(dt);

      // 瞄准检测
      this.updateAim();

      // 同步 store
      this.syncStore();
    }

    this.core.render(this.scene, this.camera);
  };

  private tryFire() {
    const fired = this.weapon.fire();
    const gs = useGameStore.getState();
    if (!fired) {
      // 空仓自动尝试装弹
      if (this.weapon.ammo <= 0) this.weapon.startReload();
      return;
    }
    // 音效：开火（按武器类型映射）
    audio.play(shootSoundForWeapon(this.weaponDef.weaponType));
    this.player.addShake(0.18);
    gs.setPlayerStatus({ ammo: this.weapon.ammo, reserveAmmo: this.weapon.reserveAmmo });

    this.camera.getWorldPosition(_origin);
    this.camera.getWorldDirection(_dir);
    // —— 枪械散布：在散布角度内随机偏转射线方向 ——
    const moving = this.input.getMove().x !== 0 || this.input.getMove().z !== 0;
    const aiming = this.input.isAiming();
    const spread = this.weapon.getSpread(moving, aiming);
    if (spread > 0.0001) {
      // 构造垂直于 dir 的两个正交基，做圆锥内随机偏转
      _spreadDir.copy(_dir);
      // 随机角度与半径
      const ang = Math.random() * Math.PI * 2;
      const r = spread * Math.sqrt(Math.random());
      _orthoA.set(0, 1, 0).cross(_spreadDir);
      if (_orthoA.lengthSq() < 1e-4) _orthoA.set(1, 0, 0);
      _orthoA.normalize();
      _orthoB.crossVectors(_spreadDir, _orthoA);
      _spreadDir.addScaledVector(_orthoA, Math.cos(ang) * r)
        .addScaledVector(_orthoB, Math.sin(ang) * r)
        .normalize();
      _dir.copy(_spreadDir);
    }

    const range = 60;
    const wallDist = this.world.raycastWalls(_origin, _dir, range);

    // 靶场模式：射线检测靶标
    if (this.isRange && this.targets) {
      this.targets.shots++;
      const hitT = this.targets.raycastTargets(_origin, _dir, range, wallDist);
      if (hitT) {
        _end.set(_origin.x + _dir.x * hitT.t, hitT.hitY, _origin.z + _dir.z * hitT.t);
        this.showTracer(_origin, _end, true);
        this.targets.registerHit(hitT.target, hitT.hitY, hitT.isHead);
        gs.setHitMarker(performance.now());
        // 音效：命中/爆头
        audio.play(hitT.isHead ? "headshot" : "hit");
        if (hitT.isHead) gs.setKillMarker(performance.now());
      } else {
        _end.copy(_origin).addScaledVector(_dir, Math.min(wallDist, range));
        this.showTracer(_origin, _end, false);
      }
      return;
    }

    const hitBot = this.bots.raycastBots(_origin, _dir, range, "alpha", wallDist);
    if (hitBot) {
      // 命中点距离 t(球心在胸高 1.4)
      const t =
        (hitBot.pos.x - _origin.x) * _dir.x +
        (1.4 - _origin.y) * _dir.y +
        (hitBot.pos.z - _origin.z) * _dir.z;
      const hitY = _origin.y + _dir.y * t;
      // 爆头：命中点高于胸高 0.3 视为头部
      const isHead = hitY > 1.4 + 0.3;
      _end.set(_origin.x + _dir.x * t, hitY, _origin.z + _dir.z * t);
      this.showTracer(_origin, _end, true);
      const dmg = isHead ? this.weapon.damage * this.weapon.headMult : this.weapon.damage;
      const died = hitBot.takeDamage(dmg);
      gs.setHitMarker(performance.now());
      // 音效：命中/爆头/击杀
      if (died) {
        audio.play("kill");
      } else {
        audio.play(isHead ? "headshot" : "hit");
      }
      if (isHead) {
        // 爆头额外反馈：更亮的命中标记
        gs.setKillMarker(performance.now());
      }
      // 行动追踪：造成伤害
      inventory.trackOperation("damage" as OpType, Math.round(dmg));
      if (died) {
        this.player.kills++;
        gs.setKillMarker(performance.now());
        this.match.consumeTicket("bravo");
        // 行动追踪：击杀 + 爆头击杀
        inventory.trackOperation("kills" as OpType, 1);
        if (isHead) inventory.trackOperation("headshots" as OpType, 1);
      }
    } else {
      _end.copy(_origin).addScaledVector(_dir, Math.min(wallDist, range));
      this.showTracer(_origin, _end, false);
    }
  }

  private showTracer(from: THREE.Vector3, to: THREE.Vector3, hit: boolean) {
    // 起点偏移到枪口(相机局部)
    _barrel.set(0.3, -0.1, -0.6);
    this.camera.localToWorld(_barrel);
    const start = _barrel.clone();
    const end = to.clone();
    // 子弹轨道特效：双层发光线 + 命中点光斑
    // 外层粗线(光晕) + 内层细线(弹芯)，颜色按特效配置
    const effect = this.equippedEffect;
    const coreColor = hit ? 0xffe48a : 0xaaaaaa;
    const glowColor = hit ? effect?.muzzle.mid.replace(/rgba?\(([^)]+)\)/, "") : 0x6a6a6a;
    // 解析 effect spark 颜色为 hex（若可用）
    let trailColor = 0xffe48a;
    if (effect) {
      const m = effect.spark.match(/#([0-9a-f]{6})/i);
      if (m) trailColor = parseInt(m[1], 16);
    }
    // 外层光晕线（粗、半透明、加色混合）
    const glowGeo = new THREE.BufferGeometry().setFromPoints([start, end]);
    const glowMat = new THREE.LineBasicMaterial({
      color: hit ? trailColor : 0x6a6a6a,
      transparent: true,
      opacity: hit ? 0.4 : 0.2,
      blending: THREE.AdditiveBlending,
      fog: false,
      linewidth: 2,
    });
    const glowLine = new THREE.Line(glowGeo, glowMat);
    glowLine.renderOrder = 997;
    this.scene.add(glowLine);
    // 内层弹芯线（细、亮）
    const coreGeo = new THREE.BufferGeometry().setFromPoints([start, end]);
    const coreMat = new THREE.LineBasicMaterial({
      color: coreColor,
      transparent: true,
      opacity: hit ? 0.95 : 0.5,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    const coreLine = new THREE.Line(coreGeo, coreMat);
    coreLine.renderOrder = 998;
    this.scene.add(coreLine);
    // 命中点光斑（命中时在落点生成短暂发光点）
    let impactSprite: THREE.Sprite | null = null;
    let impactMat: THREE.SpriteMaterial | null = null;
    if (hit) {
      impactMat = new THREE.SpriteMaterial({
        map: this.muzzleTex,
        transparent: true,
        blending: THREE.AdditiveBlending,
        fog: false,
        depthTest: false,
        depthWrite: false,
        opacity: 0.9,
      });
      impactSprite = new THREE.Sprite(impactMat);
      impactSprite.scale.set(0.6, 0.6, 1);
      impactSprite.position.copy(end);
      impactSprite.renderOrder = 999;
      this.scene.add(impactSprite);
    }
    // 渐隐消失
    setTimeout(() => {
      this.scene.remove(glowLine, coreLine);
      glowGeo.dispose();
      glowMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      if (impactSprite && impactMat) {
        this.scene.remove(impactSprite);
        impactMat.dispose();
      }
    }, 90);
    void from;
    void glowColor;
  }

  private updateAim() {
    this.camera.getWorldPosition(_origin);
    this.camera.getWorldDirection(_dir);
    const wallDist = this.world.raycastWalls(_origin, _dir, 60);
    const aiming = this.player.alive && this.bots.hoverBots(_origin, _dir, "alpha", wallDist);
    useGameStore.getState().setAimingAtEnemy(aiming);
  }

  // 玩家是否在撤离区内（仅存活时算）
  private playerInExtractionZone(): boolean {
    if (!this.player.alive) return false;
    const ex = this.world.extraction;
    const dx = this.player.position.x - ex.x;
    const dz = this.player.position.z - ex.z;
    return dx * dx + dz * dz < ex.r * ex.r;
  }

  // 物资拾取：玩家靠近可见物资箱即拾取
  private checkLootPickup() {
    const spawns = this.world.lootSpawns;
    const PICKUP_R2 = 2.2 * 2.2;
    for (let i = 0; i < spawns.length; i++) {
      if (this.lootCollected[i]) continue;
      const dx = this.player.position.x - spawns[i].x;
      const dz = this.player.position.z - spawns[i].z;
      if (dx * dx + dz * dz < PICKUP_R2) {
        this.lootCollected[i] = true;
        this.world.hideLoot(i);
        this.match.addLoot(spawns[i].value);
        // 音效：拾取物资
        audio.play("pickup");
      }
    }
    // 护甲包拾取
    const armors = this.world.armorSpawns;
    for (let i = 0; i < armors.length; i++) {
      const dx = this.player.position.x - armors[i].x;
      const dz = this.player.position.z - armors[i].z;
      if (dx * dx + dz * dz < PICKUP_R2) {
        if (this.world.collectArmor(i)) {
          const gained = this.player.addArmor(armors[i].amount);
          if (gained > 0) {
            useGameStore.getState().showBanner(`护甲 +${Math.round(gained)}`, 1200);
            // 音效：拾取护甲
            audio.play("pickup");
          }
        }
      }
    }
  }

  private syncStore() {
    const gs = useGameStore.getState();
    const snap = this.match.snapshot();
    // 队友快照
    const teammates = this.bots.bots
      .filter((b) => b.team === "alpha")
      .map((b, i) => ({
        id: i,
        op: b.op.id,
        hp: Math.round(b.hp),
        maxHp: b.op.maxHp,
        alive: b.alive,
      }));
    // 雷达：可见敌人(视野内且有 LOS 简化=距离阈值) + 队友
    const enemies: { x: number; z: number }[] = [];
    const allies: { x: number; z: number }[] = [];
    for (const b of this.bots.bots) {
      if (b.team === "alpha" && b.alive) allies.push({ x: b.pos.x, z: b.pos.z });
      if (b.team === "bravo" && b.alive) {
        const d = b.pos.distanceTo(this.player.position);
        if (d < 30) enemies.push({ x: b.pos.x, z: b.pos.z });
      }
    }
    gs.setPlayerStatus({
      hp: Math.round(this.player.hp),
      maxHp: this.player.maxHp,
      armor: this.player.armor,
      armorPoints: Math.round(this.player.armorPoints),
      maxArmor: this.player.maxArmor,
      ammo: this.weapon.ammo,
      magSize: this.weapon.magSize,
      reserveAmmo: this.weapon.reserveAmmo,
      reloading: this.weapon.reloadingNow,
      kills: this.player.kills,
      deaths: this.player.deaths,
      alive: this.player.alive,
      respawnTimer: this.player.respawnTimer,
      sprinting: this.player.isSprinting,
      ads: this.input.isAiming(),
      weaponName: this.weapon.weaponName,
    });
    gs.setTeammates(teammates);
    gs.setMatch({
      mode: snap.mode,
      round: snap.round,
      scoreAlpha: snap.scoreAlpha,
      scoreBravo: snap.scoreBravo,
      ticketsAlpha: snap.ticketsAlpha,
      ticketsBravo: snap.ticketsBravo,
      captureProgress: snap.captureProgress,
      captureOwner: snap.captureOwner,
      phase: snap.phase,
      phaseTimer: snap.phaseTimer,
      aliveAlpha: this.bots.aliveCount("alpha") + (this.player.alive ? 1 : 0),
      aliveBravo: this.bots.aliveCount("bravo"),
      lootValue: snap.lootValue,
      lootTarget: snap.lootTarget,
      extractionActive: snap.extractionActive,
      extractionProgress: snap.extractionProgress,
      inExtractionZone: this.playerInExtractionZone(),
      rangeHits: this.targets?.hits ?? 0,
      rangeHeadshots: this.targets?.headshots ?? 0,
      rangeShots: this.targets?.shots ?? 0,
      challengeActive: this.targets?.challengeActive ?? false,
      challengeRemaining: this.targets?.challengeRemaining() ?? 0,
      challengeBest: this.targets?.challengeBest ?? 0,
    });
    gs.setRadar(enemies, allies);
    // 音效：占领据点（captureOwner 切换到我方时）
    if (snap.captureOwner !== this.prevCaptureOwner) {
      if (snap.captureOwner === "alpha") audio.play("capture");
      this.prevCaptureOwner = snap.captureOwner;
    }
    // 作弊模式：定期补满金币（每帧检查，便宜）
    if (gs.cheatMode) inventory.cheatTopUpGold();
    gs.decayDamageFlash(1 / 60);
  }

  private updateCameraAspect() {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.core.resize();
  }

  private handleResize = () => this.updateCameraAspect();
  private handleTabKey: (e: KeyboardEvent) => void;

  requestLock() {
    // 用户首次交互：初始化音频上下文（浏览器策略要求）
    if (!this.audioInited) {
      audio.init();
      audio.setEnabled(useGameStore.getState().settings.sound);
      this.audioInited = true;
    }
    audio.resume();
    this.input.requestLock();
  }

  applySettings() {
    const s = useGameStore.getState().settings;
    this.core.setPixelScale(s.pixelScale);
    this.input.sensitivity = s.sensitivity;
    // 音效开关同步
    audio.setEnabled(s.sound);
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.handleResize);
    window.removeEventListener("keydown", this.handleTabKey);
    // 确保状态面板关闭
    useGameStore.getState().setStatusPanel(false);
    this.input.dispose();
    this.weapon.dispose(this.camera);
    this.bots.dispose();
    this.targets?.dispose();
    this.world.dispose();
    this.core.dispose();
    this.muzzleTex?.dispose();
    // 音效：关闭音频上下文（避免离开对局后残留）
    audio.dispose();
  }
}

// 别名：避免循环导入类型
type OperatorDef_ext = (typeof OPERATORS)[OperatorClass];
