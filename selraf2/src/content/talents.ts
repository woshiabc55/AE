// 天赋树：每个职业独有天赋树，5 层 × 3 分支（战斗/生存/实用）
import type { TalentTree, OperatorClass, TalentNode, PlayerBonuses } from "@/types";

const emptyBonuses: PlayerBonuses = {
  maxHp: 0, maxArmor: 0, speed: 0, damageMult: 0, reloadSpeedMult: 0,
  spreadMult: 0, recoilMult: 0, ammoMult: 0, xpMult: 0, currencyMult: 0,
  critChance: 0, critMult: 0,
};

// 突击兵天赋树：偏向进攻
const assaultNodes: TalentNode[] = [
  // Tier 0 - 基础
  { id: "aslt_t0_combat", name: "强击", desc: "伤害 +5%", tier: 0, branch: "combat", bonuses: { ...emptyBonuses, damageMult: 0.05 }, prerequisites: [], cost: 1 },
  { id: "aslt_t0_survival", name: "强体", desc: "最大 HP +20", tier: 0, branch: "survival", bonuses: { ...emptyBonuses, maxHp: 20 }, prerequisites: [], cost: 1 },
  // Tier 1
  { id: "aslt_t1_combat", name: "速射", desc: "射速 +8%（伤害 +3%）", tier: 1, branch: "combat", bonuses: { ...emptyBonuses, damageMult: 0.03 }, prerequisites: ["aslt_t0_combat"], cost: 2 },
  { id: "aslt_t1_crit", name: "致命一击", desc: "暴击率 +10%", tier: 1, branch: "combat", bonuses: { ...emptyBonuses, critChance: 0.10 }, prerequisites: ["aslt_t0_combat"], cost: 2 },
  { id: "aslt_t1_armor", name: "强化护甲", desc: "最大护甲 +25", tier: 1, branch: "survival", bonuses: { ...emptyBonuses, maxArmor: 25 }, prerequisites: ["aslt_t0_survival"], cost: 2 },
  // Tier 2
  { id: "aslt_t2_rage", name: "狂暴", desc: "暴击伤害 +50%", tier: 2, branch: "combat", bonuses: { ...emptyBonuses, critMult: 0.50 }, prerequisites: ["aslt_t1_crit"], cost: 3 },
  { id: "aslt_t2_falldmg", name: "距离补偿", desc: "伤害衰减 -20%", tier: 2, branch: "combat", bonuses: { ...emptyBonuses, damageMult: 0.05 }, prerequisites: ["aslt_t1_combat"], cost: 3 },
  { id: "aslt_t2_speed", name: "敏捷", desc: "移动速度 +10%", tier: 2, branch: "utility", bonuses: { ...emptyBonuses, speed: 0.10 }, prerequisites: ["aslt_t1_armor"], cost: 3 },
  // Tier 3
  { id: "aslt_t3_momentum", name: "动量", desc: "移动中散布 -25%", tier: 3, branch: "combat", bonuses: { ...emptyBonuses, spreadMult: -0.25 }, prerequisites: ["aslt_t2_speed", "aslt_t2_falldmg"], cost: 4 },
  { id: "aslt_t3_adrenaline", name: "肾上腺素", desc: "击杀后 3 秒伤害 +15%", tier: 3, branch: "combat", bonuses: { ...emptyBonuses, damageMult: 0.05 }, prerequisites: ["aslt_t2_rage"], cost: 4 },
  // Tier 4 - 终极
  { id: "aslt_t4_berserker", name: "狂战士", desc: "HP < 30% 时伤害 +30%", tier: 4, branch: "combat", bonuses: { ...emptyBonuses, damageMult: 0.10, critChance: 0.10 }, prerequisites: ["aslt_t3_adrenaline", "aslt_t3_momentum"], cost: 5 },
];

