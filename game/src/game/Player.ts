// 玩家逻辑 —— 创建、移动/转向、碰撞
import type { Player, LevelData, Settings } from "@/types";
import { START_AMMO, START_MAG } from "@/data/weapons";
import { tryMove } from "@/utils/collision";
import { KEYS } from "@/input/keymap";
import type { InputManager } from "@/input/InputManager";
import { clamp } from "@/utils/math";

const PLAYER_RADIUS = 0.28;
const MOVE_SPEED = 3.0; // 格/秒
const STRAFE_SPEED = 2.4;
const MAX_PITCH = 0.32;

export function createPlayer(level: LevelData): Player {
  return {
    pos: { ...level.spawn },
    dir: level.spawnDir,
    pitch: 0,
    hp: 100,
    armor: 0,
    weapon: "pistol",
    ammo: { ...START_AMMO },
    magAmmo: { ...START_MAG },
    owned: ["pistol", "rifle", "shotgun"],
    hurtFlash: 0,
  };
}

export function updatePlayerMovement(
  player: Player,
  input: InputManager,
  grid: number[][],
  dt: number,
  settings: Settings,
) {
  // 转向
  player.dir += input.mouseDX * settings.sensitivity;
  // 俯仰
  player.pitch = clamp(
    player.pitch - input.mouseDY * settings.sensitivity * 0.8,
    -MAX_PITCH,
    MAX_PITCH,
  );

  const cos = Math.cos(player.dir);
  const sin = Math.sin(player.dir);

  let mx = 0;
  let my = 0;
  if (input.anyDown(KEYS.forward)) {
    mx += cos;
    my += sin;
  }
  if (input.anyDown(KEYS.back)) {
    mx -= cos;
    my -= sin;
  }
  if (input.anyDown(KEYS.right)) {
    mx += -sin;
    my += cos;
  }
  if (input.anyDown(KEYS.left)) {
    mx -= -sin;
    my -= sin;
  }

  // 归一化对角速度
  const len = Math.hypot(mx, my);
  if (len > 0) {
    mx /= len;
    my /= len;
    const fwd = (input.anyDown(KEYS.forward) || input.anyDown(KEYS.back)) ? MOVE_SPEED : STRAFE_SPEED;
    const dx = mx * fwd * dt;
    const dy = my * fwd * dt;
    player.pos = tryMove(grid, player.pos, dx, dy, PLAYER_RADIUS);
  }

  if (player.hurtFlash > 0) player.hurtFlash = Math.max(0, player.hurtFlash - dt);
}
