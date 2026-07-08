import type { Course, LearnItem, Lesson, LanguageCode, CEFRLevel } from '@/types';

// 题目项构造器
function item(
  id: string,
  prompt: string,
  answer: string,
  translation: string,
  opts: string[] | undefined,
  audio?: string,
  explanation?: string,
): LearnItem {
  return { id, prompt, answer, translation, options: opts, audio, explanation };
}

const COVERS: Record<LanguageCode, string> = {
  en: 'linear-gradient(135deg, #2C4A7C 0%, #3D5F94 55%, #50719A 100%)',
  ja: 'linear-gradient(135deg, #A53A32 0%, #C5483F 55%, #D5635A 100%)',
  ko: 'linear-gradient(135deg, #2E4664 0%, #3D5A80 55%, #50719A 100%)',
};

function buildLessons(courseId: string, lang: LanguageCode, data: {
  vocab: LearnItem[];
  grammar: LearnItem[];
  speaking: LearnItem[];
  listening: LearnItem[];
}): Lesson[] {
  return [
    {
      id: `${courseId}-l1`, courseId, order: 1, type: 'vocabulary',
      title: '核心词汇', description: '掌握本课主题的高频词汇与拼写',
      items: data.vocab,
    },
    {
      id: `${courseId}-l2`, courseId, order: 2, type: 'grammar',
      title: '语法要点', description: '通过选择与填空巩固语法结构',
      items: data.grammar,
    },
    {
      id: `${courseId}-l3`, courseId, order: 3, type: 'speaking',
      title: '口语跟读', description: '跟读标准句式并获取发音评分',
      items: data.speaking,
    },
    {
      id: `${courseId}-l4`, courseId, order: 4, type: 'listening',
      title: '听力训练', description: '听写关键句并对照原文',
      items: data.listening,
    },
  ];
}

// ============ 英语 ============
const enA1: Course = {
  id: 'en-a1', language: 'en', level: 'A1', cover: COVERS.en, estimatedHours: 18,
  title: '英语入门 · Hello World',
  subtitle: '零基础起步，建立英语学习的第一块基石',
  description: '从字母、问候、数字到基本自我介绍，构建最基础的英语交流能力。',
  audience: '零基础学员、久未接触英语想重新入门者',
  goal: '能用英语完成简单的问候、自我介绍与数字表达',
  lessons: buildLessons('en-a1', 'en', {
    vocab: [
      item('en-a1-v1', '苹果', 'apple', '苹果', ['apple', 'banana', 'orange', 'grape'], 'apple', '水果类基础词汇'),
      item('en-a1-v2', '你好', 'hello', '你好', ['hello', 'hi', 'hey', 'howdy'], 'hello', '最常用的问候语'),
      item('en-a1-v3', '老师', 'teacher', '老师', ['teacher', 'student', 'doctor', 'worker'], 'teacher', '职业词汇入门'),
      item('en-a1-v4', '水', 'water', '水', ['water', 'juice', 'milk', 'tea'], 'water', '饮品词汇'),
      item('en-a1-v5', '书', 'book', '书', ['book', 'pen', 'desk', 'chair'], 'book', '学习用品'),
    ],
    grammar: [
      item('en-a1-g1', 'I ___ a student.', 'am', '我是一名学生。', ['am', 'is', 'are', 'be'], undefined, 'be 动词第一人称用 am'),
      item('en-a1-g2', 'She ___ from Japan.', 'is', '她来自日本。', ['am', 'is', 'are', 'be'], undefined, '第三人称单数用 is'),
      item('en-a1-g3', 'They ___ my friends.', 'are', '他们是我的朋友。', ['am', 'is', 'are', 'be'], undefined, '复数人称用 are'),
      item('en-a1-g4', '___ you a teacher?', 'Are', '你是老师吗？', ['Am', 'Is', 'Are', 'Do'], undefined, '疑问句 be 动词提前'),
    ],
    speaking: [
      item('en-a1-s1', '跟读', 'Hello, how are you?', '你好，你怎么样？', undefined, 'Hello, how are you?', '基础问候完整句'),
      item('en-a1-s2', '跟读', 'My name is Anna.', '我的名字是 Anna。', undefined, 'My name is Anna.', '自我介绍句式'),
      item('en-a1-s3', '跟读', 'Nice to meet you.', '很高兴认识你。', undefined, 'Nice to meet you.', '礼貌用语'),
      item('en-a1-s4', '跟读', 'I am from China.', '我来自中国。', undefined, 'I am from China.', '介绍籍贯'),
    ],
    listening: [
      item('en-a1-l1', '听写', 'Good morning.', '早上好。', undefined, 'Good morning.', '早晨问候'),
      item('en-a1-l2', '听写', 'What is your name?', '你叫什么名字？', undefined, 'What is your name?', '询问姓名'),
      item('en-a1-l3', '听写', 'I am twenty years old.', '我二十岁了。', undefined, 'I am twenty years old.', '年龄表达'),
      item('en-a1-l4', '听写', 'Thank you very much.', '非常感谢。', undefined, 'Thank you very much.', '致谢表达'),
    ],
  }),
};

