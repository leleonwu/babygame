'use strict';
/* 垚垚学习岛 v3 主流程：
   - 保留 v2 全部 35 关与 1,362 条预合成语音
   - 新增「今日小探险」「诗画亭（6首4步古诗）」「绘本书屋（互动翻页绘本）」「十格阵/拖拽分物」「象形变变变」「Phonics/听指令」「小狐狸花园与贴纸册」「家长控制台与护眼定时」 */

const PER_LEVEL = 6;
const GAMES = BANK.games;
const LINES = BANK.lines;

let session = null;
let token = 0;
let autoNextTimer = 0;

function clearAutoNext() {
  if (autoNextTimer) { clearTimeout(autoNextTimer); autoNextTimer = 0; }
  const btn = $('#btnNextQ');
  if (btn) btn.hidden = true;
}

function advanceNow() {
  if (!session) return;
  token++;
  clearAutoNext();
  Voice.stop();
  nextQuestion();
}

function show(id) {
  if (id !== 'game') clearAutoNext();
  if (id !== 'arcadeScreen' && typeof Arcade !== 'undefined') Arcade.stop();
  if (id !== 'studioScreen' && typeof Studio !== 'undefined' && Studio._draw) Studio.stop();
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === id));
  if (typeof Season !== 'undefined') Season.onScreen(id);
}
const starRow = n => [0, 1, 2].map(i => `<span class="${i < n ? '' : 'off'}">⭐</span>`).join('');

/* ---------- 动态组装适龄关卡列表（融合 v3 新教具 + v2 保留关卡） ---------- */
function getIslandMeta() {
  return [
    { id: 'math', name: '果园岛', sub: '数学启蒙', icon: '🍎', color: '#ff7b6b', kind: 'levels' },
    { id: 'poem', name: '诗画亭', sub: '互动古诗', icon: '📜', color: '#e07a5f', kind: 'poems' },
    { id: 'book', name: '绘本书屋', sub: '伴读故事', icon: '📖', color: '#8d7bd8', kind: 'books' },
    { id: 'chinese', name: '汉字村', sub: '识字拓展', icon: '🏮', color: '#f5a623', kind: 'levels' },
    { id: 'english', name: '气球岛', sub: '英语启蒙', icon: '🎈', color: '#4aa8ff', kind: 'levels' },
    { id: 'science', name: '实验室', sub: '科学探索', icon: '🔬', color: '#4cc38a', kind: 'levels' },
  ];
}

