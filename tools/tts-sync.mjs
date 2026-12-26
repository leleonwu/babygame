#!/usr/bin/env node
/**
 * 垚垚学习岛 v3 离线语音增量合成工具
 *
 * 使用方法（推荐在 tools/ 下临时安装 msedge-tts，不会污染主项目）：
 *   cd tools && npm install --no-save msedge-tts && cd ..
 *   node tools/tts-sync.mjs
 *
 * 功能：
 *   - 自动扫描 V3_DATA（古诗/绘本/花园商店）与 V3_GEN（各关卡）中的全部朗读句
 *   - 按 md5(voice|rate|text).slice(0,10) 仅合成 audio/ 下缺失的 mp3
 *   - 重建 js/v3-audio-map.js 供 js/core.js 的 zhClip / enClip 直接离线播放
 */
import fs from 'node:fs';
import vm from 'node:vm';
import crypto from 'node:crypto';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const audioDir = path.join(root, 'audio');
const ZH_VOICE = 'zh-CN-XiaoyiNeural';
const ZH_RATE = '-8%';
const EN_VOICE = 'en-US-AnaNeural';
const EN_RATE = '-15%';

function cid(voice, rate, text) {
  return crypto.createHash('md5').update(`${voice}|${rate}|${text}`).digest('hex').slice(0, 10);
}

