export type Meme = {
  id: string
  name: string
  pinyin: string
  year: number
  category: Category
  tagline: string
  meaning: string
  origin: string
  usage: string
  emotion: string
  popularity: number // 0-100
  stillPopular: boolean
  prompt: string // 用于生成配图的提示词
}

export type Category =
  | '自嘲'
  | '职场'
  | '文化'
  | '情绪'
  | '称赞'
  | '科技'
  | '生活'

export const categories: Category[] = [
  '自嘲',
  '职场',
  '文化',
  '情绪',
  '称赞',
  '科技',
  '生活',
]

export const memes: Meme[] = [
  {
    id: 'bei-shou-fu-shu',
    name: '背手负鼠',
    pinyin: 'bèi shǒu fù shǔ',
    year: 2026,
    category: '自嘲',
    tagline: '事情终于有了新的退展',
    meaning:
      '一只北美负鼠闯入民居，后腿站立、双爪背在身后，姿态神似中年管理层巡视烂摊子。配文"收到，办不到""我能扛起什么责任，我是个溜肩啊"——它是 2026 年中国打工人的精神动物：不愤怒、不绝望，只是安静地、带着哲学式认命地站着。',
    origin: '北美洲负鼠误入民居的照片，被网友加上"中年管理"式配文爆火。',
    usage: '面对新一轮 KPI、又一份烂尾需求时配上此图，表达"从容认命"。',
    emotion: '哲学式认命 / 平静的疲惫',
    popularity: 92,
    stillPopular: true,
    prompt:
      'A North American opossum standing on its hind legs with both paws clasped behind its back like a middle manager, photo realistic, soft indoor lighting, contemplative defeated posture, documentary photography',
  },
  {
    id: 'pang-dong-lai',
    name: '胖东来',
    pinyin: 'pàng dōng lái',
    year: 2025,
    category: '职场',
    tagline: '为什么你不能像胖东来一样',
    meaning:
      '河南许昌一家区域连锁超市，因给员工带薪假、心理假、不强制加班、不PUA而爆火。在 996 习以为常的环境里，它靠"对企业体面"出圈，被网友当作衡量其他雇主的标尺。',
    origin: '河南许昌胖东来超市，员工福利政策在网上发酵。',
    usage: '吐槽自家公司时反问："你怎么不能学学胖东来？"',
    emotion: '羡慕 + 反讽对照',
    popularity: 95,
    stillPopular: true,
    prompt:
      'A warm bustling Chinese supermarket interior with happy employees in uniform, soft golden lighting, customers browsing, clean modern aisles, editorial photography, friendly atmosphere',
  },
  {
    id: 'ma-mian-qun',
    name: '马面裙',
    pinyin: 'mǎ miàn qún',
    year: 2025,
    category: '文化',
    tagline: '名字土到爆，上身美到哭',
    meaning:
      '一种前后有平幅裙门的明代汉族传统裙装，2025 年从小众汉服圈炸进主流时尚。年轻女孩穿它去星巴克、约会、考试，搭配球鞋。梗点在于名字朴素到不行，上身却极优雅，且每个阿姨都开始送你一条。',
    origin: '明代汉族传统服饰，2025 年破圈成为大众时尚单品。',
    usage: '形容反差萌：名字/外表朴素，实际惊艳的事物。',
    emotion: '文化认同 + 反差惊喜',
    popularity: 88,
    stillPopular: true,
    prompt:
      'A young Chinese woman wearing an elegant Ming dynasty horse-face skirt paired with white sneakers, standing in a modern café, full body shot, fashion editorial, soft natural light, cultural fusion',
  },
  {
    id: 'xin-zhong-shi',
    name: '新中式',
    pinyin: 'xīn zhōng shì',
    year: 2025,
    category: '文化',
    tagline: '把祖宗审美装进当代生活',
    meaning:
      'Z 世代对 redesigned 中国传统美学的拥抱——咖啡约会穿汉服剪裁、用陶瓷茶杯替代 Stanley、手机壳是水墨纹。不是奶奶辈的 chinoiserie，而是把传统当酷、当 aspirational、还带点"边表演传统边刷手机"的轻微反讽。',
    origin: '2025 年前后年轻人对传统中式美学的现代演绎。',
    usage: '形容一切把中国元素融入当代生活的事物：新中式咖啡、新中式穿搭、新中式家居。',
    emotion: '文化自信 + 轻微反讽',
    popularity: 85,
    stillPopular: true,
    prompt:
      'A modern Chinese living room with ink-wash painting on wall, ceramic tea set on wooden table, a young person holding a smartphone, warm earthy tones, neo-Chinese aesthetic interior design',
  },
  {
    id: 'zhu-li-ren',
    name: '主理人',
    pinyin: 'zhǔ lǐ rén',
    year: 2025,
    category: '职场',
    tagline: '万物皆可主理',
    meaning:
      '原指潮流品牌的拥有者或职业经理人，2025 年再度爆火，已扩展到时尚、艺术、餐饮、社区、文旅等领域。"老板"听起来油腻，"主理人"听起来有调性——但用得太多之后，本身的专业性和区隔感也被消解了。',
    origin: '潮牌圈术语，2025 年延伸到泛商业和公共部门。',
    usage: '自称或调侃他人："都是主理人。" 反讽称谓的泛滥。',
    emotion: '调性焦虑 + 身份包装',
    popularity: 78,
    stillPopular: true,
    prompt:
      'A young trendy Chinese entrepreneur standing in front of a minimalist concept store, holding a coffee cup, wearing designer streetwear, confident pose, urban street photography, soft daylight',
  },
  {
    id: 'xie-xiu',
    name: '邪修',
    pinyin: 'xié xiū',
    year: 2025,
    category: '生活',
    tagline: '不走寻常路，但确实有效',
    meaning:
      '源自网络小说东方玄幻修炼体系，本义指用离经叛道方式达到更高境界。现用于形容"离谱但高效"的野路子：邪修做饭、邪修减肥、邪修抢票。折射大众在压力下既要达成目标又想高效破局的心态。',
    origin: '网络小说修炼设定词，2025 年泛化到日常方法。',
    usage: '形容奇葩但有用的方法："你这个邪修背单词法"。',
    emotion: '惊喜 + 解构松弛',
    popularity: 80,
    stillPopular: true,
    prompt:
      'A mystical cultivator in dark robes surrounded by swirling purple energy, practicing unconventional martial arts, dramatic lighting, fantasy novel cover art, Chinese xianxia style',
  },
  {
    id: 'mo-wan-ling-zhu',
    name: '魔丸&灵珠',
    pinyin: 'mó wán & líng zhū',
    year: 2025,
    category: '文化',
    tagline: '你是魔丸还是灵珠',
    meaning:
      '出自 2019 年电影《哪吒之魔童降世》，2025 年《哪吒之魔童闹海》热映后破圈。脱离剧情后演变为描述个人特质的词组：魔丸=特立独行、看似离经叛道；灵珠=乖巧优秀、温和理性。自带戏谑感，既可对比他人也可描述自身反差。',
    origin: '《哪吒》系列电影设定，2025 年续集上映后语义泛化。',
    usage: '形容一个人的两面性或两人对比："上班是灵珠，下班是魔丸。"',
    emotion: '戏谑 + 自我标签',
    popularity: 82,
    stillPopular: true,
    prompt:
      'Two glowing mystical orbs side by side, one dark purple chaotic flame orb and one bright cyan serene pearl orb, dramatic contrast, Chinese mythology fantasy art, dark background with energy swirls',
  },
  {
    id: 'gao-ya-ren-shi',
    name: '高雅人士',
    pinyin: 'gāo yǎ rén shì',
    year: 2025,
    category: '情绪',
    tagline: '高雅人士视察中',
    meaning:
      '本义指举止文雅、审美高级的群体。源于海外 3D 素材"三维威廉泰尔企鹅"，国内博主用 AI 给它配上魔性舞步、王菲《但愿人长久》、文字"高雅人士视察中"二创走红。反讽在于：圆胖企鹅的体态与"高雅"形成冲突，暗含"情绪快崩溃时仍努力维持外在得体"。',
    origin: '海外 3D 企鹅素材 + 国内博主 AI 二创配乐《但愿人长久》。',
    usage: '配图作为头像或表情包，表达"我快绷不住了但还要装得体"。',
    emotion: '反讽 + 强装镇定',
    popularity: 84,
    stillPopular: true,
    prompt:
      'A chubby 3D rendered penguin in a top hat standing upright with a slightly smug expression, soft studio lighting, cartoon style, white background, dignified pose',
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    pinyin: 'DeepSeek',
    year: 2025,
    category: '科技',
    tagline: '深度求索，国产之光',
    meaning:
      '中国自研大模型 DeepSeek 在 2025 年初爆火，凭借开源、低成本、推理能力惊艳全球，引发 AI 圈地震。成为国产 AI 突破的代名词，也衍生大量"DeepSeek 写诗""DeepSeek 算命"等玩梗。',
    origin: '2025 年初 DeepSeek 大模型发布并开源，性能比肩国际顶尖模型。',
    usage: '指代国产 AI 突破，或调侃"问 DeepSeek 吧"。',
    emotion: '技术自豪 + 戏谑',
    popularity: 96,
    stillPopular: true,
    prompt:
      'Abstract 3D rendering of a glowing blue whale swimming through digital data streams, deep ocean blue background, particles of light, futuristic AI concept art, cinematic',
  },
  {
    id: 'jing-zi-ji-yi-bei',
    name: '敬自己一杯',
    pinyin: 'jìng zì jǐ yī bēi',
    year: 2025,
    category: '情绪',
    tagline: '辛苦了，先敬自己',
    meaning:
      '2025 年流行的自我犒赏式表达，在疲惫、加班、生日、毕业等场景举杯敬自己。背后是当代年轻人从"向外索取认可"转向"自我慰藉"的情绪转向。',
    origin: '社交媒体上年轻人自我庆祝场景的集中表达。',
    usage: '加班结束、生日独处、达成小目标时："敬自己一杯。"',
    emotion: '自我慰藉 + 温柔坚韧',
    popularity: 76,
    stillPopular: true,
    prompt:
      'A single glass of amber whiskey on a wooden bar counter, warm dim lighting, moody atmosphere, cinematic close-up, lone figure silhouette in background, contemplative mood',
  },
  {
    id: 'zhu-wo-po-ding',
    name: '助我破鼎',
    pinyin: 'zhù wǒ pò dǐng',
    year: 2025,
    category: '情绪',
    tagline: '帮我打破天花板',
    meaning:
      '源自古风表达"破鼎"（打破鼎之重负），2025 年成为年轻人寻求助力、突破瓶颈时的口号式表达。带点中二和热血，常用于考研、求职、创业等关键节点的相互打气。',
    origin: '古风词汇现代演绎，2025 年成为互相打气的口号。',
    usage: '关键节点求助力："兄弟姐妹们，助我破鼎！"',
    emotion: '热血 + 中二',
    popularity: 70,
    stillPopular: false,
    prompt:
      'A glowing ancient Chinese bronze ding vessel cracking open with golden light bursting out, dramatic dark background, fantasy art, sparks and energy, mythological atmosphere',
  },
  {
    id: 'qing-xu-jia-zhi',
    name: '情绪价值',
    pinyin: 'qíng xù jià zhí',
    year: 2025,
    category: '情绪',
    tagline: '你给我情绪价值了吗',
    meaning:
      '指一个人为他人带来愉悦、安慰、被理解等正向情绪的能力。2025 年成为恋爱、友情、消费甚至招聘场景的核心评价维度。"情绪价值拉满""情绪价值为零"成为口头禅。',
    origin: '心理学概念，2025 年破圈成为大众评价人的维度。',
    usage: '评价关系或消费："这只玩偶情绪价值拉满。"',
    emotion: '渴望被理解',
    popularity: 89,
    stillPopular: true,
    prompt:
      'An abstract illustration of glowing hearts and soft clouds floating around a person, warm pastel pink and gold colors, dreamy emotional atmosphere, vector art style, mental wellness concept',
  },
  {
    id: 'ru-he-ne-you-neng-zen',
    name: '如何呢又能怎',
    pinyin: 'rú hé ne yòu néng zěn',
    year: 2025,
    category: '自嘲',
    tagline: '认命式乐观',
    meaning:
      '源自音乐综艺中歌手对《李白》的改编，成为应对职场、学业无奈时的回应。表面是"算了吧"，背后被解读为"试试又能怎"的坚韧闯劲——认命式乐观，用自嘲消解焦虑。',
    origin: '音乐综艺中歌手改编《李白》的歌词表达。',
    usage: '面对无解困境时的回应："如何呢？又能怎？"',
    emotion: '认命式乐观',
    popularity: 81,
    stillPopular: true,
    prompt:
      'A young person shrugging with a resigned half-smile, sitting at a messy office desk, soft window light, candid photography, relatable mood, urban setting',
  },
  {
    id: 'cun-ka',
    name: '村咖',
    pinyin: 'cūn kā',
    year: 2025,
    category: '生活',
    tagline: '村里的咖啡馆',
    meaning:
      '指开在中国乡村的小型独立咖啡馆，2025 年成为城乡生活方式融合的符号。年轻人返乡创业、城市人下乡消费，"村咖"代表慢节奏、反都市焦虑的另一种生活可能。',
    origin: '2025 年乡村独立咖啡馆热潮，返乡青年创业现象。',
    usage: '指代乡村咖啡馆或反都市生活选择："周末去喝杯村咖。"',
    emotion: '反都市焦虑',
    popularity: 72,
    stillPopular: true,
    prompt:
      'A small rustic coffee shop in a Chinese village, wooden facade with hanging lanterns, outdoor seating with bamboo chairs, rural mountain backdrop, golden hour lighting, travel photography',
  },
  {
    id: 'lai-cai',
    name: '来财',
    pinyin: 'lái cái',
    year: 2025,
    category: '生活',
    tagline: '财源滚滚来',
    meaning:
      '2025 年流行的祈福式口头禅，常配橘猫、招财猫、财神表情包。反映在经济不确定期，年轻人对"暴富"的玄学式渴望与自嘲。',
    origin: '传统祈福词，2025 年在表情包和短视频中再度流行。',
    usage: '配招财猫表情包："来财来财来财！"',
    emotion: '玄学式渴望',
    popularity: 75,
    stillPopular: true,
    prompt:
      'A golden lucky cat maneki-neko with a coin, surrounded by floating gold coins and red envelopes, festive Chinese New Year atmosphere, vibrant red and gold colors, illustration style',
  },
  {
    id: 'lang-lang-shan',
    name: '浪浪山小妖怪',
    pinyin: 'làng làng shān xiǎo yāo guài',
    year: 2025,
    category: '自嘲',
    tagline: '我们都是浪浪山的小妖怪',
    meaning:
      '源自国漫《中国奇谭》之《小妖怪的夏天》，浪浪山里的小猪妖勤恳打工却被大王忽视。成为底层打工人自嘲的符号——无论多努力，都只是浪浪山里的小妖怪。',
    origin: '国漫《中国奇谭》中的小猪妖角色。',
    usage: '打工受挫时自嘲："我也就是浪浪山的小妖怪。"',
    emotion: '底层自嘲 + 温柔共情',
    popularity: 83,
    stillPopular: true,
    prompt:
      'A cute small pig demon character in traditional Chinese animation style, holding a tiny spear, standing on a misty mountain path, soft watercolor background, Studio-style Chinese animation art',
  },
  {
    id: 'cui-pi-da-xue-sheng',
    name: '脆皮大学生',
    pinyin: 'cuì pí dà xué shēng',
    year: 2023,
    category: '自嘲',
    tagline: '打喷嚏腰间盘突出',
    meaning:
      '形容当代大学生身体素质差，小病小伤不断，像"脆皮"一样容易破损。源自学生在社交媒体分享离奇受伤经历，后延伸至"脆皮打工人"。',
    origin: '社交媒体大学生分享离奇受伤经历，"脆皮"原为游戏术语。',
    usage: '自嘲身体脆弱："转身把腰闪了，真是脆皮大学生。"',
    emotion: '黑色幽默自嘲',
    popularity: 90,
    stillPopular: true,
    prompt:
      'A young college student wrapped in bandages looking exhausted, sitting in a dorm room with textbooks, comic illustration style, exaggerated injuries, relatable humor, warm lighting',
  },
  {
    id: 'xian-yan-bao',
    name: '显眼包',
    pinyin: 'xiǎn yǎn bāo',
    year: 2024,
    category: '称赞',
    tagline: '人群中最亮的那一个',
    meaning:
      '指人群中格外引人注目、常做搞笑出位之事的人。从"出风头"的贬义演变为带宠溺感的褒义——朋友里那个总爱搞怪、让大家笑的人。',
    origin: '北方方言"显眼"，2024 年在抖音爆火成为亲昵称呼。',
    usage: '调侃朋友搞怪："你真是我们班的显眼包。"',
    emotion: '亲昵调侃',
    popularity: 87,
    stillPopular: true,
    prompt:
      'A person in a bright yellow outfit standing out in a crowd of people in muted colors, comic style illustration, spotlight effect, humorous and lively atmosphere',
  },
  {
    id: 'bai-lan',
    name: '摆烂',
    pinyin: 'bǎi làn',
    year: 2022,
    category: '自嘲',
    tagline: '破罐子破摔的艺术',
    meaning:
      '指主动放弃努力、任由事情变糟的态度，比"躺平"更彻底。源自 NBA 球迷圈"tanking"翻译，2022 年大流行。背后是对内卷无效的彻底放弃，也是一种消极抵抗。',
    origin: 'NBA 球迷圈术语翻译，2022 年破圈大流行。',
    usage: '决定放弃时："算了，摆烂。"',
    emotion: '消极抵抗',
    popularity: 88,
    stillPopular: true,
    prompt:
      'A person lying face down on a messy bed surrounded by scattered papers and snacks, soft afternoon light through window, candid photography, relatable exhaustion mood',
  },
  {
    id: 'zun-du-jia-du',
    name: '尊嘟假嘟',
    pinyin: 'zūn dū jiǎ dū',
    year: 2023,
    category: '情绪',
    tagline: '真的假的宝宝音',
    meaning:
      '"真的假的"的卖萌发音版，源自宠物博主宝宝音，2023 年在小红书爆火。自带挑眉眼神使用，表达带戏谑的怀疑或惊叹。争议较大：有人觉得可爱，有人觉得装嫩。',
    origin: '小红书宠物博主宝宝音演绎"真的假的"。',
    usage: '惊讶或怀疑时："尊嘟假嘟？"',
    emotion: '卖萌 + 戏谑怀疑',
    popularity: 79,
    stillPopular: false,
    prompt:
      'A cute fluffy kitten with big round eyes tilting its head inquisitively, pastel pink background, kawaii style illustration, soft lighting, adorable expression',
  },
  {
    id: 'duo-ba-an',
    name: '多巴胺穿搭',
    pinyin: 'duō bā ān chuān dā',
    year: 2023,
    category: '生活',
    tagline: '穿出快乐激素',
    meaning:
      '指通过鲜艳撞色、明快配色的穿搭来提振情绪的时尚风格，2023 年夏在微博爆火。把"多巴胺"这种快乐激素具象化为可穿的色彩，是年轻人用色彩对抗灰暗心情的方式。',
    origin: '2023 年夏微博时尚博主带起的撞色穿搭风潮。',
    usage: '形容鲜艳撞色穿搭："今天这套是多巴胺穿搭。"',
    emotion: '色彩治愈',
    popularity: 86,
    stillPopular: false,
    prompt:
      'A fashion model wearing a brightly colored outfit in rainbow shades - pink top, yellow pants, blue accessories, posing against a pastel background, fashion editorial, vibrant joyful mood',
  },
  {
    id: 'yyds',
    name: 'yyds 永远的神',
    pinyin: 'yǒng yuǎn de shén',
    year: 2021,
    category: '称赞',
    tagline: '永远的神',
    meaning:
      '"永远的神"的拼音首字母缩写，源自游戏直播圈对选手的崇拜，2021 年破圈全年龄段普及。用于表达对某人/事物的极致赞美，已近乎口头禅。',
    origin: '游戏直播圈粉丝对选手的崇拜缩写，2021 年大流行。',
    usage: '极致赞美："这家店 yyds！"',
    emotion: '极致崇拜',
    popularity: 93,
    stillPopular: true,
    prompt:
      'A golden trophy surrounded by rays of light, dramatic dark background with sparkles, victory celebration concept, 3D render, luxurious golden tones, heroic atmosphere',
  },
  {
    id: 'jue-jue-zi',
    name: '绝绝子',
    pinyin: 'jué jué zǐ',
    year: 2021,
    category: '称赞',
    tagline: '绝到没朋友',
    meaning:
      '形容事物好到极致或坏到极致，"绝"+ 卖萌后缀"子"。2021 年在综艺和饭圈爆火，后广泛传播。曾被批"油腻""装可爱"，但已成网络常用感叹词。',
    origin: '综艺和饭圈 2021 年流行，"绝"+ 卖萌后缀"子"。',
    usage: '感叹极致："这个绝绝子！"',
    emotion: '极致感叹',
    popularity: 74,
    stillPopular: false,
    prompt:
      'A sparkling diamond with rainbow light refractions on a black velvet background, luxury jewelry photography, dramatic lighting,极致 brilliance concept',
  },
  {
    id: 'po-fang',
    name: '破防',
    pinyin: 'pò fáng',
    year: 2021,
    category: '情绪',
    tagline: '心理防线被击穿',
    meaning:
      '原为游戏术语"破除防御"，2021 年演变为形容被某事强烈触动、心理防线崩塌的状态。可用于被感动哭，也可用于被激怒。是当代年轻人表达强烈情绪反应的核心词。',
    origin: '游戏术语，2021 年泛化为情绪表达词。',
    usage: '被触动时："这句话直接破防了。"',
    emotion: '强烈共情',
    popularity: 91,
    stillPopular: true,
    prompt:
      'A single tear rolling down a cheek, extreme close-up, soft emotional lighting, monochrome photography, raw emotional moment, intimate and powerful',
  },
  {
    id: 'tang-ping',
    name: '躺平',
    pinyin: 'tǎng píng',
    year: 2021,
    category: '自嘲',
    tagline: '不卷了，躺下',
    meaning:
      '指对内卷竞争的消极抵抗，只维持最低生活支出、不买房不结婚不生育不拼搏。2021 年百度贴吧一篇《躺平即是正义》引发全国讨论，成为一代年轻人的生活态度代名词。',
    origin: '2021 年百度贴吧《躺平即是正义》帖文引发社会讨论。',
    usage: '表达拒绝内卷："我选择躺平。"',
    emotion: '消极抵抗',
    popularity: 94,
    stillPopular: true,
    prompt:
      'A person lying peacefully on grass in a park looking up at the blue sky, relaxed posture, soft clouds, candid lifestyle photography, serene atmosphere, freedom concept',
  },
  {
    id: 'nei-juan',
    name: '内卷',
    pinyin: 'nèi juǎn',
    year: 2020,
    category: '职场',
    tagline: '越努力越没意义',
    meaning:
      '原为社会学概念 involution，2020 年破圈成为描述过度内部竞争的代名词。指资源有限下，个体间恶性竞争导致整体收益不变甚至下降——越努力越没意义的困境。',
    origin: '社会学概念，2020 年破圈形容恶性竞争。',
    usage: '形容恶性竞争："这个行业太卷了。"',
    emotion: '竞争焦虑',
    popularity: 95,
    stillPopular: true,
    prompt:
      'Numerous hamsters running on interconnected wheels in a chaotic pattern, conceptual illustration, muted color palette, sense of endless futile motion, satirical art style',
  },
  {
    id: 'da-gong-ren',
    name: '打工人',
    pinyin: 'dǎ gōng rén',
    year: 2020,
    category: '职场',
    tagline: '打工人打工魂',
    meaning:
      '对所有靠出卖劳动力谋生者的自嘲式称呼，2020 年爆火。"打工人打工魂，打工才是人上人"——表面自嘲，实则带倔强认同。跨越白领蓝领的统一身份标签。',
    origin: '2020 年网络爆火，源自对"打工"一词的重新挪用。',
    usage: '上班自嘲："早安，打工人！"',
    emotion: '自嘲 + 倔强认同',
    popularity: 92,
    stillPopular: true,
    prompt:
      'A tired but determined office worker holding a coffee cup and briefcase, walking through a busy city street at dawn, cinematic urban photography, soft morning light, relatable mood',
  },
  {
    id: 'shuan-q',
    name: '栓Q',
    pinyin: 'shuān Q',
    year: 2022,
    category: '情绪',
    tagline: '谢谢，但带点无语',
    meaning:
      '"Thank you"的中式发音谐音，源自广西阳朔一位农民歌手刘涛的英文演唱视频，2022 年爆火。常用于带无语、无奈或反讽意味的"谢谢"，比直接说"谢谢"更带情绪层次。',
    origin: '广西阳朔农民歌手刘涛英文演唱视频，2022 年破圈。',
    usage: '无奈或反讽时："那我只能说栓Q了。"',
    emotion: '无奈反讽',
    popularity: 77,
    stillPopular: false,
    prompt:
      'A friendly Chinese farmer standing in a lush green rice field giving a thumbs up, warm sunlight, rural landscape, candid documentary photography, genuine smile',
  },
  {
    id: 'ba-bi-q',
    name: '芭比Q了',
    pinyin: 'bā bǐ Q le',
    year: 2022,
    category: '情绪',
    tagline: '完了，芭比Q了',
    meaning:
      '"BBQ 了"的中文音译，源自游戏主播口头禅"完了完了芭比Q了"，2022 年爆火。表达"完蛋了""没救了"的夸张绝望感，常用于小事出岔时的戏剧化反应。',
    origin: '游戏主播口头禅，2022 年破圈。',
    usage: '小事出岔时："这下芭比Q了！"',
    emotion: '夸张绝望',
    popularity: 73,
    stillPopular: false,
    prompt:
      'A dramatic cartoon scene of a barbecue grill with flames bursting out, exaggerated fireworks and smoke, comic style illustration, vibrant orange and red colors, humorous disaster mood',
  },
  {
    id: 'awsl',
    name: 'awsl',
    pinyin: 'awsl',
    year: 2019,
    category: '情绪',
    tagline: '啊我死了',
    meaning:
      '"啊我死了"的拼音首字母，2019 年在 B 站爆火。用于看到极致可爱、感动、心动事物时的夸张反应——好到"要死掉"的程度。是 Z 世代表达极致喜爱的标志词。',
    origin: 'B 站 2019 年弹幕文化，"啊我死了"拼音缩写。',
    usage: '看到可爱事物时："awsl！太可爱了！"',
    emotion: '极致喜爱',
    popularity: 78,
    stillPopular: false,
    prompt:
      'An overload of cute kittens and puppies with hearts floating around, pastel rainbow colors, kawaii illustration style, sparkles and stars, joyful heart-melting atmosphere',
  },
]

export const yearList = Array.from(new Set(memes.map((m) => m.year))).sort(
  (a, b) => b - a,
)