function getLevelsFor(id) {
  const showChal = !!Store.data.settings.showChallenge;
  if (id === 'math') {
    const v2 = GAMES.math.levels;
    const base = [
      { key: 'count10', name: '数一数 · 点点乐', intro: [zhClip('仔细数一数，画面里一共有多少个呢？')], build: () => V3_GEN.count10(12), badge: '新' },
      { key: 'storyAdd5', name: '加法小剧场 · 5以内', intro: [zhClip('加法小剧场开演啦！看一看又来了几个，数一数一共有几个。')], build: () => V3_GEN.storyAdd5(10), badge: '生动' },
      { key: 'storySub5', name: '减法小剧场 · 5以内', intro: [zhClip('减法小剧场开演啦！看一看走掉了几个，数一数还剩几个。')], build: () => V3_GEN.storySub5(10), badge: '生动' },
      { key: 'party5', name: '派对加减 · 5以内', intro: [zhClip('小动物开派对啦！点一点放进或吃掉，算一算还剩多少。')], build: () => V3_GEN.party5(12), badge: '新' },
      { key: 'hop10', name: '跳跳兔 · 数轴加减', intro: [zhClip('跳跳兔来啦！向前跳是加，向后跳是减，点一点帮它跳吧！')], build: () => V3_GEN.hop10(10), badge: '生动' },
      { key: 'split5', name: '分苹果 · 5分解', intro: [zhClip('把果子分进两个篮子，看看一个数能分成哪两个好朋友！')], build: () => V3_GEN.split5(12), badge: '新' },
      { key: 'compare10', name: '比大小 · 大嘴巴', intro: [zhClip('大嘴巴总是朝着更大的数哦，来比一比吧！')], build: () => V3_GEN.compare10(12), badge: '新' },
      { key: 'storyMix10', name: '加减小剧场 · 10以内', intro: [zhClip('这一关有加也有减，看清楚是来了还是走了哦！')], build: () => V3_GEN.storyMix10(12), badge: '生动' },
      { key: 'tenframe10', name: '十格果盒 · 凑10', intro: [zhClip('把果盒装满十个，记一记谁和谁合起来是十！')], build: () => V3_GEN.tenframe10(12), badge: '新' },
      { key: 'pairSum10', name: '凑十连连看', intro: [zhClip('谁和谁加起来等于十？快帮好朋友连线吧！')], build: () => V3_GEN.pairSum10(10), badge: '新' },
      { key: '0', name: v2[0].name, intro: v2[0].intro, qs: v2[0].qs },
      { key: 'neighbor20', name: '邻居数字小火车', intro: [zhClip('看一看前后挨着的数字，问号车厢应该是几？')], build: () => V3_GEN.neighbor20(12), badge: '新' },
      { key: 'shapes', name: '认识形状乐园', intro: [zhClip('圆形、三角形、正方形，一起来认图形！')], build: () => V3_GEN.shapes(), badge: '新' },
      { key: '4', name: v2[4].name, intro: v2[4].intro, qs: v2[4].qs },
      { key: '5', name: v2[5].name, intro: v2[5].intro, qs: v2[5].qs },
      { key: '7', name: v2[7].name, intro: v2[7].intro, qs: v2[7].qs },
    ];
    if (showChal) {
      // 高手挑战营：20 以内凑十 / 拆十、100 以内排序，以及原 v2 的大数与进退位
      base.push({ key: 'makeTen20', name: '凑十魔法 · 20内', intro: [zhClip('先把左边凑满十，再加剩下的，大数加法一下子变简单！')], build: () => V3_GEN.makeTen20(10), challenge: true });
      base.push({ key: 'subTen20', name: '拆十果盒 · 20内', intro: [zhClip('点一点拿走果子，看看果盒里还剩下几个！')], build: () => V3_GEN.subTen20(10), challenge: true });
      base.push({ key: '3', name: v2[3].name, intro: v2[3].intro, qs: v2[3].qs, challenge: true });
      [1, 2, 6, 8, 9].forEach(idx => {
        base.push({ key: String(idx), name: v2[idx].name, intro: v2[idx].intro, qs: v2[idx].qs, challenge: true });
      });
    }
    return base;
  }

  if (id === 'english') {
    const v2 = GAMES.english.levels;
    const base = [
      ...(typeof Season !== 'undefined' && Season.is('xmas')
        ? [{ key: 'xmasWords', name: '🎄 圣诞英语', intro: [zhClip('圣诞节到啦！我们来学几个和圣诞节有关的英语单词吧！'), enClip('Merry Christmas!')], build: () => V3_GEN.xmasWords(), badge: '圣诞' }]
        : []),
      ...(typeof Season !== 'undefined' && Season.is('newyear')
        ? [{ key: 'nyWords', name: '🧧 新年英语', intro: [zhClip('新年到啦！我们来学几个和过年有关的英语单词吧！'), enClip('Happy New Year!')], build: () => V3_GEN.nyWords(), badge: '新年' }]
        : []),
      { key: 'abcOrder', name: 'ABC 字母排排队', intro: [zhClip('把字母宝宝按 ABC 顺序排进小火车吧！')], build: () => V3_GEN.abcOrder(10), badge: '新' },
      { key: 'upperLower', name: '大小写找朋友', intro: [zhClip('帮大写字母找到它的小写好朋友吧！')], build: () => V3_GEN.upperLower(10), badge: '新' },
      { key: 'phonics', name: '字母首音 Phonics', intro: [zhClip('听一听字母的声音，找找哪一个单词是它开头的！')], build: () => V3_GEN.phonics(12), badge: '新' },
      { key: '0', name: v2[0].name, intro: v2[0].intro, qs: v2[0].qs },
      { key: '1', name: v2[1].name, intro: v2[1].intro, qs: v2[1].qs },
      { key: '2', name: v2[2].name, intro: v2[2].intro, qs: v2[2].qs },
      { key: '3', name: v2[3].name, intro: v2[3].intro, qs: v2[3].qs },
      { key: 'bodyAndFeel', name: '身体与心情', intro: [zhClip('一起来认一认眼睛、耳朵和开心难过的英文吧！')], build: () => V3_GEN.bodyAndFeel(), badge: '新' },
      { key: 'listenAct', name: '听指令喂动物', intro: [zhClip('竖起小耳朵听英语指令，把对的食物放进小动物碗里！')], build: () => V3_GEN.listenAct(10), badge: '新' },
      { key: '7', name: v2[7].name, intro: v2[7].intro, qs: v2[7].qs },
    ];
    if (showChal) {
      [4, 5, 6, 8].forEach(idx => {
        base.push({ key: String(idx), name: v2[idx].name, intro: v2[idx].intro, qs: v2[idx].qs, challenge: true });
      });
    }
    return base;
  }

  if (id === 'chinese') {
    const v2 = GAMES.chinese.levels;
    const base = [
      ...(typeof Season !== 'undefined' && Season.is('newyear')
        ? [{ key: 'nyHanzi', name: '🏮 新年识字', intro: [zhClip('过年啦！我们来认一认和新年有关的汉字吧！')], build: () => V3_GEN.nyHanzi(), badge: '新年' }]
        : []),
      { key: 'origins', name: '象形变变变', intro: [zhClip('拉一拉滑块，看看古代小图画怎么变成今天的汉字！')], build: () => V3_GEN.hanziOrigins(), badge: '新' },
      { key: 'radicals', name: '部首小魔法', intro: [zhClip('找一找三点水、草字头和口字旁的好朋友！')], build: () => V3_GEN.radicals(), badge: '新' },
      { key: 'pinyin1', name: '声母小火车', intro: [zhClip('听一听词语第一个声母是什么呀？')], build: () => V3_GEN.pinyin1(), badge: '新' },
      ...v2.map((lv, idx) => ({ key: String(idx), name: lv.name, intro: lv.intro, qs: lv.qs })),
      { key: 'idioms4', name: '趣味小成语', intro: [zhClip('听有趣的小故事，猜一猜是什么成语！')], build: () => V3_GEN.idioms4(), badge: '新' },
    ];
    return base;
  }

  const v2 = GAMES[id].levels;
  const out = v2.map((lv, idx) => ({ key: String(idx), name: lv.name, intro: lv.intro, qs: lv.qs }));
  if (id === 'science') {
    out.push({ key: 'seasons', name: '四季小达人', intro: [zhClip('春夏秋冬真奇妙，猜猜这是哪一个季节？')], build: () => V3_GEN.seasons(), badge: '新' });
    out.push({ key: 'trashSort', name: '垃圾分类小卫士', intro: [zhClip('把垃圾送回对的家，保护地球妈妈！')], build: () => V3_GEN.trashSort(), badge: '新' });
  }
  return out;
}

