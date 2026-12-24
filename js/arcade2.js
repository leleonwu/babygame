'use strict';
/* 游乐场第二期（v3.8.0）：温柔打地鼠、接水果、影子配对、连点成画
   设计原则：零失败（点错只轻抖、不扣分）、语音讲规则、按钮和点击区域足够大 */

const ARCADE2_LINES = {
  mole: zhClip('温柔打地鼠！小动物从洞里探出头，快点一点它们吧！'),
  moleEnd: zhClip('时间到！你抓到了好多小动物，真棒！'),
  catch: zhClip('接水果啦！左右拖动小篮子，接住掉下来的水果吧！'),
  catchEnd: zhClip('水果都掉完啦！你接得真棒！'),
  shadow: zhClip('把小动物送回和它一样的影子里吧！先点小动物，再点影子。'),
  shadowDone: zhClip('全部送回家啦！'),
  dots: zhClip('按照一、二、三的顺序，把小圆点连起来，看看会变出什么！'),
};

function _starPts(cx, cy, R, r) {
  const out = [];
  for (let i = 0; i < 10; i++) {
    const a = (-90 + i * 36) * Math.PI / 180;
    const rad = i % 2 === 0 ? R : r;
    out.push([Math.round(cx + rad * Math.cos(a)), Math.round(cy + rad * Math.sin(a))]);
  }
  return out;
}

const DOT_PICS = [
  { id: 'star', name: '星星', e: '⭐', color: '#ffd43b', say: zhClip('哇！是一颗星星！'), pts: _starPts(50, 54, 42, 18) },
  { id: 'house', name: '小房子', e: '🏠', color: '#ff922b', say: zhClip('哇！是一座小房子！'), pts: [[20, 88], [20, 46], [50, 14], [80, 46], [80, 88]] },
  { id: 'fish', name: '小鱼', e: '🐟', color: '#4dabf7', say: zhClip('哇！是一条小鱼！'), pts: [[12, 50], [30, 30], [58, 26], [76, 42], [92, 28], [92, 72], [76, 58], [58, 74], [30, 70]] },
  { id: 'heart', name: '爱心', e: '❤️', color: '#ff6b6b', say: zhClip('哇！是一颗爱心！'), pts: [[50, 86], [18, 56], [12, 36], [22, 20], [38, 16], [50, 28], [62, 16], [78, 20], [88, 36], [82, 56]] },
  { id: 'boat', name: '小船', e: '⛵', color: '#748ffc', say: zhClip('哇！是一艘小船！'), pts: [[12, 62], [48, 62], [48, 12], [80, 54], [54, 62], [88, 62], [74, 86], [26, 86]] },
  { id: 'tree', name: '小树', e: '🌲', color: '#51cf66', say: zhClip('哇！是一棵小树！'), pts: [[50, 8], [72, 38], [60, 38], [82, 68], [56, 68], [56, 90], [44, 90], [44, 68], [18, 68], [40, 38], [28, 38]] },
];

const SHADOW_ANIMALS = ['🐶', '🐱', '🐰', '🐻', '🐼', '🦁', '🐸', '🐵', '🐷', '🐮', '🐔', '🦊', '🐘', '🦒', '🐢', '🐧', '🦋', '🐳'];