function collectClips() {
  const map = new Map();
  const add = (lang, text) => {
    if (!text || typeof text !== 'string') return;
    const clean = text.trim();
    if (!clean) return;
    const voice = lang === 'en' ? EN_VOICE : ZH_VOICE;
    const rate = lang === 'en' ? EN_RATE : ZH_RATE;
    const key = `${lang}|${clean}`;
    if (!map.has(key)) map.set(key, { lang, voice, rate, text: clean, id: cid(voice, rate, clean) });
  };

  const ctx = {
    console, Math, Date, JSON, Array, Object, String, Number, Boolean, RegExp, Set, Map,
    Promise, setTimeout, clearTimeout, setInterval: () => 0, clearInterval: () => {},
    document: { hidden: false, documentElement: { classList: { toggle() {} } }, querySelector: () => null, querySelectorAll: () => [] },
    localStorage: { getItem: () => null, setItem: () => {} },
    Audio: function () {}, window: {}, __add: add,
  };
  vm.createContext(ctx);
  for (const f of ['js/core.js', 'js/store.js', 'js/bank.js', 'js/v3-data.js', 'js/v3-extra.js', 'js/season.js', 'js/math-fun.js']) {
    vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
  }
  vm.runInContext(`
    zhClip = (t, tts) => { __add('zh', tts || t); return { t, l: 'zh-CN', tts: tts || t }; };
    enClip = (t) => { __add('en', t); return { t, l: 'en-US', tts: t }; };
  `, ctx);
  const { V3_DATA, V3_GEN } = vm.runInContext('({ V3_DATA, V3_GEN })', ctx);

  for (const p of V3_DATA.poems) {
    add('zh', `${p.title}，${p.dynasty}，${p.author}。`);
    for (const ln of p.lines) { add('zh', ln.tts || ln.text); add('zh', ln.text); }
    add('zh', p.funNote + ' 点一点下面的词语，听听它们的意思吧！');
    for (const kw of p.keywords) add('zh', `${kw.word}，${kw.explain}。`);
    for (const h of p.hotspots) add('zh', h.say);
    add('zh', p.fillBlank.tip);
    add('zh', '答对啦！' + p.lines[p.fillBlank.lineIdx].text);
    add('zh', `最后一步，把《${p.title}》的四句诗按顺序排好吧！`);
    add('zh', `哇，你真是个厉害的小诗人！获得${p.sticker.name}！`);
  }
  for (const b of V3_DATA.books) {
    for (const p of b.pages) {
      if (p.say) add('zh', p.say);
      if (p.text) add('zh', p.text);
      if (p.taskPrompt) add('zh', p.text + ' ' + p.taskPrompt);
      if (p.afterSay) add('zh', p.afterSay);
      if (p.hotspots) for (const h of p.hotspots) add('zh', h.say);
    }
  }
  for (const it of V3_DATA.shopItems) add('zh', `太好了！兑换了${it.name}！`);

  // 读取 app.js 中的关卡引导句
  for (const f of ['js/app.js', 'js/guard.js', 'js/parent.js', 'js/arcade.js', 'js/season.js', 'js/arcade2.js', 'js/studio.js', 'js/math-fun.js']) {
    const fp = path.join(root, f);
    if (!fs.existsSync(fp)) continue;
    const src = fs.readFileSync(fp, 'utf8');
    for (const m of src.matchAll(/(zh|en)Clip\('([^']+)'\)/g)) add(m[1], m[2]);
  }
  [
    '欢迎来到豆豆的小花园！用收集的星星，可以兑换小礼物装扮这里哦。',
    '呼啊，小狐狸豆豆有点困啦。我们玩了好一会儿，一起看看远处的大树和蓝天，让眼睛休息一下吧！',
    '现在盘子里一共有多少个呢？点一点数字。',
    '点一点，把食物放进小动物的盘子里吧！',
    '点一点吃掉几个，看看还剩多少？',
    '比一比，哪一边更大呢？',
    '左边更大！',
    '右边更大！',
    '两边一样大！',
    '来温柔地复习一下刚刚卡壳的小题目吧！',
  ].forEach(t => add('zh', t));

  V3_GEN.hanziOrigins();
  V3_GEN.phonics(13);
  V3_GEN.shapes();
  V3_GEN.pinyin1();
  V3_GEN.idioms4();
  V3_GEN.bodyAndFeel();
  V3_GEN.seasons();
  V3_GEN.trashSort();
  if (V3_GEN.xmasWords) V3_GEN.xmasWords();
  if (V3_GEN.nyWords) V3_GEN.nyWords();
  if (V3_GEN.nyHanzi) V3_GEN.nyHanzi();
  vm.runInContext('if (typeof MathFun !== "undefined") MathFun.allClips();', ctx);

  const radGroups = [
    { name: '三点水', mean: '和水有关', words: ['江', '河', '海', '洗'] },
    { name: '草字头', mean: '和花草植物有关', words: ['花', '草', '叶', '苗'] },
    { name: '口字旁', mean: '和嘴巴有关', words: ['吃', '喝', '唱', '叫'] },
    { name: '木字旁', mean: '和树木木头有关', words: ['树', '林', '桃', '桥'] },
    { name: '虫字旁', mean: '和小虫子有关', words: ['蛙', '蝶', '蜂', '蚁'] },
    { name: '日字旁', mean: '和太阳时间有关', words: ['明', '早', '晚', '晴'] },
  ];
  for (const g of radGroups) {
    add('zh', `${g.name}${g.mean}。找一找，下面哪个字是${g.name}家族的？`);
    add('zh', `再来找一找，哪一个字也是${g.mean}？`);
    for (const w of g.words) { add('zh', `对啦！“${w}”就是${g.name}，${g.mean}！`); add('zh', `太棒啦！${w}！`); }
  }

  add('zh', '仔细数一数，画面里一共有多少个呢？');
  for (let n = 2; n <= 10; n++) add('zh', `一共是 ${n} 个！`);
  add('zh', '小火车上的数是挨着排队的，问号这里应该是几呢？');
  for (let m = 2; m <= 19; m++) add('zh', `${m - 1}，${m}，${m + 1}！`);
  add('zh', '谁和谁加起来等于十呢？点上面一个数，再点下面一个数连起来！');
  add('zh', '凑十好朋友全部连对啦！');
  add('zh', '把字母宝宝按ABC的顺序排进小火车吧！');
  const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let i = 0; i <= abc.length - 4; i++) add('en', abc.slice(i, i + 4).split('').join(', ') + '!');
  add('zh', '上面是大写字母，下面是小写字母，帮它们连一连吧！');
  for (const ch of 'ABDEFGHLMNPQRT') add('en', ch);
  add('en', 'Great job!');

  const foods = V3_GEN._foods;
  for (let a = 1; a <= 9; a++) {
    for (const f of foods) add('zh', `果盒里有${a}${f.m}${f.name}。点一点空格子，把果盒装满十个，看看还要再放几${f.m}？`);
    add('zh', `满十啦！${a}和${10 - a}是好朋友，合起来是10！`);
  }
  for (const [a, b] of [[8,4],[9,3],[8,5],[7,5],[9,4],[8,6],[7,4],[9,5],[6,5],[9,6]]) {
    const need = 10 - a, left = b - need;
    for (const f of foods) add('zh', `来变凑十魔法啦！左边有${a}${f.m}，先从右边移${need}${f.m}过来凑满十。算一算${a}加${b}等于多少？`);
    add('zh', `太聪明了！先凑满十，再加上剩下的${left}，所以${a}加${b}等于${a + b}。`);
  }
  for (const [a, b] of [[12,4],[11,3],[13,5],[14,6],[12,5],[11,4],[13,4],[15,7],[14,5],[12,3]]) {
    for (const f of foods) add('zh', `果盒里一共有${a}${f.m}${f.name}。请点一点拿走${b}${f.m}，看看还剩下几${f.m}？`);
    add('zh', `${a}减${b}等于${a - b}！`);
  }
  for (let tot = 3; tot <= 5; tot++) for (let a = 1; a < tot; a++) {
    const b = tot - a;
    for (const f of foods) add('zh', `这里有${tot}${f.m}${f.name}。请把${a}${f.m}放进左边的篮子，剩下的${b}${f.m}放进右边的篮子！`);
    add('zh', `真棒！${tot}可以分成${a}和${b}。`);
  }
  for (let a = 1; a <= 3; a++) for (let b = 1; b <= 5 - a; b++) for (const ani of V3_GEN._animals) {
    add('zh', `${a}加${b}等于${a + b}！${ani.name}真开心！`);
  }
  for (let a = 3; a <= 5; a++) for (let b = 1; b < a; b++) add('zh', `${a}减${b}等于${a - b}！`);

  const enFoods = [
    { sg: 'apple', pl: 'apples', zh: '苹果' },
    { sg: 'banana', pl: 'bananas', zh: '香蕉' },
    { sg: 'egg', pl: 'eggs', zh: '鸡蛋' },
    { sg: 'cookie', pl: 'cookies', zh: '饼干' },
  ];
  const numEn = ['', 'one', 'two', 'three', 'four'];
  add('zh', '听指令，把对的食物放进盘子里：');
  for (const ani of V3_GEN._animals) for (const f of enFoods) for (let n = 1; n <= 4; n++) {
    add('en', `Give the ${ani.en} ${numEn[n]} ${n === 1 ? f.sg : f.pl}.`);
    add('en', `Great! ${numEn[n]} ${n === 1 ? f.sg : f.pl}!`);
    add('zh', `给${ani.name}${n}个${f.zh}！`);
  }
  return [...map.values()];
}