function getIslandMaxStars(meta) {
  if (meta.kind === 'poems') return V3_DATA.poems.length * 3;
  if (meta.kind === 'books') return V3_DATA.books.length * 3;
  return getLevelsFor(meta.id).length * 3;
}

/* ---------- 地图与今日小探险 ---------- */
function showMap(speak) {
  token++;
  clearAutoNext();
  session = null;
  PoemStage.close();
  StoryBook.close();
  Voice.stop();

  const daily = Store.dailyStatus();
  const dailySteps = [
    { id: 'math', icon: '🍎', label: '数学小游戏', run: () => startLevel('math', ['storyAdd5', 'storySub5', 'hop10'][new Date().getDate() % 3], () => showMap(false)) },
    { id: 'culture', icon: '📖', label: '绘本 / 古诗', run: () => {
      const unreadBook = V3_DATA.books.find(b => !Store.data.booksRead[b.id]);
      if (unreadBook) return StoryBook.open(unreadBook, () => showMap(false));
      const nextPoem = V3_DATA.poems.find(p => !Store.data.poemsRead[p.id]) || V3_DATA.poems[0];
      return PoemStage.open(nextPoem, () => showMap(false));
    }},
    { id: 'lang', icon: '🎈', label: '汉字 / 英语', run: () => {
      if (new Date().getDate() % 2 === 0) startLevel('english', 'phonics', () => showMap(false));
      else startLevel('chinese', 'origins', () => showMap(false));
    }},
  ];

  const dBar = $('#dailyBar');
  dBar.innerHTML = `<div class="daily-label">🌟 今日小探险 (${daily.done.length}/3)</div><div class="daily-pills"></div>`;
  const pills = dBar.querySelector('.daily-pills');
  dailySteps.forEach((st, idx) => {
    const done = daily.done.includes(st.id);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'daily-pill' + (done ? ' done' : '');
    b.innerHTML = `${done ? '✅' : st.icon} ${st.label}`;
    b.onclick = () => { Sfx.tap(); st.run(); };
    pills.appendChild(b);
  });

  // 错题温柔回顾（存在薄弱知识点时出现）
  const reviewPool = buildReviewPool(4);
  if (reviewPool.length > 0) {
    const rb = document.createElement('button');
    rb.type = 'button';
    rb.className = 'daily-pill review';
    rb.textContent = `🔁 错题回顾 (${reviewPool.length})`;
    rb.onclick = () => { Sfx.tap(); startReview(reviewPool); };
    pills.appendChild(rb);
  }

  const box = $('#islands');
  box.innerHTML = '';
  getIslandMeta().forEach(m => {
    const got = Store.stars(m.id);
    const maxS = getIslandMaxStars(m);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'island';
    b.style.setProperty('--c', m.color);
    b.innerHTML = `<span class="icon">${m.icon}</span><span class="name">${m.name}</span>
      <span class="sub">${m.sub}</span><span class="lv">⭐ ${got} / ${maxS}</span>`;
    b.onclick = () => {
      Sfx.tap();
      if (m.kind === 'poems') showPoemShelf();
      else if (m.kind === 'books') showBookShelf();
      else showLevels(m.id, true);
    };
    box.appendChild(b);
  });

  $('#totalStars').textContent = Store.earnedStars();
  show('map');
  if (speak) Voice.say(LINES.map);
}