const enA2: Course = {
  id: 'en-a2', language: 'en', level: 'A2', cover: COVERS.en, estimatedHours: 22,
  title: '英语初级 · Daily Life',
  subtitle: '日常生活场景下的实用表达',
  description: '围绕购物、餐饮、出行等日常场景，掌握一般现在时与过去时的基础运用。',
  audience: '已掌握 A1 基础，希望应对日常场景的学习者',
  goal: '能在商店、餐厅等日常场景完成简单交流',
  lessons: buildLessons('en-a2', 'en', {
    vocab: [
      item('en-a2-v1', '超市', 'supermarket', '超市', ['supermarket', 'hospital', 'library', 'station'], 'supermarket', '场所词汇'),
      item('en-a2-v2', '便宜的', 'cheap', '便宜的', ['cheap', 'expensive', 'free', 'rich'], 'cheap', '形容词反义词'),
      item('en-a2-v3', '付款', 'pay', '付款', ['pay', 'buy', 'sell', 'give'], 'pay', '交易动词'),
      item('en-a2-v4', '菜单', 'menu', '菜单', ['menu', 'order', 'dish', 'meal'], 'menu', '餐饮词汇'),
    ],
    grammar: [
      item('en-a2-g1', 'I ___ to school yesterday.', 'went', '我昨天去学校了。', ['go', 'goes', 'went', 'going'], undefined, '一般过去时用 went'),
      item('en-a2-g2', 'She ___ coffee every morning.', 'drinks', '她每天早上喝咖啡。', ['drink', 'drinks', 'drank', 'drinking'], undefined, '三单现在时加 s'),
      item('en-a2-g3', 'There ___ many people in the park.', 'were', '公园里有很多人。', ['was', 'were', 'are', 'is'], undefined, 'There be 复数过去时'),
      item('en-a2-g4', 'He ___ not like spicy food.', 'does', '他不喜欢辣的食物。', ['do', 'does', 'did', 'is'], undefined, '三单否定用 does'),
    ],
    speaking: [
      item('en-a2-s1', '跟读', 'Can I have the menu, please?', '请给我菜单好吗？', undefined, 'Can I have the menu, please?', '点餐礼貌请求'),
      item('en-a2-s2', '跟读', 'How much does this cost?', '这个多少钱？', undefined, 'How much does this cost?', '询问价格'),
      item('en-a2-s3', '跟读', 'I would like a cup of tea.', '我想要一杯茶。', undefined, 'I would like a cup of tea.', '表达意愿'),
      item('en-a2-s4', '跟读', 'Where is the nearest station?', '最近的车站在哪里？', undefined, 'Where is the nearest station?', '问路句式'),
    ],
    listening: [
      item('en-a2-l1', '听写', 'The train arrives at noon.', '火车中午到达。', undefined, 'The train arrives at noon.', '时刻表达'),
      item('en-a2-l2', '听写', 'I bought a new jacket yesterday.', '我昨天买了一件新夹克。', undefined, 'I bought a new jacket yesterday.', '购物过去时'),
      item('en-a2-l3', '听写', 'Could you help me, please?', '你能帮帮我吗？', undefined, 'Could you help me, please?', '委婉请求'),
      item('en-a2-l4', '听写', 'It is raining outside.', '外面在下雨。', undefined, 'It is raining outside.', '天气描述'),
    ],
  }),
};