const clips = collectClips();
const todo = clips.filter(c => !fs.existsSync(path.join(audioDir, c.id + '.mp3')));
console.log(`扫描到 ${clips.length} 条语音，缺失 ${todo.length} 条。`);

function writeMap() {
  const mapObj = {};
  for (const c of clips) {
    if (fs.existsSync(path.join(audioDir, c.id + '.mp3'))) mapObj[`${c.lang}|${c.text}`] = c.id;
  }
  fs.writeFileSync(
    path.join(root, 'js/v3-audio-map.js'),
    '/* 由 tools/tts-sync.mjs 自动生成：v3 文本 -> audio/<id>.mp3 映射 */\nconst V3_AUDIO = ' + JSON.stringify(mapObj) + ';\n',
    'utf8'
  );
  console.log(`已更新 js/v3-audio-map.js（共 ${Object.keys(mapObj).length} 条映射）`);
}

if (todo.length === 0 || process.argv.includes('--map-only')) {
  writeMap();
  process.exit(0);
}

const require = createRequire(import.meta.url);
let MsEdgeTTS, OUTPUT_FORMAT;
try {
  ({ MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts'));
} catch {
  console.error('未找到 msedge-tts，请先在 tools/ 下运行：npm install --no-save msedge-tts');
  process.exit(1);
}

fs.mkdirSync(audioDir, { recursive: true });
async function synthOne(item) {
  const out = path.join(audioDir, item.id + '.mp3');
  const tmp = out + '.part';
  for (let attempt = 1; attempt <= 4; attempt++) {
    let tts = null;
    try {
      tts = new MsEdgeTTS();
      await tts.setMetadata(item.voice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      const { audioStream } = tts.toStream(item.text, { rate: item.rate });
      await new Promise((resolve, reject) => {
        const ws = fs.createWriteStream(tmp);
        const timer = setTimeout(() => { ws.destroy(); reject(new Error('timeout')); }, 25000);
        audioStream.pipe(ws);
        audioStream.on('error', e => { clearTimeout(timer); reject(e); });
        ws.on('error', e => { clearTimeout(timer); reject(e); });
        ws.on('finish', () => { clearTimeout(timer); resolve(); });
      });
      tts.close();
      if (fs.statSync(tmp).size > 400) { fs.renameSync(tmp, out); return true; }
      throw new Error('empty mp3');
    } catch (e) {
      try { if (tts) tts.close(); } catch {}
      try { if (fs.existsSync(tmp)) fs.unlinkSync(tmp); } catch {}
      if (attempt === 4) { console.error(`失败: ${item.id} ${item.text.slice(0, 30)} => ${e.message}`); return false; }
      await new Promise(r => setTimeout(r, 800 * attempt));
    }
  }
  return false;
}

let idx = 0, ok = 0, fail = 0;
async function worker() {
  while (true) {
    const i = idx++;
    if (i >= todo.length) return;
    if (await synthOne(todo[i])) ok++; else fail++;
    const done = ok + fail;
    if (done % 50 === 0 || done === todo.length) console.log(`进度: ${done}/${todo.length} (成功=${ok}, 失败=${fail})`);
  }
}
await Promise.all(Array.from({ length: 6 }, worker));
writeMap();
if (fail > 0) process.exit(1);