/* ---------- 诗画亭书架 ---------- */
function showPoemShelf() {
  token++;
  session = null;
  Voice.stop();
  $('#poemShelfStars').textContent = Store.stars('poem');
  const grid = $('#poemGrid');
  grid.innerHTML = '';
  V3_DATA.poems.forEach(p => {
    const st = Store.data.poemsRead[p.id] || 0;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'media-card';
    card.innerHTML = `
      <div class="mc-img"><img src="${p.img}" alt="${p.title}"><span class="mc-tag">${p.theme}</span></div>
      <div class="mc-body">
        <div class="mc-title">《${p.title}》</div>
        <div class="mc-sub">${p.dynasty} · ${p.author}</div>
        <div class="mc-stars">${starRow(st)}</div>
      </div>
    `;
    card.onclick = () => { Sfx.tap(); PoemStage.open(p, () => showPoemShelf()); };
    grid.appendChild(card);
  });
  show('poemShelfScreen');
  Voice.say([zhClip('欢迎来到诗画亭！选一首你喜欢的古诗，一边看画一边读吧！')]);
}

/* ---------- 绘本书屋书架 ---------- */
function showBookShelf() {
  token++;
  session = null;
  Voice.stop();
  $('#bookShelfStars').textContent = Store.stars('book');
  const grid = $('#bookGrid');
  grid.innerHTML = '';
  V3_DATA.books.forEach(b => {
    const readCnt = Store.data.booksRead[b.id] || 0;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'media-card book-card';
    card.innerHTML = `
      <div class="mc-img"><img src="${b.cover}" alt="${b.title}"><span class="mc-tag">${b.tag}</span></div>
      <div class="mc-body">
        <div class="mc-title">《${b.title}》</div>
        <div class="mc-sub">${b.pages.length} 页互动水彩绘本</div>
        <div class="mc-stars">${readCnt ? `✅ 已读 ${readCnt} 次` : '✨ 点我开始读'}</div>
      </div>
    `;
    card.onclick = () => { Sfx.tap(); StoryBook.open(b, () => showBookShelf()); };
    grid.appendChild(card);
  });

  show('bookShelfScreen');
  Voice.say([zhClip('欢迎来到绘本书屋！选一本你喜欢的绘本，一起边玩边读故事吧。')]);
}