const enB1: Course = {
  id: 'en-b1', language: 'en', level: 'B1', cover: COVERS.en, estimatedHours: 26,
  title: '英语中级 · Express Yourself',
  subtitle: '表达观点与讲述经历',
  description: '掌握现在完成时与比较结构，能就熟悉话题表达观点、描述经历与计划。',
  audience: '能进行简单交流，希望提升表达深度者',
  goal: '能就生活、工作话题展开 3-5 分钟的连贯表达',
  lessons: buildLessons('en-b1', 'en', {
    vocab: [
      item('en-b1-v1', '经历', 'experience', '经历', ['experience', 'experiment', 'expert', 'expense'], 'experience', '抽象名词'),
      item('en-b1-v2', '建议', 'suggest', '建议', ['suggest', 'advice', 'recommend', 'propose'], 'suggest', '建议类动词辨析'),
      item('en-b1-v3', '决定', 'decide', '决定', ['decide', 'choose', 'pick', 'select'], 'decide', '决策动词'),
      item('en-b1-v4', '有趣的', 'fascinating', '迷人的', ['fascinating', 'boring', 'tiring', 'scary'], 'fascinating', '评价形容词'),
    ],
    grammar: [
      item('en-b1-g1', 'I ___ never been to Paris.', 'have', '我从未去过巴黎。', ['has', 'have', 'had', 'having'], undefined, '现在完成时 have + never'),
      item('en-b1-g2', 'This book is ___ than that one.', 'more interesting', '这本书比那本更有趣。', ['interesting', 'more interesting', 'most interesting', 'interestinger'], undefined, '多音节比较级加 more'),
      item('en-b1-g3', 'She ___ already finished her work.', 'has', '她已经完成了工作。', ['have', 'has', 'had', 'is'], undefined, '三单完成时用 has'),
      item('en-b1-g4', 'If it rains, we ___ stay home.', 'will', '如果下雨，我们就待在家。', ['will', 'would', 'shall', 'should'], undefined, '第一条件句主句用 will'),
    ],
    speaking: [
      item('en-b1-s1', '跟读', 'In my opinion, we should travel more.', '在我看来，我们应该多旅行。', undefined, 'In my opinion, we should travel more.', '表达观点'),
      item('en-b1-s2', '跟读', 'I have always wanted to learn Spanish.', '我一直想学西班牙语。', undefined, 'I have always wanted to learn Spanish.', '表达愿望'),
      item('en-b1-s3', '跟读', 'Let me tell you about my trip.', '让我给你讲讲我的旅行。', undefined, 'Let me tell you about my trip.', '引出叙述'),
      item('en-b1-s4', '跟读', 'I strongly believe that practice makes perfect.', '我坚信熟能生巧。', undefined, 'I strongly believe that practice makes perfect.', '表达信念'),
    ],
    listening: [
      item('en-b1-l1', '听写', 'I have lived here for five years.', '我在这里住了五年了。', undefined, 'I have lived here for five years.', '完成时持续'),
      item('en-b1-l2', '听写', 'She is the most talented singer I know.', '她是我认识的最有才华的歌手。', undefined, 'She is the most talented singer I know.', '最高级表达'),
      item('en-b1-l3', '听写', 'We are planning a trip next month.', '我们计划下个月去旅行。', undefined, 'We are planning a trip next month.', '计划表达'),
      item('en-b1-l4', '听写', 'Could you explain that again, please?', '你能再解释一遍吗？', undefined, 'Could you explain that again, please?', '请求重复'),
    ],
  }),
};

