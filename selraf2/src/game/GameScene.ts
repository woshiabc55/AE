// 游戏场景：主循环 + 战斗 + 警戒度 + 任务目标 + 剧情触发
import * as THREE from "three";
import { Renderer } from "@/core/Renderer";
import { World } from "./World";
import { Player } from "./Player";
import { Weapon } from "./Weapon";
import { EnemyManager } from "./EnemyManager";
import { Input } from "@/core/Input";
import { audio, shootSoundForWeapon } from "@/core/Audio";
import { OPERATORS } from "@/content/operators";
import { WEAPONS as ALL_WEAPONS } from "@/content/weapons";
import { makeMuzzleFlashWithEffect } from "@/core/textures";
import { EFFECTS } from "@/content/skins";
import type { EffectDef } from "@/content/skins";
import { MAPS } from "@/content/maps";
import { ENEMIES } from "@/content/enemies";
import { CAMPAIGN } from "@/content/campaign";
import { getNarrativeByTrigger } from "@/content/narrative";
import { inventory } from "@/lib/inventory";
import { computeBonuses } from "@/content/talents";
import { useGameStore } from "@/store/useGameStore";
import type { OperatorClass } from "@/types";
import { distSq } from "@/lib/utils";

const _origin = new THREE.Vector3();
const _dir = new THREE.Vector3();
const _end = new THREE.Vector3();
const _spreadDir = new THREE.Vector3();
const _orthoA = new THREE.Vector3();
const _orthoB = new THREE.Vector3();

export class GameScene {
  private container: HTMLElement;
  private renderer: Renderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private input: Input;
  private world: World;
  private player: Player;
  private weapon: Weapon;
  private enemies: EnemyManager;
  private raf = 0;
  private last = 0;
  private disposed = false;
  private op: OperatorClass;
  private mapId: string;
  private chapterId: string;
  private missionId: string;
  private equippedEffect: EffectDef;
  private muzzleTex: THREE.Texture;
  // 子弹轨迹特效池
  private tracers: THREE.Line[] = [];
  private hitSparks: THREE.Sprite[] = [];
  // 任务运行时
  private objectiveProgress: Record<string, number> = {};
  private missionStartTime = 0;
  private killsThisMission = 0;
  private headshotsThisMission = 0;
  private stealthKillsThisMission = 0;
  private alertLevel = 0;
  private cheatMode: boolean;
  // 光效：手电筒 + 枪口动态点光
  private flashlight: THREE.SpotLight;
  private flashlightOn = false;
  private muzzleLight: THREE.PointLight;
  private radDamageAccum = 0;
  // 音频状态
  private prevOnGround = true;
  private prevReloading = false;
  private footstepAccum = 0;
  private audioInited = false;
  private prevCaptureOwner: "alpha" | "bravo" | "neutral" = "neutral";
  private handleResize = () => this.onResize();
  private handleTabKey: (e: KeyboardEvent) => void;
  private handleFlashlightKey: (e: KeyboardEvent) => void;
  public onLockChange?: (locked: boolean) => void;

