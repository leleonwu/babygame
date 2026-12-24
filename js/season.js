'use strict';
/* 节日装扮：圣诞节（v3.6.0）
   - 自动在每年 12 月 15 日 ～ 次年 1 月 1 日开启，其余时间自动隐藏；家长可设「自动 / 一直开启 / 关闭」
   - 飘雪、岛屿积雪、地图小狐狸戴圣诞装饰、启动页圣诞横幅
   - 每年一次「豆豆的圣诞礼物」：打开得到圣诞帽 + 圣诞树（自动放进小花园）
   - 气球岛限定关卡「🎄 圣诞英语」，游乐场新增圣诞翻翻乐、《铃儿响叮当》、圣诞戳泡泡、圣诞拼图
   - 节日结束后：已获得的花园装饰保留，限定关卡隐藏（星星记录保留） */

const SEASON_LINES = {
  greetGift: zhClip('圣诞快乐！我是小狐狸豆豆，我给你准备了一份圣诞礼物，快来打开看看吧！'),
  greet: zhClip('圣诞快乐！欢迎来到学习岛，今天也一起开心学习吧！'),
  giftOpen: zhClip('哇！是圣诞帽和圣诞树！已经帮你放进小花园啦，圣诞快乐！'),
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

const XMAS_ITEMS = [
  { id: 'hat_santa', name: '圣诞帽', icon: '🎅', slot: 'hat', cost: 4, desc: '圣诞节限定', season: 'xmas' },
  { id: 'xmas_tree', name: '圣诞树', icon: '🎄', slot: 'garden', cost: 5, desc: '圣诞节限定', season: 'xmas' },
  { id: 'snowman', name: '小雪人', icon: '⛄', slot: 'garden', cost: 4, desc: '圣诞节限定', season: 'xmas' },
  { id: 'xmas_bell', name: '圣诞铃铛', icon: '🔔', slot: 'garden', cost: 3, desc: '圣诞节限定', season: 'xmas' },
  { id: 'xmas_gift', name: '礼物盒', icon: '🎁', slot: 'garden', cost: 3, desc: '圣诞节限定', season: 'xmas' },
];

Object.assign(V3_GEN, {
  /* 气球岛限定：圣诞英语 */
  xmasWords() {
    return XMAS_WORDS.map(w => {
      const others = shuffle(XMAS_WORDS.filter(x => x.en !== w.en)).slice(0, 3);
      const opts = shuffle([w, ...others]);
      return {
        t: 'c',
        masteryKey: `en:xmas:${w.en}`,
        stage: `<div class="word">${w.en}</div>`,
        text: `哪一个是 ${w.en}？`,
        say: [zhClip('听一听，哪一个是'), enClip(w.en + '?')],
        opts: opts.map(o => ({ b: o.e })),
        ans: opts.indexOf(w),
        after: [enClip(w.en + '.'), zhClip(w.zh + '。')],
      };
    });
  },
});

const Season = {
  XMAS_ART: { id: 'xmas_fox', title: '《圣诞快乐》', img: 'img/xmas_fox.webp' },   // 游乐场拼图第一幅 + 启动页头像
  QUIET_SCREENS: ['game', 'poemScreen', 'bookScreen', 'arcadeScreen'],

  isWindow(d = new Date()) {
    const m = d.getMonth() + 1, day = d.getDate();
    return (m === 12 && day >= 15) || (m === 1 && day <= 1);
  },
  active() {
    const mode = (Store.data.settings && Store.data.settings.seasonTheme) || 'auto';
    if (mode === 'on') return true;
    if (mode === 'off') return false;
    return this.isWindow();
  },
  giftKey() {
    const d = new Date();
    return 'xmas' + (d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear());
  },
  _events() {
    if (!Store.data.events || typeof Store.data.events !== 'object') Store.data.events = {};
    return Store.data.events;
  },
  giftPending() { return this.active() && !this._events()[this.giftKey()]; },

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
    const on = this.active();
    document.documentElement.classList.toggle('season-xmas', on);
    this._snow(on);
    this._patchContent(on);
    const bubble = document.querySelector('#map .talk .bubble');
    if (bubble) bubble.textContent = on ? '圣诞快乐！你想先去哪座小岛玩呀？' : '你想先去哪座小岛玩呀？';
    const sub = $('.hero-sub');
    if (sub) sub.textContent = on ? '🎄 圣诞快乐！豆豆给你准备了圣诞礼物 🎁' : '玩中学加减 · 读古诗 · 翻水彩绘本 · 识字与英语';
    const hero = $('.hero-fox');
    if (hero) hero.src = on && this.XMAS_ART ? this.XMAS_ART.img : 'img/fox_mascot.webp';
  },

  _snow(on) {
    let layer = $('#snowLayer');
    if (!on) { if (layer) layer.remove(); return; }
    if (layer) return;
    layer = document.createElement('div');
    layer.id = 'snowLayer';
    layer.className = 'snow-layer';
    layer.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 22; i++) {
      const f = document.createElement('i');
      f.textContent = i % 3 === 0 ? '❄' : '●';
      f.style.left = rand(0, 98) + 'vw';
      f.style.fontSize = (i % 3 === 0 ? rand(22, 36) : rand(8, 16)) / 10 + 'vmin';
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

  /* 做题、读诗、读绘本、玩游戏时暂停飘雪，避免分心 */
  onScreen(id) {
    const layer = $('#snowLayer');
    if (layer) layer.classList.toggle('hide', this.QUIET_SCREENS.includes(id));
  },

  _patchContent(on) {
    const owned = id => (Store.data.unlocked || []).includes(id);
    XMAS_ITEMS.forEach(it => {
      const exists = V3_DATA.shopItems.some(x => x.id === it.id);
      if ((on || owned(it.id)) && !exists) V3_DATA.shopItems.push(it);
      if (!on && !owned(it.id) && exists) V3_DATA.shopItems = V3_DATA.shopItems.filter(x => x.id !== it.id);
    });
    if (typeof Arcade === 'undefined') return;
    if (on) {
      Arcade._flipPools.xmas = () => XMAS_WORDS.map(w => [w.e, w.e]).concat([['🍪', '🍪'], ['❄️', '❄️']]);
      Arcade._pianoSongs.jingle = { name: '铃儿响叮当', notes: ['3','3','3','3','3','3','3','5','1','2','3','4','4','4','4','4','3','3','3','3','2','2','3','2','5'] };
      Arcade._bubbleIcons = ['🎄', '🎁', '❄️', '⛄', '🔔', '⭐', '🎅', '🦌', '🧦', '🍪'];
      Arcade._extraArt = this.XMAS_ART ? [this.XMAS_ART] : [];
    } else {
      delete Arcade._flipPools.xmas;
      delete Arcade._pianoSongs.jingle;
      Arcade._bubbleIcons = null;
      Arcade._extraArt = [];
    }
  },

  greeting() {
    if (!this.active()) return null;
    return [this.giftPending() ? SEASON_LINES.greetGift : SEASON_LINES.greet];
  },

  maybeShowGift() {
    if (!this.giftPending()) return;
    setTimeout(() => {
      if (!this.giftPending() || (typeof TimeGuard !== 'undefined' && TimeGuard.isLocked())) return;
      const box = $('#giftBox');
      box.classList.remove('opened');
      box.innerHTML = '🎁';
      $('#giftTitle').textContent = '🎄 豆豆的圣诞礼物';
      $('#giftMsg').textContent = '点一点礼物盒，打开看看吧！';
      $('#giftBtns').hidden = true;
      $('#giftModal').classList.add('on');
    }, 900);
  },

  openGift() {
    const box = $('#giftBox');
    if (!box || box.classList.contains('opened')) return;
    box.classList.add('opened');
    const ev = this._events();
    ev[this.giftKey()] = todayStr();
    this._patchContent(true);
    ['hat_santa', 'xmas_tree'].forEach(id => { if (!Store.data.unlocked.includes(id)) Store.data.unlocked.push(id); });
    Store.data.equipped.hat = 'hat_santa';
    if (!Store.data.equipped.garden.includes('xmas_tree')) Store.data.equipped.garden.push('xmas_tree');
    Store.save();
    Sfx.win();
    fxBurst(40);
    box.innerHTML = '<span class="santa-hat big"><i></i></span><span class="gift-tree">🎄</span>';
    $('#giftTitle').textContent = '哇！是圣诞帽和圣诞树！';
    $('#giftMsg').textContent = '已经放进豆豆的小花园啦，快去看看吧～';
    $('#giftBtns').hidden = false;
    Voice.say([SEASON_LINES.giftOpen]);
  },
};