/* ---------- 选关卡 ---------- */
function showLevels(id, speak) {
  token++;
  session = null;
  Voice.stop();
  const g = GAMES[id];
  const levels = getLevelsFor(id);
  $('#lvTitle').textContent = `${g.icon} ${g.name} · ${g.sub}`;
  $('#lvStars').textContent = Store.stars(id);
  const box = $('#levelGrid');
  box.innerHTML = '';
  box.style.setProperty('--c', g.color);
  const nextUp = levels.findIndex(lv => !Store.best(id, lv.key));

  levels.forEach((lv, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'level' + (i === nextUp ? ' next' : '') + (lv.challenge ? ' chal' : '');
    const badgeHtml = lv.badge ? `<span class="lv-badge">${lv.badge}</span>` : (lv.challenge ? `<span class="lv-badge chal">挑战</span>` : '');
    b.innerHTML = `${badgeHtml}<span class="no">${i + 1}</span><span class="nm">${lv.name}</span><span class="st">${starRow(Store.best(id, lv.key))}</span>`;
    b.onclick = () => { Sfx.tap(); startLevel(id, lv.key); };
    box.appendChild(b);
  });
  show('levels');
  if (speak) Voice.say(g.intro);
}

/* ---------- 智能抽题（优先练生题/错题） ---------- */
function sampleQuestions(pool, n) {
  const fresh = [], learning = [], mastered = [];
  pool.forEach(q => {
    const k = q.masteryKey;
    const rec = k ? Store.data.mastery[k] : null;
    if (!rec || rec.lvl === 'new') fresh.push(q);
    else if (rec.lvl === 'mastered') mastered.push(q);
    else learning.push(q);
  });
  const out = [
    ...shuffle(learning).slice(0, Math.ceil(n * 0.45)),
    ...shuffle(fresh).slice(0, Math.ceil(n * 0.45)),
    ...shuffle(mastered).slice(0, 1),
  ];
  const rest = shuffle(pool.filter(q => !out.includes(q)));
  return out.concat(rest).slice(0, Math.min(n, pool.length));
}

/* ---------- 错题温柔回顾（从掌握度记录匹配可重练题目；结果按薄弱项签名缓存，避免每次回地图都重建全部题库） ---------- */
const reviewCache = { sig: '', pool: [] };
function buildReviewPool(limit = 4) {
  const weakKeys = Store.getWeakKeys(8);
  if (!weakKeys.length) return [];
  const sig = weakKeys.join('|') + '#' + limit;
  if (reviewCache.sig === sig) return reviewCache.pool;
  const allQs = [];
  ['math', 'chinese', 'english', 'science'].forEach(gid => {
    getLevelsFor(gid).forEach(lv => {
      if (lv.build) allQs.push(...lv.build());
    });
  });
  const picked = [];
  const used = new Set();
  for (const k of weakKeys) {
    const hit = allQs.find(q => q.masteryKey === k && !used.has(k));
    if (hit) {
      picked.push(hit);
      used.add(k);
      if (picked.length >= limit) break;
    }
  }
  reviewCache.sig = sig;
  reviewCache.pool = picked;
  return picked;
}

