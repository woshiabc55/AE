// 剧情/对话：第二代主线剧情对话与旁白
import type { NarrativeBeat, DialogueLine } from "@/types";

const mkLine = (speaker: string, text: string, trigger: DialogueLine["trigger"]): DialogueLine => ({
  speaker, text, trigger,
});

export const NARRATIVE: NarrativeBeat[] = [
  // ============ 第 1 章 ============
  {
    id: "narr_ch1_start",
    chapterId: "ch1_protocol",
    narration: "残响事件爆发 72 小时后，世界已面目全非。 protocol 军截获异端军在废弃设施挖掘虚空能量的情报...",
    dialogue: [
      mkLine("指挥官", "突击兵，你的小队已抵达设施外围。情报显示凯恩就在里面。", { type: "missionStart" }),
      mkLine("突击兵", "明白。建议保持静默，避免惊动守卫。", { type: "missionStart" }),
      mkLine("指挥官", "同意。一旦警戒度满，他们会销毁所有证据。潜行优先。", { type: "missionStart" }),
    ],
    trigger: { type: "chapterStart" },
  },
  {
    id: "narr_ch1_alert",
    chapterId: "ch1_protocol",
    narration: "警报响起——你被发现了！",
    dialogue: [
      mkLine("指挥官", "暴露了！放弃潜行，强攻！", { type: "alert", targetId: "alert" }),
      mkLine("突击兵", "收到，切换交战模式。", { type: "alert", targetId: "alert" }),
    ],
    trigger: { type: "alert" },
  },
  {
    id: "narr_ch1_boss",
    chapterId: "ch1_protocol",
    narration: "凯恩从阴影中走出，他的眼中燃烧着虚空的光芒。",
    dialogue: [
      mkLine("典狱长 · 凯恩", "协议军的走狗... 你们来得正好。", { type: "missionStart" }),
      mkLine("典狱长 · 凯恩", "虚空的力量将重塑这个世界，而你们将成为燃料。", { type: "missionStart" }),
      mkLine("突击兵", "你的疯狂到此为止，凯恩。", { type: "missionStart" }),
    ],
    trigger: { type: "chapterEnd" },
  },
  {
    id: "narr_ch1_end",
    chapterId: "ch1_protocol",
    narration: "凯恩倒下了。但在他咽气前，他露出了诡异的微笑。",
    dialogue: [
      mkLine("典狱长 · 凯恩", "你以为...这是结束？塞壬...她已经...开始仪式了...", { type: "missionEnd" }),
      mkLine("指挥官", "塞壬？莉莉丝？那个叛逃的协议军研究员？", { type: "missionEnd" }),
      mkLine("突击兵", "来不及多想了。立即前往城区。", { type: "missionEnd" }),
    ],
    trigger: { type: "chapterEnd" },
  },
  // ============ 第 2 章 ============
  {
    id: "narr_ch2_start",
    chapterId: "ch2_whisper",
    narration: "城区废墟中，异端军正在进行大规模召唤仪式。莉莉丝的虚空低语回荡在每一栋断壁残垣之间。",
    dialogue: [
      mkLine("指挥官", "城区情况比预想更糟。异端军兵力是情报的两倍。", { type: "missionStart" }),
      mkLine("侦察兵", "我还看到被困的平民。我们不能丢下他们。", { type: "missionStart" }),
      mkLine("指挥官", "同意。先解救平民，再找莉莉丝。", { type: "missionStart" }),
    ],
    trigger: { type: "chapterStart" },
  },
  {
    id: "narr_ch2_civ",
    chapterId: "ch2_whisper",
    narration: "废墟深处传来求救声——幸存者还在。",
    dialogue: [
      mkLine("平民", "请...请救救我们！那些怪物...它们会回来的！", { type: "proximity", targetId: "civilian" }),
      mkLine("支援兵", "别怕，跟着我们走。我们会保护你。", { type: "proximity", targetId: "civilian" }),
    ],
    trigger: { type: "objective", value: "ch2_m2_o1" },
  },
  {
    id: "narr_ch2_boss",
    chapterId: "ch2_whisper",
    narration: "莉莉丝悬浮在虚空裂隙之上，她的身躯已被虚空扭曲。",
    dialogue: [
      mkLine("塞壬 · 莉莉丝", "愚蠢的协议军... 你们阻止不了命运的降临。", { type: "missionStart" }),
      mkLine("塞壬 · 莉莉丝", "听——虚空之主已经在低语。祂即将降临。", { type: "missionStart" }),
      mkLine("突击兵", "曾经的研究员，如今沦为虚空的傀儡。结束这一切。", { type: "missionStart" }),
    ],
    trigger: { type: "chapterEnd" },
  },
  {
    id: "narr_ch2_end",
    chapterId: "ch2_whisper",
    narration: "莉莉丝陨落，但她开启的裂隙已无法完全闭合。",
    dialogue: [
      mkLine("塞壬 · 莉莉丝", "太迟了... 核心已经...激活... 在地底深处...", { type: "missionEnd" }),
      mkLine("指挥官", "地下掩体！那是最后的阵地。全员集结！", { type: "missionEnd" }),
    ],
    trigger: { type: "chapterEnd" },
  },
  // ============ 第 3 章 ============
  {
    id: "narr_ch3_start",
    chapterId: "ch3_finale",
    narration: "地下掩体的尽头，虚空裂隙撕裂了现实。扭曲的能量在空气中跳动。",
    dialogue: [
      mkLine("指挥官", "这是最后一步了。进入裂隙，封印它。", { type: "missionStart" }),
      mkLine("医疗兵", "辐射读数爆表... 暴露时间有限。", { type: "missionStart" }),
      mkLine("工程兵", "祭坛必须全部破坏，否则裂隙不会闭合。", { type: "missionStart" }),
    ],
    trigger: { type: "chapterStart" },
  },
  {
    id: "narr_ch3_defend",
    chapterId: "ch3_finale",
    narration: "虚空生物潮水般涌来。坚守阵地，等待裂隙核心暴露。",
    dialogue: [
      mkLine("支援兵", "它们源源不断！我们要撑多久？", { type: "alert" }),
      mkLine("指挥官", "五分钟！核心就会暴露。坚持住！", { type: "alert" }),
    ],
    trigger: { type: "objective", value: "ch3_m2_o1" },
  },
  {
    id: "narr_ch3_boss",
    chapterId: "ch3_finale",
    narration: "虚空之主从裂隙中浮现——一团不可名状的扭曲存在。",
    dialogue: [
      mkLine("虚空之主", "蝼蚁...你们竟敢挑战深渊本身...", { type: "missionStart" }),
      mkLine("虚空之主", "残响只是开始...你们的世界终将被吞噬...", { type: "missionStart" }),
      mkLine("突击兵", "今天，吞噬到此为止。为了所有被你夺走的一切！", { type: "missionStart" }),
    ],
    trigger: { type: "chapterEnd" },
  },
  {
    id: "narr_ch3_end",
    chapterId: "ch3_finale",
    narration: "虚空之主崩解。裂隙在最后一声轰鸣中闭合。世界，重归寂静。",
    dialogue: [
      mkLine("指挥官", "裂隙闭合了。我们...成功了。", { type: "missionEnd" }),
      mkLine("突击兵", "代价太大了。但至少，明天还能到来。", { type: "missionEnd" }),
      mkLine("指挥官", "协议军记录：残响事件，结束。全员，回家。", { type: "missionEnd" }),
    ],
    trigger: { type: "chapterEnd" },
  },
];

export function getNarrativeForChapter(chapterId: string): NarrativeBeat[] {
  return NARRATIVE.filter((n) => n.chapterId === chapterId);
}

export function getNarrativeByTrigger(chapterId: string, triggerType: string, value?: string | number): NarrativeBeat | undefined {
  return NARRATIVE.find((n) => {
    if (n.chapterId !== chapterId) return false;
    if (n.trigger.type !== triggerType) return false;
    if (value !== undefined && n.trigger.value !== value) return false;
    return true;
  });
}
