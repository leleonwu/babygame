'use strict';
/* 垚垚学习岛 v3 内容大扩充：
   - 诗画亭：新增 8 首完整四步互动古诗（共 14 首）
   - 绘本书屋：新增 2 本完整互动绘本（共 3 本）
   - 果园岛：新增 5 关（数一数、比大小、认识形状、凑十连连看、邻居数字）
   - 汉字村：新增 3 关（部首小魔法、声母小火车、趣味小成语）
   - 气球岛：新增 3 关（ABC排排队、大小写找朋友、身体与心情）
   - 实验室：新增 2 关（四季小达人、垃圾分类小卫士） */

V3_DATA.poems.push(
  {
    id: 'jiangxue',
    title: '江雪',
    dynasty: '唐',
    author: '柳宗元',
    theme: '冬雪与心意',
    img: 'img/poem_jiangxue.webp',
    sticker: { id: 'poem_jiangxue', icon: '❄️', name: '雪花小船' },
    funNote: '漫天飘着白雪，大山和小路都安安静静的，只有一位戴着竹帽子的老爷爷在小船上钓鱼。',
    lines: [
      { text: '千山鸟飞绝，', pinyin: 'qiān shān niǎo fēi jué,', tts: '千山鸟飞绝，', explain: '好多好多大山，看不见一只飞翔的小鸟。' },
      { text: '万径人踪灭。', pinyin: 'wàn jìng rén zōng miè.', tts: '万径人踪灭。', explain: '所有小路上，也没有了行人的脚印。' },
      { text: '孤舟蓑笠翁，', pinyin: 'gū zhōu suō lì wēng,', tts: '孤舟蓑笠翁，', explain: '一只小船上坐着戴斗笠、穿蓑衣的老爷爷。' },
      { text: '独钓寒江雪。', pinyin: 'dú diào hán jiāng xuě.', tts: '独钓寒江雪。', explain: '他在下着雪、冷冰冰的大江上安静地钓鱼。' },
    ],
    keywords: [
      { word: '千山', pinyin: 'qiān shān', explain: '好多好多座大山' },
      { word: '孤舟', pinyin: 'gū zhōu', explain: '水面上单独的一只小船' },
      { word: '雪', pinyin: 'xuě', explain: '冬天飘下来的白色雪花' },
    ],
    hotspots: [
      { x: 52, y: 66, emoji: '🛶', label: '孤舟', say: '一只小小的木船，稳稳停在雪白的大江上。' },
      { x: 46, y: 54, emoji: '🎣', label: '钓鱼翁', say: '老爷爷戴着圆圆的竹斗笠，不怕冷地在钓鱼呢！' },
      { x: 76, y: 24, emoji: '❄️', label: '雪花', say: '轻轻柔柔的雪花一片一片飘下来啦。' },
    ],
    fillBlank: { lineIdx: 3, char: '雪', distractors: ['雨', '云', '风'], tip: '独钓寒江什么呀？冬天白白落下来的。' },
  },
  {
    id: 'xiangsi',
    title: '相思',
    dynasty: '唐',
    author: '王维',
    theme: '冬雪与心意',
    img: 'img/poem_xiangsi.webp',
    sticker: { id: 'poem_xiangsi', icon: '🍒', name: '红豆贴纸' },
    funNote: '南方树上结的红豆像亮晶晶的小红宝石，送给想念的好朋友和家人，代表心里装着他们哦。',
    lines: [
      { text: '红豆生南国，', pinyin: 'hóng dòu shēng nán guó,', tts: '红豆生南国，', explain: '圆圆亮亮的红豆长在暖暖的南方。' },
      { text: '春来发几枝。', pinyin: 'chūn lái fā jǐ zhī.', tts: '春来发几枝。', explain: '春天一到，树枝又长出了几根新嫩芽？' },
      { text: '愿君多采撷，', pinyin: 'yuàn jūn duō cǎi xié,', tts: '愿君多采撷，', explain: '希望你多采摘几颗红豆带在身边。' },
      { text: '此物最相思。', pinyin: 'cǐ wù zuì xiāng sī.', tts: '此物最相思。', explain: '因为小小的红豆，最能表达想念啦！' },
    ],
    keywords: [
      { word: '红豆', pinyin: 'hóng dòu', explain: '像小红宝石一样的豆子' },
      { word: '春来', pinyin: 'chūn lái', explain: '春天来到啦' },
      { word: '南', pinyin: 'nán', explain: '暖和的南方' },
    ],
    hotspots: [
      { x: 52, y: 48, emoji: '🔴', label: '红豆', say: '一串一串红彤彤的小红豆，像闪闪的宝石！' },
      { x: 30, y: 34, emoji: '🌿', label: '嫩枝', say: '春天来了，绿色的叶子又悄悄长大啦。' },
      { x: 75, y: 24, emoji: '☀️', label: '阳光', say: '暖暖的阳光洒在南方的树林里。' },
    ],
    fillBlank: { lineIdx: 0, char: '红', distractors: ['绿', '白', '蓝'], tip: '什么豆生在南国呀？' },
  },
  {
    id: 'yesushansi',
    title: '夜宿山寺',
    dynasty: '唐',
    author: '李白',
    theme: '日月山水',
    img: 'img/poem_yesushansi.webp',
    sticker: { id: 'poem_yesushansi', icon: '🌟', name: '摘星贴纸' },
    funNote: '李白住在一座特别特别高的小山上，觉得一伸手好像就能摘到天上亮晶晶的星星啦！',
    lines: [
      { text: '危楼高百尺，', pinyin: 'wēi lóu gāo bǎi chǐ,', tts: '危楼高百尺，', explain: '高高的塔楼好像一直伸进白云里。' },
      { text: '手可摘星辰。', pinyin: 'shǒu kě zhāi xīng chén.', tts: '手可摘星辰。', explain: '站在上面，一伸手仿佛就能摘到星星。' },
      { text: '不敢高声语，', pinyin: 'bù gǎn gāo shēng yǔ,', tts: '不敢高声语，', explain: '都不敢大声说话呢，' },
      { text: '恐惊天上人。', pinyin: 'kǒng jīng tiān shàng rén.', tts: '恐惊天上人。', explain: '生怕吵醒天上的小仙人和星星宝宝！' },
    ],
    keywords: [
      { word: '危楼', pinyin: 'wēi lóu', explain: '非常高非常高的楼' },
      { word: '星辰', pinyin: 'xīng chén', explain: '夜晚闪烁的小星星' },
      { word: '手', pinyin: 'shǒu', explain: '伸出小手摘星星' },
    ],
    hotspots: [
      { x: 64, y: 20, emoji: '⭐', label: '星星', say: '一闪一闪的小星星，离屋顶好近呀！' },
      { x: 48, y: 54, emoji: '🏯', label: '高楼', say: '这座小木楼建在高高的山顶上呢。' },
      { x: 26, y: 72, emoji: '☁️', label: '云朵', say: '白白的云朵就飘在我们的脚底下。' },
    ],
    fillBlank: { lineIdx: 1, char: '星', distractors: ['月', '云', '风'], tip: '手可摘什么辰呀？' },
  },
  {
    id: 'xunyinzhe',
    title: '寻隐者不遇',
    dynasty: '唐',
    author: '贾岛',
    theme: '田野生命',
    img: 'img/poem_xunyinzhe.webp',
    sticker: { id: 'poem_xunyinzhe', icon: '🌲', name: '松树贴纸' },
    funNote: '诗人爬上山找朋友，在松树下问小童子，小童子说：师父上山采药去啦，就在云朵深深的地方。',
    lines: [
      { text: '松下问童子，', pinyin: 'sōng xià wèn tóng zǐ,', tts: '松下问童子，', explain: '在大松树底下问一位小朋友。' },
      { text: '言师采药去。', pinyin: 'yán shī cǎi yào qù.', tts: '言师采药去。', explain: '小朋友说：师父进山采草药去了。' },
      { text: '只在此山中，', pinyin: 'zhǐ zài cǐ shān zhōng,', tts: '只在此山中，', explain: '师父就在这座大山上，' },
      { text: '云深不知处。', pinyin: 'yún shēn bù zhī chù.', tts: '云深不知处。', explain: '可是白云太厚了，不知道藏在哪儿呢。' },
    ],
    keywords: [
      { word: '松', pinyin: 'sōng', explain: '四季都绿绿的大松树' },
      { word: '云', pinyin: 'yún', explain: '山里厚厚的白云' },
      { word: '山', pinyin: 'shān', explain: '高高的绿山' },
    ],
    hotspots: [
      { x: 52, y: 26, emoji: '🌲', label: '大松树', say: '又高又大的松树，像一把绿色的伞。' },
      { x: 60, y: 66, emoji: '👦', label: '小童子', say: '小童子说：“师父就在山里面采药呢！”' },
      { x: 24, y: 40, emoji: '☁️', label: '白云', say: '软绵绵的云雾飘在山腰间。' },
    ],
    fillBlank: { lineIdx: 3, char: '云', distractors: ['雨', '雪', '水'], tip: '什么深不知处呀？天上白白飘着的。' },
  },
  {
    id: 'jiangnan',
    title: '江南',
    dynasty: '汉',
    author: '汉乐府',
    theme: '春日童趣',
    img: 'img/poem_jiangnan.webp',
    sticker: { id: 'poem_jiangnan', icon: '🐟', name: '小鱼戏莲' },
    funNote: '夏天去江南采莲蓬最好玩啦！小鱼儿围着圆圆的荷叶，一会儿东、一会儿西、一会儿南、一会儿北，真欢快！',
    lines: [
      { text: '江南可采莲，', pinyin: 'jiāng nán kě cǎi lián,', tts: '江南可采莲，', explain: '江南的水乡可以采到甜甜的莲蓬。' },
      { text: '莲叶何田田。', pinyin: 'lián yè hé tián tián.', tts: '莲叶何田田。', explain: '圆圆的荷叶绿绿的，密密地铺满水面。' },
      { text: '鱼戏莲叶间。', pinyin: 'yú xì lián yè jiān.', tts: '鱼戏莲叶间。', explain: '小鱼在荷叶中间开心地做游戏。' },
      { text: '鱼戏莲叶东，', pinyin: 'yú xì lián yè dōng,', tts: '鱼戏莲叶东，', explain: '一会儿游到东边去啦！' },
    ],
    keywords: [
      { word: '莲叶', pinyin: 'lián yè', explain: '像圆盘子一样的大荷叶' },
      { word: '鱼', pinyin: 'yú', explain: '在水里游来游去的小鱼' },
      { word: '东', pinyin: 'dōng', explain: '太阳升起来的东边' },
    ],
    hotspots: [
      { x: 46, y: 60, emoji: '🐟', label: '小鱼', say: '小鱼儿摆摆尾巴，一会儿游东一会儿游西！' },
      { x: 30, y: 38, emoji: '🪷', label: '荷花', say: '粉粉的荷花从绿荷叶中间探出头来。' },
      { x: 74, y: 46, emoji: '🍃', label: '荷叶', say: '圆圆的大荷叶，像给小鱼打的小绿伞。' },
    ],
    fillBlank: { lineIdx: 2, char: '鱼', distractors: ['鸟', '马', '虫'], tip: '谁在荷叶之间快乐地做游戏呀？' },
  },
  {
    id: 'feng',
    title: '风',
    dynasty: '唐',
    author: '李峤',
    theme: '春日童趣',
    img: 'img/poem_feng.webp',
    sticker: { id: 'poem_feng', icon: '🍃', name: '微风贴纸' },
    funNote: '风是个调皮的小精灵！我们看不见它，但看见树叶掉下来、花儿点点头、水波跳起舞，就知道风来啦！',
    lines: [
      { text: '解落三秋叶，', pinyin: 'jiě luò sān qiū yè,', tts: '解落三秋叶，', explain: '风轻轻一吹，秋天的树叶飘落下来。' },
      { text: '能开二月花。', pinyin: 'néng kāi èr yuè huā.', tts: '能开二月花。', explain: '春风一吹，二月的小花都开放啦。' },
      { text: '过江千尺浪，', pinyin: 'guò jiāng qiān chǐ làng,', tts: '过江千尺浪，', explain: '吹过大江的时候，激起了高高的浪花。' },
      { text: '入竹万竿斜。', pinyin: 'rù zhú wàn gān xié.', tts: '入竹万竿斜。', explain: '钻进竹林里，竹子都被吹得弯弯的啦。' },
    ],
    keywords: [
      { word: '秋叶', pinyin: 'qiū yè', explain: '秋天飘下来的金黄叶子' },
      { word: '花', pinyin: 'huā', explain: '春天开放的五彩花朵' },
      { word: '竹', pinyin: 'zhú', explain: '随风摇摆的绿竹子' },
    ],
    hotspots: [
      { x: 24, y: 40, emoji: '🍂', label: '落叶', say: '呼呼——风把金色的树叶吹得跳起舞来。' },
      { x: 54, y: 62, emoji: '🌊', label: '浪花', say: '风一吹，江面上冒出一朵朵小浪花。' },
      { x: 78, y: 44, emoji: '🎋', label: '竹子', say: '风来了，高高的竹子齐刷刷地弯下腰。' },
    ],
    fillBlank: { lineIdx: 1, char: '花', distractors: ['草', '雪', '果'], tip: '能开二月什么呀？香香的、五颜六色的。' },
  },
  {
    id: 'chishang',
    title: '池上',
    dynasty: '唐',
    author: '白居易',
    theme: '春日童趣',
    img: 'img/poem_chishang.webp',
    sticker: { id: 'poem_chishang', icon: '🪷', name: '采莲小舟' },
    funNote: '一个小娃娃偷偷划着小船去采白莲，却不知道小船划过水面留下了一条亮晶晶的水路，早被发现啦！',
    lines: [
      { text: '小娃撑小艇，', pinyin: 'xiǎo wá chēng xiǎo tǐng,', tts: '小娃撑小艇，', explain: '可爱的小娃娃划着一只小木船。' },
      { text: '偷采白莲回。', pinyin: 'tōu cǎi bái lián huí.', tts: '偷采白莲回。', explain: '悄悄采了一朵白莲花，准备回家啦。' },
      { text: '不解藏踪迹，', pinyin: 'bù jiě cáng zōng jì,', tts: '不解藏踪迹，', explain: '他呀，还不知道怎么藏起自己的脚印，' },
      { text: '浮萍一道开。', pinyin: 'fú píng yī dào kāi.', tts: '浮萍一道开。', explain: '小船推开绿色浮萍，留下一条小水路！' },
    ],
    keywords: [
      { word: '小娃', pinyin: 'xiǎo wá', explain: '可爱的小朋友' },
      { word: '白莲', pinyin: 'bái lián', explain: '雪白雪白的荷花和莲蓬' },
      { word: '小', pinyin: 'xiǎo', explain: '小小的船和小小的娃' },
    ],
    hotspots: [
      { x: 48, y: 48, emoji: '🛶', label: '小船', say: '小娃娃轻轻地划着小船向前走。' },
      { x: 64, y: 66, emoji: '🪷', label: '白莲', say: '池塘里开着香喷喷的白荷花！' },
      { x: 30, y: 74, emoji: '〰️', label: '水路', say: '浮萍被小船分开，露出一道弯弯的水痕。' },
    ],
    fillBlank: { lineIdx: 1, char: '白', distractors: ['黑', '红', '绿'], tip: '偷采什么颜色的莲花回呀？' },
  },
  {
    id: 'meihua',
    title: '梅花',
    dynasty: '宋',
    author: '王安石',
    theme: '冬雪与心意',
    img: 'img/poem_meihua.webp',
    sticker: { id: 'poem_meihua', icon: '🌺', name: '傲雪梅花' },
    funNote: '冬天别的花都怕冷睡觉了，只有梅花勇敢地在雪地里开出漂亮的小花，还会飘出淡淡的香味呢！',
    lines: [
      { text: '墙角数枝梅，', pinyin: 'qiáng jiǎo shù zhī méi,', tts: '墙角数枝梅，', explain: '白白的墙角边长着几枝漂亮的梅花。' },
      { text: '凌寒独自开。', pinyin: 'líng hán dú zì kāi.', tts: '凌寒独自开。', explain: '天气那么冷，它勇敢地自己开放啦。' },
      { text: '遥知不是雪，', pinyin: 'yáo zhī bù shì xuě,', tts: '遥知不是雪，', explain: '远远一看就知道那不是白雪，' },
      { text: '为有暗香来。', pinyin: 'wèi yǒu àn xiāng lái.', tts: '为有暗香来。', explain: '因为风儿吹来了甜甜淡淡的梅花香！' },
    ],
    keywords: [
      { word: '梅', pinyin: 'méi', explain: '冬天开花、最勇敢的梅花' },
      { word: '雪', pinyin: 'xuě', explain: '洁白的冬雪' },
      { word: '香', pinyin: 'xiāng', explain: '好好闻的梅花香味' },
    ],
    hotspots: [
      { x: 52, y: 42, emoji: '🌸', label: '梅花', say: '粉白粉白的梅花不怕冷，开得多精神！' },
      { x: 26, y: 72, emoji: '❄️', label: '白雪', say: '墙角堆着软绵绵的雪花，好清凉。' },
      { x: 76, y: 26, emoji: '🌬️', label: '花香', say: '吸一口气——哇，有淡淡的梅花香味！' },
    ],
    fillBlank: { lineIdx: 2, char: '雪', distractors: ['花', '云', '水'], tip: '遥知不是什么呀？冬天白白凉凉的。' },
  },
  {
    id: 'yuanri',
    title: '元日',
    dynasty: '宋',
    author: '王安石',
    theme: '新年节日',
    img: 'img/poem_yuanri.webp',
    sticker: { id: 'poem_yuanri', icon: '🧨', name: '新年爆竹' },
    funNote: '过新年啦！噼里啪啦放爆竹，暖暖的春风吹进家门，家家户户都把门上旧的春联换成新的，一起迎接新的一年！',
    lines: [
      { text: '爆竹声中一岁除，', pinyin: 'bào zhú shēng zhōng yí suì chú,', tts: '爆竹声中一岁除，', explain: '噼里啪啦的爆竹声里，旧的一年过去啦。' },
      { text: '春风送暖入屠苏。', pinyin: 'chūn fēng sòng nuǎn rù tú sū.', tts: '春风送暖入屠苏。', explain: '暖暖的春风吹进家里，屋子里暖洋洋的。' },
      { text: '千门万户曈曈日，', pinyin: 'qiān mén wàn hù tóng tóng rì,', tts: '千门万户曈曈日，', explain: '早上的太阳红红亮亮，照着千家万户。' },
      { text: '总把新桃换旧符。', pinyin: 'zǒng bǎ xīn táo huàn jiù fú.', tts: '总把新桃换旧符。', explain: '大家都把门上旧的桃符，换成新的春联啦！' },
    ],
    keywords: [
      { word: '爆竹', pinyin: 'bào zhú', explain: '过年放的鞭炮，噼里啪啦响' },
      { word: '春风', pinyin: 'chūn fēng', explain: '春天暖暖的风' },
      { word: '新桃', pinyin: 'xīn táo', explain: '新的桃符，就像今天贴的春联' },
    ],
    hotspots: [
      { x: 47, y: 46, emoji: '🧨', label: '爆竹', say: '噼里啪啦！爆竹一响，新年就到啦。小朋友要离远一点，让大人来放哦。' },
      { x: 54, y: 30, emoji: '☀️', label: '新年的太阳', say: '新年第一天的太阳，红红亮亮，照着每一户人家。' },
      { x: 90, y: 50, emoji: '🚪', label: '新春联', say: '大家把旧的春联撕下来，贴上红红的新春联，真喜庆！' },
    ],
    fillBlank: { lineIdx: 1, char: '春', distractors: ['秋', '冬', '夏'], tip: '什么风送暖呀？新年一到，哪个季节就要来啦？' },
  }
);

