'use strict';
/* 节日装扮（v3.7.0）：圣诞节 + 新年（元旦 / 春节）
   自动时间窗：
     - 圣诞：12 月 15 日 ～ 12 月 26 日
     - 新年·元旦：12 月 27 日 ～ 1 月 3 日
     - 新年·春节：除夕前约 10 天（小年前后）～ 正月十五元宵节（农历日期按年份查表）
   家长面板「节日装扮」：自动 / 圣诞 / 新年 / 关闭
   每个节日每年一份礼物（圣诞礼物盒 / 新年红包），节日结束后花园装饰与压岁钱星星永久保留，限定关卡隐藏。 */

/* 春节（正月初一）日期表，可按需继续往后补 */
const CNY_DATES = {
  2027: '02-06', 2028: '01-26', 2029: '02-13', 2030: '02-03', 2031: '01-23',
  2032: '02-11', 2033: '01-31', 2034: '02-19', 2035: '02-08', 2036: '01-28',
};
const ZODIAC = ['鼠🐭', '牛🐮', '虎🐯', '兔🐰', '龙🐲', '蛇🐍', '马🐴', '羊🐑', '猴🐵', '鸡🐔', '狗🐶', '猪🐷'];

const SEASON_LINES = {
  greetGift: zhClip('圣诞快乐！我是小狐狸豆豆，我给你准备了一份圣诞礼物，快来打开看看吧！'),
  greet: zhClip('圣诞快乐！欢迎来到学习岛，今天也一起开心学习吧！'),
  giftOpen: zhClip('哇！是圣诞帽和圣诞树！已经帮你放进小花园啦，圣诞快乐！'),
  nyGreetGift: zhClip('新年快乐！我是小狐狸豆豆，我给你准备了一个大红包，快来打开看看吧！'),
  nyGreet: zhClip('新年快乐！欢迎来到学习岛，新的一年也一起开心学习吧！'),
  nyGiftOpen: zhClip('哇！红包里有八颗星星，还有大红灯笼和烟花！新年快乐，万事如意！'),
};

const XMAS_WORDS = [
  { en: 'Christmas tree', zh: '圣诞树', e: '🎄' },
  { en: 'Santa', zh: '圣诞老人', e: '🎅' },
  { en: 'gift', zh: '礼物', e: '🎁' },
  { en: 'snowman', zh: '雪人', e: '⛄' },
  { en: 'bell', zh: '铃铛', e: '🔔' },
  { en: 'star', zh: '星星', e: '⭐' },
  { en: 'reindeer', zh: '驯鹿', e: '🦌' },
  { en: 'sock', zh: '袜子', e: '🧦' },
];

const NY_WORDS = [
  { en: 'firework', zh: '烟花', e: '🎆' },
  { en: 'lantern', zh: '灯笼', e: '🏮' },
  { en: 'red envelope', zh: '红包', e: '🧧' },
  { en: 'dumpling', zh: '饺子', e: '🥟' },
  { en: 'dragon', zh: '龙', e: '🐲' },
  { en: 'drum', zh: '鼓', e: '🥁' },
  { en: 'orange', zh: '橙子', e: '🍊' },
  { en: 'fish', zh: '鱼', e: '🐟' },
];

/* 新年识字：优先用 5 岁常见字，配合年俗词 */
const NY_HANZI = [
  { zi: '年', word: '新年', e: '🎆' },
  { zi: '春', word: '春节', e: '🌸' },
  { zi: '福', word: '福气', e: '🧧' },
  { zi: '红', word: '红色', e: '🔴' },
  { zi: '灯', word: '灯笼', e: '🏮' },
  { zi: '喜', word: '欢喜', e: '😊' },
  { zi: '鱼', word: '年年有鱼', e: '🐟' },
  { zi: '大', word: '大吉大利', e: '🍊' },
];
const NY_HANZI_SIMILAR = { 年: '午牛手', 春: '看青夫', 福: '富幅副', 红: '江工虹', 灯: '火订打', 喜: '吉善嘉', 鱼: '角象鸟', 大: '太天犬' };