  constructor(container: HTMLElement, op: OperatorClass, mapId: string, chapterId: string, missionId: string) {
    this.container = container;
    const store = useGameStore.getState();
    this.op = op;
    this.mapId = mapId;
    this.chapterId = chapterId;
    this.missionId = missionId;
    this.cheatMode = store.cheatMode;

    this.renderer = new Renderer(container, store.settings.pixelScale);
    this.camera = new THREE.PerspectiveCamera(75, 1, 0.05, 200);
    this.input = new Input(this.renderer.canvas);
    this.input.sensitivity = store.settings.sensitivity;
    this.input.onLockChange = (locked) => {
      this.onLockChange?.(locked);
      const gs = useGameStore.getState();
      if (!locked && gs.gameState === "playing") gs.pause();
      if (locked && gs.gameState === "paused") gs.resume();
    };
    this.handleTabKey = (e: KeyboardEvent) => {
      if (e.code === "Tab" && useGameStore.getState().gameState === "playing") {
        e.preventDefault();
      }
    };
    this.handleFlashlightKey = (e: KeyboardEvent) => {
      if (e.code === "KeyF" && useGameStore.getState().gameState === "playing") {
        this.flashlightOn = !this.flashlightOn;
        this.flashlight.intensity = this.flashlightOn ? 1.6 : 0;
        audio.play("ui_click");
      }
    };
    window.addEventListener("keydown", this.handleTabKey);
    window.addEventListener("keydown", this.handleFlashlightKey);
    window.addEventListener("resize", this.handleResize);

    const opDef = OPERATORS[op];
    const profile = inventory.get();
    const bonuses = computeBonuses(op, profile.talentAllocations[op] ?? {});
    const weaponId = inventory.equippedWeapon(op);
    const baseDef = ALL_WEAPONS[weaponId];
    const attCfg = inventory.getAttachments(weaponId);
    const skinEffectId = profile.equippedEffect;
    this.equippedEffect = EFFECTS[skinEffectId] ?? EFFECTS.default;
    this.muzzleTex = makeMuzzleFlashWithEffect(this.equippedEffect);

    this.world = new World(mapId, store.settings.fogDensity);
    this.scene.fog = this.world.fog;
    this.scene.background = new THREE.Color(MAPS[mapId].fogColor);
    this.scene.add(this.world.group);
    this.scene.add(this.camera);

    // 手电筒：跟随相机的锥光（写实战术风，夜战/封闭地图必备）
    this.flashlight = new THREE.SpotLight(0xfff4d0, 0, 22, Math.PI / 7, 0.4, 1.2);
    this.flashlight.position.set(0, 0, 0);
    this.camera.add(this.flashlight);
    this.camera.add(this.flashlight.target);
    this.flashlight.target.position.set(0, 0, -1);
    // 夜战或封闭地图默认开启手电筒
    if (MAPS[mapId].features.includes("night") || mapId === "bunker") {
      this.flashlightOn = true;
      this.flashlight.intensity = 1.6;
    }
    // 枪口动态点光：开火时短暂照亮（默认不可见，开火时启用以省 shader 开销）
    this.muzzleLight = new THREE.PointLight(0xffe48a, 0, 7, 2);
    this.muzzleLight.position.set(0, -0.15, -1.2);
    this.muzzleLight.visible = false;
    this.camera.add(this.muzzleLight);

    this.player = new Player(this.camera, opDef, bonuses);
    this.player.team = "alpha";
    this.weapon = new Weapon(this.camera, baseDef, attCfg, this.equippedEffect);
    this.enemies = new EnemyManager(this.world, this.player, this.equippedEffect.spark);
    this.scene.add(this.enemies.group);

    // 敌人击杀回调
    this.enemies.onEnemyKilled = (enemy) => {
      this.killsThisMission++;
      this.player.killStreak++;
      const def = ENEMIES[enemy.defId];
      if (def.type === "boss") {
        audio.play("boss_death");
      } else {
        audio.play("kill");
      }
      // 击杀目标进度
      this.incrementObjective("kill", 1);
      // 击杀连击奖励 XP
      inventory.addXp(20);
      inventory.trackStat("totalKills", 1);
      if (this.player.killStreak > inventory.get().stats.bestKillStreak) {
        inventory.trackStat("bestKillStreak", 1);
      }
    };
    this.enemies.onPlayerHit = (damage) => {
      const died = this.player.takeDamage(damage);
      useGameStore.getState().setDamageFlash(1);
      audio.play("damage");
      if (!this.player.alive) {
        this.onMissionEnd(false);
      }
    };
    this.enemies.onAlertIncrease = (amount) => {
      this.alertLevel = Math.min(100, this.alertLevel + amount);
      useGameStore.getState().setAlert(this.alertLevel);
      if (this.alertLevel >= 100 && this.alertLevel - amount < 100) {
        audio.play("alert_max");
      }
    };

    // 启动任务
    this.startMission();

    this.updateCameraAspect();
    this.last = performance.now();
    this.loop();
  }

