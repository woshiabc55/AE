import type { AnimatronicId } from "@/types";
import {
  getSprite,
  getSpriteURL,
  preloadAllSprites,
  disposeRenderer,
  type SpriteView,
} from "./SpriteCache";

// 3D 素材公共 API
export const AssetFactory = {
  /** 预生成全部玩偶精灵图（游戏启动时调用） */
  preload: preloadAllSprites,
  /** 获取指定玩偶指定视角的精灵图画布 */
  sprite: (id: AnimatronicId, view: SpriteView) => getSprite(id, view),
  /** 获取指定玩偶指定视角的精灵图数据 URL（已缓存，适合 <img src>） */
  url: (id: AnimatronicId, view: SpriteView) => getSpriteURL(id, view),
  /** 释放 WebGL 资源 */
  dispose: disposeRenderer,
};

export type { SpriteView };