Object.assign(Arcade, {
  _timers: [],
  _raf: 0,

  _stop2() {
    (this._timers || []).forEach(t => { clearTimeout(t); clearInterval(t); });
    this._timers = [];
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = 0;
  },
  _later(fn, ms) { const t = setTimeout(fn, ms); this._timers.push(t); return t; },
  _every(fn, ms) { const t = setInterval(fn, ms); this._timers.push(t); return t; },

  /* 结算卡片（覆盖在游戏区上方） */
  _resultCard(box, emoji, title, sub, onAgain) {
    const card = document.createElement('div');
    card.className = 'arc-result';
    card.innerHTML = `
      <div class="arc-result-ic">${emoji}</div>
      <div class="arc-result-title">${title}</div>
      ${sub ? `<div class="arc-result-sub">${sub}</div>` : ''}
      <button type="button" class="pillbtn">🔁 再玩一次</button>
    `;
    card.querySelector('button').onclick = () => { Sfx.tap(); onAgain(); };
    box.appendChild(card);
    Sfx.win();
    fxBurst(30);
  },

  /* ================================================================ 6. 温柔打地鼠 */
  startMole() {
    this.stop();
    this.mode = 'mole';
    const st = this._arcadeStore();
    const ANIMALS = ['🐹', '🐰', '🐻', '🐱', '🐶', '🐼', '🐸', '🦊'];
    const DURATION = 30000;
    let caught = 0;
    const startAt = Date.now();
    const best = st.mole || 0;

    this.setHeader('🐹 温柔打地鼠', `抓到 0 只${best ? ' · 最多 ' + best : ''}`);
    const body = $('#arcadeBody');
    body.innerHTML = `
      <div class="arc-toolbar"><span class="arc-now">点一点冒出头的小动物</span>
        <button type="button" class="arc-chip act" id="moleAgain">🔁 重新开始</button></div>
      <div class="mole-wrap">
        <div class="mole-time"><i id="moleBar"></i><span class="mole-sun">🌞</span></div>
        <div class="mole-grid" id="moleGrid">
          ${Array.from({ length: 9 }, (_, i) => `<button type="button" class="mole-hole" data-i="${i}"><span class="mole-dirt"></span><span class="mole-pop"></span></button>`).join('')}
        </div>
      </div>
    `;
    body.querySelector('#moleAgain').onclick = () => { Sfx.tap(); this.startMole(); };
    Voice.say([ARCADE2_LINES.mole]);

    const holes = $$('.mole-hole', body);
    const hide = h => { h.classList.remove('up'); h._up = false; };
    holes.forEach(h => {
      h.onpointerdown = e => {
        e.preventDefault();
        if (!h._up) return;
        h._up = false;
        clearTimeout(h._t);
        caught++;
        h.classList.add('bonk');
        h.querySelector('.mole-pop').textContent = '⭐';
        Sfx.step(caught % 8);
        this.setHeader('🐹 温柔打地鼠', `抓到 ${caught} 只${best ? ' · 最多 ' + best : ''}`);
        this._later(() => { h.classList.remove('bonk'); hide(h); }, 260);
      };
    });

    const pop = () => {
      const free = holes.filter(h => !h._up && !h.classList.contains('bonk'));
      const upCount = holes.length - free.length;
      if (!free.length || upCount >= 2) return;
      const h = pick(free);
      h.querySelector('.mole-pop').textContent = pick(ANIMALS);
      h._up = true;
      h.classList.add('up');
      h._t = this._later(() => hide(h), rand(1200, 1700));
    };
    this._later(pop, 700);
    this._every(pop, 850);
    this._every(() => {
      const p = Math.min(1, (Date.now() - startAt) / DURATION);
      const bar = $('#moleBar');
      if (bar) bar.style.width = (p * 100) + '%';
      const sun = body.querySelector('.mole-sun');
      if (sun) sun.style.left = `calc(${p * 100}% - 2.4vmin)`;
      if (p >= 1) {
        this._stop2();
        holes.forEach(hide);
        if (caught > (st.mole || 0)) { st.mole = caught; Store.save(); }
        Voice.say([ARCADE2_LINES.moleEnd]);
        this._resultCard(body.querySelector('.mole-wrap'), '🎉', `抓到 ${caught} 只小动物！`,
          caught >= best && caught > 0 ? '这是你的最好成绩哦！' : `最多一次抓到 ${Math.max(best, caught)} 只`, () => this.startMole());
      }
    }, 200);
  },

  /* ================================================================ 7. 接水果 */
  startCatch() {
    this.stop();
    this.mode = 'catch';
    const st = this._arcadeStore();
    const FRUITS = ['🍎', '🍓', '🍌', '🍊', '🍇', '🍑', '🍉', '🍒', '🍐', '🥝'];
    const TOTAL = 20;
    let spawned = 0, caught = 0;
    const best = st.catch || 0;

    this.setHeader('🧺 接水果', `接到 0 个${best ? ' · 最多 ' + best : ''}`);
    const body = $('#arcadeBody');
    body.innerHTML = `
      <div class="arc-toolbar"><span class="arc-now">左右拖动小篮子，接住水果</span>
        <button type="button" class="arc-chip act" id="catchAgain">🔁 重新开始</button></div>
      <div class="catch-stage" id="catchStage"><div class="catch-basket" id="catchBasket">🧺</div></div>
    `;
    body.querySelector('#catchAgain').onclick = () => { Sfx.tap(); this.startCatch(); };
    Voice.say([ARCADE2_LINES.catch]);

    const stage = body.querySelector('#catchStage');
    const basket = body.querySelector('#catchBasket');
    let W = stage.clientWidth, H = stage.clientHeight;
    let bx = W / 2;
    const bw = () => basket.offsetWidth;
    const place = () => { basket.style.left = (bx - bw() / 2) + 'px'; };
    place();
    const moveTo = e => {
      const r = stage.getBoundingClientRect();
      W = r.width; H = r.height;
      bx = Math.max(bw() / 2, Math.min(W - bw() / 2, e.clientX - r.left));
      place();
    };
    stage.onpointerdown = e => { e.preventDefault(); moveTo(e); };
    stage.onpointermove = e => { if (e.buttons || e.pointerType === 'touch') moveTo(e); };

    const items = [];
    const spawn = () => {
      if (spawned >= TOTAL) return;
      spawned++;
      const el = document.createElement('span');
      el.className = 'catch-fruit';
      el.textContent = spawned % 7 === 0 ? '⭐' : pick(FRUITS);
      stage.appendChild(el);
      const size = el.offsetWidth || 60;
      items.push({ el, x: rand(Math.round(size), Math.round(W - size)), y: -size, v: H / rand(42, 58) * 10, size });
    };
    this._later(spawn, 500);
    this._every(spawn, 1300);

    let last = performance.now();
    const loop = now => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const top = H - basket.offsetHeight * 0.9;
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.y += it.v * dt;
        it.el.style.transform = `translate(${it.x - it.size / 2}px, ${it.y}px)`;
        if (it.y + it.size * 0.7 >= top && it.y < top + it.size * 0.4 && Math.abs(it.x - bx) < bw() * 0.6) {
          caught++;
          it.el.classList.add('got');
          const el = it.el;
          this._later(() => el.remove(), 260);
          items.splice(i, 1);
          Sfx.step(caught % 8);
          basket.classList.remove('bump');
          void basket.offsetWidth;
          basket.classList.add('bump');
          this.setHeader('🧺 接水果', `接到 ${caught} 个${best ? ' · 最多 ' + best : ''}`);
        } else if (it.y > H + 10) {
          it.el.remove();
          items.splice(i, 1);
        }
      }
      if (spawned >= TOTAL && !items.length) {
        this._stop2();
        if (caught > (st.catch || 0)) { st.catch = caught; Store.save(); }
        Voice.say([ARCADE2_LINES.catchEnd]);
        this._resultCard(stage, '🧺', `接到 ${caught} 个水果！`, `一共掉下来 ${TOTAL} 个`, () => this.startCatch());
        return;
      }
      this._raf = requestAnimationFrame(loop);
    };
    this._raf = requestAnimationFrame(loop);
  },

  /* ================================================================ 8. 影子配对 */
  startShadow(n = 3) {
    this.stop();
    this.mode = 'shadow';
    const st = this._arcadeStore();
    const picks = shuffle(SHADOW_ANIMALS).slice(0, n);
    const tops = shuffle(picks.slice());
    const bots = shuffle(picks.slice());
    let sel = -1, left = n;

    this.setHeader('👤 影子配对', `第 ${(st.shadow || 0) + 1} 轮`);
    const body = $('#arcadeBody');
    body.innerHTML = `
      <div class="arc-toolbar">
        ${[3, 4, 5].map(k => `<button type="button" class="arc-chip${k === n ? ' on' : ''}" data-n="${k}">${k} 只小动物</button>`).join('')}
        <button type="button" class="arc-chip act" id="shAgain">🔁 换一组</button>
      </div>
      <div class="shadow-wrap">
        <div class="shadow-row" id="shTop">${tops.map((e, i) => `<button type="button" class="shadow-slot" data-i="${i}"><span>${e}</span></button>`).join('')}</div>
        <div class="mini-tip">先点下面的小动物，再点上面一样的影子</div>
        <div class="shadow-row" id="shBot">${bots.map((e, i) => `<button type="button" class="shadow-animal" data-i="${i}">${e}</button>`).join('')}</div>
      </div>
    `;
    $$('[data-n]', body).forEach(b => b.onclick = () => { Sfx.tap(); this.startShadow(Number(b.dataset.n)); });
    body.querySelector('#shAgain').onclick = () => { Sfx.tap(); this.startShadow(n); };
    Voice.say([ARCADE2_LINES.shadow]);

    const animals = $$('.shadow-animal', body);
    const slots = $$('.shadow-slot', body);
    animals.forEach((a, i) => {
      a.onclick = () => {
        if (a.classList.contains('gone')) return;
        Sfx.tap();
        animals.forEach(x => x.classList.remove('sel'));
        a.classList.add('sel');
        sel = i;
      };
    });
    slots.forEach((s, i) => {
      s.onclick = () => {
        if (s.classList.contains('lit') || sel < 0) return;
        if (bots[sel] === tops[i]) {
          s.classList.add('lit');
          animals[sel].classList.remove('sel');
          animals[sel].classList.add('gone');
          sel = -1;
          left--;
          Sfx.step(n - left);
          if (left === 0) {
            st.shadow = (st.shadow || 0) + 1;
            Store.save();
            Voice.say([ARCADE2_LINES.shadowDone]);
            fxBurst(24);
            Sfx.win();
            const next = document.createElement('button');
            next.type = 'button';
            next.className = 'next-q-btn';
            next.textContent = '下一轮 ➜';
            next.onclick = () => { Sfx.tap(); next.remove(); this.startShadow(Math.min(5, n + (st.shadow % 2 === 0 ? 1 : 0))); };
            body.appendChild(next);
          }
        } else {
          Sfx.bad();
          s.classList.remove('nope');
          void s.offsetWidth;
          s.classList.add('nope');
        }
      };
    });
  },

  /* ================================================================ 9. 连点成画 */
  startDots(idx = 0) {
    this.stop();
    this.mode = 'dots';
    const st = this._arcadeStore();
    if (!st.dots || typeof st.dots !== 'object') st.dots = {};
    const pic = DOT_PICS[(idx + DOT_PICS.length) % DOT_PICS.length];
    const pts = pic.pts;
    let next = 0;

    this.setHeader('✏️ 连点成画', `已画出 ${Object.keys(st.dots).length} / ${DOT_PICS.length} 幅`);
    const body = $('#arcadeBody');
    body.innerHTML = `
      <div class="arc-toolbar">
        ${DOT_PICS.map((p, i) => `<button type="button" class="arc-chip${p.id === pic.id ? ' on' : ''}" data-p="${i}">${st.dots[p.id] ? p.e : '❓'} ${i + 1}</button>`).join('')}
      </div>
      <div class="dots-wrap">
        <svg class="dots-board" id="dotsBoard" viewBox="0 0 100 100">
          <polygon class="dots-fill" id="dotsFill" points="${pts.map(p => p.join(',')).join(' ')}" fill="${pic.color}"></polygon>
          <polyline class="dots-line" id="dotsLine" points=""></polyline>
          ${pts.map((p, i) => `<g class="dot${i === 0 ? ' next' : ''}" data-i="${i}"><circle cx="${p[0]}" cy="${p[1]}" r="2.6"></circle><text x="${p[0]}" y="${p[1] - 4.2}">${i + 1}</text></g>`).join('')}
        </svg>
        <div class="dots-reveal" id="dotsReveal">${pic.e}</div>
      </div>
    `;
    $$('[data-p]', body).forEach(b => b.onclick = () => { Sfx.tap(); this.startDots(Number(b.dataset.p)); });
    Voice.say([ARCADE2_LINES.dots]);

    const board = body.querySelector('#dotsBoard');
    const line = body.querySelector('#dotsLine');
    const groups = $$('.dot', board);
    const drawn = [];
    board.onpointerdown = e => {
      e.preventDefault();
      if (next >= pts.length) return;
      const r = board.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * 100;
      const y = (e.clientY - r.top) / r.height * 100;
      let best = -1, bd = 1e9;
      pts.forEach((p, i) => {
        const d = (p[0] - x) ** 2 + (p[1] - y) ** 2;
        if (d < bd) { bd = d; best = i; }
      });
      if (best < 0 || bd > 11 * 11) return;               // 点在空白处：忽略
      if (best !== next) {                                // 点错：轻轻抖一下提示
        Sfx.bad();
        const g = groups[best];
        g.classList.remove('nope');
        void g.getBoundingClientRect();
        g.classList.add('nope');
        return;
      }
      groups[next].classList.remove('next');
      groups[next].classList.add('done');
      drawn.push(pts[next].join(','));
      next++;
      Sfx.step(next % 8);
      if (next < pts.length) {
        groups[next].classList.add('next');
        line.setAttribute('points', drawn.join(' '));
        return;
      }
      // 最后一个点：连回起点，涂上颜色，变出图案
      drawn.push(pts[0].join(','));
      line.setAttribute('points', drawn.join(' '));
      body.querySelector('#dotsFill').classList.add('show');
      body.querySelector('#dotsReveal').classList.add('show');
      st.dots[pic.id] = true;
      Store.save();
      Sfx.win();
      fxBurst(28);
      this.setHeader('✏️ 连点成画', `已画出 ${Object.keys(st.dots).length} / ${DOT_PICS.length} 幅`);
      Voice.say([pic.say]);
      const nb = document.createElement('button');
      nb.type = 'button';
      nb.className = 'next-q-btn';
      nb.textContent = '下一幅 ➜';
      nb.onclick = () => { Sfx.tap(); nb.remove(); this.startDots(idx + 1); };
      body.appendChild(nb);
    };
  },
});
