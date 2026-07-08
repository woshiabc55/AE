import type { Post } from '@/types';

// 一小时前的毫秒
const H = 3600 * 1000;

export const SEED_POSTS: Post[] = [
  {
    id: 'seed-1', userId: 'seed-user-1', authorName: '林小满', authorAvatar: '#C5483F',
    language: 'ja', topic: '学习打卡', likes: 24, likedByMe: false, createdAt: Date.now() - 0.5 * H,
    content: '今天终于把五十音背下来了！あいうえお 顺背如流，下一步准备攻 N5 词汇。坚持真的有回报 ✨',
    comments: [
      { id: 'c1', userId: 'seed-user-2', authorName: '考拉君', content: '一起加油！我也在背片假名，比平假名难多了', createdAt: Date.now() - 0.3 * H },
      { id: 'c2', userId: 'seed-user-3', authorName: '柚子', content: '片假名多用就熟了，多看几部动漫里的人名', createdAt: Date.now() - 0.2 * H },
    ],
  },
  {
    id: 'seed-2', userId: 'seed-user-4', authorName: '陈思远', authorAvatar: '#2C4A7C',
    language: 'en', topic: '心得分享', likes: 41, likedByMe: false, createdAt: Date.now() - 2 * H,
    content: '分享一个学英语的小窍门：每天用英语写三句话的日记，哪怕很简单。坚持一个月，你会发现自己表达时的犹豫变少了，思维也更直接。',
    comments: [
      { id: 'c3', userId: 'seed-user-5', authorName: 'Mia', content: '这个方法我也试过，确实有效！', createdAt: Date.now() - 1.5 * H },
    ],
  },
  {
    id: 'seed-3', userId: 'seed-user-6', authorName: '金敏智', authorAvatar: '#3D5A80',
    language: 'ko', topic: '互助问答', likes: 18, likedByMe: false, createdAt: Date.now() - 5 * H,
    content: '请问 ㄹ 不规则动词变化有规律吗？听到 마시다 变 마셔요 的时候总是反应不过来，有没有同学整理过口诀？',
    comments: [
      { id: 'c4', userId: 'seed-user-7', authorName: '首尔在逃', content: 'ㄹ 遇到 ㄴ/ㅂ/ㅅ 时脱落，遇到 ㅅ/ㅂ 词干时 ㅅ/ㅂ 脱落保留 ㄹ', createdAt: Date.now() - 4 * H },
    ],
  },
  {
    id: 'seed-4', userId: 'seed-user-8', authorName: '苏念', authorAvatar: '#7FB069',
    language: 'general', topic: '学习打卡', likes: 33, likedByMe: false, createdAt: Date.now() - 8 * H,
    content: '打卡 Day 21！连续三周没有断更，连击徽章 get。多语种学习真的会上瘾，英语 B1 之后开始啃日语，大脑像被重新激活了一样。',
    comments: [],
  },
  {
    id: 'seed-5', userId: 'seed-user-9', authorName: '阿衡', authorAvatar: '#8E7CC3',
    language: 'en', topic: '心得分享', likes: 56, likedByMe: false, createdAt: Date.now() - 14 * H,
    content: '听力训练真的要每天做。刚开始听写只能抓几个词，两周后整句都能写出来了。平台的听写模块对答案对照设计得很贴心，错的地方一目了然。',
    comments: [
      { id: 'c5', userId: 'seed-user-10', authorName: 'Echo', content: '求问每天听多久？', createdAt: Date.now() - 12 * H },
      { id: 'c6', userId: 'seed-user-9', authorName: '阿衡', content: '15-20 分钟，贵在坚持不在时长', createdAt: Date.now() - 10 * H },
    ],
  },
];

export const TOPICS: { id: string; label: string; icon: string }[] = [
  { id: 'all', label: '全部', icon: 'LayoutGrid' },
  { id: '学习打卡', label: '学习打卡', icon: 'Flame' },
  { id: '心得分享', label: '心得分享', icon: 'Lightbulb' },
  { id: '互助问答', label: '互助问答', icon: 'HelpCircle' },
  { id: '资源推荐', label: '资源推荐', icon: 'Bookmark' },
];