// ============ 日语 ============
const jaA1: Course = {
  id: 'ja-a1', language: 'ja', level: 'A1', cover: COVERS.ja, estimatedHours: 20,
  title: '日语入门 · 五十音の世界',
  subtitle: '从假名到基本问候',
  description: '系统学习平假名、片假名，掌握基本问候语与简单自我介绍。',
  audience: '日语零基础学员、动漫文化爱好者',
  goal: '能读写五十音，完成简单的日语问候与自我介绍',
  lessons: buildLessons('ja-a1', 'ja', {
    vocab: [
      item('ja-a1-v1', '水', 'みず', '水', ['みず', 'おちゃ', 'こうちゃ', 'コーヒー'], 'みず', '饮品词汇'),
      item('ja-a1-v2', '学校', 'がっこう', '学校', ['がっこう', 'びょういん', 'ほんや', 'えき'], 'がっこう', '场所词汇'),
      item('ja-a1-v3', '猫', 'ねこ', '猫', ['ねこ', 'いぬ', 'とり', 'さかな'], 'ねこ', '动物词汇'),
      item('ja-a1-v4', '本', 'ほん', '书', ['ほん', 'えんぴつ', 'つくえ', 'いす'], 'ほん', '学习用品'),
    ],
    grammar: [
      item('ja-a1-g1', '私は学生___。', 'です', '我是学生。', ['です', 'だ', 'ます', 'が'], undefined, '礼貌体断定助动词です'),
      item('ja-a1-g2', 'これは本___。', 'です', '这是书。', ['です', 'だ', 'ます', 'が'], undefined, 'AはBです句型'),
      item('ja-a1-g3', '猫___います。', 'が', '有猫。', ['が', 'は', 'を', 'に'], undefined, '存在句主语用が'),
      item('ja-a1-g4', '学校___行きます。', 'に', '去学校。', ['に', 'で', 'を', 'が'], undefined, '移动目的地用に'),
    ],
    speaking: [
      item('ja-a1-s1', '跟读', 'こんにちは。', '你好。', undefined, 'こんにちは。', '白天问候'),
      item('ja-a1-s2', '跟读', 'はじめまして、よろしくお願いします。', '初次见面，请多关照。', undefined, 'はじめまして、よろしくお願いします。', '初次见面寒暄'),
      item('ja-a1-s3', '跟读', '私は李です。', '我姓李。', undefined, '私は李です。', '自我介绍'),
      item('ja-a1-s4', '跟读', 'ありがとうございます。', '谢谢。', undefined, 'ありがとうございます。', '致谢'),
    ],
    listening: [
      item('ja-a1-l1', '听写', 'おはようございます。', '早上好。', undefined, 'おはようございます。', '早晨问候'),
      item('ja-a1-l2', '听写', 'さようなら。', '再见。', undefined, 'さようなら。', '道别'),
      item('ja-a1-l3', '听写', 'これは何ですか。', '这是什么？', undefined, 'これは何ですか。', '疑问句'),
      item('ja-a1-l4', '听写', 'トイレはどこですか。', '洗手间在哪里？', undefined, 'トイレはどこですか。', '询问地点'),
    ],
  }),
};