  private startMission() {
    const chapter = CAMPAIGN.find((c) => c.id === this.chapterId);
    const mission = chapter?.missions.find((m) => m.id === this.missionId);
    if (!mission) return;

    // 玩家出生
    const spawn = this.world.parsed.alphaSpawns[0] ?? { x: 0, z: 0 };
    this.player.spawn(spawn.x, spawn.z);
    this.weapon.refill(ALL_WEAPONS[inventory.equippedWeapon(this.op)]);

    // 初始化目标进度
    this.objectiveProgress = {};
    const objectives = mission.objectives.map((o) => ({
      id: o.id,
      text: o.text,
      current: 0,
      target: o.target,
      completed: false,
    }));
    useGameStore.getState().setObjectives(objectives);
    this.missionStartTime = performance.now();
    this.killsThisMission = 0;
    this.headshotsThisMission = 0;
    this.stealthKillsThisMission = 0;
    this.alertLevel = 0;

    // 生成初始敌人（根据任务类型）
    this.spawnInitialEnemies(mission.type);

    // 章节开始剧情
    const beat = getNarrativeByTrigger(this.chapterId, "chapterStart");
    if (beat) {
      useGameStore.getState().setDialogue(beat.dialogue.map((d) => ({ speaker: d.speaker, text: d.text })));
    }

    useGameStore.getState().showBanner(`${chapter?.title} · ${mission.title}`, 3000);
  }

  private spawnInitialEnemies(missionType: string) {
    const enemySpawns = this.world.parsed.enemySpawns;
    const count = missionType === "boss" ? 0 : missionType === "stealth" ? 3 : 6;
    const enemyTypes = ["grunt_basic", "grunt_tactical", "elite_assault"];
    for (let i = 0; i < count && i < enemySpawns.length; i++) {
      const sp = enemySpawns[i % enemySpawns.length];
      this.enemies.spawn(enemyTypes[i % enemyTypes.length], sp.x, sp.z);
    }
    // Boss 战：生成 Boss
    if (missionType === "boss") {
      const bossSpawn = this.world.parsed.bossSpawns[0] ?? enemySpawns[0] ?? { x: 0, z: 0 };
      const bossId = this.chapterId === "ch1_protocol" ? "boss_warden"
        : this.chapterId === "ch2_whisper" ? "boss_siren" : "boss_voidlord";
      this.enemies.spawn(bossId, bossSpawn.x, bossSpawn.z);
      audio.play("boss_spawn");
    }
  }

  private incrementObjective(type: string, amount: number) {
    const gs = useGameStore.getState();
    const objectives = gs.objectives;
    for (const o of objectives) {
      if (o.completed) continue;
      // 简化：按目标文本关键字匹配
      const mission = CAMPAIGN.find((c) => c.id === this.chapterId)?.missions.find((m) => m.id === this.missionId);
      const objDef = mission?.objectives.find((od) => od.id === o.id);
      if (objDef && objDef.type === type) {
        const newCurrent = o.current + amount;
        gs.updateObjective(o.id, newCurrent);
        if (newCurrent >= o.target) {
          audio.play("objective");
          this.checkAllObjectives();
        }
      }
    }
  }

  private checkAllObjectives() {
    const gs = useGameStore.getState();
    const allDone = gs.objectives.every((o) => o.completed || o.target === 0);
    if (allDone) {
      this.onMissionEnd(true);
    }
  }

  private onMissionEnd(success: boolean) {
    if (this.disposed) return;
    const timeSec = (performance.now() - this.missionStartTime) / 1000;
    const chapter = CAMPAIGN.find((c) => c.id === this.chapterId);
    // 计算评级
    const score = success
      ? Math.max(0, 1 - this.alertLevel / 200 - timeSec / 600 + this.headshotsThisMission * 0.02)
      : 0;
    const rank = score >= 0.95 ? "S" : score >= 0.80 ? "A" : score >= 0.60 ? "B" : "C";
    audio.play(success ? "mission_complete" : "mission_fail");
    // 章节结束剧情
    if (success) {
      const beat = getNarrativeByTrigger(this.chapterId, "chapterEnd");
      if (beat) {
        useGameStore.getState().setDialogue(beat.dialogue.map((d) => ({ speaker: d.speaker, text: d.text })));
      }
    }
    inventory.trackStat("totalPlayTime", timeSec);
    inventory.trackStat(success ? "missionsSucceeded" : "missionsFailed", 1);
    inventory.trackStat("totalMissions", 1);
    inventory.trackStat("headshots", this.headshotsThisMission);
    useGameStore.getState().endMission(success, rank, { kills: this.killsThisMission, headshots: this.headshotsThisMission });
  }