function startReview(qs) {
  token++;
  session = {
    id: 'review',
    lv: { key: 'review', name: '错题回顾', intro: [zhClip('来温柔地复习一下刚刚卡壳的小题目吧！')] },
    lvIdx: 0,
    levels: [],
    qs,
    i: 0,
    firsts: 0,
    first: true,
    isReview: true,
    onDone: () => showMap(false),
  };
  $('#sessStars').textContent = 0;
  show('game');
  nextQuestion();
}

/* ---------- 进行一关 ---------- */
function startLevel(id, levelKey, onDone) {
  token++;
  const levels = getLevelsFor(id);
  const idx = levels.findIndex(lv => lv.key === String(levelKey));
  const lv = levels[idx >= 0 ? idx : 0];
  const pool = lv.build ? lv.build() : lv.qs;
  const count = (lv.key === 'origins' || lv.key === 'makeTen20' || lv.key === 'subTen20') ? 5 : PER_LEVEL;
  session = {
    id,
    lv,
    lvIdx: idx >= 0 ? idx : 0,
    levels,
    qs: sampleQuestions(pool, count),
    i: 0,
    firsts: 0,
    first: true,
    onDone: onDone || null,
  };
  $('#sessStars').textContent = 0;
  show('game');
  nextQuestion();
}

function nextQuestion() {
  clearAutoNext();
  const s = session;
  if (!s) return;
  if (s.i >= s.qs.length) return finish();
  const q = s.cur = s.qs[s.i++];
  s.errs = 0;
  s.locked = false;

  $('#dots').innerHTML = s.qs.map((_, i) => `<i class="${i < s.i - 1 ? 'done' : i === s.i - 1 ? 'now' : ''}"></i>`).join('');
  $('#bubble').textContent = q.text || '';
  const stage = $('#stage'), opts = $('#opts');
  stage.className = '';
  stage.innerHTML = q.stage || '';
  opts.innerHTML = '';

  const intro = s.first ? (s.lv.intro || []) : [];
  const ctx = {
    active: () => session === s && !s.locked,
    errs: () => s.errs,
    miss: () => { s.errs++; },
    solved: () => solved(),
    intro,
  };
  Engines.render(q, stage, opts, ctx);

  // 动画类题目（加减小剧场 / 跳跳兔）自己控制讲故事和动画的节奏
  if (!q.selfVoice) Voice.say(intro.concat(q.say || []));
  s.first = false;

  // 后台预加载当前题反馈音频 & 下一题音频，切换更流畅
  if (q.after && q.after.length) Voice.preload(q.after);
  const nextQ = s.qs[s.i];
  if (nextQ && nextQ.say) Voice.preload(nextQ.say);
}

function solved() {
  const s = session, q = s.cur;
  if (!s || s.locked) return;
  s.locked = true;
  $('#stage').classList.add('solved');
  Sfx.good();
  fxBurst(16);

  const firstTry = s.errs === 0;
  if (q.masteryKey) Store.recordMastery(q.masteryKey, firstTry);
  if (firstTry) {
    s.firsts++;
    $('#sessStars').textContent = s.firsts;
    const box = $('#sessStarsBox');
    box.classList.remove('bump');
    void box.offsetWidth;
    box.classList.add('bump');
  }
  const my = token;
  const btn = $('#btnNextQ');
  if (btn) {
    btn.textContent = s.i >= s.qs.length ? '看成绩 ➜' : '下一题 ➜';
    btn.hidden = false;
  }
  const auto = Store.data.settings.autoAdvance !== false;
  Voice.say([pick(LINES.praise)].concat(q.after || [])).then(() => {
    if (my !== token || !auto) return;
    autoNextTimer = setTimeout(() => {
      autoNextTimer = 0;
      if (my === token) {
        if (btn) btn.hidden = true;
        nextQuestion();
      }
    }, 420);
  });
}