const jaA2: Course = {
  id: 'ja-a2', language: 'ja', level: 'A2', cover: COVERS.ja, estimatedHours: 24,
  title: '日语初级 · 日常会話',
  subtitle: '日常生活与礼貌表达',
  description: '学习丁寧語、动词变形基础，能在购物、餐饮等场景进行礼貌交流。',
  audience: '已掌握五十音与基础句型者',
  goal: '能在日常场景进行礼貌得体的日语对话',
  lessons: buildLessons('ja-a2', 'ja', {
    vocab: [
      item('ja-a2-v1', '吃', 'たべる', '吃', ['たべる', 'のむ', 'みる', 'きく'], 'たべる', '饮食动词'),
      item('ja-a2-v2', '便宜的', 'やすい', '便宜的', ['やすい', 'たかい', 'おおきい', 'ちいさい'], 'やすい', 'い形容词'),
      item('ja-a2-v3', '工作', 'しごと', '工作', ['しごと', 'べんきょう', 'やすみ', 'りょこう'], 'しごと', '生活名词'),
      item('ja-a2-v4', '美丽的', 'きれい', '漂亮的', ['きれい', 'みにくい', 'きたない', 'おおきい'], 'きれい', 'な形容词'),
    ],
    grammar: [
      item('ja-a2-g1', '毎朝パンを___。', 'たべます', '每天早上吃面包。', ['たべます', 'たべる', 'たべって', 'たべた'], undefined, 'ます形礼貌体'),
      item('ja-a2-g2', 'このりんごは___。', 'おいしいです', '这个苹果好吃。', ['おいしいです', 'おいしいだ', 'おいしいの', 'おいしく'], undefined, 'い形容词+です'),
      item('ja-a2-g3', 'この町は___。', 'きれいです', '这个城镇很漂亮。', ['きれいです', 'きれいだ', 'きれいの', 'きれいな'], undefined, 'な形容词+です'),
      item('ja-a2-g4', '昨日、映画___見ました。', 'を', '昨天看了电影。', ['を', 'が', 'に', 'で'], undefined, '宾语助词を'),
    ],
    speaking: [
      item('ja-a2-s1', '跟读', 'これをください。', '请给我这个。', undefined, 'これをください。', '购物请求'),
      item('ja-a2-s2', '跟读', 'いくらですか。', '多少钱？', undefined, 'いくらですか。', '询问价格'),
      item('ja-a2-s3', '跟读', 'おいしいですね。', '真好吃啊。', undefined, 'おいしいですね。', '称赞食物'),
      item('ja-a2-s4', '跟读', 'もう一度お願いします。', '请再说一次。', undefined, 'もう一度お願いします。', '请求重复'),
    ],
    listening: [
      item('ja-a2-l1', '听写', 'いらっしゃいませ。', '欢迎光临。', undefined, 'いらっしゃいませ。', '店铺迎客'),
      item('ja-a2-l2', '听写', '電車はもう来ました。', '电车已经来了。', undefined, '電車はもう来ました。', '交通描述'),
      item('ja-a2-l3', '听写', '少々お待ちください。', '请稍等。', undefined, '少々お待ちください。', '请求等待'),
      item('ja-a2-l4', '听写', 'おすすめは何ですか。', '有什么推荐？', undefined, 'おすすめは何ですか。', '询问推荐'),
    ],
  }),
};

const jaB1: Course = {
  id: 'ja-b1', language: 'ja', level: 'B1', cover: COVERS.ja, estimatedHours: 28,
  title: '日语中级 · 思いを伝える',
  subtitle: '表达情感与复杂想法',
  description: '学习条件形、受身形，能表达假设、传闻与情感，理解敬语体系入门。',
  audience: '具备 N4 水平，希望提升表达细腻度者',
  goal: '能就抽象话题表达观点，理解基本敬语',
  lessons: buildLessons('ja-b1', 'ja', {
    vocab: [
      item('ja-b1-v1', '思考', 'かんがえる', '思考', ['かんがえる', 'しる', 'おもう', 'きく'], 'かんがえる', '思考类动词'),
      item('ja-b1-v2', '重要', 'じゅうよう', '重要', ['じゅうよう', 'たべもの', 'たのしい', 'むずかしい'], 'じゅうよう', 'な形容词'),
      item('ja-b1-v3', '感动', 'かんどう', '感动', ['かんどう', 'いんしょう', 'きぶん', 'かんじ'], 'かんどう', '情感名词'),
      item('ja-b1-v4', '继续', 'つづける', '继续', ['つづける', 'はじめる', 'おわる', 'やめる'], 'つづける', '动作动词'),
    ],
    grammar: [
      item('ja-b1-g1', '雨が降ったら、___。', '行きません', '下雨的话就不去。', ['行きません', '行きます', '行った', '行こう'], undefined, '条件形たら'),
      item('ja-b1-g2', '彼は来ると___。', '言いました', '他说会来。', ['言いました', '言います', '言う', '言って'], undefined, '引用と'),
      item('ja-b1-g3', 'これは先生___書かれました。', 'に', '这是老师写的。', ['に', 'が', 'を', 'で'], undefined, '受身助词に'),
      item('ja-b1-g4', '日本へ行った___があります。', 'こと', '去过日本。', ['こと', 'もの', 'ところ', 'ひと'], undefined, '経験のこと'),
    ],
    speaking: [
      item('ja-b1-s1', '跟读', '私にとって、これはとても大切です。', '对我来说这很重要。', undefined, '私にとって、これはとても大切です。', '表达重要'),
      item('ja-b1-s2', '跟读', 'もし時間があれば、一緒に行きましょう。', '如果有时间，一起去吧。', undefined, 'もし時間があれば、一緒に行きましょう。', '假设邀请'),
      item('ja-b1-s3', '跟读', '彼は来ると言っていました。', '他说会来。', undefined, '彼は来ると言っていました。', '转述他人'),
      item('ja-b1-s4', '跟读', '日本の文化に感動しました。', '我被日本文化感动了。', undefined, '日本の文化に感動しました。', '表达感受'),
    ],
    listening: [
      item('ja-b1-l1', '听写', '明日は雨が降るそうです。', '听说明天会下雨。', undefined, '明日は雨が降るそうです。', '传闻表达'),
      item('ja-b1-l2', '听写', 'この本は読まれています。', '这本书正在被阅读。', undefined, 'この本は読まれています。', '受身形'),
      item('ja-b1-l3', '听写', '続けることが大切です。', '坚持很重要。', undefined, '続けることが大切です。', '表达价值'),
      item('ja-b1-l4', '听写', 'もう少し考えてもいいですか。', '可以再考虑一下吗？', undefined, 'もう少し考えてもいいですか。', '请求许可'),
    ],
  }),
};

