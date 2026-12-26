'use strict';
/* 生动加减法（v3.9.0）：专为 5 岁设计
   - 「加减小剧场」：小鸭子游来 / 小鸟飞走 / 小狗吃饼干……先讲故事、再看动画、最后回答；
     算式随动画一步步出现；答案选项下面带圆点，不认数字也能数；
     「🖐 一起数一数」随时可点，豆豆会一个个点亮并数出来；错两次自动带着数，不会卡住。
   - 「跳跳兔数轴」：小兔子在数轴上，孩子自己点「跳一下」，向前跳是加、向后跳是减。
   - 数字都很小：5 以内起步，10 以内每次只加 / 减 1～3。 */

const MF_NUMS = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'].map(n => zhClip(n));
const MF_LINES = {
  count: zhClip('我们一起数一数！'),
  hopAsk: zhClip('小兔子现在在几？'),
};

const _cn = n => (n === 2 ? '两' : String(n));
const _dots = n => (n > 5 ? '<i>●●●●●</i><i>' + '●'.repeat(n - 5) + '</i>' : '<i>' + '●'.repeat(n) + '</i>'); // 圆点 5 个一行，像十格框
const _hp = i => 4 + i * 9.2; // 数轴 0..10 映射到 4%..96%
const _fill = (tpl, a, b) => tpl.replace('{a}', _cn(a)).replace('{b}', _cn(b));

/* 故事模板：每个模板都有加法版和减法版 */
const MS_TPL = {
  duck: {
    e: '🦆', scene: 'pond', inDir: 'right', out: 'left', deco: '<span class="d1">🪷</span><span class="d2">🪷</span>',
    add: '池塘里有{a}只小鸭子，又游来了{b}只。', addQ: '现在池塘里有几只小鸭子？',
    sub: '池塘里有{a}只小鸭子，游走了{b}只。', subQ: '池塘里还剩几只小鸭子？',
  },
  bird: {
    e: '🐦', scene: 'tree', inDir: 'top', out: 'up', deco: '<span class="d1">🌳</span><i class="branch"></i>',
    add: '树上有{a}只小鸟，又飞来了{b}只。', addQ: '现在树上有几只小鸟？',
    sub: '树上有{a}只小鸟，飞走了{b}只。', subQ: '树上还剩几只小鸟？',
  },
  bunny: {
    e: '🐰', scene: 'grass', inDir: 'right', out: 'right', deco: '<span class="d1">🌼</span><span class="d2">🏠</span>',
    add: '草地上有{a}只小兔子，又跳来了{b}只。', addQ: '现在草地上有几只小兔子？',
    sub: '草地上有{a}只小兔子，跳回家了{b}只。', subQ: '草地上还剩几只小兔子？',
  },
  balloon: {
    e: '🎈', scene: 'sky', inDir: 'bottom', out: 'up', deco: '<span class="d1">🐻</span><span class="d2">☁️</span>',
    add: '小熊有{a}个气球，妈妈又给了他{b}个。', addQ: '现在小熊有几个气球？',
    sub: '小熊有{a}个气球，飞走了{b}个。', subQ: '小熊还剩几个气球？',
  },
  cookie: {
    e: '🍪', scene: 'plate', inDir: 'top', out: 'eat', deco: '<span class="d1">🐶</span><i class="dish"></i>',
    add: '盘子里有{a}块饼干，妈妈又放上{b}块。', addQ: '现在盘子里有几块饼干？',
    sub: '盘子里有{a}块饼干，小狗吃掉了{b}块。', subQ: '盘子里还剩几块饼干？',
  },
  bus: {
    e: '🧒', scene: 'bus', inDir: 'right', out: 'left', deco: '<span class="d1">🚌</span><span class="d2">🚏</span>',
    add: '车上有{a}个小朋友，又上来了{b}个。', addQ: '现在车上有几个小朋友？',
    sub: '车上有{a}个小朋友，下去了{b}个。', subQ: '车上还剩几个小朋友？',
  },
};