  private loop = () => {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    const now = performance.now();
    let dt = (now - this.last) / 1000;
    this.last = now;
    if (dt > 0.05) dt = 0.05;

    const gs = useGameStore.getState();
    const canUpdate = gs.gameState === "playing";

    if (canUpdate) {
      // 输入
      if (this.input.isDown("KeyR")) this.weapon.startReload();
      const aiming = this.input.isAiming() && this.player.alive;
      this.player.setAdsFov(this.weapon.adsFov);
      this.player.update(dt, this.input, this.world, aiming, this.weapon.recoilPitch, this.weapon.recoilYaw);
      const moving = this.input.getMove().x !== 0 || this.input.getMove().z !== 0;
      this.weapon.update(dt, moving, this.player.isSprinting, aiming);

      // 脚步音
      if (this.player.alive && moving && this.player.isOnGround) {
        this.footstepAccum += dt;
        const interval = this.player.isSprinting ? 0.30 : 0.42;
        if (this.footstepAccum >= interval) {
          this.footstepAccum = 0;
          audio.play("footstep");
        }
      } else {
        this.footstepAccum = 0;
      }

      // 跳跃/落地音
      const curOnGround = this.player.isOnGround;
      if (this.prevOnGround && !curOnGround) audio.play("jump");
      else if (!this.prevOnGround && curOnGround) audio.play("land");
      this.prevOnGround = curOnGround;
      // 装弹音
      if (!this.prevReloading && this.weapon.reloading) audio.play("reload");
      this.prevReloading = this.weapon.reloading;

      // 敌人更新
      this.enemies.update(dt);

      // 开火
      if (this.input.consumeFire() && this.player.alive) this.tryFire();

      // 警戒度衰减
      this.alertLevel = Math.max(0, this.alertLevel - dt * 2);
      useGameStore.getState().setAlert(this.alertLevel);
      // 同步警戒度到世界（驱动警报灯）
      this.world.setAlertLevel(this.alertLevel);

      // 辐射区持续伤害
      if (this.world.isInRadiation(this.player.position.x, this.player.position.z)) {
        this.radDamageAccum += dt;
        if (this.radDamageAccum >= 0.5) {
          this.radDamageAccum = 0;
          const died = this.player.takeDamage(4);
          useGameStore.getState().setDamageFlash(0.6);
          if (died) this.onMissionEnd(false);
        }
      } else {
        this.radDamageAccum = 0;
      }

      // 拾取物
      this.checkPickups();

      // 撤离点检测
      if (this.world.isInExtraction(this.player.position.x, this.player.position.z)) {
        // 撤离目标完成
        this.incrementObjective("extract", 1);
      }

      // 世界光效动画更新（水域流动/辐射脉动/警报灯/撤离点呼吸）
      this.world.update(dt, now / 1000, this.player.position.x, this.player.position.z);

      // 枪口点光衰减（归零后关闭可见，省 shader 开销）
      if (this.muzzleLight.visible) {
        this.muzzleLight.intensity -= dt * 25;
        if (this.muzzleLight.intensity <= 0) {
          this.muzzleLight.intensity = 0;
          this.muzzleLight.visible = false;
        }
      }

      // 同步 store
      this.syncStore();

      // 更新轨迹特效
      this.updateTracers(dt);
      this.updateHitSparks(dt);
    }

    this.renderer.render(this.scene, this.camera);
  };