// ============ 韩语 ============
const koA1: Course = {
  id: 'ko-a1', language: 'ko', level: 'A1', cover: COVERS.ko, estimatedHours: 18,
  title: '韩语入门 · 한글의 시작',
  subtitle: '从韩文字母到基本问候',
  description: '系统学习韩文字母(한글)，掌握基本发音规则与日常问候。',
  audience: '韩语零基础学员、韩剧 K-pop 爱好者',
  goal: '能读写韩文字母，完成基本问候与自我介绍',
  lessons: buildLessons('ko-a1', 'ko', {
    vocab: [
      item('ko-a1-v1', '水', '물', '水', ['물', '차', '커피', '주스'], '물', '饮品词汇'),
      item('ko-a1-v2', '学校', '학교', '学校', ['학교', '병원', '도서관', '역'], '학교', '场所词汇'),
      item('ko-a1-v3', '朋友', '친구', '朋友', ['친구', '선생님', '학생', '가족'], '친구', '人物词汇'),
      item('ko-a1-v4', '书', '책', '书', ['책', '연필', '책상', '의자'], '책', '学习用品'),
    ],
    grammar: [
      item('ko-a1-g1', '저는 학생___.', '입니다', '我是学生。', ['입니다', '이에요', '예요', '이다'], undefined, '格式体尊敬终结词'),
      item('ko-a1-g2', '이것은 책___.', '입니다', '这是书。', ['입니다', '이에요', '이고', '이며'], undefined, '名词句终结'),
      item('ko-a1-g3', '저__ 한국 사람입니다.', '는', '我是韩国人。', ['는', '이', '을', '에'], undefined, '无韵尾主语助词는'),
      item('ko-a1-g4', '학교__ 갑니다.', '에', '去学校。', ['에', '에서', '을', '이'], undefined, '方向目的地에'),
    ],
    speaking: [
      item('ko-a1-s1', '跟读', '안녕하세요.', '你好。', undefined, '안녕하세요.', '基本问候'),
      item('ko-a1-s2', '跟读', '반갑습니다.', '很高兴见到你。', undefined, '반갑습니다.', '见面寒暄'),
      item('ko-a1-s3', '跟读', '저는 이영입니다.', '我叫李英。', undefined, '저는 이영입니다.', '自我介绍'),
      item('ko-a1-s4', '跟读', '감사합니다.', '谢谢。', undefined, '감사합니다.', '致谢'),
    ],
    listening: [
      item('ko-a1-l1', '听写', '안녕히 가세요.', '再见（对离开者）。', undefined, '안녕히 가세요.', '道别'),
      item('ko-a1-l2', '听写', '이것은 무엇입니까?', '这是什么？', undefined, '이것은 무엇입니까?', '疑问句'),
      item('ko-a1-l3', '听写', '화장실이 어디에 있습니까?', '洗手间在哪里？', undefined, '화장실이 어디에 있습니까?', '询问地点'),
      item('ko-a1-l4', '听写', '처음 뵙겠습니다.', '初次见面。', undefined, '처음 뵙겠습니다.', '初次见面'),
    ],
  }),
};

