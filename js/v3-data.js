'use strict';
/* 豆豆学习岛 v3 课程内容：诗画亭、互动绘本、十格阵/分物数学、象形汉字、英语Phonics/听指令、贴纸花园 */

const V3_DATA = {
  /* ------------------------------------------------------------------ 诗画亭（首批 6 首完整互动古诗） */
  poems: [
    {
      id: 'yonge',
      title: '咏鹅',
      dynasty: '唐',
      author: '骆宾王',
      theme: '春日童趣',
      img: 'img/poem_yonge.webp',
      sticker: { id: 'poem_yonge', icon: '🦢', name: '白鹅贴纸' },
      funNote: '小诗人骆宾王七岁时，看见大白鹅在水里快乐地游，就写下了这首可爱的诗！',
      lines: [
        { text: '鹅，鹅，鹅，', pinyin: 'é, é, é,', tts: '鹅，鹅，鹅，', explain: '大白鹅叫起来啦！' },
        { text: '曲项向天歌。', pinyin: 'qū xiàng xiàng tiān gē.', tts: '曲项向天歌。', explain: '弯弯的脖子朝着天空唱歌。' },
        { text: '白毛浮绿水，', pinyin: 'bái máo fú lǜ shuǐ,', tts: '白毛浮绿水，', explain: '雪白的羽毛漂浮在碧绿的池水上。' },
        { text: '红掌拨清波。', pinyin: 'hóng zhǎng bō qīng bō.', tts: '红掌拨清波。', explain: '红红的小脚掌轻轻划开清澈的水波。' },
      ],
      keywords: [
        { word: '白毛', pinyin: 'bái máo', explain: '鹅身上雪白的羽毛' },
        { word: '绿水', pinyin: 'lǜ shuǐ', explain: '碧绿清澈的池塘水' },
        { word: '红掌', pinyin: 'hóng zhǎng', explain: '大白鹅红红的脚掌' },
      ],
      hotspots: [
        { x: 50, y: 40, emoji: '🦢', label: '白鹅', say: '大白鹅弯着脖子，朝天唱歌呢！鹅，鹅，鹅！' },
        { x: 38, y: 74, emoji: '🌊', label: '绿水', say: '清清绿绿的池水，一圈一圈晃荡起来。' },
        { x: 20, y: 20, emoji: '🌿', label: '柳枝', say: '春天的柳枝轻轻垂在水面上。' },
      ],
      fillBlank: { lineIdx: 2, char: '白', distractors: ['红', '黑', '大'], tip: '鹅的羽毛是什么颜色呀？' },
    },
    {
      id: 'chunxiao',
      title: '春晓',
      dynasty: '唐',
      author: '孟浩然',
      theme: '春日童趣',
      img: 'img/poem_chunxiao.webp',
      sticker: { id: 'poem_chunxiao', icon: '🌸', name: '春花贴纸' },
      funNote: '春天的早晨睡得好香呀！醒来听到小鸟唧唧喳喳，院子里落了好多粉色的花瓣。',
      lines: [
        { text: '春眠不觉晓，', pinyin: 'chūn mián bù jué xiǎo,', tts: '春眠不觉晓，', explain: '春天睡觉太舒服，不知不觉天就亮了。' },
        { text: '处处闻啼鸟。', pinyin: 'chù chù wén tí niǎo.', tts: '处处闻啼鸟。', explain: '到处都能听到小鸟清脆的叫声。' },
        { text: '夜来风雨声，', pinyin: 'yè lái fēng yǔ shēng,', tts: '夜来风雨声，', explain: '昨天夜里刮风又下雨。' },
        { text: '花落知多少。', pinyin: 'huā luò zhī duō shǎo.', tts: '花落知多少。', explain: '不知道吹落了多少朵漂亮的小花呢。' },
      ],
      keywords: [
        { word: '春', pinyin: 'chūn', explain: '暖暖的春天' },
        { word: '鸟', pinyin: 'niǎo', explain: '在枝头唱歌的小鸟' },
        { word: '花', pinyin: 'huā', explain: '粉粉的桃花瓣' },
      ],
      hotspots: [
        { x: 64, y: 34, emoji: '🐦', label: '啼鸟', say: '叽叽喳喳！小鸟在桃花枝上唱歌呢。' },
        { x: 38, y: 72, emoji: '🌸', label: '落花', say: '昨晚刮风下雨，好多花瓣飘落在地上啦。' },
        { x: 24, y: 36, emoji: '🪟', label: '木窗', say: '推开小木窗，春天的太阳照进来啦！' },
      ],
      fillBlank: { lineIdx: 1, char: '鸟', distractors: ['鱼', '马', '雨'], tip: '处处闻啼什么呀？会飞爱唱歌哦。' },
    },
    {
      id: 'jingyesi',
      title: '静夜思',
      dynasty: '唐',
      author: '李白',
      theme: '日月山水',
      img: 'img/poem_jingyesi.webp',
      sticker: { id: 'poem_jingyesi', icon: '🌙', name: '明月贴纸' },
      funNote: '李白在安静的夜晚看见窗前圆圆的亮月亮，心里特别想念远方的家和亲人。',
      lines: [
        { text: '床前明月光，', pinyin: 'chuáng qián míng yuè guāng,', tts: '床前明月光，', explain: '明亮的月光照在小床前面。' },
        { text: '疑是地上霜。', pinyin: 'yí shì dì shàng shuāng.', tts: '疑是地上霜。', explain: '白花花的，好像地上结了一层白霜。' },
        { text: '举头望明月，', pinyin: 'jǔ tóu wàng míng yuè,', tts: '举头望明月，', explain: '抬起头看看天上圆圆的月亮。' },
        { text: '低头思故乡。', pinyin: 'dī tóu sī gù xiāng.', tts: '低头思故乡。', explain: '低下头，就想起了爸爸妈妈和故乡。' },
      ],
      keywords: [
        { word: '月光', pinyin: 'yuè guāng', explain: '月亮洒下来的银色光芒' },
        { word: '举头', pinyin: 'jǔ tóu', explain: '抬起头往上看' },
        { word: '低头', pinyin: 'dī tóu', explain: '低下头往下看（和举头相反哦）' },
      ],
      hotspots: [
        { x: 64, y: 26, emoji: '🌕', label: '明月', say: '圆圆的月亮，挂在星星闪闪的夜空里。' },
        { x: 52, y: 74, emoji: '✨', label: '月光', say: '银白色的月光照在木地板上，像白霜一样。' },
        { x: 25, y: 58, emoji: '🛏️', label: '小床', say: '夜深了，小朋友躺在暖暖的小床上看月亮。' },
      ],
      fillBlank: { lineIdx: 0, char: '月', distractors: ['日', '星', '云'], tip: '晚上照亮床前的是明什么光？' },
    },
    {
      id: 'hua',
      title: '画',
      dynasty: '唐',
      author: '王维',
      theme: '春日童趣',
      img: 'img/poem_hua.webp',
      sticker: { id: 'poem_hua', icon: '🖼️', name: '山水画贴纸' },
      funNote: '这其实是一首有趣的谜语诗哦！远看有山有水有花有鸟，可是走近一听却没有声音——谜底就是一幅画！',
      lines: [
        { text: '远看山有色，', pinyin: 'yuǎn kàn shān yǒu sè,', tts: '远看山有色，', explain: '远远地看，青山碧绿碧绿的，颜色真美。' },
        { text: '近听水无声。', pinyin: 'jìn tīng shuǐ wú shēng.', tts: '近听水无声。', explain: '走近去听，小河流水却一点声音也没有。' },
        { text: '春去花还在，', pinyin: 'chūn qù huā hái zài,', tts: '春去花还在，', explain: '春天已经过去了，可是花儿还是开着。' },
        { text: '人来鸟不惊。', pinyin: 'rén lái niǎo bù jīng.', tts: '人来鸟不惊。', explain: '人走过来了，小鸟却一点儿也不害怕飞走。' },
      ],
      keywords: [
        { word: '山', pinyin: 'shān', explain: '远处高高的青山' },
        { word: '水', pinyin: 'shuǐ', explain: '流下来却没有声音的画中之水' },
        { word: '远近', pinyin: 'yuǎn jìn', explain: '一对反义词哦！' },
      ],
      hotspots: [
        { x: 54, y: 24, emoji: '⛰️', label: '青山', say: '远远望去，青山绿绿的，像画出来的一样。' },
        { x: 45, y: 55, emoji: '💧', label: '静水', say: '咦，流水怎么一点声音也没有呀？因为它是画呀！' },
        { x: 74, y: 66, emoji: '🐦', label: '小鸟', say: '小鸟稳稳地站在枝头，人走近也不飞走。' },
      ],
      fillBlank: { lineIdx: 0, char: '山', distractors: ['天', '人', '水'], tip: '远看什么有颜色？' },
    },
    {
      id: 'dengguanquelou',
      title: '登鹳雀楼',
      dynasty: '唐',
      author: '王之涣',
      theme: '日月山水',
      img: 'img/poem_dengguanquelou.webp',
      sticker: { id: 'poem_dengguanquelou', icon: '🏯', name: '高楼贴纸' },
      funNote: '站得越高，看得就越远！小朋友想看到更漂亮的风景，也要勇敢往上爬一层楼哦。',
      lines: [
        { text: '白日依山尽，', pinyin: 'bái rì yī shān jìn,', tts: '白日依山尽，', explain: '金黄的太阳贴着远山，慢慢落下去啦。' },
        { text: '黄河入海流。', pinyin: 'huáng hé rù hǎi liú.', tts: '黄河入海流。', explain: '长长的黄河闪着金光，一路奔向大海。' },
        { text: '欲穷千里目，', pinyin: 'yù qióng qiān lǐ mù,', tts: '欲穷千里目，', explain: '如果想要看到一千里那么远的风景，' },
        { text: '更上一层楼。', pinyin: 'gèng shàng yī céng lóu.', tts: '更上一层楼。', explain: '就要再往高处走上一层楼！' },
      ],
      keywords: [
        { word: '白日', pinyin: 'bái rì', explain: '天空里明亮的太阳' },
        { word: '黄河', pinyin: 'huáng hé', explain: '我国一条又长又宽的大河' },
        { word: '目', pinyin: 'mù', explain: '就是我们的眼睛！' },
      ],
      hotspots: [
        { x: 64, y: 28, emoji: '🌅', label: '落日', say: '红通通的太阳，正靠着大山慢慢落下去。' },
        { x: 56, y: 66, emoji: '🏞️', label: '黄河', say: '金色的大河弯弯曲曲流向远方的大海。' },
        { x: 20, y: 48, emoji: '🏯', label: '鹳雀楼', say: '爬上高高的楼，就能看到更远的世界啦！' },
      ],
      fillBlank: { lineIdx: 0, char: '日', distractors: ['月', '火', '田'], tip: '白什么依山尽？说的是傍晚的太阳。' },
    },
    {
      id: 'minnong',
      title: '悯农',
      dynasty: '唐',
      author: '李绅',
      theme: '田野生命',
      img: 'img/poem_minnong.webp',
      sticker: { id: 'poem_minnong', icon: '🍚', name: '香米饭贴纸' },
      funNote: '我们每天吃的香喷喷的白米饭，都是农民伯伯顶着大太阳辛辛苦苦种出来的，所以要光盘不浪费哦！',
      lines: [
        { text: '锄禾日当午，', pinyin: 'chú hé rì dāng wǔ,', tts: '锄禾日当午，', explain: '中午大太阳火辣辣的时候，农民伯伯还在田里除草。' },
        { text: '汗滴禾下土。', pinyin: 'hàn dī hé xià tǔ.', tts: '汗滴禾下土。', explain: '一颗一颗的汗珠，滴进了禾苗下面的泥土里。' },
        { text: '谁知盘中餐，', pinyin: 'shuí zhī pán zhōng cān,', tts: '谁知盘中餐，', explain: '有谁知道碗里香喷喷的米饭，' },
        { text: '粒粒皆辛苦。', pinyin: 'lì lì jiē xīn kǔ.', tts: '粒粒皆辛苦。', explain: '每一粒都是那么不容易、那么辛苦种出来的呀！' },
      ],
      keywords: [
        { word: '土', pinyin: 'tǔ', explain: '庄稼生长的泥土' },
        { word: '午', pinyin: 'wǔ', explain: '太阳高高挂的中午' },
        { word: '米饭', pinyin: 'mǐ fàn', explain: '我们要珍惜每一粒米饭' },
      ],
      hotspots: [
        { x: 52, y: 18, emoji: '☀️', label: '太阳', say: '中午的太阳照得田里暖洋洋、热呼呼的。' },
        { x: 46, y: 58, emoji: '🧑‍🌾', label: '农民伯伯', say: '农民伯伯弯着腰照顾禾苗，流了好多汗水。' },
        { x: 26, y: 74, emoji: '🌱', label: '禾苗', say: '小禾苗喝饱阳光和水，长大就能变成香米饭！' },
      ],
      fillBlank: { lineIdx: 1, char: '土', distractors: ['水', '木', '山'], tip: '汗珠滴到了禾苗下面的什么里？' },
    },
  ],

  /* ------------------------------------------------------------------ 绘本书屋（首本 7 页跨学科水彩互动绘本） */
  books: [
    {
      id: 'berry_bear',
      title: '小熊的十颗草莓',
      tag: '数学 + 分享',
      cover: 'img/book_berry_cover.webp',
      sticker: { id: 'book_berry_bear', icon: '🍓', name: '分享小熊' },
      pages: [
        {
          kind: 'cover',
          img: 'img/book_berry_cover.webp',
          title: '小熊的十颗草莓',
          subtitle: '一边读故事，一边学减法与分享',
          say: '今天我们一起来读绘本：《小熊的十颗草莓》。',
        },
        {
          kind: 'story',
          img: 'img/book_berry_cover.webp',
          text: '晴朗的早上，小熊去草地上摘了十颗又红又甜的草莓，装进小篮子里。',
          pinyin: 'qíng lǎng de zǎo shàng, xiǎo xióng zhāi le shí kē cǎo méi.',
          badge: '现在有 10 颗草莓',
          hotspots: [
            { x: 50, y: 66, emoji: '🍓', label: '数草莓', say: '一、二、三……足足有十颗红彤彤的草莓呢！' },
            { x: 30, y: 36, emoji: '🐻', label: '小熊', say: '小熊开心得笑眯眯的！' },
            { x: 76, y: 28, emoji: '🌼', label: '小花', say: '草地上开满了春天的白色小雏菊。' },
          ],
        },
        {
          kind: 'share',
          img: 'img/book_berry_share1.webp',
          text: '路上遇见小兔子，它闻到了香味。小熊说：“送你两颗草莓吧！”',
          pinyin: 'sòng gěi xiǎo tù zǐ liǎng kē cǎo méi.',
          taskPrompt: '点一点篮子里的草莓，送 2 颗给小兔子吧！',
          startCount: 10,
          giveCount: 2,
          friendEmoji: '🐰',
          friendName: '小兔子',
          itemEmoji: '🍓',
          afterSay: '10 颗草莓送给小兔子 2 颗，10 减 2，还剩 8 颗啦！',
        },
        {
          kind: 'share',
          img: 'img/book_berry_share2.webp',
          text: '大树下，小松鼠挥挥大尾巴。小熊笑着说：“小松鼠，给你三颗！”',
          pinyin: 'gěi xiǎo sōng shǔ sān kē cǎo méi.',
          taskPrompt: '再点 3 颗草莓，送给小松鼠吧！',
          startCount: 8,
          giveCount: 3,
          friendEmoji: '🐿️',
          friendName: '小松鼠',
          itemEmoji: '🍓',
          afterSay: '8 颗草莓送给小松鼠 3 颗，8 减 3，还剩 5 颗啦！',
        },
        {
          kind: 'share',
          img: 'img/book_berry_share3.webp',
          text: '池塘边遇到小青蛙和小狐狸豆豆，小熊开心极了，送给它们一共两颗草莓。',
          pinyin: 'yī gòng sòng gěi tā men liǎng kē cǎo méi.',
          taskPrompt: '请送 2 颗草莓给池塘边的好朋友吧！',
          startCount: 5,
          giveCount: 2,
          friendEmoji: '🐸🦊',
          friendName: '青蛙和豆豆',
          itemEmoji: '🍓',
          afterSay: '5 颗草莓又送出去 2 颗，5 减 2，篮子里还剩 3 颗草莓啦！',
        },
        {
          kind: 'quiz',
          img: 'img/book_berry_picnic.webp',
          text: '大家围坐在野餐布上开心极了！小朋友，篮子里还剩下几颗草莓呢？',
          pinyin: 'lán zi lǐ hái shèng xià jǐ kē cǎo méi ne?',
          question: '现在篮子里还有几颗草莓？',
          options: [2, 3, 5, 4],
          answer: 3,
          afterSay: '对啦！还剩下 3 颗！好朋友一起分享，草莓变得更加甜啦！',
        },
        {
          kind: 'ending',
          img: 'img/book_berry_picnic.webp',
          text: '故事讲完啦！分享让草莓变得更甜，也让大家都笑眯眯的。',
          prompts: [
            '如果你是小熊，你最想把草莓分给谁呀？',
            '我们平时在家里或幼儿园，有没有和别人分享过好吃的或玩具呢？',
          ],
          say: '故事讲完啦！和爸爸妈妈聊一聊这两个小问题，然后点击盖章领取贴纸吧！',
        },
      ],
    },
  ],

  /* ------------------------------------------------------------------ 象形变变变（汉字溯源小游戏） */
  hanziOrigins: [
    { zi: '日', py: 'rì', word: '太阳', desc: '古人画一个圆圈，中间加一点，就变成了“日”字。',
      picto: '<circle cx="50" cy="50" r="28" fill="none" stroke="#ff7a2f" stroke-width="8"/><circle cx="50" cy="50" r="6" fill="#ff7a2f"/>' },
    { zi: '月', py: 'yuè', word: '月亮', desc: '弯弯的月牙加上两条云纹，慢慢变成了今天的“月”。',
      picto: '<path d="M62 20 A30 30 0 1 0 62 80 A20 26 0 1 1 62 20 Z" fill="none" stroke="#f5a623" stroke-width="7" stroke-linejoin="round"/><line x1="34" y1="44" x2="48" y2="44" stroke="#f5a623" stroke-width="5" stroke-linecap="round"/><line x1="34" y1="58" x2="47" y2="58" stroke="#f5a623" stroke-width="5" stroke-linecap="round"/>' },
    { zi: '山', py: 'shān', word: '大山', desc: '三座高高低低的山峰连在一起，就是“山”字。',
      picto: '<path d="M16 74 L30 42 L44 74 L50 26 L56 74 L70 46 L84 74 Z" fill="none" stroke="#4cc38a" stroke-width="7" stroke-linejoin="round"/>' },
    { zi: '水', py: 'shuǐ', word: '流水', desc: '中间弯弯的大河，两边溅起小水花，就是“水”。',
      picto: '<path d="M50 18 Q40 42 50 54 Q60 66 50 82" fill="none" stroke="#38b6ff" stroke-width="7" stroke-linecap="round"/><path d="M26 30 Q30 46 22 68" fill="none" stroke="#38b6ff" stroke-width="5" stroke-linecap="round"/><path d="M74 30 Q70 46 78 68" fill="none" stroke="#38b6ff" stroke-width="5" stroke-linecap="round"/>' },
    { zi: '火', py: 'huǒ', word: '火苗', desc: '像跳动的火焰和飞起来的小火星，这就是“火”。',
      picto: '<path d="M50 18 Q68 44 64 68 Q50 84 36 68 Q32 44 50 18 Z" fill="none" stroke="#ff5722" stroke-width="7" stroke-linejoin="round"/><path d="M26 52 L32 62" stroke="#ff9800" stroke-width="5" stroke-linecap="round"/><path d="M74 52 L68 62" stroke="#ff9800" stroke-width="5" stroke-linecap="round"/>' },
    { zi: '木', py: 'mù', word: '树木', desc: '上面伸出树枝，下面扎进树根，站直了就是“木”。',
      picto: '<line x1="50" y1="18" x2="50" y2="82" stroke="#8d6e63" stroke-width="7" stroke-linecap="round"/><path d="M26 32 Q50 48 74 32" fill="none" stroke="#4cc38a" stroke-width="7" stroke-linecap="round"/><path d="M26 76 Q50 58 74 76" fill="none" stroke="#8d6e63" stroke-width="7" stroke-linecap="round"/>' },
    { zi: '口', py: 'kǒu', word: '嘴巴', desc: '张开圆圆的小嘴巴，就是“口”字。',
      picto: '<ellipse cx="50" cy="50" rx="28" ry="20" fill="none" stroke="#e91e63" stroke-width="7"/>' },
    { zi: '田', py: 'tián', word: '田地', desc: '一块一块整齐划分的农田，中间有小路，就是“田”。',
      picto: '<rect x="22" y="22" width="56" height="56" rx="8" fill="none" stroke="#66bb6a" stroke-width="7"/><line x1="50" y1="22" x2="50" y2="78" stroke="#66bb6a" stroke-width="6"/><line x1="22" y1="50" x2="78" y2="50" stroke="#66bb6a" stroke-width="6"/>' },
    { zi: '雨', py: 'yǔ', word: '下雨', desc: '乌云底下掉下来一颗一颗的小雨滴，就是“雨”。',
      picto: '<line x1="20" y1="24" x2="80" y2="24" stroke="#5c6bc0" stroke-width="7" stroke-linecap="round"/><path d="M24 38 L76 38 L76 74" fill="none" stroke="#5c6bc0" stroke-width="5"/><path d="M24 38 L24 74" stroke="#5c6bc0" stroke-width="5"/><line x1="50" y1="24" x2="50" y2="74" stroke="#5c6bc0" stroke-width="5"/><circle cx="37" cy="50" r="3.5" fill="#38b6ff"/><circle cx="37" cy="64" r="3.5" fill="#38b6ff"/><circle cx="63" cy="50" r="3.5" fill="#38b6ff"/><circle cx="63" cy="64" r="3.5" fill="#38b6ff"/>' },
    { zi: '鱼', py: 'yú', word: '小鱼', desc: '尖尖的鱼头、有鱼鳞的身体和尾巴，就是“鱼”。',
      picto: '<ellipse cx="50" cy="48" rx="18" ry="24" fill="none" stroke="#00acc1" stroke-width="6"/><path d="M40 70 L50 84 L60 70" fill="none" stroke="#00acc1" stroke-width="6" stroke-linejoin="round"/><line x1="34" y1="44" x2="66" y2="44" stroke="#00acc1" stroke-width="4"/><line x1="50" y1="26" x2="50" y2="68" stroke="#00acc1" stroke-width="4"/>' },
  ],

  /* ------------------------------------------------------------------ 英语 Phonics 首音表 */
  phonics: [
    { l: 'A', low: 'a', word: 'apple', zh: '苹果', e: '🍎', sound: 'a, a, apple!' },
    { l: 'B', low: 'b', word: 'ball', zh: '皮球', e: '⚽', sound: 'b, b, ball!' },
    { l: 'C', low: 'c', word: 'cat', zh: '小猫', e: '🐱', sound: 'c, c, cat!' },
    { l: 'D', low: 'd', word: 'dog', zh: '小狗', e: '🐶', sound: 'd, d, dog!' },
    { l: 'E', low: 'e', word: 'egg', zh: '鸡蛋', e: '🥚', sound: 'e, e, egg!' },
    { l: 'F', low: 'f', word: 'fish', zh: '小鱼', e: '🐟', sound: 'f, f, fish!' },
    { l: 'G', low: 'g', word: 'grapes', zh: '葡萄', e: '🍇', sound: 'g, g, grapes!' },
    { l: 'H', low: 'h', word: 'hat', zh: '帽子', e: '🎩', sound: 'h, h, hat!' },
    { l: 'M', low: 'm', word: 'milk', zh: '牛奶', e: '🥛', sound: 'm, m, milk!' },
    { l: 'P', low: 'p', word: 'pig', zh: '小猪', e: '🐷', sound: 'p, p, pig!' },
    { l: 'R', low: 'r', word: 'rabbit', zh: '兔子', e: '🐰', sound: 'r, r, rabbit!' },
    { l: 'S', low: 's', word: 'sun', zh: '太阳', e: '☀️', sound: 's, s, sun!' },
    { l: 'T', low: 't', word: 'tree', zh: '大树', e: '🌳', sound: 't, t, tree!' },
  ],

  /* ------------------------------------------------------------------ 小狐狸花园与装扮商店 */
  shopItems: [
    { id: 'scarf_blue', name: '暖围巾', icon: '🧣', slot: 'hat', cost: 0, desc: '豆豆的默认小礼物' },
    { id: 'hat_red', name: '小蓝帽', icon: '🧢', slot: 'hat', cost: 3, desc: '戴上它去果园玩' },
    { id: 'hat_crown', name: '小皇冠', icon: '👑', slot: 'hat', cost: 6, desc: '闯关小冠军专属' },
    { id: 'hat_flower', name: '花环帽', icon: '🌼', slot: 'hat', cost: 5, desc: '春天采花戴头上' },
    { id: 'flower_pink', name: '小粉花', icon: '🌸', slot: 'garden', cost: 0, desc: '花园里开的第一朵花' },
    { id: 'sunflower', name: '向日葵', icon: '🌻', slot: 'garden', cost: 3, desc: '天天朝着太阳笑' },
    { id: 'butterfly', name: '小蝴蝶', icon: '🦋', slot: 'garden', cost: 4, desc: '在花园里飞舞' },
    { id: 'windmill', name: '彩虹风车', icon: '🌈', slot: 'garden', cost: 6, desc: '风一吹就转呀转' },
    { id: 'lamp', name: '星星灯', icon: '🌟', slot: 'garden', cost: 8, desc: '晚上照亮小狐狸家' },
    { id: 'tent', name: '小帐篷', icon: '⛺', slot: 'garden', cost: 10, desc: '和朋友一起露营读绘本' },
  ],
};

