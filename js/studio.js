'use strict';
/* 🎨 创作角（v3.8.0）：涂色本（点一下就填满，不会涂出边界）、魔法画板（彩虹笔 / 闪光笔 / 印章 / 对称万花筒）、我的画廊
   画廊作品单独保存在 localStorage「doudou-gallery-v1」，最多 30 幅，不放进主存档（避免存档变大）。 */

const STUDIO_LINES = {
  hello: zhClip('欢迎来到创作角！可以涂颜色、画画，还能把作品放进画廊哦！'),
  color: zhClip('选一种颜色，点一点画里的地方，就能涂上颜色啦！'),
  draw: zhClip('用手指在画板上画画吧！还可以试试彩虹笔和小印章！'),
  saved: zhClip('保存好啦！已经放进画廊了。'),
  gallery: zhClip('这是你的画廊，看看你画的作品吧！'),
};

const STUDIO_PALETTE = ['#ff6b6b', '#ff922b', '#ffd43b', '#94d82d', '#51cf66', '#20c997', '#4dabf7', '#748ffc', '#b197fc', '#f783ac', '#a0522d', '#495057', '#ffffff'];
const STUDIO_STAMPS = ['⭐', '🌸', '❤️', '🐱', '🐶', '🦋', '🍓', '🎈', '🌈', '☀️'];