const koA2: Course = {
  id: 'ko-a2', language: 'ko', level: 'A2', cover: COVERS.ko, estimatedHours: 22,
  title: '韩语初级 · 일상 대화',
  subtitle: '日常生活会话',
  description: '学习敬语体系与时态变化，能在购物、餐饮等场景进行礼貌交流。',
  audience: '已掌握 한글 与基础句型者',
  goal: '能在日常场景进行礼貌韩语对话',
  lessons: buildLessons('ko-a2', 'ko', {
    vocab: [
      item('ko-a2-v1', '吃', '먹다', '吃', ['먹다', '마시다', '보다', '듣다'], '먹다', '饮食动词'),
      item('ko-a2-v2', '便宜的', '싸다', '便宜的', ['싸다', '비싸다', '크다', '작다'], '싸다', '形容词'),
      item('ko-a2-v3', '工作', '일', '工作', ['일', '공부', '쉬다', '여행'], '일', '生活名词'),
      item('ko-a2-v4', '漂亮的', '예쁘다', '漂亮的', ['예쁘다', '丑하다', '크다', '작다'], '예쁘다', '外观形容词'),
    ],
    grammar: [
      item('ko-a2-g1', '매일 빵을___.', '먹습니다', '每天吃面包。', ['먹습니다', '먹다', '먹어요', '먹고'], undefined, '格式体现在时'),
      item('ko-a2-g2', '어제 영화를___.', '봤습니다', '昨天看了电影。', ['봤습니다', '봅니다', '보다', '봐요'], undefined, '过去时 았/었'),
      item('ko-a2-g3', '내일 친구를___.', '만날 거예요', '明天要见朋友。', ['만날 거예요', '만납니다', '만났습니다', '만나다'], undefined, '将来时 ㄹ 거예요'),
      item('ko-a2-g4', '이 사과는___.', '맛있습니다', '这个苹果好吃。', ['맛있습니다', '맛있고', '맛있어', '맛있다'], undefined, '形容词终结'),
    ],
    speaking: [
      item('ko-a2-s1', '跟读', '이것 주세요.', '请给我这个。', undefined, '이것 주세요.', '购物请求'),
      item('ko-a2-s2', '跟读', '얼마예요?', '多少钱？', undefined, '얼마예요?', '询问价格'),
      item('ko-a2-s3', '跟读', '맛있어요.', '好吃。', undefined, '맛있어요.', '称赞食物'),
      item('ko-a2-s4', '跟读', '다시 한 번 말씀해 주세요.', '请再说一次。', undefined, '다시 한 번 말씀해 주세요.', '请求重复'),
    ],
    listening: [
      item('ko-a2-l1', '听写', '어서 오세요.', '欢迎光临。', undefined, '어서 오세요.', '店铺迎客'),
      item('ko-a2-l2', '听写', '지하철을 타고 가세요.', '请坐地铁去。', undefined, '지하철을 타고 가세요.', '交通指引'),
      item('ko-a2-l3', '听写', '잠시만 기다려 주세요.', '请稍等。', undefined, '잠시만 기다려 주세요.', '请求等待'),
      item('ko-a2-l4', '听写', '추천하는 것이 있나요?', '有推荐的吗？', undefined, '추천하는 것이 있나요?', '询问推荐'),
    ],
  }),
};