// 侦察兵天赋树：偏向精准与隐蔽
const reconNodes: TalentNode[] = [
  { id: "rec_t0_precision", name: "精准", desc: "散布 -10%", tier: 0, branch: "combat", bonuses: { ...emptyBonuses, spreadMult: -0.10 }, prerequisites: [], cost: 1 },
  { id: "rec_t0_stealth", name: "潜行", desc: "移动速度 +5%", tier: 0, branch: "utility", bonuses: { ...emptyBonuses, speed: 0.05 }, prerequisites: [], cost: 1 },
  { id: "rec_t1_headshot", name: "爆头", desc: "爆头伤害 +25%", tier: 1, branch: "combat", bonuses: { ...emptyBonuses, critMult: 0.25 }, prerequisites: ["rec_t0_precision"], cost: 2 },
  { id: "rec_t1_recoil", name: "稳枪", desc: "后坐力 -15%", tier: 1, branch: "combat", bonuses: { ...emptyBonuses, recoilMult: -0.15 }, prerequisites: ["rec_t0_precision"], cost: 2 },
  { id: "rec_t1_silence", name: "静默", desc: "消音射击不触发警戒", tier: 1, branch: "utility", bonuses: { ...emptyBonuses }, prerequisites: ["rec_t0_stealth"], cost: 2 },
  { id: "rec_t2_critical", name: "致命精准", desc: "暴击率 +15%", tier: 2, branch: "combat", bonuses: { ...emptyBonuses, critChance: 0.15 }, prerequisites: ["rec_t1_headshot"], cost: 3 },
  { id: "rec_t2_marksman", desc: "神射手", name: "静止散布 -30%", tier: 2, branch: "combat", bonuses: { ...emptyBonuses, spreadMult: -0.20 }, prerequisites: ["rec_t1_recoil"], cost: 3 },
  { id: "rec_t3_silent_killer", name: "无声杀手", desc: "潜行击杀伤害 +50%", tier: 3, branch: "combat", bonuses: { ...emptyBonuses, damageMult: 0.10 }, prerequisites: ["rec_t2_critical", "rec_t1_silence"], cost: 4 },
  { id: "rec_t4_ghost", name: "幽灵", desc: "终极技能冷却 -30%", tier: 4, branch: "utility", bonuses: { ...emptyBonuses, speed: 0.10, critChance: 0.10 }, prerequisites: ["rec_t3_silent_killer"], cost: 5 },
];

// 支援兵天赋树：偏向压制与生存
const supportNodes: TalentNode[] = [
  { id: "sup_t0_ammo", name: "弹药专家", desc: "备弹 +30%", tier: 0, branch: "utility", bonuses: { ...emptyBonuses, ammoMult: 0.30 }, prerequisites: [], cost: 1 },
  { id: "sup_t0_armor", name: "重甲", desc: "最大护甲 +30", tier: 0, branch: "survival", bonuses: { ...emptyBonuses, maxArmor: 30 }, prerequisites: [], cost: 1 },
  { id: "sup_t1_suppress", name: "压制", desc: "后坐力 -10%，散布 -5%", tier: 1, branch: "combat", bonuses: { ...emptyBonuses, recoilMult: -0.10, spreadMult: -0.05 }, prerequisites: ["sup_t0_ammo"], cost: 2 },
  { id: "sup_t1_hp", name: "坚韧", desc: "最大 HP +40", tier: 1, branch: "survival", bonuses: { ...emptyBonuses, maxHp: 40 }, prerequisites: ["sup_t0_armor"], cost: 2 },
  { id: "sup_t2_reload", name: "速装", desc: "换弹速度 +25%", tier: 2, branch: "utility", bonuses: { ...emptyBonuses, reloadSpeedMult: 0.25 }, prerequisites: ["sup_t1_suppress"], cost: 3 },
  { id: "sup_t2_fortify", name: "堡垒", desc: "最大 HP +50，最大护甲 +30", tier: 2, branch: "survival", bonuses: { ...emptyBonuses, maxHp: 50, maxArmor: 30 }, prerequisites: ["sup_t1_hp"], cost: 3 },
  { id: "sup_t3_tank", name: "坦克", desc: "受到伤害 -10%", tier: 3, branch: "survival", bonuses: { ...emptyBonuses, maxHp: 30, maxArmor: 20 }, prerequisites: ["sup_t2_fortify"], cost: 4 },
  { id: "sup_t4_juggernaut", name: "重装巨像", desc: "最大 HP +80，移动中不减速", tier: 4, branch: "survival", bonuses: { ...emptyBonuses, maxHp: 80, maxArmor: 40, speed: 0.05 }, prerequisites: ["sup_t3_tank"], cost: 5 },
];