function finish() {
  token++;
  clearAutoNext();
  fxBurst(32);
  const s = session, n = s.qs.length;
  const stars = s.firsts === n ? 3 : s.firsts >= n * 0.6 ? 2 : 1;
  if (!s.isReview) {
    Store.setBest(s.id, s.lv.key, stars);
    if (s.id === 'math') Store.markDailyStep('math');
    if (s.id === 'chinese' || s.id === 'english') Store.markDailyStep('lang');
  }

  $('#endStars').innerHTML = [0, 1, 2].map(i =>
    `<span class="${i < stars ? '' : 'off'}" style="animation-delay:${i * 0.2}s">⭐</span>`).join('');
  $('#endText').textContent = s.isReview ? `复习完成！一次答对 ${s.firsts} / ${n} 题` : `一次答对 ${s.firsts} / ${n} 题`;
  $('#btnNext').style.display = (!s.isReview && s.lvIdx + 1 < s.levels.length) ? '' : 'none';
  show('end');
  Sfx.win();
  Voice.say(LINES['end' + stars]);
}

/* ---------- 启动与事件绑定 ---------- */
Store.load();
TimeGuard.init();
Season.init();

$('#btnStart').onclick = () => {
  Sfx.unlock();
  Sfx.tap();
  showMap(false);
  Voice.say(Season.greeting() || [zhClip('你好呀！我是小狐狸豆豆，欢迎来到学习岛！你可以先做今日小探险，也可以挑一座小岛玩。')]);
  Season.maybeShowGift();
};
$('#mapBuddy').onclick = () => Voice.say(LINES.map);
$('#buddy').onclick = () => { if (session && !session.locked) Voice.say(session.cur.say || []); };

$('#btnBackMap').onclick = () => { Sfx.tap(); showMap(true); };
$('#btnPoemShelfBack').onclick = () => { Sfx.tap(); showMap(true); };
$('#btnBookShelfBack').onclick = () => { Sfx.tap(); showMap(true); };
$('#btnGardenBack').onclick = () => { Sfx.tap(); showMap(false); };
$('#btnPoemClose').onclick = () => { Sfx.tap(); PoemStage.close(); showPoemShelf(); };
$('#btnBookClose').onclick = () => { Sfx.tap(); StoryBook.close(); showBookShelf(); };

$('#btnOpenGarden').onclick = () => Garden.open();
$('#btnOpenArcade').onclick = () => Arcade.open();
$('#btnArcadeBack').onclick = () => Arcade.back();
$('#btnOpenStudio').onclick = () => Studio.open();
$('#btnStudioBack').onclick = () => Studio.back();
$('#btnParentGate').onclick = () => Parent.openGate();
$('#gateCancel').onclick = () => Parent.closeGate();
$('#gateOk').onclick = () => Parent.checkGate();
$('#gateInput').onkeydown = e => { if (e.key === 'Enter') Parent.checkGate(); };
$('#pSave').onclick = () => Parent.saveAndClose();
$('#pResetTimer').onclick = () => Parent.resetRestTimer();
$('#pGrantPass').onclick = () => Parent.grantPass();
$('#pExportFile').onclick = () => Parent.exportFile();
$('#pCopyCode').onclick = () => Parent.copyCode();
$('#pImportFile').onclick = () => $('#pImportInput').click();
$('#pImportInput').onchange = e => { Parent.importFromFile(e.target.files[0]); e.target.value = ''; };
$('#pImportText').onclick = () => Parent.importFromText();