V3_DATA.books.push(
  {
    id: 'find_spring',
    title: '春天藏在哪里？',
    tag: '古诗 + 识字',
    cover: 'img/book_spring_cover.webp',
    sticker: { id: 'book_find_spring', icon: '🌼', name: '寻春小狐狸' },
    pages: [
      {
        kind: 'cover',
        img: 'img/book_spring_cover.webp',
        title: '春天藏在哪里？',
        subtitle: '拿着放大镜找找春天、学汉字',
        say: '今天我们一起来读绘本：《春天藏在哪里？》。',
      },
      {
        kind: 'story',
        img: 'img/book_spring_cover.webp',
        text: '天气变暖啦！小狐狸豆豆拿着放大镜出门：“春天藏在哪里呢？”',
        pinyin: 'xiǎo hú li ná zhe fàng dà jìng chū mén zhǎo chūn tiān.',
        badge: '认识新字：春、花、草',
        hotspots: [
          { x: 46, y: 50, emoji: '🦊', label: '豆豆', say: '豆豆背着蓝围巾，出发去找春天啦！' },
          { x: 72, y: 42, emoji: '🦋', label: '蝴蝶', say: '黄蝴蝶飞舞起来，春天来啦！' },
          { x: 26, y: 68, emoji: '🌼', label: '小花', say: '一朵朵小花睁开眼睛笑啦。' },
        ],
      },
      {
        kind: 'story',
        img: 'img/book_spring_creek.webp',
        text: '小溪叮咚响，冰块融化成清清的水；柳枝长出绿嫩芽，桃花笑红了脸！',
        pinyin: 'xiǎo xī dīng dōng xiǎng, táo huā kāi le.',
        badge: '认识新字：水、鸟、风',
        hotspots: [
          { x: 56, y: 68, emoji: '💧', label: '流水', say: '哗啦啦，小河醒过来，欢快地唱着歌！' },
          { x: 68, y: 34, emoji: '🐦', label: '小鸟', say: '处处闻啼鸟！还记得《春晓》里的这句诗吗？' },
          { x: 26, y: 32, emoji: '🌸', label: '桃花', say: '粉嘟嘟的桃花开在温暖的春风里。' },
        ],
      },
      {
        kind: 'quiz',
        img: 'img/book_spring_creek.webp',
        text: '听一听古诗《春晓》：“春眠不觉晓，处处闻啼（ ）。”是哪个字呀？',
        pinyin: 'chù chù wén tí ( ? ).',
        question: '处处闻啼（ ）',
        options: ['鸟', '鱼', '山', '雪'],
        answer: '鸟',
        afterSay: '答对啦！处处闻啼鸟，春天的小鸟最爱唱歌啦！',
      },
      {
        kind: 'story',
        img: 'img/book_spring_party.webp',
        text: '啊，原来春天不在盒子里，它藏在花瓣、绿叶、小鸟和好朋友的笑声里！',
        pinyin: 'chūn tiān cáng zài huā bàn hé xiào shēng lǐ!',
        badge: '找到春天啦！',
        hotspots: [
          { x: 50, y: 58, emoji: '🐰', label: '好朋友', say: '小兔子、小青蛙和豆豆一起跳舞呢！' },
          { x: 34, y: 26, emoji: '🌸', label: '花瓣雨', say: '春风吹过，粉色的花瓣轻轻飘下来。' },
        ],
      },
      {
        kind: 'ending',
        img: 'img/book_spring_party.webp',
        text: '春天真美呀！下次出门散步时，也一起用眼睛和耳朵找一找春天吧！',
        prompts: [
          '你最喜欢春天的什么颜色、什么花，还是哪一种小动物？',
          '夏天、秋天、冬天又藏在哪里呢？',
        ],
        say: '故事讲完啦！和爸爸妈妈聊一聊，然后点击盖章领取寻春小狐狸贴纸！',
      },
    ],
  },
  {
    id: 'pip_red_hat',
    title: "Pip's Red Hat",
    tag: '英语双语绘本',
    cover: 'img/book_pip_cover.webp',
    sticker: { id: 'book_pip_red_hat', icon: '🧢', name: 'Pip 红帽徽章' },
    pages: [
      {
        kind: 'cover',
        img: 'img/book_pip_cover.webp',
        title: "Pip's Red Hat",
        subtitle: '用简单英文找一找小红帽！',
        say: "Let's read: Pip's Red Hat! 一起来读双语小绘本。",
      },
      {
        kind: 'story',
        img: 'img/book_pip_cover.webp',
        text: 'Pip is a happy dog. Pip has a big red hat!（小狗皮普有一顶小红帽！）',
        pinyin: 'red hat = 红帽子  |  dog = 小狗',
        badge: '新单词: dog / red / hat',
        hotspots: [
          { x: 50, y: 30, emoji: '🧢', label: 'red hat', say: 'Red hat! 红红的帽子真帅气！' },
          { x: 50, y: 58, emoji: '🐶', label: 'dog', say: 'Dog! Pip is a happy dog!' },
          { x: 76, y: 66, emoji: '🌼', label: 'flower', say: 'Green grass and pretty flowers.' },
        ],
      },
      {
        kind: 'story',
        img: 'img/book_pip_wind.webp',
        text: 'Whoosh! The wind blows! Where is the red hat?（呼呼刮风啦！帽子飞哪儿去了？）',
        pinyin: 'wind = 风  |  cat = 小猫  |  bird = 小鸟',
        badge: '快找一找 red hat!',
        hotspots: [
          { x: 56, y: 26, emoji: '🧢', label: 'red hat', say: 'Look! The red hat is flying in the sky!' },
          { x: 26, y: 56, emoji: '🐱', label: 'cat', say: 'Meow! A surprised orange cat!' },
          { x: 76, y: 36, emoji: '🐦', label: 'bird', say: 'Tweet! A little blue bird!' },
        ],
      },
      {
        kind: 'quiz',
        img: 'img/book_pip_wind.webp',
        text: 'Who wears the red hat? 是哪一个小动物戴红帽子呢？',
        pinyin: 'dog / cat / duck',
        question: 'Pip is a ...',
        options: ['🐶 dog', '🐱 cat', '🦆 duck', '🐟 fish'],
        answer: '🐶 dog',
        afterSay: 'Yes! Pip is a dog! 小狗皮普！',
      },
      {
        kind: 'story',
        img: 'img/book_pip_found.webp',
        text: 'The yellow duck and the cat help Pip. "Here is your red hat!" "Thank you!"',
        pinyin: 'duck = 鸭子  |  Thank you = 谢谢你',
        badge: '好朋友互相帮忙！',
        hotspots: [
          { x: 32, y: 56, emoji: '🦆', label: 'duck', say: 'Quack quack! A kind yellow duck!' },
          { x: 64, y: 54, emoji: '🐶', label: 'Pip', say: 'Thank you, friends!' },
        ],
      },
      {
        kind: 'ending',
        img: 'img/book_pip_found.webp',
        text: '好朋友帮忙找回了小红帽！记住今天的小单词：dog、cat、duck、red hat。',
        prompts: [
          '家里有没有 red（红色）的东西？一起找找看吧！',
          '有人帮了我们的忙，用英语怎么说谢谢呢？（Thank you!）',
        ],
        say: 'Awesome! 绘本读完啦，快盖章领取红帽徽章吧！',
      },
    ],
  }
);

