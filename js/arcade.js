'use strict';
/* 游乐场（v3.4.0）：纯玩解压 + 潜移默化锻炼记忆、分辨、乐感与空间逻辑
   1. 翻翻乐配对（动物 / 汉字↔图 / 英文↔图 / 算式↔数）
   2. 水彩插画拼图（复用 26 张现成 WebP：2×2 / 3×3）
   3. 听音/目标戳泡泡（自由解压 / 数字 / 字母）
   4. 彩虹小钢琴（WebAudio 自由弹奏 + 亮灯跟弹 4 首儿歌）
   5. 数字华容道（保证 100% 可解：2×2 入门 / 3×3 经典 / 4×4 高手，含图片模式） */

const Arcade = {
  mode: 'menu',       // menu | flip | jigsaw | bubble | piano | klotski
  _bubbleTimer: 0,
  _bubbleActive: false,

  open(sub) {
    Sfx.tap();
    this.stop();
    show('arcadeScreen');
    if (sub && ['flip', 'jigsaw', 'bubble', 'piano', 'klotski', 'mole', 'catch', 'shadow', 'dots'].includes(sub)) {
      this.openGame(sub);
    } else {
      this.renderMenu();
    }
  },

  back() {
    Sfx.tap();
    this.stop();
    if (this.mode === 'menu') showMap(false);
    else this.renderMenu();
  },

  stop() {
    this._bubbleActive = false;
    if (this._bubbleTimer) { clearInterval(this._bubbleTimer); this._bubbleTimer = 0; }
    if (typeof this._stop2 === 'function') this._stop2();
    Voice.stop();
  },

  setHeader(title, statText) {
    $('#arcadeTitle').textContent = title;
    const st = $('#arcadeStat');
    if (statText) { st.textContent = statText; st.style.display = ''; }
    else { st.style.display = 'none'; }
  },

  _arcadeStore() {
    const d = Store.data;
    if (!d.arcade) d.arcade = { klotski: {}, jigsaw: {}, flip: {}, piano: {}, bubble: 0 };
    ['klotski', 'jigsaw', 'flip', 'piano'].forEach(k => { if (!d.arcade[k]) d.arcade[k] = {}; });
    return d.arcade;
  },

  /* ================================================================ 游乐场首页菜单 */
  renderMenu() {
    this.mode = 'menu';
    this.stop();
    this.setHeader('🎪 开心游乐场', '');
    const st = this._arcadeStore();
    const jigCnt = Object.keys(st.jigsaw).length;
    const pianoCnt = Object.keys(st.piano).length;
    const kBest = st.klotski['3'] ? `最佳 ${st.klotski['3']} 步` : '未通关';
    const body = $('#arcadeBody');
    const items = [
      { id: 'klotski', icon: '🧱', name: '数字华容道', sub: '2×2 / 3×3 / 4×4 · 可切换水彩图', meta: `3×3 ${kBest}`, color: '#ff8a3d' },
      { id: 'flip', icon: '🃏', name: '翻翻乐配对', sub: '动物 / 汉字 / 英语 / 算式', meta: '锻炼记忆力', color: '#4aa8ff' },
      { id: 'jigsaw', icon: '🧩', name: '水彩画拼图', sub: '复用全部古诗与绘本美图', meta: `已拼好 ${jigCnt} 幅`, color: '#8d7bd8' },
      { id: 'bubble', icon: '🫧', name: '快乐戳泡泡', sub: '自由解压 / 数字 / 字母', meta: `已戳 ${st.bubble || 0} 个`, color: '#4cc38a' },
      { id: 'piano', icon: '🎹', name: '彩虹小钢琴', sub: '自由弹奏 + 亮灯跟弹儿歌', meta: `已弹会 ${pianoCnt} 首`, color: '#f26d9e' },
      { id: 'mole', icon: '🐹', name: '温柔打地鼠', sub: '点一点冒头的小动物', meta: st.mole ? `最多抓到 ${st.mole} 只` : '新游戏', color: '#a0743c' },
      { id: 'catch', icon: '🧺', name: '接水果', sub: '左右拖动小篮子', meta: st.catch ? `最多接到 ${st.catch} 个` : '新游戏', color: '#e8590c' },
      { id: 'shadow', icon: '👤', name: '影子配对', sub: '把小动物送回影子里', meta: st.shadow ? `已完成 ${st.shadow} 轮` : '新游戏', color: '#5c7cfa' },
      { id: 'dots', icon: '✏️', name: '连点成画', sub: '按 1、2、3 连出图案', meta: `已画出 ${Object.keys(st.dots || {}).length} 幅`, color: '#12b886' },
    ];
    body.innerHTML = `<div class="arc-menu${items.length > 6 ? ' many' : ''}">${items.map(it => `
      <button type="button" class="arc-card" data-g="${it.id}" style="--ac:${it.color}">
        <span class="arc-ic">${it.icon}</span>
        <span class="arc-nm">${it.name}</span>
        <span class="arc-sub">${it.sub}</span>
        <span class="arc-meta">${it.meta}</span>
      </button>
    `).join('')}</div>`;
    $$('.arc-card', body).forEach(btn => {
      btn.onclick = () => { Sfx.tap(); this.openGame(btn.dataset.g); };
    });
  },

  openGame(id) {
    this.stop();
    this.mode = id;
    if (id === 'flip') this.startFlip('emoji', 4);
    else if (id === 'jigsaw') this.startJigsaw(0, 2);
    else if (id === 'bubble') this.startBubble('free');
    else if (id === 'piano') this.startPiano('star');
    else if (id === 'klotski') this.startKlotski(3, 'num');
    else if (id === 'mole') this.startMole();
    else if (id === 'catch') this.startCatch();
    else if (id === 'shadow') this.startShadow(3);
    else if (id === 'dots') this.startDots(0);
  },

  /* ================================================================ 1. 翻翻乐配对 */
  _flipPools: {
    emoji: () => [
      ['🐱', '🐱'], ['🐶', '🐶'], ['🐰', '🐰'], ['🐼', '🐼'], ['🦁', '🦁'], ['🐸', '🐸'],
      ['🍎', '🍎'], ['🍓', '🍓'], ['🌸', '🌸'], ['🚀', '🚀'],
    ],
    hanzi: () => [
      ['日', '☀️'], ['月', '🌙'], ['山', '⛰️'], ['水', '💧'], ['火', '🔥'], ['木', '🌳'],
      ['花', '🌸'], ['鸟', '🐦'], ['鱼', '🐟'], ['云', '☁️'],
    ],
    en: () => [
      ['cat', '🐱'], ['dog', '🐶'], ['apple', '🍎'], ['sun', '☀️'], ['star', '⭐'],
      ['fish', '🐟'], ['book', '📖'], ['car', '🚗'], ['bee', '🐝'], ['ball', '⚽'],
    ],
    math: () => [
      ['1+1', '2'], ['2+1', '3'], ['2+2', '4'], ['3+2', '5'], ['4+2', '6'],
      ['3+4', '7'], ['5+3', '8'], ['6+3', '9'], ['5+5', '10'], ['7-2', '5'],
    ],
  },

  startFlip(theme = 'emoji', pairCount = 4) {
    const chosen = shuffle(this._flipPools[theme]()).slice(0, pairCount);
    const cards = [];
    chosen.forEach(([a, b], pairId) => {
      cards.push({ id: pairId, face: a, txt: String(a).length > 1 && !/\p{Extended_Pictographic}/u.test(a) || /^[\u4e00-\u9fa5]$/.test(a) });
      cards.push({ id: pairId, face: b, txt: String(b).length > 1 && !/\p{Extended_Pictographic}/u.test(b) || /^[\u4e00-\u9fa5]$/.test(b) });
    });
    const deck = shuffle(cards);
    let openIdx = [], locked = false, matched = 0, moves = 0;

    this.setHeader('🃏 翻翻乐配对', `步数 0`);
    const body = $('#arcadeBody');
    const cols = pairCount <= 3 ? 3 : 4;
    body.innerHTML = `
      <div class="arc-toolbar">
        ${[['emoji', '🐾 动物'], ['hanzi', '🏮 汉字'], ['en', '🎈 英语'], ['math', '🍎 算式'], ...Object.entries(this._flipLabels || {}).filter(([k]) => this._flipPools[k])].map(([k, lb]) =>
          `<button type="button" class="arc-chip${k === theme ? ' on' : ''}" data-t="${k}">${lb}</button>`).join('')}
        <span class="arc-sep"></span>
        ${[[3, '6张入门'], [4, '8张标准'], [6, '12张挑战']].map(([n, lb]) =>
          `<button type="button" class="arc-chip${n === pairCount ? ' on' : ''}" data-n="${n}">${lb}</button>`).join('')}
        <button type="button" class="arc-chip act" id="flipRestart">🔁 重洗</button>
      </div>
      <div class="flip-grid" style="grid-template-columns: repeat(${cols}, minmax(0, 1fr))">
        ${deck.map((c, i) => `
          <button type="button" class="flip-card" data-i="${i}">
            <span class="flip-inner">
              <span class="flip-front">?</span>
              <span class="flip-back${c.txt ? ' txt' : ''}">${c.face}</span>
            </span>
          </button>
        `).join('')}
      </div>
    `;

    $$('[data-t]', body).forEach(b => b.onclick = () => { Sfx.tap(); this.startFlip(b.dataset.t, pairCount); });
    $$('[data-n]', body).forEach(b => b.onclick = () => { Sfx.tap(); this.startFlip(theme, Number(b.dataset.n)); });
    body.querySelector('#flipRestart').onclick = () => { Sfx.tap(); this.startFlip(theme, pairCount); };

    const els = $$('.flip-card', body);
    els.forEach((el, i) => {
      el.onclick = () => {
        if (locked || el.classList.contains('flipped') || el.classList.contains('matched')) return;
        Sfx.tap();
        el.classList.add('flipped');
        openIdx.push(i);
        if (openIdx.length < 2) return;
        moves++;
        this.setHeader('🃏 翻翻乐配对', `步数 ${moves}`);
        const [i1, i2] = openIdx;
        if (deck[i1].id === deck[i2].id) {
          els[i1].classList.add('matched');
          els[i2].classList.add('matched');
          openIdx = [];
          matched++;
          Sfx.step(matched);
          if (matched === pairCount) {
            Sfx.win();
            fxBurst(24);
            const st = this._arcadeStore();
            const key = `${theme}_${pairCount}`;
            if (!st.flip[key] || moves < st.flip[key]) { st.flip[key] = moves; Store.save(); }
            PoemStage.showToast(`太厉害啦！只用了 ${moves} 步就全部配对成功！`);
          }
        } else {
          locked = true;
          Sfx.bad();
          setTimeout(() => {
            els[i1].classList.remove('flipped');
            els[i2].classList.remove('flipped');
            openIdx = [];
            locked = false;
          }, 680);
        }
      };
    });
  },

  /* ================================================================ 2. 水彩插画拼图 */
  _jigsawArtList() {
    return [
      ...(this._extraArt || []),
      ...V3_DATA.poems.map(p => ({ id: 'poem_' + p.id, title: `《${p.title}》`, img: p.img })),
      ...V3_DATA.books.map(b => ({ id: 'book_' + b.id, title: `《${b.title}》`, img: b.cover })),
    ];
  },

  startJigsaw(artIdx = 0, size = 2) {
    const list = this._jigsawArtList();
    const art = list[(artIdx + list.length) % list.length];
    const total = size * size;
    const solved = Array.from({ length: total }, (_, i) => i);
    let perm = shuffle(solved.slice());
    if (perm.every((v, i) => v === i)) [perm[0], perm[1]] = [perm[1], perm[0]];
    let sel = -1, moves = 0, done = false;

    this.setHeader('🧩 水彩画拼图', `${art.title} · 步数 0`);
    const body = $('#arcadeBody');
    body.innerHTML = `
      <div class="arc-toolbar">
        <button type="button" class="arc-chip" id="jgPrev">⬅ 上一幅</button>
        <span class="arc-now">${art.title}</span>
        <button type="button" class="arc-chip" id="jgNext">下一幅 ➡</button>
        <span class="arc-sep"></span>
        <button type="button" class="arc-chip${size === 2 ? ' on' : ''}" data-sz="2">2×2 入门</button>
        <button type="button" class="arc-chip${size === 3 ? ' on' : ''}" data-sz="3">3×3 挑战</button>
        <button type="button" class="arc-chip act" id="jgShuffle">🔁 打乱</button>
      </div>
      <div class="jg-layout">
        <div class="jg-board" id="jgBoard" style="grid-template-columns:repeat(${size},1fr);grid-template-rows:repeat(${size},1fr)"></div>
        <div class="jg-side">
          <div class="jg-ref-title">原图参考</div>
          <img src="${art.img}" alt="${art.title}" class="jg-ref">
          <div class="mini-tip">点两块拼图就能交换位置哦！</div>
        </div>
      </div>
    `;

    const board = body.querySelector('#jgBoard');
    const draw = () => {
      board.innerHTML = '';
      perm.forEach((pieceIdx, pos) => {
        const px = pieceIdx % size;
        const py = Math.floor(pieceIdx / size);
        const bgX = size === 1 ? 0 : (px / (size - 1)) * 100;
        const bgY = size === 1 ? 0 : (py / (size - 1)) * 100;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'jg-tile' + (pos === sel ? ' sel' : '') + (done ? ' done' : '');
        btn.style.backgroundImage = `url("${art.img}")`;
        btn.style.backgroundSize = `${size * 100}% ${size * 100}%`;
        btn.style.backgroundPosition = `${bgX}% ${bgY}%`;
        btn.onclick = () => {
          if (done) return;
          if (sel < 0) { sel = pos; Sfx.tap(); draw(); return; }
          if (sel === pos) { sel = -1; draw(); return; }
          [perm[sel], perm[pos]] = [perm[pos], perm[sel]];
          sel = -1;
          moves++;
          this.setHeader('🧩 水彩画拼图', `${art.title} · 步数 ${moves}`);
          Sfx.step(2);
          if (perm.every((v, i) => v === i)) {
            done = true;
            Sfx.win();
            fxBurst(28);
            const st = this._arcadeStore();
            st.jigsaw[art.id] = Math.max(st.jigsaw[art.id] || 0, size);
            Store.save();
            PoemStage.showToast(`拼好啦！${art.title} 用了 ${moves} 步！`);
          }
          draw();
        };
        board.appendChild(btn);
      });
    };
    draw();

    body.querySelector('#jgPrev').onclick = () => { Sfx.tap(); this.startJigsaw(artIdx - 1, size); };
    body.querySelector('#jgNext').onclick = () => { Sfx.tap(); this.startJigsaw(artIdx + 1, size); };
    body.querySelector('#jgShuffle').onclick = () => { Sfx.tap(); this.startJigsaw(artIdx, size); };
    $$('[data-sz]', body).forEach(b => b.onclick = () => { Sfx.tap(); this.startJigsaw(artIdx, Number(b.dataset.sz)); });
  },

  /* ================================================================ 3. 快乐戳泡泡 */
  startBubble(subMode = 'free') {
    this._bubbleActive = true;
    let popped = 0;
    let target = null;
    const colors = ['#ff9ec4', '#7fd3ff', '#ffe07d', '#98e6a8', '#c7a9ff', '#ffb07c'];
    const numPool = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
    const abcPool = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

    const pickTarget = () => {
      if (subMode === 'num') target = pick(numPool);
      else if (subMode === 'abc') target = pick(abcPool);
      else target = null;
      const pill = $('#bbTarget');
      if (pill) {
        pill.textContent = target ? `🎯 快戳泡泡：${target}` : '✨ 随便戳泡泡听叮咚声！';
      }
    };

    this.setHeader('🫧 快乐戳泡泡', `本次戳破 0 个`);
    const body = $('#arcadeBody');
    body.innerHTML = `
      <div class="arc-toolbar">
        ${[['free', '✨ 自由解压'], ['num', '🔢 找数字'], ['abc', '🔤 找字母']].map(([k, lb]) =>
          `<button type="button" class="arc-chip${k === subMode ? ' on' : ''}" data-bm="${k}">${lb}</button>`).join('')}
        <div class="bb-target" id="bbTarget"></div>
      </div>
      <div class="bb-stage" id="bbStage"></div>
    `;
    $$('[data-bm]', body).forEach(b => b.onclick = () => { Sfx.tap(); this.stop(); this.mode = 'bubble'; this.startBubble(b.dataset.bm); });
    pickTarget();

    const stage = body.querySelector('#bbStage');
    const spawn = () => {
      if (!this._bubbleActive || !stage.isConnected) return;
      if (stage.children.length > 14) return;
      const isTarget = target && Math.random() < 0.38;
      let label = '';
      if (subMode === 'num') label = isTarget ? target : pick(numPool);
      else if (subMode === 'abc') label = isTarget ? target : pick(abcPool);
      else label = pick(this._bubbleIcons || ['⭐', '🌸', '🍓', '🐱', '🎵', '💎', '🦋', '']);

      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'bubble-pop';
      const sz = rand(10, 14);
      b.style.width = sz + 'vmin';
      b.style.height = sz + 'vmin';
      b.style.left = rand(6, 86) + '%';
      b.style.background = `radial-gradient(circle at 32% 30%, #fff, ${pick(colors)} 65%)`;
      b.style.animationDuration = (rand(52, 82) / 10) + 's';
      b.textContent = label;
      b.onclick = () => {
        if (b.classList.contains('burst')) return;
        if (target && label !== target) {
          Sfx.bad();
          b.classList.add('nope');
          setTimeout(() => b.classList.remove('nope'), 350);
          return;
        }
        b.classList.add('burst');
        popped++;
        const st = this._arcadeStore();
        st.bubble = (st.bubble || 0) + 1;
        if (popped % 5 === 0) Store.save();
        this.setHeader('🫧 快乐戳泡泡', `本次戳破 ${popped} 个`);
        if (target) {
          Sfx.good();
          fxBurst(8);
          pickTarget();
        } else {
          Sfx.step(popped % 8);
        }
        setTimeout(() => b.remove(), 220);
      };
      b.addEventListener('animationend', () => b.remove());
      stage.appendChild(b);
    };

    for (let i = 0; i < 6; i++) setTimeout(spawn, i * 240);
    this._bubbleTimer = setInterval(spawn, 900);
  },

  /* ================================================================ 4. 彩虹小钢琴 */
  _pianoNotes: [
    { k: '1', name: 'Do', f: 261.6, c: '#ff6b6b' },
    { k: '2', name: 'Re', f: 293.7, c: '#ff9f43' },
    { k: '3', name: 'Mi', f: 329.6, c: '#ffd43b' },
    { k: '4', name: 'Fa', f: 349.2, c: '#51cf66' },
    { k: '5', name: 'Sol', f: 392.0, c: '#38b6ff' },
    { k: '6', name: 'La', f: 440.0, c: '#748ffc' },
    { k: '7', name: 'Si', f: 493.9, c: '#b197fc' },
    { k: '8', name: 'Do+', f: 523.3, c: '#ff85b3' },
  ],
  _pianoSongs: {
    free: { name: '自由弹奏', notes: [] },
    star: { name: '小星星', notes: ['1','1','5','5','6','6','5','4','4','3','3','2','2','1'] },
    tiger: { name: '两只老虎', notes: ['1','2','3','1','1','2','3','1','3','4','5','3','4','5'] },
    bee: { name: '小蜜蜂', notes: ['5','3','3','4','2','2','1','2','3','4','5','5','5'] },
  },

  startPiano(songId = 'star') {
    const song = this._pianoSongs[songId] || this._pianoSongs.star;
    let step = 0;
    const playTone = (f) => {
      Sfx.unlock();
      Sfx.tone(f, 0, 0.36, 'triangle', 0.22);
      Sfx.tone(f * 2, 0, 0.18, 'sine', 0.08);
    };

    this.setHeader('🎹 彩虹小钢琴', song.notes.length ? `${song.name} ${step}/${song.notes.length}` : '自由弹奏');
    const body = $('#arcadeBody');
    body.innerHTML = `
      <div class="arc-toolbar">
        ${Object.entries(this._pianoSongs).map(([k, s]) =>
          `<button type="button" class="arc-chip${k === songId ? ' on' : ''}" data-sg="${k}">🎵 ${s.name}</button>`).join('')}
      </div>
      <div class="piano-guide" id="pnGuide"></div>
      <div class="piano-keys" id="pnKeys"></div>
    `;
    $$('[data-sg]', body).forEach(b => b.onclick = () => { Sfx.tap(); this.startPiano(b.dataset.sg); });

    const guide = body.querySelector('#pnGuide');
    const keysBox = body.querySelector('#pnKeys');
    const render = () => {
      if (song.notes.length) {
        guide.innerHTML = song.notes.map((n, i) =>
          `<span class="pn-note${i < step ? ' done' : (i === step ? ' now' : '')}">${n}</span>`).join('');
      } else {
        guide.innerHTML = '<span class="mini-tip">随便按一按彩虹琴键，弹出自己的小曲子吧！</span>';
      }
      const want = song.notes[step] || null;
      keysBox.innerHTML = '';
      this._pianoNotes.forEach(nt => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'piano-key' + (nt.k === want ? ' glow' : '');
        b.style.setProperty('--kc', nt.c);
        b.innerHTML = `<span class="pk-num">${nt.k}</span><span class="pk-nm">${nt.name}</span>`;
        const hit = () => {
          playTone(nt.f);
          b.classList.remove('press');
          void b.offsetWidth;
          b.classList.add('press');
          if (song.notes.length && nt.k === song.notes[step]) {
            step++;
            this.setHeader('🎹 彩虹小钢琴', `${song.name} ${step}/${song.notes.length}`);
            if (step >= song.notes.length) {
              fxBurst(26);
              Sfx.win();
              const st = this._arcadeStore();
              st.piano[songId] = true;
              Store.save();
              PoemStage.showToast(`好听极了！你弹会了《${song.name}》！`);
              setTimeout(() => { if (this.mode === 'piano') { step = 0; render(); } }, 1200);
            } else {
              render();
            }
          }
        };
        b.onpointerdown = (e) => { e.preventDefault(); hit(); };
        keysBox.appendChild(b);
      });
    };
    render();
  },

  /* ================================================================ 5. 数字/水彩华容道（100% 保证可解！） */
  generateKlotski(size, steps) {
    const total = size * size;
    const board = Array.from({ length: total }, (_, i) => (i === total - 1 ? 0 : i + 1));
    let empty = total - 1;
    let prev = -1;
    for (let s = 0; s < steps; s++) {
      const r = Math.floor(empty / size), c = empty % size;
      const nbs = [];
      if (r > 0) nbs.push(empty - size);
      if (r < size - 1) nbs.push(empty + size);
      if (c > 0) nbs.push(empty - 1);
      if (c < size - 1) nbs.push(empty + 1);
      const valid = nbs.filter(x => x !== prev);
      const nxt = pick(valid.length ? valid : nbs);
      [board[empty], board[nxt]] = [board[nxt], board[empty]];
      prev = empty;
      empty = nxt;
    }
    // 防止偶然走回原状
    if (board.every((v, i) => v === (i === total - 1 ? 0 : i + 1))) {
      [board[total - 1], board[total - 2]] = [board[total - 2], board[total - 1]];
    }
    return board;
  },

  startKlotski(size = 3, style = 'num') {
    const stepsMap = { 2: 8, 3: 32, 4: 70 };
    let board = this.generateKlotski(size, stepsMap[size] || 30);
    let moves = 0, done = false;
    const art = 'img/fox_mascot.webp';
    const total = size * size;

    const st = this._arcadeStore();
    const bestTxt = st.klotski[String(size)] ? ` · 最佳 ${st.klotski[String(size)]}` : '';
    this.setHeader('🧱 数字华容道', `步数 0${bestTxt}`);

    const body = $('#arcadeBody');
    body.innerHTML = `
      <div class="arc-toolbar">
        ${[[2, '2×2 入门'], [3, '3×3 经典'], [4, '4×4 高手']].map(([n, lb]) =>
          `<button type="button" class="arc-chip${n === size ? ' on' : ''}" data-ks="${n}">${lb}</button>`).join('')}
        <span class="arc-sep"></span>
        <button type="button" class="arc-chip${style === 'num' ? ' on' : ''}" data-kl="num">🔢 数字版</button>
        <button type="button" class="arc-chip${style === 'pic' ? ' on' : ''}" data-kl="pic">🦊 水彩图版</button>
        <button type="button" class="arc-chip act" id="klReset">🔁 重开</button>
      </div>
      <div class="kl-wrap">
        <div class="kl-board" id="klBoard" style="grid-template-columns:repeat(${size},1fr);grid-template-rows:repeat(${size},1fr)"></div>
        <div class="mini-tip">点空格子旁边的方块，把它滑进空位，按 1、2、3 排整齐！</div>
      </div>
    `;

    $$('[data-ks]', body).forEach(b => b.onclick = () => { Sfx.tap(); this.startKlotski(Number(b.dataset.ks), style); });
    $$('[data-kl]', body).forEach(b => b.onclick = () => { Sfx.tap(); this.startKlotski(size, b.dataset.kl); });
    body.querySelector('#klReset').onclick = () => { Sfx.tap(); this.startKlotski(size, style); };

    const grid = body.querySelector('#klBoard');
    const isSolved = () => board.every((v, i) => v === (i === total - 1 ? 0 : i + 1));

    const draw = () => {
      grid.innerHTML = '';
      const emptyIdx = board.indexOf(0);
      const er = Math.floor(emptyIdx / size), ec = emptyIdx % size;
      board.forEach((val, idx) => {
        const r = Math.floor(idx / size), c = idx % size;
        const canMove = !done && val !== 0 && (Math.abs(r - er) + Math.abs(c - ec) === 1);
        const btn = document.createElement('button');
        btn.type = 'button';
        if (val === 0) {
          btn.className = 'kl-tile empty';
          btn.disabled = true;
        } else {
          const rightPos = val === idx + 1;
          btn.className = 'kl-tile' + (canMove ? ' movable' : '') + (rightPos ? ' ok' : '') + (style === 'pic' ? ' pic-mode' : '');
          if (style === 'pic') {
            const tx = (val - 1) % size, ty = Math.floor((val - 1) / size);
            const bx = size === 1 ? 0 : (tx / (size - 1)) * 100;
            const by = size === 1 ? 0 : (ty / (size - 1)) * 100;
            btn.style.backgroundImage = `url("${art}")`;
            btn.style.backgroundSize = `${size * 100}% ${size * 100}%`;
            btn.style.backgroundPosition = `${bx}% ${by}%`;
            btn.innerHTML = `<span class="kl-badge">${val}</span>`;
          } else {
            btn.textContent = val;
            if (size === 4) btn.classList.add('sm');
          }
          btn.onclick = () => {
            if (!canMove) return;
            [board[emptyIdx], board[idx]] = [board[idx], board[emptyIdx]];
            moves++;
            Sfx.step(Math.min(moves % 6, 5));
            if (isSolved()) {
              done = true;
              Sfx.win();
              fxBurst(30);
              const sObj = this._arcadeStore();
              const k = String(size);
              if (!sObj.klotski[k] || moves < sObj.klotski[k]) { sObj.klotski[k] = moves; Store.save(); }
              PoemStage.showToast(`通关啦！${size}×${size} 华容道用了 ${moves} 步！`);
            }
            const b2 = this._arcadeStore().klotski[String(size)];
            this.setHeader('🧱 数字华容道', `步数 ${moves}` + (b2 ? ` · 最佳 ${b2}` : ''));
            draw();
          };
        }
        grid.appendChild(btn);
      });
    };
    draw();
  },
};
