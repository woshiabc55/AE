# 战争雷霆 — 逻辑框架表单

> 本文档定义游戏所有子系统的**数据结构、状态机、公式与流程**，作为前置逻辑引擎的实现契约。
> 所有 TypeScript 接口在此冻结，引擎代码必须严格遵循。

---

## 一、整体架构分层

```
┌─────────────────────────────────────────────┐
│  表现层 (React UI + Canvas 2D)              │
├─────────────────────────────────────────────┤
│  游戏循环层 (GameLoop / EventBus)           │
├─────────────────────────────────────────────┤
│  战斗逻辑层                                  │
│  ├─ 物理: Ballistics / Armor / Ricochet     │
│  ├─ 损伤: DamageModel / Modules / Crew      │
│  ├─ 载具: Vehicle / Tank / Aircraft         │
│  └─ 弹药: ShellTypes                        │
├─────────────────────────────────────────────┤
│  经济逻辑层                                  │
│  ├─ TechTree / BattleRating                 │
│  ├─ Matchmaking / SpawnPoints               │
│  └─ ResearchPoints / Modifications          │
├─────────────────────────────────────────────┤
│  数据层 (IndexedDB)                         │
└─────────────────────────────────────────────┘
```

---

## 二、核心数据模型

### 2.1 Nation 国家
```ts
type Nation = 'usa' | 'germany' | 'ussr' | 'britain' | 'japan'
            | 'china' | 'france' | 'italy' | 'sweden' | 'israel';
```

### 2.2 VehicleType 载具大类
```ts
type VehicleClass =
  | 'light_tank' | 'medium_tank' | 'heavy_tank'
  | 'tank_destroyer' | 'spaa' | 'spg'
  | 'fighter' | 'attacker' | 'bomber' | 'jet' | 'heli'
  | 'battleship' | 'cruiser' | 'destroyer' | 'torpedo_boat';
```

### 2.3 VehicleDefinition 载具定义
| 字段 | 类型 | 说明 |
|------|------|------|
| id | string | 唯一标识 |
| name | string | 名称（如「虎式 H1」） |
| nation | Nation | 国家 |
| type | VehicleClass | 大类 |
| rank | 1-7 | 科技树等级 |
| battleRating | number | AB 战斗等级 1.0-12.7 |
| battleRatingRB | number | RB 战斗等级 |
| era | 'ww2' \| 'cold_war' \| 'modern' | 时代 |
| mass | number | 吨 |
| hull | ArmorLayout | 车体装甲 |
| turret | ArmorLayout | 炮塔装甲 |
| modules | ModuleLayout | 模块布局 |
| crew | CrewLayout | 乘员布局 |
| armament | Armament[] | 武器配置 |
| shells | ShellType[] | 可用弹药 |
| mobility | MobilitySpec | 机动参数 |
| cost | { rp: number; sl: number } | 研发成本 |
| premium | boolean | 是否高级 |

### 2.4 ArmorLayout 装甲布局
| 部位 | 字段 | 类型 |
|------|------|------|
| 正面 | front | ArmorPlate[] |
| 侧面 | side | ArmorPlate[] |
| 后部 | rear | ArmorPlate[] |
| 顶部 | top | ArmorPlate[] |
| 底部 | bottom | ArmorPlate[] |

### 2.5 ArmorPlate 装甲板
| 字段 | 类型 | 说明 |
|------|------|------|
| thickness | number | 实际厚度 mm |
| angle | number | 倾角 0-90° |
| type | 'homogeneous' \| 'composite' \| 'era' | 装甲类型 |
| eraBlocks | number | ERA 块数（如有） |

---

## 三、装甲穿透逻辑

### 3.1 穿深公式表

| 弹种 | 公式 | 输入 |
|------|------|------|
| AP/APC/APBC/APCBC | `DeMarr(v, d, m, cal)` | 着速 v、口径 d、弹重 m |
| APCR | `DeMarr(v, d_core, m_core)` × 1.1 | 用硬芯参数 |
| APFSDS | `LanzOdermatt(v, L, D, ρ)` | 杆长 L、杆径 D、密度 |
| APDS | `DeMarr(v, d_core, m_core)` × 1.05 | 近似 |
| HEAT | 常数穿深 = 1.7 × 口径 | 与速度无关 |
| HE | 口径 × 0.5（≤ 直接命中装甲厚度） | |
| HESH | 装甲厚度 ≤ 1.2 × 口径 → 崩落 | |