/* ------------------------------------------------------------------ 动态生成 v3 适龄互动题库 */
const V3_GEN = {
  _foods: [
    { e: '🍎', name: '苹果', m: '个' },
    { e: '🍓', name: '草莓', m: '颗' },
    { e: '🍪', name: '饼干', m: '块' },
    { e: '🍌', name: '香蕉', m: '根' },
    { e: '🥕', name: '胡萝卜', m: '根' },
  ],
  _animals: [
    { e: '🐰', name: '小兔子', en: 'rabbit' },
    { e: '🐻', name: '小熊', en: 'bear' },
    { e: '🐱', name: '小猫', en: 'cat' },
    { e: '🐶', name: '小狗', en: 'dog' },
    { e: '🐵', name: '小猴子', en: 'monkey' },
    { e: '🐼', name: '大熊猫', en: 'panda' },
  ],

  /* 1. 分苹果：5 以内数的分解（拖拽/点选到两个篮子） */
  split5(count = 12) {
    const qs = [];
    for (let i = 0; i < count; i++) {
      const total = rand(3, 5);
      const targetA = rand(1, total - 1);
      const targetB = total - targetA;
      const food = pick(this._foods);
      const sayText = `这里有${total}${food.m}${food.name}。请把${targetA}${food.m}放进左边的篮子，剩下的${targetB}${food.m}放进右边的篮子！`;
      qs.push({
        t: 'd',
        mode: 'split',
        masteryKey: `math:split:${total}=${targetA}+${targetB}`,
        total,
        targetA,
        targetB,
        item: food.e,
        itemName: food.name,
        text: `把 ${total} ${food.m}${food.name}分进两个篮子：左边 ${targetA}，右边 ${targetB}`,
        say: [zhClip(sayText)],
        after: [zhClip(`真棒！${total}可以分成${targetA}和${targetB}。`)],
      });
    }
    return qs;
  },

  /* 2. 小动物开派对：5 以内加减具象操作 */
  party5(count = 12) {
    const qs = [];
    for (let i = 0; i < count; i++) {
      const ani = pick(this._animals);
      const food = pick(this._foods);
      if (i % 2 === 0) {
        const a = rand(1, 3), b = rand(1, 5 - a);
        qs.push({
          t: 'd',
          mode: 'add',
          masteryKey: `math:add5:${a}+${b}`,
          have: a,
          add: b,
          item: food.e,
          friend: ani.e,
          text: `${ani.name}先有 ${a} ${food.m}，再送它 ${b} ${food.m}，一共几${food.m}？`,
          say: [zhClip(`${ani.name}盘子里有${a}${food.m}${food.name}，请你再点${b}${food.m}送给它，然后数一数一共有几${food.m}。`)],
          after: [zhClip(`${a}加${b}等于${a + b}！${ani.name}真开心！`)],
        });
      } else {
        const a = rand(3, 5), b = rand(1, a - 1);
        qs.push({
          t: 'd',
          mode: 'sub',
          masteryKey: `math:sub5:${a}-${b}`,
          have: a,
          sub: b,
          item: food.e,
          friend: ani.e,
          text: `有 ${a} ${food.m}${food.name}，吃掉 ${b} ${food.m}，还剩几${food.m}？`,
          say: [zhClip(`${ani.name}有${a}${food.m}${food.name}，请点一点吃掉${b}${food.m}，看看还剩下几${food.m}？`)],
          after: [zhClip(`${a}减${b}等于${a - b}！`)],
        });
      }
    }
    return qs;
  },

  /* 3. 十格果盒：凑成 10 */
  tenframe10(count = 12) {
    const qs = [];
    const seq = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 3, 6, 7]).slice(0, count);
    seq.forEach(a => {
      const need = 10 - a;
      const food = pick(this._foods);
      qs.push({
        t: 't',
        mode: 'make10',
        masteryKey: `math:bond10:${a}+${need}`,
        a,
        b: need,
        item: food.e,
        text: `果盒里已经有 ${a} ${food.m}，再放几${food.m}就满 10 啦？`,
        say: [zhClip(`果盒里有${a}${food.m}${food.name}。点一点空格子，把果盒装满十个，看看还要再放几${food.m}？`)],
        after: [zhClip(`满十啦！${a}和${need}是好朋友，合起来是10！`)],
      });
    });
    return qs;
  },

  /* 4. 凑十魔法：20 以内加法（双十格阵） */
  makeTen20(count = 10) {
    const pairsList = [[8, 4], [9, 3], [8, 5], [7, 5], [9, 4], [8, 6], [7, 4], [9, 5], [6, 5], [9, 6]];
    return shuffle(pairsList).slice(0, count).map(([a, b]) => {
      const need = 10 - a;
      const left = b - need;
      const food = pick(this._foods);
      return {
        t: 't',
        mode: 'bridgeAdd',
        masteryKey: `math:add20:${a}+${b}`,
        a,
        b,
        need,
        left,
        item: food.e,
        text: `凑十魔法：${a} + ${b} = ?`,
        say: [zhClip(`来变凑十魔法啦！左边有${a}${food.m}，先从右边移${need}${food.m}过来凑满十。算一算${a}加${b}等于多少？`)],
        after: [zhClip(`太聪明了！先凑满十，再加上剩下的${left}，所以${a}加${b}等于${a + b}。`)],
      };
    });
  },

  /* 5. 拆十果盒：20 以内减法（双十格阵） */
  subTen20(count = 10) {
    const pairsList = [[12, 4], [11, 3], [13, 5], [14, 6], [12, 5], [11, 4], [13, 4], [15, 7], [14, 5], [12, 3]];
    return shuffle(pairsList).slice(0, count).map(([a, b]) => {
      const food = pick(this._foods);
      return {
        t: 't',
        mode: 'bridgeSub',
        masteryKey: `math:sub20:${a}-${b}`,
        a,
        b,
        item: food.e,
        text: `有 ${a} ${food.m}，拿走 ${b} ${food.m}，还剩几${food.m}？`,
        say: [zhClip(`果盒里一共有${a}${food.m}${food.name}。请点一点拿走${b}${food.m}，看看还剩下几${food.m}？`)],
        after: [zhClip(`${a}减${b}等于${a - b}！`)],
      };
    });
  },

  /* 6. 英语 Phonics 首音启蒙 */
  phonics(count = 12) {
    const pool = V3_DATA.phonics;
    return shuffle(pool).slice(0, count).map(item => {
      const wrong = shuffle(pool.filter(x => x.l !== item.l)).slice(0, 3);
      const opts = shuffle([item, ...wrong]);
      return {
        t: 'c',
        masteryKey: `en:phonics:${item.l}`,
        stage: `<div class="pic">${item.e}</div><div class="word">${item.l} ${item.low}</div>`,
        text: `听一听，哪一个单词是 ${item.l} 开头的？`,
        say: [enClip(item.sound), zhClip(`哪一个是字母${item.l}开头的呢？`)],
        opts: opts.map(o => ({ b: o.e, l: o.word })),
        ans: opts.indexOf(item),
        after: [enClip(`${item.l}, ${item.word}!`), zhClip(`${item.zh}。`)],
      };
    });
  },

  /* 7. 英语听指令喂动物（listen-act） */
  listenAct(count = 10) {
    const foodMap = [
      { e: '🍎', sg: 'apple', pl: 'apples', zh: '苹果' },
      { e: '🍌', sg: 'banana', pl: 'bananas', zh: '香蕉' },
      { e: '🥚', sg: 'egg', pl: 'eggs', zh: '鸡蛋' },
      { e: '🍪', sg: 'cookie', pl: 'cookies', zh: '饼干' },
    ];
    const numEn = ['', 'one', 'two', 'three', 'four'];
    const out = [];
    for (let i = 0; i < count; i++) {
      const ani = pick(this._animals);
      const targetFood = pick(foodMap);
      const otherFood = pick(foodMap.filter(f => f.sg !== targetFood.sg));
      const n = rand(1, 4);
      const sentence = `Give the ${ani.en} ${numEn[n]} ${n === 1 ? targetFood.sg : targetFood.pl}.`;
      out.push({
        t: 'a',
        masteryKey: `en:act:${ani.en}:${targetFood.sg}`,
        ani,
        targetFood,
        otherFood,
        targetCount: n,
        sentence,
        text: sentence,
        say: [zhClip('听指令，把对的食物放进盘子里：'), enClip(sentence)],
        after: [enClip(`Great! ${numEn[n]} ${n === 1 ? targetFood.sg : targetFood.pl}!`), zhClip(`给${ani.name}${n}个${targetFood.zh}！`)],
      });
    }
    return out;
  },

  /* 8. 象形变变变（滑动变形看古字→汉字） */
  hanziOrigins() {
    return V3_DATA.hanziOrigins.map(item => ({
      t: 'x',
      masteryKey: `zh:origin:${item.zi}`,
      ...item,
      text: `拉一拉滑块，看“${item.zi}”怎么从图画变成汉字！`,
      say: [zhClip(`${item.desc}`)],
      after: [zhClip(`${item.zi}，${item.word}的${item.zi}！`)],
    }));
  },
};