/* 涂色线稿：所有 class="r" 的图形都可以点一下填色；viewBox 统一 0 0 200 160 */
const COLOR_PICS = [
  { id: 'fox', name: '小狐狸', icon: '🦊', svg: `
    <polygon class="r" points="40,26 66,60 36,72"/><polygon class="r" points="160,26 134,60 164,72"/>
    <polygon class="r" points="46,40 60,60 44,66"/><polygon class="r" points="154,40 140,60 156,66"/>
    <ellipse class="r" cx="100" cy="84" rx="62" ry="50"/>
    <ellipse class="r" cx="100" cy="108" rx="34" ry="22"/>
    <circle class="r" cx="78" cy="76" r="8"/><circle class="r" cx="122" cy="76" r="8"/>
    <ellipse class="r" cx="100" cy="98" rx="9" ry="6"/>
    <path class="r" d="M48 128 Q100 148 152 128 L152 142 Q100 162 48 142 Z"/>` },
  { id: 'fish', name: '小鱼', icon: '🐟', svg: `
    <polygon class="r" points="150,80 192,48 192,112"/>
    <path class="r" d="M78 46 Q100 14 124 46 Z"/><path class="r" d="M84 114 Q100 142 114 114 Z"/>
    <ellipse class="r" cx="95" cy="80" rx="62" ry="40"/>
    <path class="r" d="M88 42 Q102 80 88 118 L108 118 Q122 80 108 42 Z"/>
    <circle class="r" cx="58" cy="72" r="9"/>
    <circle class="r" cx="28" cy="38" r="8"/><circle class="r" cx="16" cy="16" r="5"/>` },
  { id: 'house', name: '小房子', icon: '🏠', svg: `
    <rect class="r" x="0" y="128" width="200" height="32"/>
    <circle class="r" cx="172" cy="28" r="18"/>
    <rect class="r" x="122" y="30" width="16" height="34"/>
    <rect class="r" x="45" y="72" width="110" height="68"/>
    <polygon class="r" points="35,76 100,26 165,76"/>
    <rect class="r" x="88" y="100" width="26" height="40"/>
    <rect class="r" x="56" y="88" width="22" height="22"/><rect class="r" x="124" y="88" width="22" height="22"/>` },
  { id: 'rocket', name: '火箭', icon: '🚀', svg: `
    <polygon class="r" points="86,124 100,156 114,124"/>
    <polygon class="r" points="80,98 54,136 82,128"/><polygon class="r" points="120,98 146,136 118,128"/>
    <path class="r" d="M80 126 L80 60 Q100 8 120 60 L120 126 Z"/>
    <path class="r" d="M85 50 Q100 16 115 50 Z"/>
    <circle class="r" cx="100" cy="80" r="12"/>
    <polygon class="r" points="30,26 34,37 46,37 36,44 40,56 30,49 20,56 24,44 14,37 26,37"/>
    <circle class="r" cx="166" cy="40" r="12"/>` },
  { id: 'butterfly', name: '蝴蝶', icon: '🦋', svg: `
    <ellipse class="r" cx="64" cy="58" rx="46" ry="34" transform="rotate(-20 64 58)"/>
    <ellipse class="r" cx="136" cy="58" rx="46" ry="34" transform="rotate(20 136 58)"/>
    <ellipse class="r" cx="72" cy="112" rx="32" ry="24" transform="rotate(20 72 112)"/>
    <ellipse class="r" cx="128" cy="112" rx="32" ry="24" transform="rotate(-20 128 112)"/>
    <circle class="r" cx="56" cy="56" r="12"/><circle class="r" cx="144" cy="56" r="12"/>
    <circle class="r" cx="74" cy="114" r="8"/><circle class="r" cx="126" cy="114" r="8"/>
    <ellipse class="r" cx="100" cy="88" rx="10" ry="46"/>
    <path class="ln" d="M96 44 Q86 20 74 14 M104 44 Q114 20 126 14"/>` },
  { id: 'flower', name: '小花', icon: '🌸', svg: `
    <rect class="r" x="96" y="78" width="8" height="58"/>
    <ellipse class="r" cx="78" cy="114" rx="18" ry="8" transform="rotate(-30 78 114)"/>
    <ellipse class="r" cx="122" cy="106" rx="18" ry="8" transform="rotate(30 122 106)"/>
    <polygon class="r" points="68,134 132,134 122,158 78,158"/>
    <circle class="r" cx="122" cy="56" r="16"/><circle class="r" cx="111" cy="75" r="16"/><circle class="r" cx="89" cy="75" r="16"/>
    <circle class="r" cx="78" cy="56" r="16"/><circle class="r" cx="89" cy="37" r="16"/><circle class="r" cx="111" cy="37" r="16"/>
    <circle class="r" cx="100" cy="56" r="13"/>` },
  { id: 'car', name: '小汽车', icon: '🚗', svg: `
    <rect class="r" x="0" y="136" width="200" height="24"/>
    <path class="r" d="M60 80 L80 50 L132 50 L150 80 Z"/>
    <rect class="r" x="24" y="78" width="152" height="40" rx="12"/>
    <polygon class="r" points="70,78 84,56 102,56 102,78"/><polygon class="r" points="108,78 108,56 128,56 142,78"/>
    <circle class="r" cx="62" cy="120" r="17"/><circle class="r" cx="142" cy="120" r="17"/>
    <circle class="r" cx="62" cy="120" r="7"/><circle class="r" cx="142" cy="120" r="7"/>
    <rect class="r" x="160" y="88" width="12" height="9" rx="3"/>` },
  { id: 'icecream', name: '冰淇淋', icon: '🍦', svg: `
    <polygon class="r" points="68,88 132,88 100,156"/>
    <circle class="r" cx="80" cy="78" r="24"/><circle class="r" cx="120" cy="78" r="24"/>
    <circle class="r" cx="100" cy="50" r="26"/>
    <circle class="r" cx="100" cy="18" r="9"/>
    <circle class="r" cx="160" cy="40" r="10"/><circle class="r" cx="36" cy="44" r="7"/>` },
  { id: 'tree', name: '圣诞树', icon: '🎄', svg: `
    <rect class="r" x="88" y="128" width="24" height="28"/>
    <polygon class="r" points="40,132 160,132 100,84"/>
    <polygon class="r" points="50,102 150,102 100,56"/>
    <polygon class="r" points="62,72 138,72 100,30"/>
    <polygon class="r" points="100,6 105,18 118,18 108,26 112,38 100,31 88,38 92,26 82,18 95,18"/>
    <circle class="r" cx="80" cy="120" r="6"/><circle class="r" cx="122" cy="116" r="6"/>
    <circle class="r" cx="92" cy="92" r="6"/><circle class="r" cx="114" cy="62" r="6"/>` },
  { id: 'lantern', name: '红灯笼', icon: '🏮', svg: `
    <rect class="r" x="96" y="2" width="8" height="14"/>
    <rect class="r" x="70" y="14" width="60" height="14" rx="4"/>
    <ellipse class="r" cx="100" cy="78" rx="64" ry="52"/>
    <ellipse class="r" cx="100" cy="78" rx="30" ry="52"/>
    <rect class="r" x="70" y="126" width="60" height="14" rx="4"/>
    <rect class="r" x="94" y="140" width="12" height="18"/>` },
];