// 医疗兵天赋树：偏向恢复与辅助
const medicNodes: TalentNode[] = [
  { id: "med_t0_regen", name: "自愈", desc: "脱战恢复 +2/s", tier: 0, branch: "survival", bonuses: { ...emptyBonuses, maxHp: 10 }, prerequisites: [], cost: 1 },
  { id: "med_t0_speed", name: "迅捷", desc: "换弹速度 +15%", tier: 0, branch: "utility", bonuses: { ...emptyBonuses, reloadSpeedMult: 0.15 }, prerequisites: [], cost: 1 },
  { id: "med_t1_healboost", name: "强化治疗", desc: "治疗效果 +30%", tier: 1, branch: "survival", bonuses: { ...emptyBonuses, maxHp: 20 }, prerequisites: ["med_t0_regen"], cost: 2 },
  { id: "med_t1_aoe", name: "范围支援", desc: "技能范围 +50%", tier: 1, branch: "utility", bonuses: { ...emptyBonuses }, prerequisites: ["med_t0_speed"], cost: 2 },
  { id: "med_t2_saver", name: "救护", desc: "HP 低于 30% 时伤害减免", tier: 2, branch: "survival", bonuses: { ...emptyBonuses, maxHp: 40, maxArmor: 20 }, prerequisites: ["med_t1_healboost"], cost: 3 },
  { id: "med_t2_supporter", name: "后援", desc: "弹药 +20%，伤害 +5%", tier: 2, branch: "combat", bonuses: { ...emptyBonuses, ammoMult: 0.20, damageMult: 0.05 }, prerequisites: ["med_t1_aoe"], cost: 3 },
  { id: "med_t3_guardian", name: "守护者", desc: "终极技能冷却 -25%", tier: 3, branch: "utility", bonuses: { ...emptyBonuses, maxHp: 30 }, prerequisites: ["med_t2_supporter", "med_t2_saver"], cost: 4 },
  { id: "med_t4_saint", name: "圣者", desc: "全属性 +5%", tier: 4, branch: "survival", bonuses: { ...emptyBonuses, maxHp: 50, maxArmor: 30, damageMult: 0.05, speed: 0.05 }, prerequisites: ["med_t3_guardian"], cost: 5 },
];

// 工程兵天赋树：偏向部署与控制
const engineerNodes: TalentNode[] = [
  { id: "eng_t0_engineer", name: "工程师", desc: "可破坏物掉落 +30%", tier: 0, branch: "utility", bonuses: { ...emptyBonuses, currencyMult: 0.10 }, prerequisites: [], cost: 1 },
  { id: "eng_t0_cover", name: "掩体专家", desc: "掩体保护 +1 级", tier: 0, branch: "survival", bonuses: { ...emptyBonuses, maxArmor: 20 }, prerequisites: [], cost: 1 },
  { id: "eng_t1_turret", name: "炮塔强化", desc: "炮塔伤害 +30%", tier: 1, branch: "combat", bonuses: { ...emptyBonuses, damageMult: 0.05 }, prerequisites: ["eng_t0_engineer"], cost: 2 },
  { id: "eng_t1_shield", name: "护盾强化", desc: "护盾吸收 +50%", tier: 1, branch: "survival", bonuses: { ...emptyBonuses, maxArmor: 30, maxHp: 20 }, prerequisites: ["eng_t0_cover"], cost: 2 },
  { id: "eng_t2_emp", name: "EMP 强化", desc: "EMP 范围 +50%", tier: 2, branch: "combat", bonuses: { ...emptyBonuses, damageMult: 0.05 }, prerequisites: ["eng_t1_turret"], cost: 3 },
  { id: "eng_t2_fortifier", name: "筑垒者", desc: "最大 HP +50，护甲 +30", tier: 2, branch: "survival", bonuses: { ...emptyBonuses, maxHp: 50, maxArmor: 30 }, prerequisites: ["eng_t1_shield"], cost: 3 },
  { id: "eng_t3_saboteur", name: "破坏者", desc: "对机械敌人伤害 +30%", tier: 3, branch: "combat", bonuses: { ...emptyBonuses, damageMult: 0.10 }, prerequisites: ["eng_t2_emp"], cost: 4 },
  { id: "eng_t4_architect", name: "架构师", desc: "部署物持续时间 +50%", tier: 4, branch: "utility", bonuses: { ...emptyBonuses, maxHp: 40, maxArmor: 30, damageMult: 0.05 }, prerequisites: ["eng_t3_saboteur", "eng_t2_fortifier"], cost: 5 },
];

export const TALENT_TREES: Record<OperatorClass, TalentTree> = {
  assault: { id: "tree_assault", operatorId: "assault", nodes: assaultNodes },
  recon: { id: "tree_recon", operatorId: "recon", nodes: reconNodes },
  support: { id: "tree_support", operatorId: "support", nodes: supportNodes },
  medic: { id: "tree_medic", operatorId: "medic", nodes: medicNodes },
  engineer: { id: "tree_engineer", operatorId: "engineer", nodes: engineerNodes },
};

export function getTalentTree(op: OperatorClass): TalentTree {
  return TALENT_TREES[op];
}

// 根据已分配天赋节点计算总加成
export function computeBonuses(op: OperatorClass, allocations: Record<string, number>): PlayerBonuses {
  const tree = TALENT_TREES[op];
  const bonuses: PlayerBonuses = { ...emptyBonuses };
  for (const node of tree.nodes) {
    const allocated = allocations[node.id] ?? 0;
    if (allocated > 0) {
      for (const [key, val] of Object.entries(node.bonuses)) {
        const k = key as keyof PlayerBonuses;
        if (typeof val === "number") {
          (bonuses[k] as number) += val;
        }
      }
    }
  }
  return bonuses;
}