  private tryFire() {
    const fired = this.weapon.fire();
    const gs = useGameStore.getState();
    if (!fired) {
      if (this.weapon.ammo <= 0) this.weapon.startReload();
      return;
    }
    audio.play(shootSoundForWeapon(ALL_WEAPONS[inventory.equippedWeapon(this.op)].weaponType));
    this.player.addShake(0.18);
    gs.setPlayerStatus({ ammo: this.weapon.ammo, reserveAmmo: this.weapon.reserveAmmo });
    // 射击噪音增加警戒度
    this.player.shotNoise += 0.5;
    // 枪口动态点光：开火瞬间照亮（启用可见以触发光照计算）
    this.muzzleLight.visible = true;
    this.muzzleLight.intensity = 2.2;

    this.camera.getWorldPosition(_origin);
    this.camera.getWorldDirection(_dir);
    // 散布
    const moving = this.input.getMove().x !== 0 || this.input.getMove().z !== 0;
    const aiming = this.input.isAiming();
    const spread = this.weapon.getSpread(moving, aiming);
    if (spread > 0.0001) {
      _spreadDir.copy(_dir);
      const ang = Math.random() * Math.PI * 2;
      const r = spread * Math.sqrt(Math.random());
      _orthoA.set(0, 1, 0).cross(_spreadDir);
      if (_orthoA.lengthSq() < 1e-4) _orthoA.set(1, 0, 0);
      _orthoA.normalize();
      _orthoB.crossVectors(_spreadDir, _orthoA);
      _spreadDir.addScaledVector(_orthoA, Math.cos(ang) * r).addScaledVector(_orthoB, Math.sin(ang) * r).normalize();
      _dir.copy(_spreadDir);
    }

    const range = this.weapon.range;
    const wallDist = this.world.raycastWalls(_origin, _dir, range);

    const hit = this.enemies.raycastEnemies(_origin, _dir, range, wallDist);
    if (hit) {
      _end.set(_origin.x + _dir.x * hit.t, hit.hitY, _origin.z + _dir.z * hit.t);
      this.showTracer(_origin, _end, true);
      const dmg = hit.isHead ? this.weapon.damage * this.weapon.headMult : this.weapon.damage;
      const died = this.enemies.damageEnemy(hit.enemy, this.weapon.damage, hit.isHead);
      if (hit.isHead) this.headshotsThisMission++;
      if (died && this.alertLevel < 20) this.stealthKillsThisMission++;
      gs.setHitMarker(performance.now());
      if (hit.isHead || died) gs.setKillMarker(performance.now());
    } else {
      _end.copy(_origin).addScaledVector(_dir, Math.min(wallDist, range));
      this.showTracer(_origin, _end, false);
    }
  }

  // 子弹轨迹：双层发光线
  private showTracer(from: THREE.Vector3, to: THREE.Vector3, hit: boolean) {
    const trailColor = new THREE.Color(this.equippedEffect.tracer);
    const coreColor = new THREE.Color("#ffffff");
    // 外层光晕
    const glowGeo = new THREE.BufferGeometry().setFromPoints([from, to]);
    const glowMat = new THREE.LineBasicMaterial({ color: trailColor, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending });
    const glowLine = new THREE.Line(glowGeo, glowMat);
    this.scene.add(glowLine);
    this.tracers.push(glowLine);
    // 内层弹芯
    const coreGeo = new THREE.BufferGeometry().setFromPoints([from, to]);
    const coreMat = new THREE.LineBasicMaterial({ color: coreColor, transparent: true, opacity: 0.9 });
    const coreLine = new THREE.Line(coreGeo, coreMat);
    this.scene.add(coreLine);
    this.tracers.push(coreLine);
    // 命中点光斑
    if (hit) {
      const sparkMat = new THREE.SpriteMaterial({ map: this.muzzleTex, color: trailColor, transparent: true, opacity: 1, blending: THREE.AdditiveBlending });
      const spark = new THREE.Sprite(sparkMat);
      spark.position.copy(to);
      spark.scale.set(0.6, 0.6, 1);
      this.scene.add(spark);
      this.hitSparks.push(spark);
    }
  }