const GalleryStore = {
  KEY: 'doudou-gallery-v1',
  MAX: 30,
  list() {
    try { const l = JSON.parse(localStorage.getItem(this.KEY)); return Array.isArray(l) ? l : []; } catch (e) { return []; }
  },
  _write(l) {
    try { localStorage.setItem(this.KEY, JSON.stringify(l)); return true; } catch (e) { return false; }
  },
  add(item) {
    const l = this.list();
    l.unshift(Object.assign({ id: Date.now().toString(36) + rand(100, 999), at: todayStr() }, item));
    while (l.length > this.MAX) l.pop();
    if (this._write(l)) return true;
    while (l.length > 1) {          // 空间不够：从最旧的作品开始删，直到能保存
      l.pop();
      if (this._write(l)) return true;
    }
    return false;
  },
  remove(id) { this._write(this.list().filter(x => x.id !== id)); },
};

const Studio = {
  mode: 'menu',
  _pic: null,
  _color: '#ff6b6b',
  _hist: [],
  _draw: null,

  open(sub) {
    Sfx.tap();
    show('studioScreen');
    if (sub === 'color') this.openColorList();
    else if (sub === 'draw') this.openDraw();
    else if (sub === 'gallery') this.openGallery();
    else { this.renderMenu(); Voice.say([STUDIO_LINES.hello]); }
  },

  back() {
    Sfx.tap();
    this.stop();
    if (this.mode === 'menu') showMap(false);
    else if (this.mode === 'colorPaint') this.openColorList();
    else if (this.mode === 'galleryView') this.openGallery();
    else this.renderMenu();
  },

  stop() { Voice.stop(); this._draw = null; },

  setHeader(title, stat) {
    $('#studioTitle').textContent = title;
    const st = $('#studioStat');
    if (stat) { st.textContent = stat; st.style.display = ''; } else st.style.display = 'none';
  },

  renderMenu() {
    this.mode = 'menu';
    this.setHeader('🎨 创作角', '');
    const cnt = GalleryStore.list().length;
    const items = [
      { id: 'color', icon: '🖍️', name: '涂色本', sub: `${COLOR_PICS.length} 幅画，点一下就填满`, meta: '不会涂出边界', color: '#ff8a3d' },
      { id: 'draw', icon: '🖌️', name: '魔法画板', sub: '彩虹笔 · 闪光笔 · 印章 · 万花筒', meta: '想画什么画什么', color: '#4aa8ff' },
      { id: 'gallery', icon: '🖼️', name: '我的画廊', sub: '保存的作品都在这里', meta: `已有 ${cnt} 幅作品`, color: '#8d7bd8' },
    ];
    $('#studioBody').innerHTML = `<div class="arc-menu">${items.map(it => `
      <button type="button" class="arc-card" data-g="${it.id}" style="--ac:${it.color}">
        <span class="arc-ic">${it.icon}</span><span class="arc-nm">${it.name}</span>
        <span class="arc-sub">${it.sub}</span><span class="arc-meta">${it.meta}</span>
      </button>`).join('')}</div>`;
    $$('.arc-card', $('#studioBody')).forEach(b => {
      b.onclick = () => {
        Sfx.tap();
        if (b.dataset.g === 'color') this.openColorList();
        else if (b.dataset.g === 'draw') this.openDraw();
        else this.openGallery();
      };
    });
  },

  _paletteHtml(withEraser) {
    return STUDIO_PALETTE.map(c => `<button type="button" class="pal-dot${c === this._color ? ' on' : ''}${c === '#ffffff' ? ' white' : ''}" data-c="${c}" style="--pc:${c}" aria-label="${c === '#ffffff' ? (withEraser ? '橡皮' : '白色') : '颜色'}">${c === '#ffffff' && withEraser ? '🧽' : ''}</button>`).join('');
  },
  _bindPalette(root, onPick) {
    $$('.pal-dot', root).forEach(b => {
      b.onclick = () => {
        Sfx.tap();
        this._color = b.dataset.c;
        $$('.pal-dot', root).forEach(x => x.classList.toggle('on', x === b));
        if (onPick) onPick(b.dataset.c);
      };
    });
  },

  /* ---------------- 涂色本 ---------------- */
  openColorList() {
    this.mode = 'colorList';
    this.setHeader('🖍️ 涂色本', '选一幅画');
    const body = $('#studioBody');
    body.innerHTML = `<div class="cb-list">${COLOR_PICS.map((p, i) => `
      <button type="button" class="cb-card" data-i="${i}">
        <svg viewBox="0 0 200 160" class="cb-svg mini">${p.svg}</svg>
        <span class="cb-nm">${p.icon} ${p.name}</span>
      </button>`).join('')}</div>`;
    $$('.cb-card', body).forEach(b => b.onclick = () => { Sfx.tap(); this.openColor(Number(b.dataset.i)); });
  },

  openColor(idx, fills) {
    this.mode = 'colorPaint';
    const pic = COLOR_PICS[idx];
    this._pic = { idx, id: pic.id };
    this._hist = [];
    if (this._color === '#ffffff') this._color = '#ff6b6b';
    this.setHeader(`🖍️ ${pic.name}`, '');
    const body = $('#studioBody');
    body.innerHTML = `
      <div class="cb-paint">
        <div class="cb-stage"><svg viewBox="0 0 200 160" class="cb-svg" id="cbSvg">${pic.svg}</svg></div>
        <div class="cb-side">
          <div class="palette">${this._paletteHtml(false)}</div>
          <div class="cb-tools">
            <button type="button" class="arc-chip act" id="cbUndo">↩️ 撤销</button>
            <button type="button" class="arc-chip act" id="cbClear">🧹 重来</button>
            <button type="button" class="arc-chip on" id="cbSave">💾 保存</button>
          </div>
        </div>
      </div>
    `;
    this._bindPalette(body);
    const svg = body.querySelector('#cbSvg');
    const regions = $$('.r', svg);
    if (Array.isArray(fills)) regions.forEach((r, i) => { if (fills[i]) r.style.fill = fills[i]; });
    regions.forEach((r, i) => {
      r.addEventListener('pointerdown', e => {
        e.preventDefault();
        const prev = r.style.fill || '';
        if (prev === this._color) return;
        this._hist.push([i, prev]);
        if (this._hist.length > 60) this._hist.shift();
        r.style.fill = this._color;
        Sfx.pop();
      });
    });
    body.querySelector('#cbUndo').onclick = () => {
      const h = this._hist.pop();
      if (!h) return;
      Sfx.tap();
      regions[h[0]].style.fill = h[1];
    };
    body.querySelector('#cbClear').onclick = () => {
      Sfx.tap();
      this._hist = [];
      regions.forEach(r => { r.style.fill = ''; });
    };
    body.querySelector('#cbSave').onclick = () => {
      const fl = regions.map(r => r.style.fill || '');
      if (!fl.some(Boolean)) { PoemStage.showToast('先涂上颜色再保存吧～'); return; }
      this._saved(GalleryStore.add({ t: 'svg', pic: pic.id, fills: fl }));
    };
    Voice.say([STUDIO_LINES.color]);
  },

  _saved(ok) {
    if (ok) {
      Sfx.win();
      fxBurst(24);
      Voice.say([STUDIO_LINES.saved]);
      PoemStage.showToast('已经放进画廊啦 🖼️');
    } else {
      Sfx.bad();
      PoemStage.showToast('画廊放满啦，请先删掉几幅旧作品');
    }
  },

  /* ---------------- 魔法画板 ---------------- */
  openDraw() {
    this.mode = 'draw';
    this.setHeader('🖌️ 魔法画板', '');
    const body = $('#studioBody');
    body.innerHTML = `
      <div class="draw-tools">
        <div class="palette">${this._paletteHtml(true)}</div>
        <div class="cb-tools">
          <button type="button" class="arc-chip on" data-b="pen">✏️ 画笔</button>
          <button type="button" class="arc-chip" data-b="rainbow">🌈 彩虹笔</button>
          <button type="button" class="arc-chip" data-b="glitter">✨ 闪光笔</button>
          <button type="button" class="arc-chip" data-b="stamp">⭐ 印章</button>
          <button type="button" class="arc-chip act" id="drSize">● 粗细</button>
          <button type="button" class="arc-chip act" id="drMirror">🪞 万花筒</button>
          <button type="button" class="arc-chip act" id="drClear">🧹 清空</button>
          <button type="button" class="arc-chip on" id="drSave">💾 保存</button>
        </div>
        <div class="stamp-row" id="stampRow" hidden>${STUDIO_STAMPS.map((s, i) => `<button type="button" class="stamp-btn${i === 0 ? ' on' : ''}" data-s="${s}">${s}</button>`).join('')}</div>
      </div>
      <div class="draw-wrap" id="drawWrap"><canvas id="drawCanvas"></canvas></div>
    `;
    const wrap = body.querySelector('#drawWrap');
    const cv = body.querySelector('#drawCanvas');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = wrap.clientWidth, H = wrap.clientHeight;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    cv.style.width = W + 'px';
    cv.style.height = H + 'px';
    const ctx = cv.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, W, H);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const vmin = Math.min(window.innerWidth, window.innerHeight) / 100;
    const sizes = [1.2 * vmin, 2.4 * vmin, 4.2 * vmin];
    const st = { brush: 'pen', size: 1, mirror: false, hue: 0, stamp: STUDIO_STAMPS[0], last: {} };
    this._draw = st;

    // 万花筒：以画板中心为轴，同时画出上下左右四个镜像
    const mirrors = (x, y) => st.mirror ? [[x, y], [W - x, y], [x, H - y], [W - x, H - y]] : [[x, y]];
    const segment = (a, b) => {
      const w = st.brush === 'pen' && this._color === '#ffffff' ? sizes[2] * 1.4 : sizes[st.size];
      if (st.brush === 'glitter') {
        for (const [x, y] of mirrors(b.x, b.y)) {
          for (let k = 0; k < 3; k++) {
            ctx.fillStyle = `hsl(${rand(0, 359)}, 90%, 62%)`;
            ctx.beginPath();
            ctx.arc(x + rand(-14, 14), y + rand(-14, 14), rand(2, Math.max(3, Math.round(w / 2))), 0, Math.PI * 2);
            ctx.fill();
          }
        }
        return;
      }
      if (st.brush === 'rainbow') { st.hue = (st.hue + 6) % 360; ctx.strokeStyle = `hsl(${st.hue}, 90%, 58%)`; }
      else ctx.strokeStyle = this._color;
      ctx.lineWidth = w;
      const A = mirrors(a.x, a.y), B = mirrors(b.x, b.y);
      for (let i = 0; i < A.length; i++) {
        ctx.beginPath();
        ctx.moveTo(A[i][0], A[i][1]);
        ctx.lineTo(B[i][0], B[i][1]);
        ctx.stroke();
      }
    };
    const pos = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    cv.addEventListener('pointerdown', e => {
      e.preventDefault();
      const p = pos(e);
      if (st.brush === 'stamp') {
        ctx.font = `${Math.round(sizes[st.size] * 4 + 24)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (const [x, y] of mirrors(p.x, p.y)) ctx.fillText(st.stamp, x, y);
        Sfx.pop();
        return;
      }
      try { cv.setPointerCapture(e.pointerId); } catch (err) {}
      st.last[e.pointerId] = p;
      segment(p, { x: p.x + 0.01, y: p.y + 0.01 });
    });
    cv.addEventListener('pointermove', e => {
      const a = st.last[e.pointerId];
      if (!a) return;
      const b = pos(e);
      segment(a, b);
      st.last[e.pointerId] = b;
    });
    const end = e => { delete st.last[e.pointerId]; };
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);
    cv.addEventListener('pointerleave', end);

    this._bindPalette(body, () => {
      if (st.brush === 'rainbow' || st.brush === 'stamp') {
        st.brush = 'pen';
        $$('[data-b]', body).forEach(x => x.classList.toggle('on', x.dataset.b === 'pen'));
        body.querySelector('#stampRow').hidden = true;
      }
    });
    $$('[data-b]', body).forEach(b => b.onclick = () => {
      Sfx.tap();
      st.brush = b.dataset.b;
      $$('[data-b]', body).forEach(x => x.classList.toggle('on', x === b));
      body.querySelector('#stampRow').hidden = st.brush !== 'stamp';
    });
    $$('.stamp-btn', body).forEach(b => b.onclick = () => {
      Sfx.tap();
      st.stamp = b.dataset.s;
      $$('.stamp-btn', body).forEach(x => x.classList.toggle('on', x === b));
    });
    const sizeBtn = body.querySelector('#drSize');
    const sizeLabels = ['· 细', '● 中', '⬤ 粗'];
    sizeBtn.textContent = sizeLabels[st.size];
    sizeBtn.onclick = () => { Sfx.tap(); st.size = (st.size + 1) % 3; sizeBtn.textContent = sizeLabels[st.size]; };
    const mirBtn = body.querySelector('#drMirror');
    mirBtn.onclick = () => {
      Sfx.tap();
      st.mirror = !st.mirror;
      mirBtn.classList.toggle('on', st.mirror);
      wrap.classList.toggle('mirror', st.mirror);
    };
    const clearBtn = body.querySelector('#drClear');
    let armed = 0;
    clearBtn.onclick = () => {
      Sfx.tap();
      if (!armed) {
        armed = setTimeout(() => { armed = 0; clearBtn.textContent = '🧹 清空'; }, 2500);
        clearBtn.textContent = '再点一次清空';
        return;
      }
      clearTimeout(armed);
      armed = 0;
      clearBtn.textContent = '🧹 清空';
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, W, H);
    };
    body.querySelector('#drSave').onclick = () => {
      const maxW = 640;
      const scale = Math.min(1, maxW / W);
      const out = document.createElement('canvas');
      out.width = Math.round(W * scale);
      out.height = Math.round(H * scale);
      out.getContext('2d').drawImage(cv, 0, 0, out.width, out.height);
      this._saved(GalleryStore.add({ t: 'img', data: out.toDataURL('image/jpeg', 0.78) }));
    };
    Voice.say([STUDIO_LINES.draw]);
  },

  /* ---------------- 我的画廊 ---------------- */
  _thumb(it) {
    if (it.t === 'img') return `<img src="${it.data}" alt="">`;
    const pic = COLOR_PICS.find(p => p.id === it.pic);
    if (!pic) return '';
    let i = 0;
    const svg = pic.svg.replace(/class="r"/g, () => {
      const f = (it.fills || [])[i++];
      return f ? `class="r" style="fill:${f}"` : 'class="r"';
    });
    return `<svg viewBox="0 0 200 160" class="cb-svg">${svg}</svg>`;
  },

  openGallery() {
    this.mode = 'gallery';
    const list = GalleryStore.list();
    this.setHeader('🖼️ 我的画廊', `${list.length} 幅作品`);
    const body = $('#studioBody');
    if (!list.length) {
      body.innerHTML = `<div class="gal-empty"><div class="arc-result-ic">🖼️</div><div class="arc-result-title">还没有作品哦</div>
        <div class="arc-result-sub">快去涂色本或魔法画板，画好点「💾 保存」就会出现在这里</div></div>`;
    } else {
      body.innerHTML = `<div class="gal-grid">${list.map(it => `
        <button type="button" class="gal-card" data-id="${it.id}">${this._thumb(it)}<span class="gal-date">${it.at || ''}</span></button>`).join('')}</div>`;
      $$('.gal-card', body).forEach(b => b.onclick = () => { Sfx.tap(); this.viewItem(b.dataset.id); });
    }
    Voice.say([STUDIO_LINES.gallery]);
  },

  viewItem(id) {
    const it = GalleryStore.list().find(x => x.id === id);
    if (!it) return;
    this.mode = 'galleryView';
    const body = $('#studioBody');
    const pi = COLOR_PICS.findIndex(p => p.id === it.pic);
    body.innerHTML = `
      <div class="gal-view">
        <div class="gal-big">${this._thumb(it)}</div>
        <div class="cb-tools">
          <button type="button" class="arc-chip act" id="gvBack">⬅ 回画廊</button>
          ${it.t === 'svg' && pi >= 0 ? '<button type="button" class="arc-chip on" id="gvEdit">🖍️ 接着涂</button>' : ''}
          <button type="button" class="arc-chip act" id="gvDel">🗑️ 删除</button>
        </div>
      </div>`;
    body.querySelector('#gvBack').onclick = () => { Sfx.tap(); this.openGallery(); };
    const ed = body.querySelector('#gvEdit');
    if (ed) ed.onclick = () => { Sfx.tap(); this.openColor(pi, it.fills); };
    const del = body.querySelector('#gvDel');
    let armed = false;
    del.onclick = () => {
      Sfx.tap();
      if (!armed) { armed = true; del.textContent = '再点一次删除'; return; }
      GalleryStore.remove(id);
      this.openGallery();
    };
  },
};
