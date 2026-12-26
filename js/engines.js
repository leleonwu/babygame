'use strict';
/* 轻量互动玩法引擎：
   c = 选择题  |  o = 排序题  |  p = 连连看
   d = 拖拽/点选分物（支持点击无障碍降级！）
   t = 十格阵凑十/拆十教具
   a = 英语听指令喂动物
   x = 象形汉字变形滑块 */

const Engines = {
  render(q, stage, opts, ctx) {
    const map = {
      c: this.choice,
      o: this.order,
      p: this.pairs,
      d: this.dragCount,
      t: this.tenframe,
      a: this.listenAct,
      x: this.originMorph,
    };
    const fn = map[q.t] || (this.extra && this.extra[q.t]) || this.choice;
    fn.call(this, q, stage, opts, ctx);
  },

  tile(o, extra) {
    const b = document.createElement('button');
    b.className = 'opt' + (o.c ? ' ' + o.c : '') + (extra ? ' ' + extra : '');
    b.innerHTML = `<span class="big">${o.b}</span>` + (o.l ? `<span class="lbl">${o.l}</span>` : '');
    return b;
  },

  nope(el) {
    el.classList.remove('nope');
    void el.offsetWidth;
    el.classList.add('nope');
  },

  /* 选择题（保留 v2 手感 + 错 2 次提示） */
  choice(q, stage, opts, ctx) {
    q.opts.forEach((o, i) => {
      const b = this.tile(o);
      b.onclick = () => {
        if (!ctx.active()) return;
        if (i === q.ans) {
          b.classList.remove('tip');
          b.classList.add('right');
          return ctx.solved();
        }
        ctx.miss();
        b.classList.add('wrong');
        Sfx.bad();
        Voice.say(pick(BANK.lines.retry));
        if (ctx.errs() >= 2 && opts.children[q.ans]) {
          opts.children[q.ans].classList.add('tip');
        }
      };
      opts.appendChild(b);
    });
  },

  /* 排序题 */
  order(q, stage, opts, ctx) {
    const slots = document.createElement('div');
    slots.className = 'slots';
    slots.innerHTML = q.ans.map(() => '<span class="slot"></span>').join('');
    stage.appendChild(slots);
    let pos = 0, miss = 0;
    const btns = q.tiles.map(o => {
      const b = this.tile(o, 'tile');
      b.onclick = () => {
        if (!ctx.active()) return;
        if (o.b !== q.ans[pos]) {
          ctx.miss();
          miss++;
          this.nope(b);
          Sfx.bad();
          if (miss >= 2) {
            const k = q.tiles.findIndex((t, j) => t.b === q.ans[pos] && !btns[j].classList.contains('used'));
            if (k >= 0) btns[k].classList.add('tip');
          }
          return;
        }
        btns.forEach(x => x.classList.remove('tip'));
        b.classList.add('used');
        const slot = slots.children[pos];
        slot.innerHTML = o.b + (o.l ? `<small>${o.l}</small>` : '');
        slot.classList.add('full');
        pos++;
        miss = 0;
        if (pos === q.ans.length) ctx.solved();
        else Sfx.step(pos);
      };
      opts.appendChild(b);
      return b;
    });
  },

  /* 连连看 */
  pairs(q, stage, opts, ctx) {
    const rowA = document.createElement('div'), rowB = document.createElement('div');
    rowA.className = rowB.className = 'prow';
    stage.append(rowA, rowB);
    let selA = -1, selB = -1, left = q.left.length;
    const A = [], B = [];
    const check = () => {
      if (selA < 0 || selB < 0) return;
      const a = A[selA], b = B[selB], ok = q.match[selA] === selB;
      a.classList.remove('sel');
      b.classList.remove('sel');
      selA = selB = -1;
      if (ok) {
        a.classList.add('right');
        b.classList.add('right');
        a.disabled = b.disabled = true;
        if (--left === 0) ctx.solved();
        else Sfx.step(q.left.length - left);
      } else {
        ctx.miss();
        this.nope(a);
        this.nope(b);
        Sfx.bad();
      }
    };
    const add = (list, row, arr, isA) => list.forEach((o, i) => {
      const b = this.tile(o, 'ptile');
      b.onclick = () => {
        if (!ctx.active()) return;
        if (o.a) Voice.say([o.a]);
        arr.forEach(x => x.classList.remove('sel'));
        b.classList.add('sel');
        if (isA) selA = i; else selB = i;
        check();
      };
      row.appendChild(b);
      arr.push(b);
    });
    add(q.left, rowA, A, true);
    add(q.right, rowB, B, false);
  },

  /* ---------- 新增引擎 d：拖拽/点选分物（5岁无障碍：点击一样能玩！） ---------- */
  dragCount(q, stage, opts, ctx) {
    if (q.mode === 'split') {
      let leftCnt = 0, rightCnt = 0, remaining = q.total;
      let activeSide = 'left'; // 自动先填左边，满后再填右边，或孩子点篮子切换

      const wrap = document.createElement('div');
      wrap.className = 'split-arena';
      wrap.innerHTML = `
        <div class="baskets-row">
          <button type="button" class="basket-box active" data-side="left">
            <div class="basket-head">🧺 左边要放 <b>${q.targetA}</b></div>
            <div class="basket-items" id="bLeft"></div>
            <div class="basket-count"><span id="cLeft">0</span> / ${q.targetA}</div>
          </button>
          <div class="eq-mini">${q.total} = <b id="eqL">?</b> + <b id="eqR">?</b></div>
          <button type="button" class="basket-box" data-side="right">
            <div class="basket-head">🧺 右边要放 <b>${q.targetB}</b></div>
            <div class="basket-items" id="bRight"></div>
            <div class="basket-count"><span id="cRight">0</span> / ${q.targetB}</div>
          </button>
        </div>
        <div class="source-tray" id="srcTray"></div>
        <div class="mini-tip">点一下果子放进高亮篮子，也可以点篮子切换（或直接拖进去）</div>
      `;
      stage.appendChild(wrap);

      const leftBox = wrap.querySelector('[data-side="left"]');
      const rightBox = wrap.querySelector('[data-side="right"]');
      const bLeft = wrap.querySelector('#bLeft');
      const bRight = wrap.querySelector('#bRight');
      const srcTray = wrap.querySelector('#srcTray');

      const setSide = side => {
        activeSide = side;
        leftBox.classList.toggle('active', side === 'left');
        rightBox.classList.toggle('active', side === 'right');
      };
      leftBox.onclick = () => { Sfx.tap(); setSide('left'); };
      rightBox.onclick = () => { Sfx.tap(); setSide('right'); };

      const updateCounts = () => {
        wrap.querySelector('#cLeft').textContent = leftCnt;
        wrap.querySelector('#cRight').textContent = rightCnt;
        wrap.querySelector('#eqL').textContent = leftCnt;
        wrap.querySelector('#eqR').textContent = rightCnt;
        leftBox.classList.toggle('full-ok', leftCnt === q.targetA);
        rightBox.classList.toggle('full-ok', rightCnt === q.targetB);
      };

      const putInto = (btn, side) => {
        if (!ctx.active() || btn.classList.contains('moved')) return;
        const limit = side === 'left' ? q.targetA : q.targetB;
        const cur = side === 'left' ? leftCnt : rightCnt;
        if (cur >= limit) {
          // 如果另一边还没满，自动引导切换或温柔抖动
          this.nope(side === 'left' ? leftBox : rightBox);
          Sfx.bad();
          ctx.miss();
          setSide(side === 'left' ? 'right' : 'left');
          return;
        }
        btn.classList.add('moved');
        const chip = document.createElement('span');
        chip.className = 'tray-dot pop-in';
        chip.textContent = q.item;
        (side === 'left' ? bLeft : bRight).appendChild(chip);
        if (side === 'left') leftCnt++; else rightCnt++;
        remaining--;
        Sfx.step(q.total - remaining);
        updateCounts();
        if (side === 'left' && leftCnt === q.targetA && rightCnt < q.targetB) setSide('right');
        if (remaining === 0 && leftCnt === q.targetA && rightCnt === q.targetB) ctx.solved();
      };

      // 支持 HTML5 拖放到篮子
      [leftBox, rightBox].forEach(box => {
        box.ondragover = e => { e.preventDefault(); box.classList.add('drop-hover'); };
        box.ondragleave = () => box.classList.remove('drop-hover');
        box.ondrop = e => {
          e.preventDefault();
          box.classList.remove('drop-hover');
          const idx = e.dataTransfer.getData('text/plain');
          const btn = srcTray.children[Number(idx)];
          if (btn) putInto(btn, box.dataset.side);
        };
      });

      for (let i = 0; i < q.total; i++) {
        const b = document.createElement('button');
        b.className = 'food-chip';
        b.textContent = q.item;
        b.draggable = true;
        b.ondragstart = e => { e.dataTransfer.setData('text/plain', String(i)); };
        b.onclick = () => putInto(b, activeSide);
        srcTray.appendChild(b);
      }
      return;
    }

    if (q.mode === 'add') {
      let added = 0;
      const sum = q.have + q.add;
      const wrap = document.createElement('div');
      wrap.className = 'party-arena';
      wrap.innerHTML = `
        <div class="party-row">
          <div class="friend-card"><span class="pic sm">${q.friend}</span><div class="plate-items" id="plateHave"></div></div>
          <div class="op">+</div>
          <div class="source-tray" id="srcAdd"></div>
        </div>
        <div class="eq">${q.have} + <b id="addNow">0</b> = <b id="sumNow">?</b></div>
      `;
      stage.appendChild(wrap);
      const plate = wrap.querySelector('#plateHave');
      for (let i = 0; i < q.have; i++) {
        const s = document.createElement('span');
        s.className = 'tray-dot';
        s.textContent = q.item;
        plate.appendChild(s);
      }
      const src = wrap.querySelector('#srcAdd');
      for (let i = 0; i < q.add; i++) {
        const b = document.createElement('button');
        b.className = 'food-chip pulse-soft';
        b.textContent = q.item;
        b.onclick = () => {
          if (!ctx.active() || b.classList.contains('moved')) return;
          b.classList.add('moved');
          const s = document.createElement('span');
          s.className = 'tray-dot pop-in';
          s.textContent = q.item;
          plate.appendChild(s);
          added++;
          wrap.querySelector('#addNow').textContent = added;
          Sfx.step(added);
          if (added === q.add) {
            wrap.querySelector('#sumNow').textContent = '?';
            showCountChoices();
          }
        };
        src.appendChild(b);
      }
      const showCountChoices = () => {
        opts.innerHTML = '';
        const vals = shuffle([sum, ...[sum - 1, sum + 1, sum + 2].filter(v => v >= 1 && v <= 9 && v !== sum)]).slice(0, 3);
        if (!vals.includes(sum)) vals[0] = sum;
        const fin = shuffle(vals);
        Voice.say([zhClip(`现在盘子里一共有多少个呢？点一点数字。`)]);
        fin.forEach(v => {
          const b = this.tile({ b: v });
          b.onclick = () => {
            if (!ctx.active()) return;
            if (v === sum) {
              wrap.querySelector('#sumNow').textContent = sum;
              b.classList.add('right');
              ctx.solved();
            } else {
              ctx.miss(); b.classList.add('wrong'); Sfx.bad(); Voice.say(pick(BANK.lines.retry));
            }
          };
          opts.appendChild(b);
        });
      };
      return;
    }

    // sub 模式：先点吃掉 b 个，再选还剩几个
    let eaten = 0;
    const remain = q.have - q.sub;
    const wrap = document.createElement('div');
    wrap.className = 'party-arena';
    wrap.innerHTML = `
      <div class="friend-card big"><span class="pic sm">${q.friend}</span><div class="source-tray" id="eatTray"></div></div>
      <div class="eq">${q.have} − <b id="eatNow">0</b> = <b id="remNow">?</b></div>
      <div class="mini-tip">点一点，吃掉 <b>${q.sub}</b> 个！</div>
    `;
    stage.appendChild(wrap);
    const tray = wrap.querySelector('#eatTray');
    for (let i = 0; i < q.have; i++) {
      const b = document.createElement('button');
      b.className = 'food-chip';
      b.textContent = q.item;
      b.onclick = () => {
        if (!ctx.active() || b.classList.contains('eaten') || eaten >= q.sub) return;
        b.classList.add('eaten');
        eaten++;
        wrap.querySelector('#eatNow').textContent = eaten;
        Sfx.pop();
        if (eaten === q.sub) {
          wrap.querySelector('.mini-tip').textContent = '还剩下几个没被吃掉？数一数选出来！';
          const vals = shuffle([remain, ...[remain - 1, remain + 1, remain + 2].filter(v => v >= 0 && v !== remain)]).slice(0, 3);
          if (!vals.includes(remain)) vals[0] = remain;
          shuffle(vals).forEach(v => {
            const c = this.tile({ b: v });
            c.onclick = () => {
              if (!ctx.active()) return;
              if (v === remain) {
                wrap.querySelector('#remNow').textContent = remain;
                c.classList.add('right');
                ctx.solved();
              } else {
                ctx.miss(); c.classList.add('wrong'); Sfx.bad(); Voice.say(pick(BANK.lines.retry));
              }
            };
            opts.appendChild(c);
          });
        }
      };
      tray.appendChild(b);
    }
  },

  /* ---------- 新增引擎 t：十格阵凑十 / 凑十魔法 / 拆十 ---------- */
  tenframe(q, stage, opts, ctx) {
    if (q.mode === 'make10') {
      let filled = q.a;
      const wrap = document.createElement('div');
      wrap.className = 'tf-arena';
      const grid = document.createElement('div');
      grid.className = 'tenframe';
      for (let i = 0; i < 10; i++) {
        const cell = document.createElement('button');
        cell.className = 'tf-cell' + (i < q.a ? ' preset' : ' empty');
        cell.innerHTML = i < q.a ? `<span>${q.item}</span>` : '';
        cell.onclick = () => {
          if (!ctx.active() || !cell.classList.contains('empty')) return;
          cell.classList.remove('empty');
          cell.classList.add('added', 'pop-in');
          cell.innerHTML = `<span>${q.item}</span>`;
          filled++;
          const addedNow = filled - q.a;
          eqEl.innerHTML = `${q.a} + <b>${addedNow}</b> = ${filled}`;
          Sfx.step(addedNow);
          if (filled === 10) {
            setTimeout(() => {
              if (ctx.active()) ctx.solved();
            }, 300);
          }
        };
        grid.appendChild(cell);
      }
      const eqEl = document.createElement('div');
      eqEl.className = 'eq';
      eqEl.innerHTML = `${q.a} + <b>?</b> = 10`;
      const tip = document.createElement('div');
      tip.className = 'mini-tip';
      tip.textContent = '点一点空格子，把十格果盒装满吧！';
      wrap.append(grid, eqEl, tip);
      stage.appendChild(wrap);
      return;
    }

    if (q.mode === 'bridgeAdd') {
      let moved = 0;
      const sum = q.a + q.b;
      const wrap = document.createElement('div');
      wrap.className = 'tf-arena';
      const dual = document.createElement('div');
      dual.className = 'dual-tf';

      const g1 = document.createElement('div'); g1.className = 'tenframe';
      const g2 = document.createElement('div'); g2.className = 'tenframe';
      for (let i = 0; i < 10; i++) {
        const c = document.createElement('button');
        c.className = 'tf-cell' + (i < q.a ? ' preset' : ' empty need-glow');
        c.innerHTML = i < q.a ? `<span>${q.item}</span>` : '';
        c.onclick = () => {
          if (!ctx.active() || !c.classList.contains('empty') || moved >= q.need) return;
          c.classList.remove('empty', 'need-glow');
          c.classList.add('added', 'pop-in');
          c.innerHTML = `<span>${q.item}</span>`;
          // 同时从右边拿走一个
          const takeIdx = q.b - 1 - moved;
          if (g2.children[takeIdx]) {
            g2.children[takeIdx].classList.add('gone-slot');
            g2.children[takeIdx].innerHTML = '';
          }
          moved++;
          Sfx.step(moved);
          if (moved === q.need) {
            eqEl.innerHTML = `10 + ${q.left} = <b>?</b>`;
            tip.textContent = `凑满 10 啦！右边还有 ${q.left} 个，一共是多少？`;
            showAns();
          }
        };
        g1.appendChild(c);
      }
      for (let i = 0; i < 10; i++) {
        const c = document.createElement('div');
        c.className = 'tf-cell static' + (i < q.b ? ' preset-b' : ' blank');
        c.innerHTML = i < q.b ? `<span>${q.item}</span>` : '';
        g2.appendChild(c);
      }
      dual.append(g1, g2);
      const eqEl = document.createElement('div');
      eqEl.className = 'eq';
      eqEl.innerHTML = `${q.a} + ${q.b} = <b>?</b>`;
      const tip = document.createElement('div');
      tip.className = 'mini-tip';
      tip.textContent = `点左边发光的空格子，把右边 ${q.need} 个移过来凑满 10！`;
      wrap.append(dual, eqEl, tip);
      stage.appendChild(wrap);

      const showAns = () => {
        opts.innerHTML = '';
        const vals = shuffle([sum, ...[sum - 1, sum + 1, sum + 2].filter(v => v !== sum)]);
        vals.forEach(v => {
          const btn = this.tile({ b: v });
          btn.onclick = () => {
            if (!ctx.active()) return;
            if (v === sum) {
              eqEl.innerHTML = `${q.a} + ${q.b} = <b>${sum}</b>`;
              btn.classList.add('right');
              ctx.solved();
            } else {
              ctx.miss(); btn.classList.add('wrong'); Sfx.bad(); Voice.say(pick(BANK.lines.retry));
            }
          };
          opts.appendChild(btn);
        });
      };
      return;
    }

    // bridgeSub: 从双十格阵拿走 b 个
    let taken = 0;
    const remain = q.a - q.b;
    const wrap = document.createElement('div');
    wrap.className = 'tf-arena';
    const dual = document.createElement('div');
    dual.className = 'dual-tf';
    const g1 = document.createElement('div'); g1.className = 'tenframe';
    const g2 = document.createElement('div'); g2.className = 'tenframe';

    const makeCell = (present) => {
      const c = document.createElement('button');
      c.className = 'tf-cell' + (present ? ' preset' : ' blank');
      c.innerHTML = present ? `<span>${q.item}</span>` : '';
      if (present) {
        c.onclick = () => {
          if (!ctx.active() || c.classList.contains('eaten') || taken >= q.b) return;
          c.classList.add('eaten');
          taken++;
          eqEl.innerHTML = `${q.a} − <b>${taken}</b> = ?`;
          Sfx.pop();
          if (taken === q.b) {
            tip.textContent = '还剩下多少个？选一选！';
            const vals = shuffle([remain, ...[remain - 1, remain + 1, remain + 2].filter(v => v >= 0 && v !== remain)]);
            vals.forEach(v => {
              const btn = this.tile({ b: v });
              btn.onclick = () => {
                if (!ctx.active()) return;
                if (v === remain) {
                  eqEl.innerHTML = `${q.a} − ${q.b} = <b>${remain}</b>`;
                  btn.classList.add('right');
                  ctx.solved();
                } else {
                  ctx.miss(); btn.classList.add('wrong'); Sfx.bad(); Voice.say(pick(BANK.lines.retry));
                }
              };
              opts.appendChild(btn);
            });
          }
        };
      }
      return c;
    };
    for (let i = 0; i < 10; i++) g1.appendChild(makeCell(true));
    for (let i = 0; i < 10; i++) g2.appendChild(makeCell(i < q.a - 10));
    dual.append(g1, g2);
    const eqEl = document.createElement('div'); eqEl.className = 'eq'; eqEl.innerHTML = `${q.a} − <b>0</b> = ?`;
    const tip = document.createElement('div'); tip.className = 'mini-tip'; tip.textContent = `点一点拿走 ${q.b} 个，数一数还剩几个！`;
    wrap.append(dual, eqEl, tip);
    stage.appendChild(wrap);
  },

  /* ---------- 新增引擎 a：英语听指令喂动物 ---------- */
  listenAct(q, stage, opts, ctx) {
    let gave = 0;
    const wrap = document.createElement('div');
    wrap.className = 'act-arena';
    wrap.innerHTML = `
      <div class="word sm">${q.sentence}</div>
      <div class="act-bowl" id="actBowl">
        <span class="pic sm">${q.ani.e}</span>
        <div class="bowl-items" id="bowlItems"></div>
      </div>
      <div class="act-shelf">
        <button type="button" class="shelf-btn" data-kind="target"><span class="big">${q.targetFood.e}</span><span class="lbl">${q.targetFood.sg}</span></button>
        <button type="button" class="shelf-btn" data-kind="other"><span class="big">${q.otherFood.e}</span><span class="lbl">${q.otherFood.sg}</span></button>
      </div>
    `;
    stage.appendChild(wrap);
    const bowlItems = wrap.querySelector('#bowlItems');
    const targetBtn = wrap.querySelector('[data-kind="target"]');
    const otherBtn = wrap.querySelector('[data-kind="other"]');

    targetBtn.onclick = () => {
      if (!ctx.active() || gave >= q.targetCount) return;
      gave++;
      const s = document.createElement('span');
      s.className = 'tray-dot pop-in';
      s.textContent = q.targetFood.e;
      bowlItems.appendChild(s);
      Sfx.step(gave);
      if (gave === q.targetCount) {
        targetBtn.classList.add('right');
        ctx.solved();
      }
    };
    otherBtn.onclick = () => {
      if (!ctx.active()) return;
      ctx.miss();
      this.nope(otherBtn);
      Sfx.bad();
      Voice.say([enClip(q.sentence)]);
      if (ctx.errs() >= 2) targetBtn.classList.add('tip');
    };
  },

  /* ---------- 新增引擎 x：象形变变变（滑块变形看演变） ---------- */
  originMorph(q, stage, opts, ctx) {
    const wrap = document.createElement('div');
    wrap.className = 'origin-arena';
    wrap.innerHTML = `
      <div class="origin-card">
        <div class="origin-layer picto"><svg viewBox="0 0 100 100">${q.picto}</svg></div>
        <div class="origin-layer hanzi" style="opacity:0">${q.zi}</div>
      </div>
      <div class="origin-slider-row">
        <span>古画</span>
        <input type="range" min="0" max="100" value="0" class="origin-slider" id="oSlider">
        <span>汉字</span>
      </div>
      <div class="origin-note">${q.desc}</div>
    `;
    stage.appendChild(wrap);

    const slider = wrap.querySelector('#oSlider');
    const picto = wrap.querySelector('.origin-layer.picto');
    const hanzi = wrap.querySelector('.origin-layer.hanzi');
    let ready = false;

    const btn = document.createElement('button');
    btn.className = 'bigbtn alt';
    btn.textContent = '我记住“' + q.zi + '”啦！';
    btn.disabled = true;
    btn.style.opacity = '0.45';
    opts.appendChild(btn);

    slider.oninput = () => {
      const v = Number(slider.value) / 100;
      picto.style.opacity = String(Math.max(0, 1 - v * 1.15));
      picto.style.transform = `scale(${1 - v * 0.2})`;
      hanzi.style.opacity = String(Math.min(1, v * 1.2));
      hanzi.style.transform = `scale(${0.75 + v * 0.25})`;
      if (v >= 0.85 && !ready) {
        ready = true;
        Sfx.pop();
        btn.disabled = false;
        btn.style.opacity = '1';
        btn.classList.add('pulse-soft');
      }
    };
    btn.onclick = () => {
      if (!ctx.active() || !ready) return;
      ctx.solved();
    };
  },
};