/* ------------------------------------------------------------------ 新增趣味关卡生成器 */
Object.assign(V3_GEN, {
  /* 数学新增 1：数一数 · 点点乐 */
  count10(count = 12) {
    const items = ['🍎', '🍓', '🌟', '🦆', '🌸', '🎈', '🍪', '🐟'];
    const qs = [];
    for (let i = 0; i < count; i++) {
      const n = rand(2, 10);
      const e = pick(items);
      const vals = shuffle([n, ...[n - 2, n - 1, n + 1, n + 2].filter(v => v >= 1 && v <= 12 && v !== n)].slice(0, 4));
      if (!vals.includes(n)) vals[0] = n;
      const fin = shuffle(vals);
      const cells = Array.from({ length: n }, () => `<span>${e}</span>`).join('');
      qs.push({
        t: 'c',
        masteryKey: `math:count:${n}`,
        stage: `<div class="grp">${cells}</div>`,
        text: '仔细数一数，一共有几个呀？',
        say: [zhClip('仔细数一数，画面里一共有多少个呢？')],
        opts: fin.map(v => ({ b: v })),
        ans: fin.indexOf(n),
        after: [zhClip(`一共是 ${n} 个！`)],
      });
    }
    return qs;
  },

  /* 数学新增 2：比大小 · 鳄鱼大嘴巴 */
  compare10(count = 12) {
    const qs = [];
    for (let i = 0; i < count; i++) {
      const a = rand(1, 15);
      let b = rand(1, 15);
      if (i % 5 === 0) b = a;
      const ans = a > b ? '>' : (a < b ? '<' : '=');
      const opts = ['>', '<', '='];
      const hint = a > b ? '左边更大！' : (a < b ? '右边更大！' : '两边一样大！');
      qs.push({
        t: 'c',
        masteryKey: `math:cmp:${a}?${b}`,
        stage: `<div class="eq"><span>${a}</span> <span class="blank">?</span> <span>${b}</span></div><div class="hint">大嘴巴总是朝着更大的数哦</div>`,
        text: `${a} 和 ${b}，谁更大？`,
        say: [zhClip('比一比，哪一边更大呢？')],
        opts: opts.map(s => ({ b: s, l: s === '>' ? '大于' : (s === '<' ? '小于' : '等于') })),
        ans: opts.indexOf(ans),
        after: [zhClip(hint)],
      });
    }
    return qs;
  },

  /* 数学新增 3：认识形状 · 图形乐园 */
  shapes() {
    const list = [
      { svg: '<circle cx="50" cy="50" r="34" fill="#ff7b6b"/>', name: '圆形', tip: '圆溜溜，没有角', real: '⚽ 皮球' },
      { svg: '<polygon points="50,14 86,82 14,82" fill="#f5a623"/>', name: '三角形', tip: '有三条边和三个角', real: '🍕 披萨' },
      { svg: '<rect x="18" y="18" width="64" height="64" rx="4" fill="#4aa8ff"/>', name: '正方形', tip: '四条边一样长', real: '🎁 方盒子' },
      { svg: '<rect x="10" y="28" width="80" height="44" rx="4" fill="#4cc38a"/>', name: '长方形', tip: '两条长边，两条短边', real: '📖 课本' },
      { svg: '<ellipse cx="50" cy="50" rx="40" ry="26" fill="#8d7bd8"/>', name: '椭圆形', tip: '长长圆圆像鸡蛋', real: '🥚 鸡蛋' },
      { svg: '<polygon points="50,12 61,39 90,41 68,60 75,88 50,73 25,88 32,60 10,41 39,39" fill="#ffb300"/>', name: '五角星', tip: '有五个尖尖的角', real: '⭐ 星星' },
    ];
    return list.flatMap(sh => {
      const others = shuffle(list.filter(x => x.name !== sh.name)).slice(0, 3);
      const opts = shuffle([sh, ...others]);
      return [
        {
          t: 'c',
          masteryKey: `math:shape:${sh.name}`,
          stage: `<svg width="160" height="160" viewBox="0 0 100 100">${sh.svg}</svg>`,
          text: `这个图形叫什么名字？`,
          say: [zhClip(`看一看，${sh.tip}，这是什么形状呢？`)],
          opts: opts.map(o => ({ b: o.name, c: 'txt' })),
          ans: opts.indexOf(sh),
          after: [zhClip(`这是${sh.name}！生活中像${sh.real}。`)],
        },
        {
          t: 'c',
          masteryKey: `math:shape-real:${sh.name}`,
          stage: `<div class="pic">${sh.real.split(' ')[0]}</div><div class="hint">${sh.real.split(' ')[1]}</div>`,
          text: `它像哪一种图形呢？`,
          say: [zhClip(`${sh.real.split(' ')[1]}看起来像哪一种形状呢？`)],
          opts: opts.map(o => ({ b: o.name, c: 'txt' })),
          ans: opts.indexOf(sh),
          after: [zhClip(`${sh.real.split(' ')[1]}像${sh.name}！`)],
        },
      ];
    });
  },

  /* 数学新增 4：凑十找朋友 · 连连看 */
  pairSum10(count = 10) {
    const all = [[1, 9], [2, 8], [3, 7], [4, 6], [5, 5]];
    const qs = [];
    for (let i = 0; i < count; i++) {
      const set = shuffle(all).slice(0, 4);
      const left = set.map(p => ({ b: String(p[0]), c: 'num' }));
      const rightRaw = set.map(p => ({ b: String(p[1]), c: 'num' }));
      const rIdx = shuffle([0, 1, 2, 3]);
      qs.push({
        t: 'p',
        masteryKey: 'math:pair10',
        text: '把合起来等于 10 的好朋友连在一起！',
        say: [zhClip('谁和谁加起来等于十呢？点上面一个数，再点下面一个数连起来！')],
        left,
        right: rIdx.map(j => rightRaw[j]),
        match: [0, 1, 2, 3].map(j => rIdx.indexOf(j)),
        after: [zhClip('凑十好朋友全部连对啦！')],
      });
    }
    return qs;
  },

  /* 数学新增 5：邻居数字 · 前后是谁 */
  neighbor20(count = 12) {
    const qs = [];
    for (let i = 0; i < count; i++) {
      const mid = rand(2, 19);
      const mode = i % 3; // 0: 缺左, 1: 缺中, 2: 缺右
      const ans = mode === 0 ? mid - 1 : (mode === 1 ? mid : mid + 1);
      const a = mode === 0 ? '?' : mid - 1;
      const b = mode === 1 ? '?' : mid;
      const c = mode === 2 ? '?' : mid + 1;
      const vals = shuffle([ans, ...[ans - 2, ans - 1, ans + 1, ans + 2].filter(v => v >= 0 && v <= 22 && v !== ans)].slice(0, 4));
      if (!vals.includes(ans)) vals[0] = ans;
      const fin = shuffle(vals);
      qs.push({
        t: 'c',
        masteryKey: `math:nb:${mid}`,
        stage: `<div class="row train"><span class="loco">🚂</span><span class="car${a === '?' ? ' q' : ''}">${a}</span><span class="car${b === '?' ? ' q' : ''}">${b}</span><span class="car${c === '?' ? ' q' : ''}">${c}</span></div>`,
        text: '问号车厢上的数字应该是几？',
        say: [zhClip('小火车上的数是挨着排队的，问号这里应该是几呢？')],
        opts: fin.map(v => ({ b: v })),
        ans: fin.indexOf(ans),
        after: [zhClip(`${mid - 1}，${mid}，${mid + 1}！`)],
      });
    }
    return qs;
  },

  /* 语文新增 1：部首小魔法 */
  radicals() {
    const groups = [
      { rad: '氵', name: '三点水', mean: '和水有关', words: ['江', '河', '海', '洗'], wrong: ['花', '松', '猫', '晴'] },
      { rad: '艹', name: '草字头', mean: '和花草植物有关', words: ['花', '草', '叶', '苗'], wrong: ['河', '唱', '铁', '鱼'] },
      { rad: '口', name: '口字旁', mean: '和嘴巴有关', words: ['吃', '喝', '唱', '叫'], wrong: ['树', '海', '草', '打'] },
      { rad: '木', name: '木字旁', mean: '和树木木头有关', words: ['树', '林', '桃', '桥'], wrong: ['洗', '叶', '蛙', '灯'] },
      { rad: '虫', name: '虫字旁', mean: '和小虫子有关', words: ['蛙', '蝶', '蜂', '蚁'], wrong: ['江', '花', '吃', '桃'] },
      { rad: '日', name: '日字旁', mean: '和太阳时间有关', words: ['明', '早', '晚', '晴'], wrong: ['河', '林', '唱', '草'] },
    ];
    const out = [];
    groups.forEach(g => {
      const ok = pick(g.words);
      const opts = shuffle([ok, ...shuffle(g.wrong).slice(0, 3)]);
      out.push({
        t: 'c',
        masteryKey: `zh:rad:${g.rad}`,
        stage: `<div class="word big">${g.rad}</div><div class="hint">${g.name}（${g.mean}）</div>`,
        text: `哪一个字带有“${g.name}”魔法？`,
        say: [zhClip(`${g.name}${g.mean}。找一找，下面哪个字是${g.name}家族的？`)],
        opts: opts.map(w => ({ b: w, c: 'txt' })),
        ans: opts.indexOf(ok),
        after: [zhClip(`对啦！“${ok}”就是${g.name}，${g.mean}！`)],
      });
      const ok2 = g.words[(g.words.indexOf(ok) + 1) % g.words.length];
      const opts2 = shuffle([ok2, ...shuffle(g.wrong).slice(0, 3)]);
      out.push({
        t: 'c',
        masteryKey: `zh:rad2:${g.rad}`,
        stage: `<div class="word big">${g.rad}</div><div class="hint">${g.name}</div>`,
        text: `再找一个“${g.name}”的字！`,
        say: [zhClip(`再来找一找，哪一个字也是${g.mean}？`)],
        opts: opts2.map(w => ({ b: w, c: 'txt' })),
        ans: opts2.indexOf(ok2),
        after: [zhClip(`太棒啦！${ok2}！`)],
      });
    });
    return out;
  },

  /* 语文新增 2：声母小火车 */
  pinyin1() {
    const list = [
      { s: 'b', w: '爸爸', e: '👨' },
      { s: 'p', w: '苹果', e: '🍎' },
      { s: 'm', w: '小猫', e: '🐱' },
      { s: 'f', w: '飞机', e: '✈️' },
      { s: 'd', w: '大象', e: '🐘' },
      { s: 't', w: '兔子', e: '🐰' },
      { s: 'n', w: '牛奶', e: '🥛' },
      { s: 'l', w: '梨子', e: '🍐' },
      { s: 'g', w: '小狗', e: '🐶' },
      { s: 'h', w: '花朵', e: '🌸' },
    ];
    return list.map(it => {
      const others = shuffle(list.filter(x => x.s !== it.s)).slice(0, 3);
      const opts = shuffle([it, ...others]);
      return {
        t: 'c',
        masteryKey: `zh:py:${it.s}`,
        stage: `<div class="pic">${it.e}</div><div class="word">${it.w}</div>`,
        text: `“${it.w}”是哪个声母开头的？`,
        say: [zhClip(`听一听，${it.w}的第一个声母是什么呢？`)],
        opts: opts.map(o => ({ b: o.s, c: 'txt' })),
        ans: opts.indexOf(it),
        after: [zhClip(`${it.s}，${it.w}！`)],
      };
    });
  },

  /* 语文新增 3：趣味小成语 */
  idioms4() {
    const list = [
      { name: '一石二鸟', e: '🪨🐦', clue: '扔一颗石头，惊起两只小鸟，形容做一件事得到两个好处。' },
      { name: '守株待兔', e: '🌳🐰', clue: '一直坐在大树桩旁等小兔子自己撞上来。' },
      { name: '井底之蛙', e: '🐸⭕', clue: '青蛙住在深井里，以为天空只有井口那么大。' },
      { name: '狐假虎威', e: '🦊🐯', clue: '小狐狸走在老虎前面，借着老虎的威风吓跑别的小动物。' },
      { name: '画蛇添足', e: '🐍🦶', clue: '本来蛇画好了，却又多此一举给蛇加上了脚。' },
      { name: '亡羊补牢', e: '🐑🔧', clue: '小羊跑丢了，赶紧把破洞修补好，以后就不会再丢啦。' },
      { name: '对牛弹琴', e: '🐮🎹', clue: '对着奶牛弹好听的琴，可奶牛根本听不懂呀。' },
      { name: '拔苗助长', e: '🌱✋', clue: '嫌禾苗长得慢，用手把它往上拔，结果反而枯萎啦。' },
    ];
    return list.map(it => {
      const others = shuffle(list.filter(x => x.name !== it.name)).slice(0, 3);
      const opts = shuffle([it, ...others]);
      return {
        t: 'c',
        masteryKey: `zh:idiom:${it.name}`,
        stage: `<div class="pic">${it.e}</div>`,
        text: `听故事猜成语！`,
        say: [zhClip(`听小故事猜成语：${it.clue}`)],
        opts: opts.map(o => ({ b: o.name, c: 'line' })),
        ans: opts.indexOf(it),
        after: [zhClip(`这就是成语“${it.name}”！`)],
      };
    });
  },

  /* 英语新增 1：ABC 字母排排队 */
  abcOrder(count = 10) {
    const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const qs = [];
    for (let i = 0; i < count; i++) {
      const start = rand(0, abc.length - 4);
      const seq = abc.slice(start, start + 4).split('');
      const tiles = shuffle(seq.slice());
      if (tiles.join('') === seq.join('')) tiles.reverse();
      qs.push({
        t: 'o',
        masteryKey: `en:abc:${seq[0]}`,
        stage: `<div class="row train"><span class="loco">🚂</span></div>`,
        text: `把这 4 个字母按 ABC 顺序排好！`,
        say: [zhClip('把字母宝宝按ABC的顺序排进小火车吧！')],
        tiles: tiles.map(ch => ({ b: ch, c: 'num' })),
        ans: seq,
        after: [enClip(seq.join(', ') + '!')],
      });
    }
    return qs;
  },

  /* 英语新增 2：大小写字母找朋友 */
  upperLower(count = 10) {
    const tricky = 'ABDEFGHLMNPQRT'.split('');
    const qs = [];
    for (let i = 0; i < count; i++) {
      const pick4 = shuffle(tricky).slice(0, 4);
      const left = pick4.map(ch => ({ b: ch, c: 'num', a: enClip(ch) }));
      const rawR = pick4.map(ch => ({ b: ch.toLowerCase(), c: 'num', a: enClip(ch) }));
      const rIdx = shuffle([0, 1, 2, 3]);
      qs.push({
        t: 'p',
        masteryKey: `en:ul:${pick4[0]}`,
        text: '帮大写字母找到它的小写好朋友！',
        say: [zhClip('上面是大写字母，下面是小写字母，帮它们连一连吧！')],
        left,
        right: rIdx.map(j => rawR[j]),
        match: [0, 1, 2, 3].map(j => rIdx.indexOf(j)),
        after: [enClip('Great job!')],
      });
    }
    return qs;
  },

  /* 英语新增 3：身体与心情 */
  bodyAndFeel() {
    const words = [
      { w: 'eye', zh: '眼睛', e: '👁️' },
      { w: 'ear', zh: '耳朵', e: '👂' },
      { w: 'nose', zh: '鼻子', e: '👃' },
      { w: 'mouth', zh: '嘴巴', e: '👄' },
      { w: 'hand', zh: '小手', e: '✋' },
      { w: 'foot', zh: '小脚', e: '🦶' },
      { w: 'happy', zh: '开心', e: '😄' },
      { w: 'sad', zh: '难过', e: '😢' },
      { w: 'angry', zh: '生气', e: '😠' },
      { w: 'sleepy', zh: '困啦', e: '😴' },
    ];
    return words.map(it => {
      const others = shuffle(words.filter(x => x.w !== it.w)).slice(0, 3);
      const opts = shuffle([it, ...others]);
      return {
        t: 'c',
        masteryKey: `en:bf:${it.w}`,
        stage: `<div class="word">${it.w}</div>`,
        text: `哪一个是 ${it.w}？`,
        say: [zhClip('听一听，哪一个是'), enClip(it.w + '?')],
        opts: opts.map(o => ({ b: o.e })),
        ans: opts.indexOf(it),
        after: [enClip(it.w + '.'), zhClip(it.zh + '。')],
      };
    });
  },

  /* 科学新增 1：四季小达人 */
  seasons() {
    const items = [
      { e: '🌸', label: '桃花盛开', s: '春天', why: '春天暖暖的，花儿都开了。' },
      { e: '🦋', label: '蝴蝶飞舞', s: '春天', why: '春天有很多小花，蝴蝶最爱飞来。' },
      { e: '🍦', label: '吃冰淇淋', s: '夏天', why: '夏天热乎乎的，吃冰淇淋凉快一下。' },
      { e: '🍉', label: '冰西瓜', s: '夏天', why: '夏天吃甜丝丝的西瓜真解渴。' },
      { e: '🍂', label: '黄叶落下来', s: '秋天', why: '秋天变凉了，树叶变黄飘落。' },
      { e: '🌾', label: '稻谷成熟', s: '秋天', why: '秋天是丰收的季节！' },
      { e: '⛄', label: '堆雪人', s: '冬天', why: '冬天会下雪，可以堆雪人！' },
      { e: '🧣', label: '戴围巾', s: '冬天', why: '冬天冷呼呼的，要穿厚衣服戴围巾。' },
    ];
    const seas = ['春天', '夏天', '秋天', '冬天'];
    return items.map(it => ({
      t: 'c',
      masteryKey: `sci:season:${it.label}`,
      stage: `<div class="pic">${it.e}</div><div class="hint">${it.label}</div>`,
      text: '这是哪一个季节呢？',
      say: [zhClip(`${it.label}，通常是哪一个季节呢？`)],
      opts: seas.map(s => ({ b: s, c: 'txt' })),
      ans: seas.indexOf(it.s),
      after: [zhClip(it.why)],
    }));
  },

  /* 科学新增 2：垃圾分类小卫士 */
  trashSort() {
    const bins = ['♻️ 可回收物', '🥬 厨余垃圾', '🔋 有害垃圾', '🗑️ 其他垃圾'];
    const items = [
      { e: '📦', name: '旧纸箱', b: 0, why: '纸箱还能回收做成新纸哦！' },
      { e: '🥤', name: '塑料瓶', b: 0, why: '干净的塑料瓶属于可回收物。' },
      { e: '📰', name: '旧报纸', b: 0, why: '旧报纸可以回收再利用。' },
      { e: '🍌', name: '香蕉皮', b: 1, why: '香蕉皮会烂掉变成肥料，是厨余垃圾。' },
      { e: '🍎', name: '苹果核', b: 1, why: '吃剩的水果核是厨余垃圾。' },
      { e: '🥬', name: '菜叶子', b: 1, why: '菜叶子属于厨余垃圾。' },
      { e: '🔋', name: '废电池', b: 2, why: '废电池里有坏东西，要放进有害垃圾桶！' },
      { e: '💊', name: '过期药', b: 2, why: '过期药品是有害垃圾，不能乱扔。' },
      { e: '🧻', name: '用过的纸巾', b: 3, why: '脏纸巾不能回收，放进其他垃圾桶。' },
      { e: '🦴', name: '大骨头', b: 3, why: '特别硬的大骨头一般放进其他垃圾桶。' },
    ];
    return items.map(it => ({
      t: 'c',
      masteryKey: `sci:trash:${it.name}`,
      stage: `<div class="pic">${it.e}</div><div class="hint">${it.name}</div>`,
      text: `${it.name}要扔进哪个垃圾桶？`,
      say: [zhClip(`${it.name}应该扔进哪一个垃圾桶呢？`)],
      opts: bins.map(b => ({ b, c: 'line' })),
      ans: it.b,
      after: [zhClip(it.why)],
    }));
  },
});