### 3.2 穿深判定状态机
```
[命中装甲板]
    │
    ▼
[口径 / 厚度 ≥ 10?] ──是──▶ [直接击穿 → 破片锥]
    │否
    ▼
[入射角 ≥ 跳弹临界角?] ──是──▶ [检查口径修正]
    │                          │
    │                          ▼
    │                  [口径 ≥ 厚度 × 1.3?] ──是──▶ [强制击穿]
    │                          │否
    │                          ▼
    │                  [跳弹 → 改变方向]
    │否
    ▼
[应用转正角] → effective_angle = impact_angle - normalization
    │
    ▼
[计算 LoS 厚度] = thickness / cos(effective_angle)
    │
    ▼
[查表获得着速对应穿深]
    │
    ▼
[穿深 ≥ LoS 厚度?] ──是──▶ [击穿 → 破片锥]
    │否
    ▼
[未击穿 → 表面溅射]
```

### 3.3 破片锥（Spall Cone）
| 参数 | 值 |
|------|---|
| 锥角 | 60° |
| 破片数 | 与穿深成正比，10-30 片 |
| 破片飞散距离 | 穿深 × 0.4 mm |
| 模块伤害 | 距命中点距离反比衰减 |

---

## 四、损伤模块状态机

### 4.1 ModuleState 模块状态
```ts
type ModuleState = 'intact' | 'damaged' | 'destroyed';
```

### 4.2 模块损伤流程
```
[破片命中模块]
    │
    ▼
[累积伤害]
    │
    ▼
[伤害 ≥ 摧毁阈值?] ──是──▶ [state = destroyed → 触发效果]
    │否                              │
    ▼                               ▼
[伤害 ≥ 损坏阈值?] ──是──▶ [state = damaged → 触发效果]
    │
    ▼
[保持 intact]
```

### 4.3 模块效果映射表
| 模块 | damaged 效果 | destroyed 效果 |
|------|-------------|---------------|
| engine | 功率 -50% | 完全失去动力，可修理 |
| track_left | 转向偏右 | 仅能原地右转 |
| track_right | 转向偏左 | 仅能原地左转 |
| track_both | — | 完全静止 |
| turret_ring | 炮塔转速 -80% | 炮塔无法旋转 |
| gun_barrel | 精度 -50% | 无法开火 / 膛炸 |
| breech | 装填 +200% | 无法开火 |
| ammo_rack | — | 二次命中 → 殉爆（全员阵亡） |
| fuel_tank | 起火概率 +30% | 起火，持续掉血 |
| commander | 视野 -40% | 失去指挥 |
| gunner | 瞄准偏移 +5° | 无法瞄准 |
| driver | 转向延迟 +500ms | 失去控制 |
| loader | 装填 +100% | 装填 +300% |

### 4.4 乘员替补机制
- 乘员阵亡后，**存活的乘员**经 `replacementTime` 秒后接管该岗位
- 替补期间该岗位功能完全失效
- 全员阵亡 → 载具淘汰

---

## 五、弹药逻辑

### 5.1 ShellDefinition 弹药定义
| 字段 | 类型 | 说明 |
|------|------|------|
| type | ShellKind | 弹种 |
| caliber | number | 口径 mm |
| mass | number | 弹重 kg |
| muzzleVelocity | number | 初速 m/s |
| penetration | { distance: number; pen: number }[] | 距离-穿深表 |
| explosiveMass | number | 装药 kg（HEAT/APHE/HE 用） |
| normalization | number | 转正角 ° |
| ricochetAngle | { 0: number; 50: number; 100: number } | 跳弹概率曲线 |

### 5.2 ShellKind 枚举
```ts
type ShellKind =
  | 'ap' | 'aphe' | 'apc' | 'apbc' | 'aphebc'
  | 'apcr' | 'apds' | 'apfsds'
  | 'heat' | 'heat_fs' | 'he' | 'hesh' | 'atgm';
```

### 5.3 着速衰减公式
```
v(d) = v0 × exp(-k × d)
```
- k 由弹形系数决定：AP > APCR > APFSDS
- 远距离穿深 = PenetrationTable 在 v(d) 处插值

---

## 六、战斗评级与匹配

### 6.1 BR 匹配规则
```
玩家最高 BR = max(lineup.map(v => v.br))
匹配区间 = [playerBR - 1.0, playerBR + 1.0]
```

### 6.2 出击队列点数
| 事件 | 获得点数 |
|------|---------|
| 起始 | 150 |
| 击毁敌车 | 50-100（依敌车 BR） |
| 占领点 | 100 |
| 协助击毁 | 30 |

| 载具类型 | 消耗点数 |
|---------|---------|
| 同 BR 主战坦克 | 100 |
| 低 BR 坦克 | 70-90 |
| 攻击机 | 320 |
| 战斗机 | 280 |
| 轰炸机 | 400 |
| 直升机 | 380 |

