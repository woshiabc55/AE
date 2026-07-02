// 像素骑士 II：圣痕纪元 — NPC 与对话树数据
// 5 个 NPC，每个在出现的章节提供一段对话（3-5 节点线性推进，末节点带 1-3 选择）。
// 玩家在章节间的"营地"中与 NPC 对话推进剧情；选择给予奖励（治愈 / 圣痕晶 / buff / 专注）。
// NPC 列表：
//   mourn  遗言者·莫恩 — 神秘引路人，每章揭示圣痕真相碎片（ch1-6 全章）
//   gudu   铁匠·古铎   — 武器锻造师，每章给攻击向祝福（ch1-6 全章）
//   alice  圣女·艾莉丝 — 治愈与防御祝福（ch3-6）
//   vane   游商·维恩   — 圣痕晶商人，常有代价（ch2-6）
//   kane   堕落骑士·凯恩 — 宿敌挑衅，接受挑战给战斗 buff（ch4-6）
// 类型对齐本文件内导出的 DialogueReward / DialogueChoice / DialogueNode / NpcDialogue / NpcDef。

import type { StatKey } from "./types";

export type DialogueReward =
  | { kind: "heal" } // 满血
  | { kind: "shards"; amount: number } // 圣痕晶
  | {
      kind: "buff";
      stat: StatKey;
      value: number;
      duration: number;
      label: string;
    } // 临时 buff
  | { kind: "focus"; amount: number } // 回复专注
  | { kind: "none" };

export interface DialogueChoice {
  text: string; // 选项文字
  reply?: string; // NPC 回应
  reward?: DialogueReward; // 选择奖励
  next?: number; // 跳到该节点 index（可选，用于分支）
}

export interface DialogueNode {
  speaker: string; // 说话者名
  portrait: string; // 肖像 id（即 NPC id）
  text: string; // 台词
  choices?: DialogueChoice[]; // 选项（仅末节点或关键节点有）
}

export interface NpcDialogue {
  chapterId: number; // 哪一章的对话（1-6）
  nodes: DialogueNode[]; // 对话节点序列（线性推进，最后一个可能有 choices）
}

export interface NpcDef {
  id: string;
  name: string;
  title: string; // 称号
  portraitColor: string; // 主题色
  appearsFrom: number; // 从第几章出现（1-6）
  desc: string; // 简介
  dialogues: NpcDialogue[]; // 各章对话
}