const XMAS_ITEMS = [
  { id: 'hat_santa', name: '圣诞帽', icon: '🎅', slot: 'hat', cost: 4, desc: '圣诞节限定', season: 'xmas' },
  { id: 'xmas_tree', name: '圣诞树', icon: '🎄', slot: 'garden', cost: 5, desc: '圣诞节限定', season: 'xmas' },
  { id: 'snowman', name: '小雪人', icon: '⛄', slot: 'garden', cost: 4, desc: '圣诞节限定', season: 'xmas' },
  { id: 'xmas_bell', name: '圣诞铃铛', icon: '🔔', slot: 'garden', cost: 3, desc: '圣诞节限定', season: 'xmas' },
  { id: 'xmas_gift', name: '礼物盒', icon: '🎁', slot: 'garden', cost: 3, desc: '圣诞节限定', season: 'xmas' },
];
const NY_ITEMS = [
  { id: 'ny_lantern', name: '大红灯笼', icon: '🏮', slot: 'garden', cost: 4, desc: '新年限定', season: 'newyear' },
  { id: 'ny_firework', name: '烟花', icon: '🎆', slot: 'garden', cost: 4, desc: '新年限定', season: 'newyear' },
  { id: 'ny_hongbao', name: '红包', icon: '🧧', slot: 'garden', cost: 3, desc: '新年限定', season: 'newyear' },
  { id: 'ny_orange', name: '大吉大利', icon: '🍊', slot: 'garden', cost: 3, desc: '新年限定', season: 'newyear' },
  { id: 'ny_dumpling', name: '饺子', icon: '🥟', slot: 'garden', cost: 3, desc: '新年限定', season: 'newyear' },
  { id: 'ny_dragon', name: '小金龙', icon: '🐲', slot: 'garden', cost: 6, desc: '新年限定', season: 'newyear' },
];

function _wordLevel(list, prefix) {
  return list.map(w => {
    const others = shuffle(list.filter(x => x.en !== w.en)).slice(0, 3);
    const opts = shuffle([w, ...others]);
    return {
      t: 'c',
      masteryKey: `en:${prefix}:${w.en}`,
      stage: `<div class="word">${w.en}</div>`,
      text: `哪一个是 ${w.en}？`,
      say: [zhClip('听一听，哪一个是'), enClip(w.en + '?')],
      opts: opts.map(o => ({ b: o.e })),
      ans: opts.indexOf(w),
      after: [enClip(w.en + '.'), zhClip(w.zh + '。')],
    };
  });
}

Object.assign(V3_GEN, {
  /* 气球岛限定：圣诞英语 / 新年英语 */
  xmasWords() { return _wordLevel(XMAS_WORDS, 'xmas'); },
  nyWords() { return _wordLevel(NY_WORDS, 'ny'); },

  /* 汉字村限定：新年识字（听音找字，干扰项优先选形近字） */
  nyHanzi() {
    return NY_HANZI.map(h => {
      const sim = (NY_HANZI_SIMILAR[h.zi] || '').split('');
      const pool = shuffle(sim).slice(0, 2).concat(shuffle(NY_HANZI.filter(x => x.zi !== h.zi).map(x => x.zi)).slice(0, 1));
      const opts = shuffle([h.zi, ...pool]);
      return {
        t: 'c',
        masteryKey: `zh:ny:${h.zi}`,
        stage: `<div class="pic">${h.e}</div><div class="hint">${h.word}</div>`,
        text: `听一听，哪一个是“${h.zi}”字？`,
        say: [zhClip(`哪一个是“${h.zi}”字呢？${h.word}的${h.zi}。`)],
        opts: opts.map(z => ({ b: z, c: 'txt' })),
        ans: opts.indexOf(h.zi),
        after: [zhClip(`${h.zi}，${h.word}的${h.zi}。`)],
      };
    });
  },
});