---

## 七、科技树与进度

### 7.1 解锁前置条件
```
研究车辆 V 需要：
- 前置车辆 P 已研发完成
- RP（V.cost.rp）已攒够
- 银狮（V.cost.sl）已攒够
```

### 7.2 RP 计算公式
```
RP_gain = baseRP × (1 + premiumMultiplier) × (1 + boosterMultiplier) × modificationPenalty

baseRP = Σ(击毁敌车 + 占领点 + 协助 + 时长奖励)
modificationPenalty = 0.9  // 使用未完全改装的载具
```

### 7.3 改装件解锁
```
每辆载具改装件 = [火力, 机动, 防护, 通用] 四类
每类 4-6 件，需累积该载具 RP 解锁
```

---

## 八、战斗循环（GameLoop）

### 8.1 帧状态机
```
[INPUT] → [PHYSICS] → [COMBAT] → [EFFECTS] → [RENDER]
   ▲                                              │
   └──────────────────── 16ms ────────────────────┘
```

### 8.2 子系统更新顺序
1. 输入采样（键盘 / 鼠标）
2. 载具物理（移动、转向、炮塔旋转）
3. 弹丸推进（位置、速度衰减）
4. 命中检测（弹丸 vs 装甲）
5. 损伤计算（穿深、模块、乘员）
6. 状态更新（起火、修理、替补）
7. AI 决策（敌方单位）
8. 渲染输出

---

## 九、事件总线（EventBus）

### 9.1 事件清单
| 事件 | 触发时机 | 携带数据 |
|------|---------|---------|
| `vehicle.spawn` | 载具出生 | vehicleId, position, team |
| `vehicle.destroyed` | 载具被毁 | vehicleId, killerId, reason |
| `shell.fired` | 开火 | shooterId, shellId, velocity, origin |
| `shell.hit` | 命中 | shellId, targetId, hitPoint, plate |
| `shell.penetrated` | 击穿 | shellId, targetId, spallCone |
| `module.damaged` | 模块受损 | vehicleId, moduleId, newState |
| `crew.killed` | 乘员阵亡 | vehicleId, crewRole |
| `cap.contested` | 占领点争夺 | zoneId, team |
| `cap.captured` | 占领完成 | zoneId, team |
| `spawn_points.changed` | 出生点数变化 | playerId, delta |
| `match.end` | 比赛结束 | winnerTeam, stats |

---

## 十、地图与占领点

### 10.1 地图定义
| 字段 | 说明 |
|------|------|
| name | 地图名 |
| size | { w, h } 像素 |
| terrain | 'plain' \| 'urban' \| 'desert' \| 'snow' \| 'forest' |
| captureZones | CaptureZone[] |
| spawnPoints | { team: 'A' \| 'B'; positions: Point[] }[] |

### 10.2 占领点状态机
```
[空置] ──进入──▶ [争夺中] ──单人停留 8s──▶ [占领中]
   ▲                  │                        │
   │                  │ 敌方进入                │ 持续 15s
   │                  ▼                        ▼
   │              [双方拉锯]               [已占领]
   └──────────────────────────────────────┘
                                        │ 敌方夺回
                                        ▼
                                   [重新争夺]
```

---

## 十一、AI 行为树（简化版）

### 11.1 敌方坦克 AI
```
[根节点]
  ├─ [发现敌人?] 
  │    ├─ 是 → [评估威胁] → [选择目标] → [瞄准开火]
  │    └─ 否 → [巡逻 / 占点]
  ├─ [被命中?]
  │    └─ [评估损伤] → [撤退 / 反击 / 修理]
  └─ [弹药耗尽?]
       └─ [返回补给]
```

---

## 十二、数据持久化

### 12.1 IndexedDB 表
| 表名 | 主键 | 存储内容 |
|------|------|---------|
| vehicles_owned | vehicleId | 已购买载具 |
| vehicles_researched | vehicleId | 已研发载具 |
| modifications | `{vehicleId, modId}` | 改装件解锁状态 |
| crew_skills | `{vehicleId, role}` | 乘员技能等级 |
| player_profile | 'main' | 玩家档案（SL/GE/RP） |
| battle_history | battleId | 战斗记录 |
| loadouts | loadoutId | 出击队列配置 |

---

## 十三、性能预算

| 指标 | 目标 |
|------|------|
| 帧率 | 60 FPS |
| 单帧计算 | < 12ms |
| 弹丸最大并发 | 200 |
| 同屏载具 | ≤ 32 |
| 命中检测频率 | 每帧 |
| AI 决策频率 | 每 4 帧 |