const koB1: Course = {
  id: 'ko-b1', language: 'ko', level: 'B1', cover: COVERS.ko, estimatedHours: 26,
  title: '韩语中级 · 생각 표현하기',
  subtitle: '表达想法与情感',
  description: '学习连接语尾与间接引语，能就抽象话题表达观点与推测。',
  audience: '具备 TOPIK 2 级水平，希望提升表达深度者',
  goal: '能就社会话题表达观点，理解推测与引语',
  lessons: buildLessons('ko-b1', 'ko', {
    vocab: [
      item('ko-b1-v1', '思考', '생각하다', '思考', ['생각하다', '알다', '느끼다', '듣다'], '생각하다', '思考动词'),
      item('ko-b1-v2', '重要', '중요하다', '重要', ['중요하다', '맛있다', '재미있다', '어렵다'], '중요하다', '评价形容词'),
      item('ko-b1-v3', '感动', '감동', '感动', ['감동', '인상', '기분', '느낌'], '감동', '情感名词'),
      item('ko-b1-v4', '继续', '계속하다', '继续', ['계속하다', '시작하다', '끝나다', '그만하다'], '계속하다', '动作动词'),
    ],
    grammar: [
      item('ko-b1-g1', '비가 오면 ___.', '안 가요', '下雨就不去。', ['안 가요', '가요', '갔어요', '가야 해요'], undefined, '条件连接-(으)면'),
      item('ko-b1-g2', '그는 온다고 ___.', '했어요', '他说会来。', ['했어요', '해요', '한다', '하고'], undefined, '间接引语-다고'),
      item('ko-b1-g3', '한국 문화에 ___.', '감동했어요', '被韩国文化感动了。', ['감동했어요', '감동해요', '감동하다', '감동하고'], undefined, '过去时情感'),
      item('ko-b1-g4', '계속하는 것이 ___.', '중요해요', '坚持很重要。', ['중요해요', '중요해', '중요하다', '중요하고'], undefined, '形容词终结'),
    ],
    speaking: [
      item('ko-b1-s1', '跟读', '제 생각에는 이것이 중요합니다.', '我认为这很重要。', undefined, '제 생각에는 이것이 중요합니다.', '表达观点'),
      item('ko-b1-s2', '跟读', '시간이 있으면 같이 가요.', '有时间的话一起去吧。', undefined, '시간이 있으면 같이 가요.', '假设邀请'),
      item('ko-b1-s3', '跟读', '그가 온다고 했어요.', '他说会来。', undefined, '그가 온다고 했어요.', '转述他人'),
      item('ko-b1-s4', '跟读', '한국 문화에 감동했어요.', '我被韩国文化感动了。', undefined, '한국 문화에 감동했어요.', '表达感受'),
    ],
    listening: [
      item('ko-b1-l1', '听写', '내일 비가 온대요.', '听说明天会下雨。', undefined, '내일 비가 온대요.', '传闻表达'),
      item('ko-b1-l2', '听写', '이 책은 많이 읽히고 있어요.', '这本书很多人在读。', undefined, '이 책은 많이 읽히고 있어요.', '被动表达'),
      item('ko-b1-l3', '听写', '계속하는 것이 중요해요.', '坚持很重要。', undefined, '계속하는 것이 중요해요.', '表达价值'),
      item('ko-b1-l4', '听写', '조금 더 생각해 봐도 돼요?', '可以再想想吗？', undefined, '조금 더 생각해 봐도 돼요?', '请求许可'),
    ],
  }),
};

export const COURSES: Course[] = [enA1, enA2, enB1, jaA1, jaA2, jaB1, koA1, koA2, koB1];

export function getCourse(courseId: string): Course | undefined {
  return COURSES.find((c) => c.id === courseId);
}

export function getLesson(courseId: string, lessonId: string): { course: Course; lesson: Lesson } | undefined {
  const course = getCourse(courseId);
  if (!course) return undefined;
  const lesson = course.lessons.find((l) => l.id === lessonId);
  if (!lesson) return undefined;
  return { course, lesson };
}

export function coursesByLanguage(lang: LanguageCode): Course[] {
  return COURSES.filter((c) => c.language === lang);
}

export function coursesByLanguageAndLevel(lang: LanguageCode, level: CEFRLevel): Course[] {
  return COURSES.filter((c) => c.language === lang && c.level === level);
}