export const NPCS: NpcDef[] = [
  // ===== 遗言者·莫恩：神秘引路人，主线叙事核心，每章揭示圣痕真相碎片 =====
  {
    id: "mourn",
    name: "莫恩",
    title: "遗言者",
    portraitColor: "#8a9bb8",
    appearsFrom: 1,
    desc: "灰袍引路人，立于每一处营地的阴影中。无人知其来处，只知他低语时，圣痕便会回应。",
    dialogues: [
      // —— 第 1 章 ——
      {
        chapterId: 1,
        nodes: [
          {
            speaker: "莫恩",
            portrait: "mourn",
            text: "你来了。我在这片墓地等了你三百年——或者更久。时间在此处走得格外缓慢。",
          },
          {
            speaker: "莫恩",
            portrait: "mourn",
            text: "掌心那道灼痕，是圣痕的第一印。它疼吗？疼就对了。神不该无痛登阶。",
          },
          {
            speaker: "莫恩",
            portrait: "mourn",
            text: "前方守墓的骸骨将军 Kael，握着第一枚圣痕晶。斩他，取晶，路才会为你而开。",
            choices: [
              {
                text: "圣痕究竟是什么？",
                reply:
                  "是诸神留下的伤。每一枚，都曾是神的死亡。你拾起它们，便是拾起神的遗骸。",
                reward: { kind: "focus", amount: 30 },
              },
              {
                text: "告辞，引路人。",
                reply: "去吧，骑士。莫回头——墓地之物最爱回头客。",
                reward: { kind: "none" },
              },
            ],
          },
        ],
      },
      // —— 第 2 章 ——
      {
        chapterId: 2,
        nodes: [
          {
            speaker: "莫恩",
            portrait: "mourn",
            text: "沼泽的腐气能锈蚀信念。你身上多了第二道纹，它在扭曲，像藤，像蛇。",
          },
          {
            speaker: "莫恩",
            portrait: "mourn",
            text: "巨魔 Bilefang 是这片沼泽溃烂成的脓核。它不算是敌人，更像是一个症状。",
          },
          {
            speaker: "莫恩",
            portrait: "mourn",
            text: "治标，还是治本？骑士总要选一个。",
            choices: [
              {
                text: "请告诉我更多。",
                reply:
                  "本在尽头，标在路上。你走得越深，圣痕便越像你自己的影子。",
                reward: { kind: "shards", amount: 5 },
              },
              {
                text: "我只想前行。",
                reply: "那就前行。但记得——影子会长的。",
                reward: { kind: "none" },
              },
            ],
          },
        ],
      },
      // —— 第 3 章 ——
      {
        chapterId: 3,
        nodes: [
          {
            speaker: "莫恩",
            portrait: "mourn",
            text: "霜誓者以血守誓千年。你以剑破之，是英雄，还是僭越？",
          },
          {
            speaker: "莫恩",
            portrait: "mourn",
            text: "Veyra 之誓，原本也是一道圣痕。碎了它，你便又近神一步。",
          },
          {
            speaker: "莫恩",
            portrait: "mourn",
            text: "第三纹在你掌心结成了冰。冷吗？神不该冷。可你，还冷着。",
            choices: [
              {
                text: "我会温暖自己。",
                reply: "用血，还是用信仰？两者都行，前者更快。",
                reward: {
                  kind: "buff",
                  stat: "focusRegen",
                  value: 0.2,
                  duration: 60,
                  label: "圣痕冥思",
                },
              },
              {
                text: "冷也无妨。",
                reply: "清醒的冷，胜过盲目的热。去吧，骑士。",
                reward: { kind: "none" },
              },
            ],
          },
        ],
      },
      // —— 第 4 章 ——
      {
        chapterId: 4,
        nodes: [
          {
            speaker: "莫恩",
            portrait: "mourn",
            text: "熔火是诸神的锻炉，亦是你圣痕的淬火。第四纹烧入骨髓时，我听见你的骨头发笑。",
          },
          {
            speaker: "莫恩",
            portrait: "mourn",
            text: "领主 Pyroth 不过是炉中一火。灭他，取晶，圣痕将更深。",
          },
          {
            speaker: "莫恩",
            portrait: "mourn",
            text: "之后是虚空。骑士，到了那里，“你”这个字会变得很可疑。",
            choices: [
              {
                text: "我害怕。",
                reply: "怕就对了。不怕的人，从未真正活过。这点勇气，赠你。",
                reward: {
                  kind: "buff",
                  stat: "maxHp",
                  value: 20,
                  duration: 90,
                  label: "惧之勇",
                },
              },
              {
                text: "我无所畏惧。",
                reply: "那就更该小心。无所惧者，最先被虚空吞噬。",
                reward: { kind: "none" },
              },
            ],
          },
        ],
      },
      // —— 第 5 章 ——
      {
        chapterId: 5,
        nodes: [
          {
            speaker: "莫恩",
            portrait: "mourn",
            text: "你站在裂隙之上。往下看——看到了吗？那不是深渊，是镜子。",
          },
          {
            speaker: "莫恩",
            portrait: "mourn",
            text: "影刃 Shade 是裂隙本身的意志。杀他，等于杀此地的一个念头。",
          },
          {
            speaker: "莫恩",
            portrait: "mourn",
            text: "第五纹已近乎透明。你还在吗，骑士？回答我。",
            choices: [
              {
                text: "我在。",
                reply: "好。“在”本身，此刻便是神迹。带上这份清醒。",
                reward: {
                  kind: "buff",
                  stat: "critRate",
                  value: 0.05,
                  duration: 120,
                  label: "清醒之印",
                },
              },
              {
                text: "我不确定。",
                reply: "诚实是骑士最后的盾。那就以不确定之身，继续走吧。",
                reward: { kind: "focus", amount: 50 },
              },
            ],
          },
        ],
      },
      // —— 第 6 章 ——
      {
        chapterId: 6,
        nodes: [
          {
            speaker: "莫恩",
            portrait: "mourn",
            text: "永夜之王 Morgrim，曾是第一代圣痕骑士。他铸成了神格，也被神格所铸。",
          },
          {
            speaker: "莫恩",
            portrait: "mourn",
            text: "王座上的他，便是你可能的终局。你仍要登阶吗？",
          },
          {
            speaker: "莫恩",
            portrait: "mourn",
            text: "去吧。无论你成神，还是成为下一个 Morgrim——我都已说完我的遗言。",
            choices: [
              {
                text: "为我祝福。",
                reply: "我的祝福轻如灰。但灰落火中，亦能腾起。去吧，最后的骑士。",
                reward: {
                  kind: "buff",
                  stat: "damage",
                  value: 0.15,
                  duration: 120,
                  label: "遗言之灰",
                },
              },
              {
                text: "无需。",
                reply: "也好。神不需祝福，只需决断。",
                reward: { kind: "none" },
              },
            ],
          },
        ],
      },
    ],
  },

  // ===== 铁匠·古铎：武器锻造师，每章给攻击向祝福 =====
  {
    id: "gudu",
    name: "古铎",
    title: "铁匠",
    portraitColor: "#c87850",
    appearsFrom: 1,
    desc: "红铜色胡须的老铁匠，背着移动锻炉走遍六境。他说铁会说话，他只是替它传话。",
    dialogues: [
      // —— 第 1 章 ——
      {
        chapterId: 1,
        nodes: [
          {
            speaker: "古铎",
            portrait: "gudu",
            text: "嚯，新骑士。剑钝得能切豆腐？给我看看。",
          },
          {
            speaker: "古铎",
            portrait: "gudu",
            text: "墓地出来的家伙总带着泥味。我先给你开个刃，磨出点血性。",
          },
          {
            speaker: "古铎",
            portrait: "gudu",
            text: "要花点心思锻造吗？",
            choices: [
              {
                text: "请淬火。",
                reply: "火候到了。这一淬，剑会记得血的滋味。",
                reward: {
                  kind: "buff",
                  stat: "damage",
                  value: 0.1,
                  duration: 90,
                  label: "淬火之锋",
                },
              },
              {
                text: "只是磨锋。",
                reply: "那就轻磨。下次记得带铁来。",
                reward: { kind: "none" },
              },
            ],
          },
        ],
      },
      // —— 第 2 章 ——
      {
        chapterId: 2,
        nodes: [
          {
            speaker: "古铎",
            portrait: "gudu",
            text: "沼泽那帮鬼东西皮糙肉厚。你那把剑，得加点狠。",
          },
          {
            speaker: "古铎",
            portrait: "gudu",
            text: "毒雾会蚀刃。我给你涂一层油，让铁咬得更深。",
          },
          {
            speaker: "古铎",
            portrait: "gudu",
            text: "选个法子？",
            choices: [
              {
                text: "涂毒油。",
                reply: "毒对毒。我这油能让剑出血更狠，小心别舔刀。",
                reward: {
                  kind: "buff",
                  stat: "critDamage",
                  value: 0.2,
                  duration: 90,
                  label: "蚀骨油",
                },
              },
              {
                text: "加重剑。",
                reply: "重剑无锋，大巧不工。一锤下去，骨头记得。",
                reward: {
                  kind: "buff",
                  stat: "knockback",
                  value: 60,
                  duration: 90,
                  label: "重铸之锤",
                },
              },
            ],
          },
        ],
      },
      // —— 第 3 章 ——
      {
        chapterId: 3,
        nodes: [
          {
            speaker: "古铎",
            portrait: "gudu",
            text: "寒霜要塞？那地儿冻铁。剑挥出去，脆得能断。",
          },
          {
            speaker: "古铎",
            portrait: "gudu",
            text: "我给你这把剑回个火，让它在冷里也不僵。",
          },
          {
            speaker: "古铎",
            portrait: "gudu",
            text: "怎么个回法？",
            choices: [
              {
                text: "以火克霜。",
                reply: "热血入刃。冷风再吹，它也是烫的。",
                reward: {
                  kind: "buff",
                  stat: "attackSpeed",
                  value: 0.12,
                  duration: 100,
                  label: "赤心回火",
                },
              },
              {
                text: "以韧克脆。",
                reply: "韧则不断。你这把剑，今日起能挨千刀。",
                reward: {
                  kind: "buff",
                  stat: "critRate",
                  value: 0.04,
                  duration: 100,
                  label: "韧钢之心",
                },
              },
            ],
          },
        ],
      },
      // —— 第 4 章 ——
      {
        chapterId: 4,
        nodes: [
          {
            speaker: "古铎",
            portrait: "gudu",
            text: "熔火深渊！那才是我老家的地界。铁在那儿会唱歌。",
          },
          {
            speaker: "古铎",
            portrait: "gudu",
            text: "Pyroth 的火能熔凡铁。你的剑，得借一点那火，才配往更深处去。",
          },
          {
            speaker: "古铎",
            portrait: "gudu",
            text: "借火，还是淬火？",
            choices: [
              {
                text: "借地火淬刃。",
                reply: "好胆！这一淬，剑身红得能照路。挥出去，连影都烧。",
                reward: {
                  kind: "buff",
                  stat: "damage",
                  value: 0.18,
                  duration: 110,
                  label: "熔火淬刃",
                },
              },
              {
                text: "借火养气。",
                reply: "稳。火养丹田，气出如龙。攻得稳，活得久。",
                reward: {
                  kind: "buff",
                  stat: "attackSpeed",
                  value: 0.15,
                  duration: 110,
                  label: "火气归元",
                },
              },
            ],
          },
        ],
      },
      // —— 第 5 章 ——
      {
        chapterId: 5,
        nodes: [
          {
            speaker: "古铎",
            portrait: "gudu",
            text: "虚空那地儿没铁。没铁，我就帮不上忙——除非，用你身上的圣痕。",
          },
          {
            speaker: "古铎",
            portrait: "gudu",
            text: "我拿一小撮圣痕粉，给你的剑镀层。它就能在虚无里也“存在”。",
          },
          {
            speaker: "古铎",
            portrait: "gudu",
            text: "舍得吗？",
            choices: [
              {
                text: "镀。",
                reply: "痛吗？痛。但你的剑从此能斩影。值。",
                reward: {
                  kind: "buff",
                  stat: "damage",
                  value: 0.2,
                  duration: 120,
                  label: "圣痕镀锋",
                },
              },
              {
                text: "不镀，给我碎铁。",
                reply: "碎铁也能用。撒出去，迷影子的眼。",
                reward: { kind: "shards", amount: 8 },
              },
            ],
          },
        ],
      },
      // —— 第 6 章 ——
      {
        chapterId: 6,
        nodes: [
          {
            speaker: "古铎",
            portrait: "gudu",
            text: "最后一炉了，骑士。这一炉，我替你烧了一辈子。",
          },
          {
            speaker: "古铎",
            portrait: "gudu",
            text: "Morgrim 的甲，凡铁破不开。你的剑，得铸成圣器。",
          },
          {
            speaker: "古铎",
            portrait: "gudu",
            text: "全押上？",
            choices: [
              {
                text: "倾我所有。",
                reply: "好！这才是我的主顾！这一锤下去，神也得让三分。",
                reward: {
                  kind: "buff",
                  stat: "damage",
                  value: 0.25,
                  duration: 150,
                  label: "终末之锻",
                },
              },
              {
                text: "留一线余地。",
                reply: "稳是稳。那便淬得韧些，让你挨过他的回手。",
                reward: {
                  kind: "buff",
                  stat: "lifesteal",
                  value: 0.08,
                  duration: 150,
                  label: "终末之韧",
                },
              },
            ],
          },
        ],
      },
    ],
  },

  // ===== 圣女·艾莉丝：从第 3 章出现，治愈与防御祝福 =====
  {
    id: "alice",
    name: "艾莉丝",
    title: "圣女",
    portraitColor: "#5fd0ff",
    appearsFrom: 3,
    desc: "霜誓要塞崩塌时唯一未堕落的圣女，圣光白袍，眼中常含未落的泪。她说光不是武器，是承诺。",
    dialogues: [
      // —— 第 3 章 ——
      {
        chapterId: 3,
        nodes: [
          {
            speaker: "艾莉丝",
            portrait: "alice",
            text: "骑士……你身上有圣痕的气息。我是艾莉丝，霜誓已破，圣光仍存。",
          },
          {
            speaker: "艾莉丝",
            portrait: "alice",
            text: "这一路你流了太多血。让我为你拂去一些。",
          },
          {
            speaker: "艾莉丝",
            portrait: "alice",
            text: "要我为你祈祷吗？",
            choices: [
              {
                text: "请治愈我。",
                reply: "圣光降于此身。愿你的伤口闭合如初雪止息。",
                reward: { kind: "heal" },
              },
              {
                text: "赐我护佑。",
                reply: "以光为甲。寒霜与利刃，将难以近你。",
                reward: {
                  kind: "buff",
                  stat: "armor",
                  value: 8,
                  duration: 120,
                  label: "圣光之甲",
                },
              },
            ],
          },
        ],
      },
      // —— 第 4 章 ——
      {
        chapterId: 4,
        nodes: [
          {
            speaker: "艾莉丝",
            portrait: "alice",
            text: "熔火之地，连祈祷都会燃烧。但你来了，骑士。",
          },
          {
            speaker: "艾莉丝",
            portrait: "alice",
            text: "我感到你身上的圣痕又深了。它在痛吗？让我分担一点。",
          },
          {
            speaker: "艾莉丝",
            portrait: "alice",
            text: "你要力量，还是安宁？",
            choices: [
              {
                text: "力量。",
                reply: "那么以圣光点燃你的刃。愿你斩裂烈焰。",
                reward: {
                  kind: "buff",
                  stat: "damage",
                  value: 0.12,
                  duration: 110,
                  label: "圣光附刃",
                },
              },
              {
                text: "安宁。",
                reply: "便赐你片刻安宁。专注归来，心绪澄明。",
                reward: { kind: "focus", amount: 60 },
              },
              {
                text: "护佑。",
                reply: "光的盾覆你身。火再烫，也烫不穿。",
                reward: {
                  kind: "buff",
                  stat: "maxHp",
                  value: 25,
                  duration: 120,
                  label: "圣光庇体",
                },
              },
            ],
          },
        ],
      },
      // —— 第 5 章 ——
      {
        chapterId: 5,
        nodes: [
          {
            speaker: "艾莉丝",
            portrait: "alice",
            text: "虚空没有光。但只要你信，我便能在此处点亮一寸。",
          },
          {
            speaker: "艾莉丝",
            portrait: "alice",
            text: "骑士，你的脸……我几乎认不出。圣痕在吞噬你吗？",
          },
          {
            speaker: "艾莉丝",
            portrait: "alice",
            text: "让我为你守住“你”。",
            choices: [
              {
                text: "请守住我。",
                reply: "以圣痕之名，锚定此身。虚空再深，也夺不走你。",
                reward: { kind: "heal" },
              },
              {
                text: "赐我清醒。",
                reply: "光入你眼，照破一切幻影。",
                reward: {
                  kind: "buff",
                  stat: "critRate",
                  value: 0.06,
                  duration: 120,
                  label: "破妄之光",
                },
              },
            ],
          },
        ],
      },
      // —— 第 6 章 ——
      {
        chapterId: 6,
        nodes: [
          {
            speaker: "艾莉丝",
            portrait: "alice",
            text: "永夜之前，我最后一次为你祈祷。之后，你便是独自的神。",
          },
          {
            speaker: "艾莉丝",
            portrait: "alice",
            text: "Morgrim 也曾是圣痕骑士。杀他时，请记得——他曾是你。",
          },
          {
            speaker: "艾莉丝",
            portrait: "alice",
            text: "最后的祝福，你要哪一种？",
            choices: [
              {
                text: "全力。",
                reply: "圣痕共鸣！愿你的剑，斩断永夜本身。",
                reward: {
                  kind: "buff",
                  stat: "damage",
                  value: 0.2,
                  duration: 150,
                  label: "圣痕共鸣",
                },
              },
              {
                text: "全愈。",
                reply: "光满此身。你将以无伤之躯，登临王座。",
                reward: { kind: "heal" },
              },
              {
                text: "不朽。",
                reply: "愿你不朽。只要圣痕在，你便不会真正倒下。",
                reward: {
                  kind: "buff",
                  stat: "lifesteal",
                  value: 0.1,
                  duration: 150,
                  label: "圣痕不朽",
                },
              },
            ],
          },
        ],
      },
    ],
  },

  // ===== 游商·维恩：神秘商人，圣痕晶或随机奖励，常有代价 =====
  {
    id: "vane",
    name: "维恩",
    title: "游商",
    portraitColor: "#3ddc84",
    appearsFrom: 2,
    desc: "墨绿斗篷的神秘商人，游走于六境之间。从不收金币，只收“一点什么”——有时是血，有时是记忆，有时是未来的可能。",
    dialogues: [
      // —— 第 2 章 ——
      {
        chapterId: 2,
        nodes: [
          {
            speaker: "维恩",
            portrait: "vane",
            text: "嘿，骑士。瞧瞧这沼泽，什么都能卖，什么都能买——只要你出得起价。",
          },
          {
            speaker: "维恩",
            portrait: "vane",
            text: "我有几枚圣痕晶，你想要？便宜，只要一点点代价。",
          },
          {
            speaker: "维恩",
            portrait: "vane",
            text: "成交？",
            choices: [
              {
                text: "买下。",
                reply: "爽快！不过代价嘛……你下次的伤口会深一寸。记得别赖账。",
                reward: { kind: "shards", amount: 10 },
              },
              {
                text: "太贵了。",
                reply: "嫌贵？那白送你一缕，权当结个缘。下次可没这好事。",
                reward: { kind: "shards", amount: 3 },
              },
            ],
          },
        ],
      },
      // —— 第 3 章 ——
      {
        chapterId: 3,
        nodes: [
          {
            speaker: "维恩",
            portrait: "vane",
            text: "霜原上的生意冷清。骑士，你是这几百年第一个活的主顾。",
          },
          {
            speaker: "维恩",
            portrait: "vane",
            text: "圣痕晶我有，还有点别的小玩意。代价？老规矩，一点点“你”。",
          },
          {
            speaker: "维恩",
            portrait: "vane",
            text: "怎么个交易法？",
            choices: [
              {
                text: "要晶。",
                reply: "好。拿去——别忘了，你每拿一颗，就离“人”远一步。",
                reward: { kind: "shards", amount: 12 },
              },
              {
                text: "要专注药。",
                reply: "这瓶能让你心神一清。代价是之后会更累。值不值？",
                reward: { kind: "focus", amount: 50 },
              },
              {
                text: "不买了。",
                reply: "也行。但记着——我一直在。最后你总会回来买的。",
                reward: { kind: "none" },
              },
            ],
          },
        ],
      },
      // —— 第 4 章 ——
      {
        chapterId: 4,
        nodes: [
          {
            speaker: "维恩",
            portrait: "vane",
            text: "熔火里做买卖，烫手。但你瞧，我还活着——这就是本事。",
          },
          {
            speaker: "维恩",
            portrait: "vane",
            text: "这儿的圣痕晶格外烫手，格外值钱。代价也格外重。",
          },
          {
            speaker: "维恩",
            portrait: "vane",
            text: "敢不敢？",
            choices: [
              {
                text: "要晶，不怕。",
                reply: "有种！拿去。这烫手的，回头会找你要利息。",
                reward: { kind: "shards", amount: 15 },
              },
              {
                text: "要条活路。",
                reply: "明智。这枚给你护身，不收你代价——这次算我请。",
                reward: {
                  kind: "buff",
                  stat: "armor",
                  value: 6,
                  duration: 100,
                  label: "墨绿护符",
                },
              },
            ],
          },
        ],
      },
      // —— 第 5 章 ——
      {
        chapterId: 5,
        nodes: [
          {
            speaker: "维恩",
            portrait: "vane",
            text: "虚空里没价，没量。我在这儿卖的不是货，是“可能”。",
          },
          {
            speaker: "维恩",
            portrait: "vane",
            text: "你想要圣痕晶？虚空这儿多。但每一颗，都黏着一个未生的你。",
          },
          {
            speaker: "维恩",
            portrait: "vane",
            text: "拿不拿？",
            choices: [
              {
                text: "拿。",
                reply: "勇敢，或愚蠢——这俩在虚空里没区别。拿去，连同那个“你”。",
                reward: { kind: "shards", amount: 18 },
              },
              {
                text: "给我清心。",
                reply: "这枚能让你短暂地“只成为你”。在虚空里，这比金子贵。",
                reward: {
                  kind: "buff",
                  stat: "focusRegen",
                  value: 0.25,
                  duration: 110,
                  label: "独我之印",
                },
              },
            ],
          },
        ],
      },
      // —— 第 6 章 ——
      {
        chapterId: 6,
        nodes: [
          {
            speaker: "维恩",
            portrait: "vane",
            text: "最后一桩买卖了，骑士。王座之前，我可不会讲价。",
          },
          {
            speaker: "维恩",
            portrait: "vane",
            text: "我攒了一辈子的圣痕晶，全给你。代价？等你成神了，记得我的名字。",
          },
          {
            speaker: "维恩",
            portrait: "vane",
            text: "成交？",
            choices: [
              {
                text: "成交。",
                reply:
                  "痛快！记住——维恩，游商维恩。你成神后，给我立个小神位就成。",
                reward: { kind: "shards", amount: 25 },
              },
              {
                text: "我只要力量。",
                reply: "力量？给。但这是我最后的货，用完就没。",
                reward: {
                  kind: "buff",
                  stat: "damage",
                  value: 0.15,
                  duration: 150,
                  label: "末商之赠",
                },
              },
              {
                text: "我不要。",
                reply:
                  "……头一回有人拒绝。也罢，那这枚护身符白送你，算是谢你不杀之恩。",
                reward: { kind: "heal" },
              },
            ],
          },
        ],
      },
    ],
  },

  // ===== 堕落骑士·凯恩：宿敌，第 4 章出现挑衅，接受挑战给战斗 buff =====
  {
    id: "kane",
    name: "凯恩",
    title: "堕落骑士",
    portraitColor: "#c01828",
    appearsFrom: 4,
    desc: "暗血色的堕落骑士，曾持第三枚圣痕。圣痕未能铸他成神，反将他铸成此物。他与骑士的每一次相遇，都是一场未竟的决斗与低语。",
    dialogues: [
      // —— 第 4 章 ——
      {
        chapterId: 4,
        nodes: [
          {
            speaker: "凯恩",
            portrait: "kane",
            text: "哟，圣痕骑士。听说你也想成神？可笑。我曾是第三枚圣痕的持有者。",
          },
          {
            speaker: "凯恩",
            portrait: "kane",
            text: "看看我——这就是圣痕的终点。你还要往前？那就从我尸体上踏过去……不，你还不够格。",
          },
          {
            speaker: "凯恩",
            portrait: "kane",
            text: "来啊，证明你配！",
            choices: [
              {
                text: "接受挑战。",
                reply: "哈！有点意思。来吧，让我看看你的血是不是也是热的。赢了，我教你一招。",
                reward: {
                  kind: "buff",
                  stat: "damage",
                  value: 0.15,
                  duration: 120,
                  label: "血战之志",
                },
              },
              {
                text: "我无意与你为敌。",
                reply: "懦夫。那就带着你的怯懦去死吧。不过……你的眼神还算清，留个念想给你。",
                reward: {
                  kind: "buff",
                  stat: "critRate",
                  value: 0.03,
                  duration: 100,
                  label: "轻蔑之眼",
                },
              },
            ],
          },
        ],
      },
      // —— 第 5 章 ——
      {
        chapterId: 5,
        nodes: [
          {
            speaker: "凯恩",
            portrait: "kane",
            text: "又见面了。你的圣痕又深了，可你的眼神却更空了。",
          },
          {
            speaker: "凯恩",
            portrait: "kane",
            text: "虚空最擅长的就是把人掏空。你已经半只脚踏进我的路了。",
          },
          {
            speaker: "凯恩",
            portrait: "kane",
            text: "来，再战一场。赢了，我把剩下的本事都给你——连同我的悔恨。",
            choices: [
              {
                text: "战。",
                reply: "好！这才是骑士该有的回答。来吧——让我看看，你是否值得走上那条路。",
                reward: {
                  kind: "buff",
                  stat: "critDamage",
                  value: 0.25,
                  duration: 120,
                  label: "宿敌之血",
                },
              },
              {
                text: "告诉我你的故事。",
                reply:
                  "……我也曾是骑士，也信过圣痕。它没救我，只把我铸成此物。小心点，孩子。这枚伤痕，给你作警醒。",
                reward: {
                  kind: "buff",
                  stat: "maxHp",
                  value: 30,
                  duration: 110,
                  label: "前车之鉴",
                },
              },
            ],
          },
        ],
      },
      // —— 第 6 章 ——
      {
        chapterId: 6,
        nodes: [
          {
            speaker: "凯恩",
            portrait: "kane",
            text: "最后一面了。骑士，我查了查——Morgrim，是我的祖师。",
          },
          {
            speaker: "凯恩",
            portrait: "kane",
            text: "你若杀他，我便认你。你若成神，记得——堕落如我，也曾是人。",
          },
          {
            speaker: "凯恩",
            portrait: "kane",
            text: "最后的恩怨，怎么算？",
            choices: [
              {
                text: "战，敬你一杯。",
                reply: "哈哈！敬你一杯血！这是我堕落前最后一招——赠你，望你斩开永夜。",
                reward: {
                  kind: "buff",
                  stat: "damage",
                  value: 0.22,
                  duration: 150,
                  label: "堕落者之礼",
                },
              },
              {
                text: "我记住你了。",
                reply:
                  "……够了。这话比刀更重。带上我的恨意，去斩他——这是我最后能给你的东西。",
                reward: {
                  kind: "buff",
                  stat: "lifesteal",
                  value: 0.12,
                  duration: 150,
                  label: "末骑之恨",
                },
              },
              {
                text: "无需。",
                reply: "哼。也罢。那便各走各路。但愿你成神后，还记得“人”是什么滋味。",
                reward: { kind: "none" },
              },
            ],
          },
        ],
      },
    ],
  },
];

export const TOTAL_NPCS = NPCS.length;