$('#btnHome').onclick = () => {
  Sfx.tap();
  if (session && session.onDone) session.onDone();
  else if (session) showLevels(session.id, false);
  else showMap(false);
};
$('#btnLevels').onclick = () => {
  Sfx.tap();
  if (session && session.onDone) session.onDone();
  else if (session) showLevels(session.id, false);
  else showMap(false);
};
$('#btnAgain').onclick = () => {
  Sfx.tap();
  if (session && session.isReview) {
    reviewCache.sig = '';               // 错题回顾：重新按最新薄弱项抽题
    const pool = buildReviewPool(4);
    if (pool.length) startReview(pool); else showMap(false);
    return;
  }
  startLevel(session.id, session.lv.key, session.onDone);
};
$('#btnNext').onclick = () => {
  Sfx.tap();
  const nextLv = session.levels[session.lvIdx + 1];
  if (nextLv) startLevel(session.id, nextLv.key, session.onDone);
};
$('#btnNextQ').onclick = () => { Sfx.tap(); advanceNow(); };

// 调试哈希路由：#map / #poems / #books / #garden / #arcade / #arcade-klotski / #lv-math / #math-tenframe10
function applyHashRoute() {
  const dbg = /^#(map|poems|books|garden|arcade|studio|arcade-(\w+)|studio-(\w+)|lv-(\w+)|(\w+)-([\w]+))$/.exec(location.hash);
  if (!dbg) return;
  Store.isDebug = true;
  if (dbg[1] === 'map') showMap(false);
  else if (dbg[1] === 'poems') showPoemShelf();
  else if (dbg[1] === 'books') showBookShelf();
  else if (dbg[1] === 'garden') Garden.open();
  else if (dbg[1] === 'arcade') Arcade.open();
  else if (dbg[1] === 'studio') Studio.open();
  else if (dbg[2]) Arcade.open(dbg[2]);
  else if (dbg[3]) Studio.open(dbg[3]);
  else if (dbg[4] && GAMES[dbg[4]]) showLevels(dbg[4], false);
  else if (dbg[5] && dbg[6]) {
    if (dbg[5] === 'poem') {
      const p = V3_DATA.poems.find(x => x.id === dbg[6]) || V3_DATA.poems[0];
      PoemStage.open(p);
    } else if (dbg[5] === 'book') {
      const b = V3_DATA.books.find(x => x.id === dbg[6]) || V3_DATA.books[0];
      StoryBook.open(b);
    } else if (GAMES[dbg[5]]) {
      startLevel(dbg[5], dbg[6]);
    }
  }
}
window.addEventListener('hashchange', applyHashRoute);
applyHashRoute();

// 在线模式：安全上下文（HTTPS/localhost）自动注册 Service Worker 离线缓存；
// 并在启动、从后台回到前台时检测新版本——处于首页/地图等空闲界面时自动刷新（APK 里孩子无需手动刷新）
if (location.protocol === 'http:' || location.protocol === 'https:') {
  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  let lastUpdateCheck = 0;
  const IDLE_SCREENS = ['start', 'map', 'levels', 'poemShelfScreen', 'bookShelfScreen', 'gardenScreen'];
  const checkUpdate = () => {
    if (Date.now() - lastUpdateCheck < 10 * 60 * 1000) return;
    lastUpdateCheck = Date.now();
    fetch('./version.json?t=' + Date.now(), { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .then(v => {
        if (!v || !v.webVersion || v.webVersion === APP_VERSION) return;
        const cur = document.querySelector('.screen.on');
        const idle = cur && IDLE_SCREENS.includes(cur.id) && !TimeGuard.isLocked();
        let tried = '';
        try { tried = sessionStorage.getItem('doudou-reloaded-for') || ''; } catch (e) {}
        if (idle && tried !== v.webVersion) {
          try { sessionStorage.setItem('doudou-reloaded-for', v.webVersion); } catch (e) {}
          TimeGuard._flush();
          location.reload();
        } else if (!idle) {
          lastUpdateCheck = 0;   // 正在玩：稍后回到空闲界面再更新
        }
      })
      .catch(() => {});
  };
  checkUpdate();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkUpdate(); });
  setInterval(() => {
    const cur = document.querySelector('.screen.on');
    if (lastUpdateCheck === 0 && cur && IDLE_SCREENS.includes(cur.id)) checkUpdate();
  }, 15000);
}
