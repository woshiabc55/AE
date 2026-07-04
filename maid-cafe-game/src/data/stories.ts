import type { StoryNode } from '@/types';

// 16 个剧情节点（4 位女仆 × 4 节）
export const STORIES: StoryNode[] = [
  // ===== 小樱 =====
  {
    id: 'sakura-1', maidId: 'sakura', affectionReq: 0, title: '初遇的樱花',
    background: 'day', speaker: '小樱', expression: 'smile',
    text: '店长，欢迎回来！今天樱花开得正好，我特意为您留了窗边的位置。请多多关照哦！',
    choices: [
      { text: '谢谢你，小樱。', affection: 5, next: 'sakura-2', reply: '嘿嘿，被店长夸奖了呢～今天也要一起加油！' },
      { text: '不用这么客气啦。', affection: 2, next: 'sakura-2', reply: '诶？可人家就是想对店长好嘛～' },
    ],
  },
  {
    id: 'sakura-2', maidId: 'sakura', affectionReq: 10, title: '午后的小憩',
    background: 'sunset', speaker: '小樱', expression: 'shy',
    text: '店长……那个，我做了新的便当，不嫌弃的话……一起吃吗？',
    choices: [
      { text: '当然！让我尝尝小樱的手艺。', affection: 8, next: 'sakura-3', reply: '太好了！嘿嘿，人家特意做了玉子烧哦～' },
      { text: '下次吧，现在有点忙。', affection: -2, next: 'sakura-3', reply: '是、是吗……那人家放冰箱里啦。' },
    ],
  },
  {
    id: 'sakura-3', maidId: 'sakura', affectionReq: 30, title: '雨天的伞',
    background: 'night', speaker: '小樱', expression: 'sad',
    text: '店长，雨下得好大……我、我没带伞，要怎么回家呢。',
    choices: [
      { text: '我送你回去吧。', affection: 12, next: 'sakura-4', reply: '真、真的吗？谢谢店长！好开心！' },
      { text: '叫出租车吧，我付钱。', affection: 4, next: 'sakura-4', reply: '店长真是温柔的人呢……' },
    ],
  },
  {
    id: 'sakura-4', maidId: 'sakura', affectionReq: 60, title: '永恒的樱花',
    background: 'festival', speaker: '小樱', expression: 'happy',
    text: '店长……这一年，谢谢您一直陪着我。从今以后，人家也想一直一直在您身边。',
    choices: [
      { text: '我也是，一直在一起吧。', affection: 20, ending: true, reply: '嗯！约定好了哦，店长。樱花飘落之时，永远。' },
    ],
  },
  // ===== 雪乃 =====
  {
    id: 'yuki-1', maidId: 'yuki', affectionReq: 0, title: '银发的沉默',
    background: 'day', speaker: '雪乃', expression: 'think',
    text: '……店长。今日的待客清单已经整理完毕，请过目。如果有不便之处，请直言。',
    choices: [
      { text: '辛苦了，雪乃。', affection: 5, next: 'yuki-2', reply: '……不辛苦。这是分内之事。……谢谢您的肯定。' },
      { text: '效率真高啊。', affection: 3, next: 'yuki-2', reply: '过奖。……我会继续维持这个标准。' },
    ],
  },
  {
    id: 'yuki-2', maidId: 'yuki', affectionReq: 10, title: '红茶的香气',
    background: 'sunset', speaker: '雪乃', expression: 'smile',
    text: '店长，这壶红茶是大吉岭春摘。我个人比较喜欢，所以……擅自为您也沏了一杯。',
    choices: [
      { text: '很好喝，谢谢雪乃。', affection: 8, next: 'yuki-3', reply: '……是吗。那真是太好了。……下次也为您准备。' },
      { text: '我不太喝红茶。', affection: -1, next: 'yuki-3', reply: '……明白了。下次会准备咖啡。' },
    ],
  },
  {
    id: 'yuki-3', maidId: 'yuki', affectionReq: 30, title: '雪夜的等候',
    background: 'night', speaker: '雪乃', expression: 'shy',
    text: '店长……我一直在等您。不是有特别的事……只是，想再和您待一会儿。',
    choices: [
      { text: '我也想陪雪乃多待一会。', affection: 12, next: 'yuki-4', reply: '……真是的，您总是这样。让我……无法保持冷静。' },
      { text: '今天已经很晚了呢。', affection: 2, next: 'yuki-4', reply: '……是。抱歉，打扰了。' },
    ],
  },
  {
    id: 'yuki-4', maidId: 'yuki', affectionReq: 60, title: '永不融化的雪',
    background: 'festival', speaker: '雪乃', expression: 'happy',
    text: '店长，我曾说自己是不会融化的人。但是……是您让这片雪，第一次有了温度。',
    choices: [
      { text: '那就请永远留在我身边。', affection: 20, ending: true, reply: '……嗯。这是雪的承诺。永不融化。' },
    ],
  },
  // ===== 桃华 =====
  {
    id: 'momo-1', maidId: 'momo', affectionReq: 0, title: '甜点师的傲气',
    background: 'day', speaker: '桃华', expression: 'think',
    text: '哼，店长你来啦。今天的限定甜点我已经做好了，可、可不是特意为你做的！只是……试做而已！',
    choices: [
      { text: '真的很美味，桃华真厉害。', affection: 6, next: 'momo-2', reply: '哼、哼，那当然了！能吃到本小姐的甜点，你应该感到荣幸！' },
      { text: '有点甜过头了。', affection: -3, next: 'momo-2', reply: '什……！下次一定让你心服口服！' },
    ],
  },
  {
    id: 'momo-2', maidId: 'momo', affectionReq: 10, title: '面粉与笑声',
    background: 'sunset', speaker: '桃华', expression: 'shy',
    text: '店长……那个，脸上沾了面粉啦。真是的，连这种事都做不好……笨蛋。',
    choices: [
      { text: '帮我擦掉好吗？', affection: 10, next: 'momo-3', reply: '哼，真拿你没办法……别动哦。（轻柔地擦）' },
      { text: '我自己来就好。', affection: 2, next: 'momo-3', reply: '是、是吗……好吧。' },
    ],
  },
  {
    id: 'momo-3', maidId: 'momo', affectionReq: 30, title: '深夜的烤箱',
    background: 'night', speaker: '桃华', expression: 'sad',
    text: '店长……其实我，一直对自己没自信。甜点真的有人喜欢吗？我……',
    choices: [
      { text: '我喜欢桃华的甜点，也喜欢桃华。', affection: 14, next: 'momo-4', reply: '呜……突、突然说这种话……笨蛋店长！（脸红）' },
      { text: '下次再努力试试就好。', affection: 4, next: 'momo-4', reply: '嗯……我会的。' },
    ],
  },
  {
    id: 'momo-4', maidId: 'momo', affectionReq: 60, title: '永远的甜点',
    background: 'festival', speaker: '桃华', expression: 'happy',
    text: '店长……这个，是我专门为你做的草莓蛋糕。上面写着「永远」。哼，不许笑！',
    choices: [
      { text: '我会一直吃桃华的甜点。', affection: 20, ending: true, reply: '哼……约定好了哦。永远、永远。' },
    ],
  },
  // ===== 铃音 =====
  {
    id: 'rin-1', maidId: 'rin', affectionReq: 0, title: '颤抖的自我介绍',
    background: 'day', speaker: '铃音', expression: 'shy',
    text: '初、初次见面……我是铃音。请、请多指教……我、我会努力的！',
    choices: [
      { text: '不用紧张，慢慢来。', affection: 7, next: 'rin-2', reply: '呜……店长好温柔……我会加油的！' },
      { text: '欢迎来到店里。', affection: 3, next: 'rin-2', reply: '是、是！请、请多关照！' },
    ],
  },
  {
    id: 'rin-2', maidId: 'rin', affectionReq: 10, title: '颤抖的点单',
    background: 'sunset', speaker: '铃音', expression: 'surprise',
    text: '那个……店长，我刚刚成功接待了 10 位客人……！一、一次都没有结巴哦！',
    choices: [
      { text: '铃音好棒！我为你骄傲。', affection: 10, next: 'rin-3', reply: '嘿嘿……被夸奖了，好开心……' },
      { text: '继续保持就好。', affection: 4, next: 'rin-3', reply: '是！我会继续努力的。' },
    ],
  },
  {
    id: 'rin-3', maidId: 'rin', affectionReq: 30, title: '铃铛的声音',
    background: 'night', speaker: '铃音', expression: 'think',
    text: '店长……这个铃铛，是妈妈给我的。每次紧张时，听它的声音就会平静下来……可以送给店长吗？',
    choices: [
      { text: '我会好好珍惜的。', affection: 14, next: 'rin-4', reply: '嗯……店长拿着的话，我、我就更勇敢了。' },
      { text: '这是你的宝贝，自己留着。', affection: 2, next: 'rin-4', reply: '是、是吗……那、那我会一直带着它。' },
    ],
  },
  {
    id: 'rin-4', maidId: 'rin', affectionReq: 60, title: '不颤抖的告白',
    background: 'festival', speaker: '铃音', expression: 'happy',
    text: '店长……以前我会结巴，但是……现在不会了。因为我喜欢店长。喜欢到……无法用颤抖来表达。',
    choices: [
      { text: '我也喜欢铃音。', affection: 20, ending: true, reply: '嗯……从今以后，铃音会一直陪伴您。不再颤抖。' },
    ],
  },
];

export function getStory(id: string): StoryNode | undefined {
  return STORIES.find(s => s.id === id);
}

export function getFirstStory(maidId: string): StoryNode | undefined {
  return STORIES.find(s => s.maidId === maidId);
}