  private updateTracers(dt: number) {
    for (let i = this.tracers.length - 1; i >= 0; i--) {
      const line = this.tracers[i];
      const mat = line.material as THREE.LineBasicMaterial;
      mat.opacity -= dt * 8;
      if (mat.opacity <= 0) {
        this.scene.remove(line);
        mat.dispose();
        line.geometry.dispose();
        this.tracers.splice(i, 1);
      }
    }
  }

  private updateHitSparks(dt: number) {
    for (let i = this.hitSparks.length - 1; i >= 0; i--) {
      const s = this.hitSparks[i];
      const mat = s.material as THREE.SpriteMaterial;
      mat.opacity -= dt * 5;
      s.scale.multiplyScalar(1 + dt * 3);
      if (mat.opacity <= 0) {
        this.scene.remove(s);
        mat.dispose();
        this.hitSparks.splice(i, 1);
      }
    }
  }

  private checkPickups() {
    for (let i = 0; i < this.world.pickups.length; i++) {
      const p = this.world.pickups[i];
      if (p.collected) continue;
      if (distSq(p.x, p.z, this.player.position.x, this.player.position.z) < 2.5) {
        const collected = this.world.collectPickup(i);
        if (collected) {
          audio.play("pickup");
          if (collected.type === "ammo") {
            this.weapon.reserveAmmo += collected.amount;
          } else if (collected.type === "armor") {
            this.player.addArmor(collected.amount);
          } else if (collected.type === "heal") {
            this.player.addHp(collected.amount);
          }
        }
      }
    }
  }

  private syncStore() {
    const gs = useGameStore.getState();
    gs.setPlayerStatus({
      hp: this.player.hp,
      maxHp: this.player.maxHp,
      armorPoints: this.player.armorPoints,
      maxArmor: this.player.maxArmor,
      ammo: this.weapon.ammo,
      magSize: this.weapon.magSize,
      reserveAmmo: this.weapon.reserveAmmo,
      reloading: this.weapon.reloading,
      alive: this.player.alive,
    });
    gs.setKillStreak(this.player.killStreak);
    gs.decayDamageFlash(1 / 60);
  }

  private onResize() {
    this.renderer.handleResize();
    this.updateCameraAspect();
  }

  private updateCameraAspect() {
    this.renderer.updateCameraAspect(this.camera);
  }

  requestLock() {
    if (!this.audioInited) {
      audio.init();
      const s = useGameStore.getState().settings;
      audio.setEnabled(s.sound);
      audio.setMusicEnabled(s.music);
      audio.setMasterVolume(s.masterVolume);
      audio.setSfxVolume(s.sfxVolume);
      audio.setMusicVolume(s.musicVolume);
      audio.startMusic();
      this.audioInited = true;
    }
    audio.resume();
    this.input.requestLock();
  }

  applySettings() {
    const s = useGameStore.getState().settings;
    this.renderer.setPixelScale(s.pixelScale);
    this.input.sensitivity = s.sensitivity;
    audio.setEnabled(s.sound);
    audio.setMusicEnabled(s.music);
    audio.setMasterVolume(s.masterVolume);
    audio.setSfxVolume(s.sfxVolume);
    audio.setMusicVolume(s.musicVolume);
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.handleResize);
    window.removeEventListener("keydown", this.handleTabKey);
    window.removeEventListener("keydown", this.handleFlashlightKey);
    this.input.dispose();
    this.weapon.dispose(this.camera);
    this.camera.remove(this.flashlight);
    this.camera.remove(this.flashlight.target);
    this.camera.remove(this.muzzleLight);
    this.enemies.dispose();
    this.world.dispose();
    this.renderer.dispose();
    this.muzzleTex.dispose();
    audio.stopMusic();
    // 清理特效
    for (const t of this.tracers) { (t.material as THREE.Material).dispose(); t.geometry.dispose(); }
    for (const s of this.hitSparks) { (s.material as THREE.Material).dispose(); }
    this.tracers = [];
    this.hitSparks = [];
  }
}
