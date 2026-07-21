# 弹道物理与战斗逻辑（Ballistics & Combat Physics）

> 定义弹丸运动学、装甲穿透、命中检测与飞机飞行物理。

## 1. 弹丸运动学（Projectile Kinematics）

### 1.1 状态向量

```typescript
interface Projectile {
  position: Vec3;       // 位置 m
  velocity: Vec3;        // 速度 m/s
  mass: number;          // 质量 kg
  caliber: number;       // 口径 mm
  type: AmmoType;        // 弹种
  penetration: number;   // 当前穿深 mm（动能弹随距离衰减）
  airDrag: number;       // 空气阻力系数
  gravity: number;       // 重力加速度（默认 9.81）
}
```

### 1.2 每帧更新（积分）

```typescript
// dt 为时间步长（秒）
velocity.y -= gravity * dt;                  // 重力
velocity.scale(1 - airDrag * dt);             // 空气阻力
position.add(velocity.clone().multiply(dt));  // 位置积分

// 动能弹穿深衰减
const speed = velocity.length();
const speedRatio = speed / muzzleSpeed;
penetration = basePenetration * Math.pow(speedRatio, 1.4);
```

### 1.3 弹道表（散布）

| 距离 | 散布半径 |
|------|---------|
| 100m | 0.1m |
| 500m | 0.5m |
| 1000m | 1.2m |
| 2000m | 3.0m |

## 2. 装甲穿透算法

### 2.1 等效装甲计算

```typescript
const hitAngle = angleBetween(-rayDir, faceNormal); // 入射角
const losThickness = armorThickness / Math.cos(hitAngle);
```

### 2.2 跳弹判定

```typescript
const ricochetAngle = {
  AP: 70, APC: 70, APCBC: 70,
  APCR: 65, APDS: 60,
  HEAT: 90, // 不跳
  HE: 90,
};
if (hitAngle > ricochetAngle[type]) {
  // 跳弹：弹丸偏转 30-60°，造成轻伤
  return Ricochet;
}
```

### 2.3 穿透判定

```typescript
if (penetration > losThickness) {
  // 穿透！进入车体内部
  const overmatch = penetration - losThickness;
  return { penetrated: true, residualKE: overmatch };
}
```

### 2.4 过穿判定（Overmatch）

若 `caliber > 1.3 * armorThickness` 且 `hitAngle < 70°` → 强制穿透（无视角度）。

## 3. 命中检测（Hit Detection）

### 3.1 装甲板模型

每个载具由若干装甲面（ArmorFace）组成：
- 每面：多边形顶点、法向量、厚度、倾角
- 射线 vs 多边形求交

```typescript
interface ArmorFace {
  vertices: Vec2[];      // 局部坐标多边形
  normal: Vec3;          // 法向量
  thickness: number;     // mm
  isInternal: boolean;   // 是否内部模块
  module?: ModuleId;     // 关联模块
}
```

### 3.2 模块命中

穿透后沿弹丸方向继续射线检测：
- 依次检测内部模块（弹药架、引擎、乘员舱）
- 每命中一模块，扣除模块HP，触发后效
- 弹丸每命中一次，剩余动能衰减 30%

## 4. 飞机飞行物理（Flight Model）

### 4.1 简化飞行模型（游戏化）

```typescript
interface AircraftPhysics {
  position: Vec3;
  velocity: Vec3;          // 速度向量
  thrust: number;          // 发动机推力（油门）
  lift: number;            // 升力系数
  drag: number;            // 阻力系数
  mass: number;
  pitchRate: number;       // 俯仰速率 °/s
  rollRate: number;        // 滚转速率 °/s
  yawRate: number;         // 偏航速率 °/s
}
```

### 4.2 每帧更新

```typescript
// 推力沿机头方向
const forward = aircraft.heading();
velocity.add(forward.multiply(thrust * dt));

// 升力垂直于速度方向，大小正比于速度平方
const lift = aircraft.lift * velocity.lengthSq();
velocity.add(up.multiply(lift * dt));

// 阻力反向
velocity.add(velocity.clone().normalize().multiply(-drag * velocity.lengthSq() * dt));

// 重力
velocity.y -= gravity * dt;

// 角速度更新姿态
aircraft.pitch += controls.pitch * pitchRate * dt;
aircraft.roll += controls.roll * rollRate * dt;
aircraft.yaw += controls.yaw * yawRate * dt;

// 位置积分
position.add(velocity.clone().multiply(dt));
```

### 4.3 失速（Stall）

当速度 < 失速速度（约 120 km/h）：
- 升力急剧下降
- 飞机进入螺旋，需俯冲恢复

## 5. 武器系统

### 5.1 坦克炮

| 属性 | 含义 |
|------|------|
| 装填时间 | 上一发开火到下一发可开火 |
| 炮塔转速 | °/s |
| 俯仰角 | 上 -8° / 下 -15° 典型 |
| 散布 | 随距离增大 |
| 弹种切换 | 切换耗时 3-5s |

### 5.2 机枪/航炮

- 射速 RPM（发/分钟）
- 弹链过热：连射 N 秒后无法射击 M 秒
- 高爆弹（HE）对软目标有效
- 穿甲燃烧弹（API）对载具后效好

### 5.3 炸弹

| 类型 | 质量 | 爆炸半径 | 穿甲能力 |
|------|------|---------|---------|
| 50kg | 50 | 8m | 无 |
| 250kg | 250 | 18m | 弱 |
| 500kg | 500 | 28m | 中 |
| 1000lb | 454 | 26m | 中 |

## 6. 视野与侦察

| 状态 | 视野半径 |
|------|---------|
| 车长镜（无瞄准） | 600m |
| 炮手瞄准镜（低倍） | 800m |
| 炮手瞄准镜（高倍） | 1500m |
| 第三人称 | 1000m（受地形遮挡） |
| 飞机座舱 | 全方位，距离有限 |

## 7. AI 行为框架

### 7.1 坦克 AI

| 状态 | 行为 |
|------|------|
| 巡逻 | 沿路径移动，搜索敌人 |
| 接敌 | 转向目标，调整距离到最佳穿深范围 |
| 瞄准 | 炮塔对准目标弱点 |
| 开火 | 装填完成即射击 |
| 闪避 | 受击后释放烟雾、倒车 |
| 撤退 | HP < 30% 时反向撤退 |

### 7.2 飞机 AI

| 状态 | 行为 |
|------|------|
| 巡逻 | 在指定高度盘旋 |
| 拦截 | 朝敌机方向爬升 |
| 狗斗 | 进入转向战（能量战/转向战分支） |
| B&Z | 高度优势俯冲攻击后拉起 |
| 轰炸 | 飞至目标上空投弹 |

## 8. 战斗结果与奖励

| 行为 | 经验值 |
|------|--------|
| 击毁敌方载具 | +500 |
| 助攻 | +100 |
| 占领据点 | +200 |
| 命中 | +10 |
| 模块击伤 | +20 |

## 9. 单位转换常量

```typescript
const PHYSICS = {
  GRAVITY: 9.81,           // m/s²
  AIR_DENSITY: 1.225,      // kg/m³
  KMH_TO_MS: 0.27778,
  MM_TO_M: 0.001,
  DEG_TO_RAD: Math.PI / 180,
  RAD_TO_DEG: 180 / Math.PI,
};
```