const MathFun = {
  /* 所有题目组合（供 tools/tts-sync.mjs 预合成全部语音） */
  combos(kind) {
    const out = [];
    if (kind === 'add5') { for (let a = 1; a <= 4; a++) for (let b = 1; a + b <= 5; b++) out.push([a, b]); }
    if (kind === 'sub5') { for (let a = 2; a <= 5; a++) for (let b = 1; b < a; b++) out.push([a, b]); }
    if (kind === 'add10') { for (let a = 1; a <= 9; a++) for (let b = 1; b <= 3 && a + b <= 10; b++) out.push([a, b]); }
    if (kind === 'sub10') { for (let a = 2; a <= 10; a++) for (let b = 1; b <= 3 && b < a; b++) out.push([a, b]); }
    if (kind === 'hopF') { for (let a = 0; a <= 8; a++) for (let b = 1; b <= 3 && a + b <= 10; b++) out.push([a, b]); }
    if (kind === 'hopB') { for (let a = 2; a <= 10; a++) for (let b = 1; b <= 3 && b < a; b++) out.push([a, b]); }
    return out;
  },

  _choices(ans, max) {
    const pool = [ans - 1, ans + 1, ans - 2, ans + 2].filter(v => v >= 0 && v <= max && v !== ans);
    return shuffle([ans, ...shuffle(pool).slice(0, 2)]);
  },

  storyQ(op, a, b, tpl) {
    const T = MS_TPL[tpl];
    const ans = op === '+' ? a + b : a - b;
    const storyText = _fill(op === '+' ? T.add : T.sub, a, b);
    const askText = op === '+' ? T.addQ : T.subQ;
    const story = zhClip(storyText);
    const ask = zhClip(askText);
    return {
      t: 's', selfVoice: true, op, a, b, ans, tpl,
      masteryKey: `math:${op === '+' ? 'sadd' : 'ssub'}:${a}${op === '+' ? '+' : '-'}${b}`,
      text: `${storyText}${askText}`,
      story, ask, say: [story, ask],
      choices: this._choices(ans, 10),
      after: [zhClip(op === '+' ? `${a}加${b}，等于${a + b}！` : `${a}减${b}，等于${a - b}！`)],
    };
  },

  hopQ(op, a, b) {
    const ans = op === '+' ? a + b : a - b;
    const storyText = `小兔子在${a}，向${op === '+' ? '前' : '后'}跳${_cn(b)}格，会跳到几呢？`;
    const story = zhClip(storyText);
    return {
      t: 'h', selfVoice: true, op, a, b, ans,
      masteryKey: `math:hop:${a}${op === '+' ? '+' : '-'}${b}`,
      text: storyText,
      story, ask: MF_LINES.hopAsk, say: [story, MF_LINES.hopAsk],
      choices: this._choices(ans, 10),
      after: [zhClip(op === '+' ? `${a}加${b}，等于${a + b}！` : `${a}减${b}，等于${a - b}！`)],
    };
  },

  _set(kindOps, n) {
    const tpls = Object.keys(MS_TPL);
    const all = [];
    kindOps.forEach(([kind, op]) => this.combos(kind).forEach(([a, b]) => all.push([op, a, b])));
    return shuffle(all).slice(0, n).map(([op, a, b]) => this.storyQ(op, a, b, pick(tpls)));
  },

  /* 供语音预合成：枚举全部句子 */
  allClips() {
    const tpls = Object.keys(MS_TPL);
    [['add5', '+'], ['sub5', '-'], ['add10', '+'], ['sub10', '-']].forEach(([kind, op]) =>
      this.combos(kind).forEach(([a, b]) => tpls.forEach(t => this.storyQ(op, a, b, t))));
    this.combos('hopF').forEach(([a, b]) => this.hopQ('+', a, b));
    this.combos('hopB').forEach(([a, b]) => this.hopQ('-', a, b));
  },

  /* ---------------------------------------------------------------- 引擎：加减小剧场 */
  storyScene(q, stage, opts, ctx) {
    const T = MS_TPL[q.tpl];
    const sign = q.op === '+' ? '+' : '−';
    stage.innerHTML = `
      <div class="ms-scene ms-${T.scene}">
        <div class="ms-deco">${T.deco}</div>
        <div class="ms-items"></div>
      </div>
      <div class="ms-row">
        <div class="ms-eq"><span class="n">${q.a}</span><span class="op">${sign}</span><span class="n q2">?</span><span class="op">=</span><span class="n q3">?</span></div>
        <button type="button" class="ms-count" hidden>🖐 数一数</button>
      </div>
    `;
    const box = stage.querySelector('.ms-items');
    const maxShown = q.op === '+' ? q.a + q.b : q.a;
    box.classList.toggle('many', maxShown > 5);
    const mk = (cls, delay) => {
      const el = document.createElement('span');
      el.className = 'ms-item ' + (cls || '');
      if (delay) el.style.animationDelay = delay + 's';
      el.textContent = T.e;
      box.appendChild(el);
      return el;
    };
    for (let i = 0; i < q.a; i++) mk('pop-in', i * 0.08);
    const live = () => $$('.ms-item:not(.ghost)', box);
    const countBtn = stage.querySelector('.ms-count');

    const countAlong = () => {
      const list = live();
      list.forEach(x => { x.classList.remove('counted'); delete x.dataset.n; });
      return Voice.say([MF_LINES.count, ...list.map((_, i) => MF_NUMS[i])], {
        gap: 120,
        onStep: i => {
          if (i === 0) return;
          const el = list[i - 1];
          if (el) { el.dataset.n = i; el.classList.add('counted'); }
        },
      });
    };

    const showQuestion = () => {
      if (!ctx.active()) return;
      countBtn.hidden = false;
      countBtn.onclick = () => { Sfx.tap(); countAlong(); };
      q.choices.forEach(n => {
        const b = Engines.tile({ b: n, l: _dots(n) }, 'ms-opt');
        b.onclick = () => {
          if (!ctx.active()) return;
          if (n === q.ans) {
            stage.querySelector('.q3').textContent = q.ans;
            b.classList.remove('tip');
            b.classList.add('right');
            countBtn.hidden = true;
            return ctx.solved();
          }
          ctx.miss();
          b.classList.add('wrong');
          Sfx.bad();
          if (ctx.errs() >= 2) {
            countAlong().then(() => {
              const right = $$('.ms-opt', opts).find(x => x.querySelector('.big').textContent === String(q.ans));
              if (right && ctx.active()) right.classList.add('tip');
            });
          } else {
            Voice.say(pick(BANK.lines.retry));
          }
        };
        opts.appendChild(b);
      });
      Voice.say([q.ask]);
    };

    const flyAway = el => {
      const r = el.getBoundingClientRect();
      const c = document.createElement('span');
      c.className = 'ms-fly ' + T.out;
      c.textContent = T.e;
      c.style.left = r.left + 'px';
      c.style.top = r.top + 'px';
      c.style.fontSize = getComputedStyle(el).fontSize;
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 1100);
      el.classList.add('ghost');
    };

    const animate = () => new Promise(res => {
      let k = 0;
      const step = () => {
        if (!ctx.active()) return res(false);
        if (k >= q.b) return res(true);
        k++;
        if (q.op === '+') {
          mk('in-' + T.inDir);
          Sfx.step(k);
        } else {
          const l = live();
          if (l.length) flyAway(l[l.length - 1]);
          Sfx.pop();
        }
        stage.querySelector('.q2').textContent = k;
        setTimeout(step, 560);
      };
      setTimeout(step, 250);
    });

    Voice.say((ctx.intro || []).concat([q.story]))
      .then(() => (ctx.active() ? animate() : false))
      .then(ok => { if (ok) setTimeout(showQuestion, 450); });
  },

  /* ---------------------------------------------------------------- 引擎：跳跳兔数轴 */
  hopLine(q, stage, opts, ctx) {
    const dir = q.op === '+' ? 1 : -1;
    let pos = q.a, hops = 0;
    stage.innerHTML = `
      <div class="hop-wrap">
        <div class="hop-track">
          ${Array.from({ length: 11 }, (_, i) => `<span class="hop-tick${i === q.a ? ' start' : ''}" style="left:${_hp(i)}%"><b>${i}</b></span>`).join('')}
          <span class="hop-bunny" style="left:${_hp(q.a)}%">🐰</span>
        </div>
      </div>
      <div class="ms-eq"><span class="n">${q.a}</span><span class="op">${q.op === '+' ? '+' : '−'}</span><span class="n q2">?</span><span class="op">=</span><span class="n q3">?</span></div>
    `;
    const track = stage.querySelector('.hop-track');
    const bunny = stage.querySelector('.hop-bunny');
    const hopBtn = Engines.tile({ b: q.op === '+' ? '🐾 ➡️' : '⬅️ 🐾', l: q.op === '+' ? '向前跳一下' : '向后跳一下' }, 'hop-btn');
    opts.appendChild(hopBtn);

    const showQuestion = () => {
      if (!ctx.active()) return;
      opts.innerHTML = '';
      q.choices.forEach(n => {
        const b = Engines.tile({ b: n, l: _dots(n) }, 'ms-opt');
        b.onclick = () => {
          if (!ctx.active()) return;
          if (n === q.ans) {
            stage.querySelector('.q3').textContent = q.ans;
            b.classList.remove('tip');
            b.classList.add('right');
            return ctx.solved();
          }
          ctx.miss();
          b.classList.add('wrong');
          Sfx.bad();
          Voice.say(pick(BANK.lines.retry));
          if (ctx.errs() >= 2) {
            const right = $$('.ms-opt', opts).find(x => x.querySelector('.big').textContent === String(q.ans));
            if (right) right.classList.add('tip');
            const tick = $$('.hop-tick', track)[q.ans];
            if (tick) tick.classList.add('hint');
          }
        };
        opts.appendChild(b);
      });
      Voice.say([q.ask]);
    };

    hopBtn.onclick = () => {
      if (!ctx.active() || hops >= q.b) return;
      const mark = document.createElement('span');
      mark.className = 'hop-paw';
      mark.textContent = '🐾';
      mark.style.left = _hp(pos) + '%';
      track.appendChild(mark);
      hops++;
      pos += dir;
      bunny.style.left = _hp(pos) + '%';
      bunny.classList.remove('jump');
      void bunny.offsetWidth;
      bunny.classList.add('jump');
      bunny.classList.toggle('flip', dir < 0);
      stage.querySelector('.q2').textContent = hops;
      Sfx.step(hops);
      Voice.say([MF_NUMS[hops - 1]]);
      if (hops >= q.b) {
        hopBtn.disabled = true;
        hopBtn.classList.add('used');
        setTimeout(showQuestion, 750);
      }
    };

    Voice.say((ctx.intro || []).concat([q.story]));
  },
};

/* 题库生成器 */
if (typeof V3_GEN !== 'undefined') {
  Object.assign(V3_GEN, {
    storyAdd5(n = 10) { return MathFun._set([['add5', '+']], n); },
    storySub5(n = 10) { return MathFun._set([['sub5', '-']], n); },
    storyMix10(n = 12) { return MathFun._set([['add10', '+'], ['sub10', '-']], n); },
    hop10(n = 10) {
      const all = [];
      MathFun.combos('hopF').forEach(([a, b]) => all.push(['+', a, b]));
      MathFun.combos('hopB').forEach(([a, b]) => all.push(['-', a, b]));
      return shuffle(all).slice(0, n).map(([op, a, b]) => MathFun.hopQ(op, a, b));
    },
  });
}

/* 注册到题目引擎 */
if (typeof Engines !== 'undefined') {
  Engines.extra = Object.assign(Engines.extra || {}, {
    s: (q, stage, opts, ctx) => MathFun.storyScene(q, stage, opts, ctx),
    h: (q, stage, opts, ctx) => MathFun.hopLine(q, stage, opts, ctx),
  });
}