const Season = {
  QUIET_SCREENS: ['game', 'poemScreen', 'bookScreen', 'arcadeScreen', 'studioScreen'],
  ART: {
    xmas: { id: 'xmas_fox', title: '《圣诞快乐》', img: 'img/xmas_fox.webp' },
    newyear: { id: 'ny_fox', title: '《新年快乐》', img: 'img/ny_fox.webp' },
  },
  _cur: null,
  _fwTimer: 0,

  /* ---------------- 日期判断 ---------------- */
  _cnyDate(year) {
    const s = CNY_DATES[year];
    if (!s) return null;
    const [m, d] = s.split('-').map(Number);
    return new Date(year, m - 1, d);
  },
  /* 春节窗口：初一前 10 天 ～ 初一后 15 天（元宵） */
  _springInfo(d = new Date()) {
    for (const y of [d.getFullYear(), d.getFullYear() + 1]) {
      const c = this._cnyDate(y);
      if (!c) continue;
      const diff = Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - c) / 86400000);
      if (diff >= -10 && diff <= 15) return { year: y, diff };
    }
    return null;
  },
  _isXmas(d = new Date()) { return d.getMonth() === 11 && d.getDate() >= 15 && d.getDate() <= 26; },
  _isNewYearDay(d = new Date()) {
    const m = d.getMonth() + 1, day = d.getDate();
    return (m === 12 && day >= 27) || (m === 1 && day <= 3);
  },
  autoTheme(d = new Date()) {
    if (this._isXmas(d)) return 'xmas';
    if (this._isNewYearDay(d) || this._springInfo(d)) return 'newyear';
    return null;
  },
  current() {
    let mode = (Store.data.settings && Store.data.settings.seasonTheme) || 'auto';
    if (mode === 'on') mode = 'xmas';           // 兼容 v3.6 的「一直开启」
    if (mode === 'off') return null;
    if (mode === 'xmas' || mode === 'newyear') return mode;
    return this.autoTheme();
  },
  is(theme) { return this.current() === theme; },
  active() { return !!this.current(); },

  /* 新年的具体称呼：元旦 / 春节 */
  _nyInfo(d = new Date()) {
    const sp = this._springInfo(d);
    if (sp) return { kind: 'spring', year: sp.year, zodiac: ZODIAC[((sp.year - 2020) % 12 + 12) % 12] };
    const year = d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear();
    return { kind: 'newyear', year };
  },

  /* ---------------- 主题配置 ---------------- */
  _cfg(theme) {
    if (theme === 'xmas') {
      return {
        cls: 'season-xmas',
        banner: '🎄 Merry Christmas · 圣诞快乐 🎁',
        sub: '🎄 圣诞快乐！豆豆给你准备了圣诞礼物 🎁',
        bubble: '圣诞快乐！你想先去哪座小岛玩呀？',
        particles: ['❄', '●', '●'],
        items: XMAS_ITEMS,
        lines: { greetGift: SEASON_LINES.greetGift, greet: SEASON_LINES.greet, open: SEASON_LINES.giftOpen },
        gift: {
          key: 'xmas' + (new Date().getMonth() === 0 ? new Date().getFullYear() - 1 : new Date().getFullYear()),
          box: '🎁', title: '🎄 豆豆的圣诞礼物', hint: '点一点礼物盒，打开看看吧！',
          doneTitle: '哇！是圣诞帽和圣诞树！', doneMsg: '已经放进豆豆的小花园啦，快去看看吧～',
          reveal: '<span class="santa-hat big"><i></i></span><span class="gift-tree">🎄</span>',
          unlock: ['hat_santa', 'xmas_tree'], hat: 'hat_santa', garden: ['xmas_tree'], stars: 0,
        },
        arcade: {
          flip: ['xmas', '🎄 圣诞', () => XMAS_WORDS.map(w => [w.e, w.e]).concat([['🍪', '🍪'], ['❄️', '❄️']])],
          song: ['jingle', { name: '铃儿响叮当', notes: ['3','3','3','3','3','3','3','5','1','2','3','4','4','4','4','4','3','3','3','3','2','2','3','2','5'] }],
          bubbles: ['🎄', '🎁', '❄️', '⛄', '🔔', '⭐', '🎅', '🦌', '🧦', '🍪'],
        },
      };
    }
    if (theme === 'newyear') {
      const ny = this._nyInfo();
      const spring = ny.kind === 'spring';
      const zName = spring ? ny.zodiac.slice(0, 1) : '';
      const zEmoji = spring ? ny.zodiac.slice(1) : '';
      return {
        cls: 'season-ny',
        banner: spring ? `🧧 ${ny.year} ${zName}年大吉 · 新年快乐 ${zEmoji}` : `🎆 ${ny.year} 新年快乐 · Happy New Year 🧧`,
        sub: spring ? `🏮 过年好！${zName}年到啦，豆豆给你准备了大红包 🧧` : `🎆 新年快乐！豆豆给你准备了新年红包 🧧`,
        bubble: spring ? '过年好！你想先去哪座小岛玩呀？' : '新年快乐！你想先去哪座小岛玩呀？',
        particles: ['✦', '●', '✧', '●'],
        items: NY_ITEMS,
        lines: { greetGift: SEASON_LINES.nyGreetGift, greet: SEASON_LINES.nyGreet, open: SEASON_LINES.nyGiftOpen },
        gift: {
          key: (spring ? 'cny' : 'ny') + ny.year,
          box: '🧧', title: spring ? `🧧 豆豆的${zName}年红包` : '🧧 豆豆的新年红包', hint: '点一点红包，看看里面有什么！',
          doneTitle: '哇！压岁钱 8 颗星星 + 大红灯笼 + 烟花！', doneMsg: '星星可以去小花园兑换礼物，灯笼和烟花已经挂好啦～',
          reveal: '<span class="ny-reveal">⭐×8</span><span class="gift-tree">🏮🎆</span>',
          unlock: ['ny_lantern', 'ny_firework'], hat: '', garden: ['ny_lantern', 'ny_firework'], stars: 8,
        },
        arcade: {
          flip: ['ny', '🧧 新年', () => NY_WORDS.map(w => [w.e, w.e]).concat([['🧧', '🧧'], ['🌸', '🌸']])],
          // 《新年好》（低音 5/7 移到中音区，方便 8 键小钢琴弹奏）
          song: ['nyhappy', { name: '新年好', notes: ['1','1','1','5','3','3','3','1','1','3','5','5','4','3','2','2','3','4','4','3','2','3','1','1','3','2','5','7','2','1'] }],
          bubbles: ['🏮', '🧧', '🎆', '🥟', '🐟', '🍊', '🐲', '✨', '🥁', '🌸'],
        },
      };
    }
    return null;
  },

  _events() {
    if (!Store.data.events || typeof Store.data.events !== 'object') Store.data.events = {};
    return Store.data.events;
  },
  giftPending() {
    const c = this._cfg(this.current());
    return !!c && !this._events()[c.gift.key];
  },

  /* ---------------- 应用 / 撤销装扮 ---------------- */
  init() {
    this.apply();
    const box = $('#giftBox');
    if (box) box.onclick = () => this.openGift();
    const ok = $('#giftOk');
    if (ok) ok.onclick = () => { Sfx.tap(); $('#giftModal').classList.remove('on'); };
    const gd = $('#giftGarden');
    if (gd) gd.onclick = () => { $('#giftModal').classList.remove('on'); Garden.open(); };
  },

  apply() {
    const theme = this.current();
    const c = this._cfg(theme);
    this._cur = theme;
    const root = document.documentElement;
    root.classList.toggle('season-xmas', theme === 'xmas');
    root.classList.toggle('season-ny', theme === 'newyear');
    this._particles(c);
    this._fireworks(theme === 'newyear');
    this._patchItems(theme);
    this._patchArcade(c);
    const bubble = document.querySelector('#map .talk .bubble');
    if (bubble) bubble.textContent = c ? c.bubble : '你想先去哪座小岛玩呀？';
    const sub = $('.hero-sub');
    if (sub) sub.textContent = c ? c.sub : '玩中学加减 · 读古诗 · 翻水彩绘本 · 识字与英语';
    const banner = $('.season-banner');
    if (banner) banner.textContent = c ? c.banner : '';
    const hero = $('.hero-fox');
    if (hero) hero.src = (theme && this.ART[theme]) ? this.ART[theme].img : 'img/fox_mascot.webp';
  },

  /* 飘落粒子：圣诞是雪花，新年是红金彩屑 */
  _particles(c) {
    let layer = $('#snowLayer');
    if (layer) layer.remove();
    if (!c) return;
    layer = document.createElement('div');
    layer.id = 'snowLayer';
    layer.className = 'snow-layer';
    layer.setAttribute('aria-hidden', 'true');
    const glyphs = c.particles;
    for (let i = 0; i < 22; i++) {
      const f = document.createElement('i');
      const big = i % 3 === 0;
      f.textContent = glyphs[i % glyphs.length];
      f.className = 'p' + (i % 4);
      f.style.left = rand(0, 98) + 'vw';
      f.style.fontSize = (big ? rand(22, 36) : rand(8, 16)) / 10 + 'vmin';
      f.style.opacity = (rand(45, 90) / 100).toFixed(2);
      f.style.animationDuration = rand(90, 170) / 10 + 's';
      f.style.animationDelay = (-rand(0, 160) / 10) + 's';
      f.style.setProperty('--sway', rand(-6, 6) + 'vmin');
      layer.appendChild(f);
    }
    document.body.appendChild(layer);
    const cur = document.querySelector('.screen.on');
    if (cur) this.onScreen(cur.id);
  },

  /* 新年：首页 / 地图上空每隔几秒绽放一朵小烟花（纯 CSS 粒子） */
  _fireworks(on) {
    clearInterval(this._fwTimer);
    this._fwTimer = 0;
    if (!on) return;
    const burst = () => {
      const layer = $('#snowLayer');
      if (!layer || layer.classList.contains('hide') || document.hidden) return;
      const fw = document.createElement('div');
      fw.className = 'firework';
      fw.style.left = rand(12, 88) + 'vw';
      fw.style.top = rand(8, 34) + 'vh';
      const hue = pick(['#ff5a5a', '#ffd43b', '#ff922b', '#f783ac', '#69db7c', '#74c0fc']);
      for (let k = 0; k < 12; k++) {
        const s = document.createElement('i');
        s.style.setProperty('--a', (k * 30) + 'deg');
        s.style.background = hue;
        s.style.color = hue;
        fw.appendChild(s);
      }
      layer.appendChild(fw);
      setTimeout(() => fw.remove(), 1500);
    };
    setTimeout(burst, 600);
    this._fwTimer = setInterval(burst, 3200);
  },

  /* 做题、读诗、读绘本、玩游戏时暂停飘落与烟花，避免分心 */
  onScreen(id) {
    const layer = $('#snowLayer');
    if (layer) layer.classList.toggle('hide', this.QUIET_SCREENS.includes(id));
  },

  _patchItems(theme) {
    const owned = id => (Store.data.unlocked || []).includes(id);
    [[XMAS_ITEMS, 'xmas'], [NY_ITEMS, 'newyear']].forEach(([list, t]) => {
      list.forEach(it => {
        const exists = V3_DATA.shopItems.some(x => x.id === it.id);
        const want = theme === t || owned(it.id);
        if (want && !exists) V3_DATA.shopItems.push(it);
        if (!want && exists) V3_DATA.shopItems = V3_DATA.shopItems.filter(x => x.id !== it.id);
      });
    });
  },

  _patchArcade(c) {
    if (typeof Arcade === 'undefined') return;
    ['xmas', 'ny'].forEach(k => delete Arcade._flipPools[k]);
    ['jingle', 'nyhappy'].forEach(k => delete Arcade._pianoSongs[k]);
    Arcade._flipLabels = Arcade._flipLabels || {};
    Arcade._bubbleIcons = null;
    Arcade._extraArt = [];
    if (!c) return;
    const [fk, fl, fp] = c.arcade.flip;
    Arcade._flipPools[fk] = fp;
    Arcade._flipLabels = { [fk]: fl };
    const [sk, song] = c.arcade.song;
    Arcade._pianoSongs[sk] = song;
    Arcade._bubbleIcons = c.arcade.bubbles;
    const art = this.ART[this._cur];
    Arcade._extraArt = art ? [art] : [];
  },

  /* ---------------- 问候与礼物 ---------------- */
  greeting() {
    const c = this._cfg(this.current());
    if (!c) return null;
    return [this.giftPending() ? c.lines.greetGift : c.lines.greet];
  },

  maybeShowGift() {
    if (!this.giftPending()) return;
    setTimeout(() => {
      const c = this._cfg(this.current());
      if (!c || !this.giftPending() || (typeof TimeGuard !== 'undefined' && TimeGuard.isLocked())) return;
      const box = $('#giftBox');
      box.classList.remove('opened');
      box.innerHTML = c.gift.box;
      $('#giftTitle').textContent = c.gift.title;
      $('#giftMsg').textContent = c.gift.hint;
      $('#giftBtns').hidden = true;
      $('#giftModal').classList.add('on');
    }, 900);
  },

  openGift() {
    const c = this._cfg(this.current());
    const box = $('#giftBox');
    if (!c || !box || box.classList.contains('opened')) return;
    box.classList.add('opened');
    const g = c.gift;
    this._events()[g.key] = todayStr();
    this._patchItems(this.current());
    g.unlock.forEach(id => { if (!Store.data.unlocked.includes(id)) Store.data.unlocked.push(id); });
    if (g.hat) Store.data.equipped.hat = g.hat;
    g.garden.forEach(id => { if (!Store.data.equipped.garden.includes(id)) Store.data.equipped.garden.push(id); });
    if (g.stars) Store.data.bonusStars = (Store.data.bonusStars || 0) + g.stars;
    Store.save();
    Sfx.win();
    fxBurst(40);
    box.innerHTML = g.reveal;
    $('#giftTitle').textContent = g.doneTitle;
    $('#giftMsg').textContent = g.doneMsg;
    $('#giftBtns').hidden = false;
    const ts = $('#totalStars');
    if (ts && typeof Store.earnedStars === 'function') ts.textContent = Store.earnedStars();
    Voice.say([c.lines.open]);
  },
};
