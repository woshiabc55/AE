// 拾取物 —— 工厂与拾取判定
import type { Pickup, LevelData, Player } from "@/types";
import { sound } from "@/data/sound";
import { WEAPONS } from "@/data/weapons";
import { dist } from "@/utils/math";

let nextId = 1;

export function createPickups(level: LevelData): Pickup[] {
  return level.pickups.map((p) => ({
    id: nextId++,
    pos: { ...p.pos },
    type: p.type,
    taken: false,
    animPhase: Math.random() * 10,
  }));
}

/** 检查并执行拾取，返回是否拾取了某物 */
export function checkPickups(pickups: Pickup[], player: Player): boolean {
  let picked = false;
  for (const p of pickups) {
    if (p.taken) continue;
    p.animPhase += 0.05;
    if (dist(player.pos, p.pos) < 0.55) {
      applyPickup(p, player);
      p.taken = true;
      picked = true;
      sound.pickup();
    }
  }
  return picked;
}

function applyPickup(p: Pickup, player: Player) {
  if (p.type === "med") {
    player.hp = Math.min(100, player.hp + 30);
  } else if (p.type === "armor") {
    player.armor = Math.min(100, player.armor + 40);
  } else {
    // 弹药：补给所有武器备弹
    (Object.keys(player.ammo) as (keyof typeof player.ammo)[]).forEach((w) => {
      const def = WEAPONS[w];
      player.ammo[w] = Math.min(player.ammo[w] + def.magSize * 2, def.magSize * 6);
    });
  }
}
