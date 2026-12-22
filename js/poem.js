'use strict';
/* 诗画亭：4步浸润式互动古诗微剧场
   1. 看画听诗（水彩插画热区 + 逐句高亮慢速朗读）
   2. 趣解小词（熟字点读）
   3. 诗句玩一玩（飞花填空 + 节奏排句）
   4. 小诗人盖章领取贴纸 */

const PoemStage = {
  poem: null,
  step: 0,
  runId: 0,
  onComplete: null,

  open(poem, onComplete) {
    this.poem = poem;
    this.step = 0;
    this.onComplete = onComplete || null;
    this.runId++;
    preloadImages([poem.img]);
    Voice.preload(poem.lines.map(ln => zhClip(ln.tts || ln.text)));
    show('poemScreen');
    this.render();
  },

  close() {
    this.runId++;
    Voice.stop();
  },

  render() {
    const p = this.poem;
    if (!p) return;
    $('#poemHeaderTitle').textContent = `《${p.title}》`;
    $$('#poemSteps i').forEach((el, idx) => {
      el.className = idx < this.step ? 'done' : idx === this.step ? 'now' : '';
    });
    const body = $('#poemBody');
    body.innerHTML = '';

    if (this.step === 0) this.renderListen(p, body);
    else if (this.step === 1) this.renderWords(p, body);
    else if (this.step === 2) this.renderPlay(p, body);
    else this.renderAward(p, body);
  },

  /* 第 1 步：看画听诗 + 点击插画热区 */
  renderListen(p, body) {
    const my = ++this.runId;
    body.innerHTML = `
      <div class="poem-layout">
        <div class="art-frame">
          <img src="${p.img}" alt="${p.title}">
          <div class="hotspots" id="poemHotspots"></div>
        </div>
        <div class="poem-card">
          <div class="poem-meta">【${p.dynasty}】${p.author}</div>
          <div class="poem-lines" id="poemLines">
            ${p.lines.map((ln, idx) => `
              <button type="button" class="poem-line" data-idx="${idx}">
                <span class="py">${ln.pinyin}</span>
                <span class="tx">${ln.text}</span>
              </button>
            `).join('')}
          </div>
          <div class="poem-actions">
            <button type="button" class="pillbtn alt" id="btnPoemReadAll">🔊 再听一遍</button>
            <button type="button" class="pillbtn" id="btnPoemNext">去学小词 ➜</button>
          </div>
        </div>
      </div>
    `;

    const hsBox = body.querySelector('#poemHotspots');
    p.hotspots.forEach(h => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'hotspot-dot';
      b.style.left = h.x + '%';
      b.style.top = h.y + '%';
      b.innerHTML = `<span>${h.emoji}</span>`;
      b.title = h.label;
      b.onclick = () => {
        Sfx.pop();
        b.classList.remove('pop-ring');
        void b.offsetWidth;
        b.classList.add('pop-ring');
        this.showToast(h.label + '：' + h.say);
        Voice.say([zhClip(h.say)]);
      };
      hsBox.appendChild(b);
    });

    const lineBtns = $$('.poem-line', body);
    const readAll = () => {
      if (this.runId !== my) return;
      const clips = [
        zhClip(`${p.title}，${p.dynasty}，${p.author}。`),
        ...p.lines.map(ln => zhClip(ln.tts || ln.text)),
      ];
      Voice.say(clips, {
        rate: 0.8,
        gap: 320,
        onStep: (idx) => {
          if (this.runId !== my) return;
          lineBtns.forEach(el => el.classList.remove('speaking'));
          if (idx >= 1 && lineBtns[idx - 1]) lineBtns[idx - 1].classList.add('speaking');
        },
      }).then(() => {
        if (this.runId === my) lineBtns.forEach(el => el.classList.remove('speaking'));
      });
    };

    lineBtns.forEach((btn, idx) => {
      btn.onclick = () => {
        Sfx.tap();
        lineBtns.forEach(el => el.classList.remove('speaking'));
        btn.classList.add('speaking');
        Voice.say([zhClip(p.lines[idx].tts || p.lines[idx].text)], { rate: 0.78 });
      };
    });

    body.querySelector('#btnPoemReadAll').onclick = () => { Sfx.tap(); readAll(); };
    body.querySelector('#btnPoemNext').onclick = () => { Sfx.tap(); this.step = 1; this.render(); };
    readAll();
  },

  /* 第 2 步：趣解小词 */
  renderWords(p, body) {
    this.runId++;
    body.innerHTML = `
      <div class="poem-words-wrap">
        <div class="poem-funnote">🦊 豆豆悄悄话：${p.funNote}</div>
        <div class="kw-grid">
          ${p.keywords.map((kw, i) => `
            <button type="button" class="kw-card" data-i="${i}">
              <span class="py">${kw.pinyin}</span>
              <span class="big">${kw.word}</span>
              <span class="desc">${kw.explain}</span>
            </button>
          `).join('')}
        </div>
        <div class="poem-actions center">
          <button type="button" class="pillbtn alt" id="btnWordsBack">⬅ 回去听诗</button>
          <button type="button" class="pillbtn" id="btnWordsNext">诗句玩一玩 ➜</button>
        </div>
      </div>
    `;
    Voice.say([zhClip(p.funNote + ' 点一点下面的词语，听听它们的意思吧！')]);
    $$('.kw-card', body).forEach(card => {
      card.onclick = () => {
        const kw = p.keywords[Number(card.dataset.i)];
        Sfx.pop();
        card.classList.add('tapped');
        Voice.say([zhClip(`${kw.word}，${kw.explain}。`)]);
      };
    });
    body.querySelector('#btnWordsBack').onclick = () => { Sfx.tap(); this.step = 0; this.render(); };
    body.querySelector('#btnWordsNext').onclick = () => { Sfx.tap(); this.step = 2; this.render(); };
  },

  /* 第 3 步：飞花填空 + 节奏排句 */
  renderPlay(p, body) {
    const my = ++this.runId;
    const fb = p.fillBlank;
    const targetLine = p.lines[fb.lineIdx].text;
    const shownLine = targetLine.replace(fb.char, '<span class="blank-slot" id="poemBlank">?</span>');
    const choices = shuffle([fb.char, ...fb.distractors]);

    body.innerHTML = `
      <div class="poem-play-wrap">
        <div class="play-badge">飞花填空 · 把走丢的字放回诗句里</div>
        <div class="poem-quiz-line">${shownLine}</div>
        <div class="poem-tip">${fb.tip}</div>
        <div class="opts-inline" id="poemOpts"></div>
      </div>
    `;
    Voice.say([zhClip(fb.tip)]);
    const optsBox = body.querySelector('#poemOpts');
    let errs = 0;
    choices.forEach(ch => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt txt';
      b.innerHTML = `<span class="big">${ch}</span>`;
      b.onclick = () => {
        if (this.runId !== my) return;
        if (ch === fb.char) {
          if (body.querySelector('.poem-skip-btn')) return;
          body.querySelector('#poemBlank').textContent = ch;
          body.querySelector('#poemBlank').classList.add('filled');
          b.classList.add('right');
          Sfx.good();
          Store.recordMastery(`poem:${p.id}:fill`, errs === 0);
          const skipBtn = document.createElement('button');
          skipBtn.type = 'button';
          skipBtn.className = 'poem-skip-btn';
          skipBtn.textContent = '继续排句 ➜';
          const goNext = () => {
            if (this.runId !== my) return;
            this.runId++;
            Voice.stop();
            this.renderOrderMini(p, body);
          };
          skipBtn.onclick = () => { Sfx.tap(); goNext(); };
          optsBox.after(skipBtn);
          Voice.say([zhClip('答对啦！' + targetLine)]).then(() => {
            if (this.runId === my) goNext();
          });
        } else {
          errs++;
          b.classList.add('wrong');
          Sfx.bad();
          Voice.say(pick(BANK.lines.retry));
          if (errs >= 2) {
            $$('.opt', optsBox).forEach(x => {
              if (x.textContent.trim() === fb.char) x.classList.add('tip');
            });
          }
        }
      };
      optsBox.appendChild(b);
    });
  },

  renderOrderMini(p, body) {
    const seq = p.lines.map(l => l.text);
    const shuffled = shuffle(seq.slice());
    if (shuffled.join('') === seq.join('')) shuffled.reverse();
    let pos = 0, errs = 0;

    body.innerHTML = `
      <div class="poem-play-wrap">
        <div class="play-badge">节奏排句 · 按顺序点回四句诗</div>
        <div class="poem-order-slots" id="poSlots">
          ${seq.map((_, i) => `<div class="po-slot">${i + 1}. </div>`).join('')}
        </div>
        <div class="poem-order-tiles" id="poTiles"></div>
      </div>
    `;
    Voice.say([zhClip(`最后一步，把《${p.title}》的四句诗按顺序排好吧！`)]);
    const slots = body.querySelector('#poSlots');
    const tiles = body.querySelector('#poTiles');
    shuffled.forEach(line => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'po-tile';
      b.textContent = line;
      b.onclick = () => {
        if (b.classList.contains('used')) return;
        if (line !== seq[pos]) {
          errs++;
          Engines.nope(b);
          Sfx.bad();
          if (errs >= 2) {
            $$('.po-tile', tiles).forEach(x => {
              if (x.textContent === seq[pos]) x.classList.add('tip');
            });
          }
          return;
        }
        $$('.po-tile', tiles).forEach(x => x.classList.remove('tip'));
        b.classList.add('used');
        const sl = slots.children[pos];
        sl.textContent = `${pos + 1}. ${line}`;
        sl.classList.add('full');
        pos++;
        Sfx.step(pos);
        Voice.say([zhClip(line)], { rate: 0.85 });
        if (pos === seq.length) {
          setTimeout(() => { this.step = 3; this.render(); }, 800);
        }
      };
      tiles.appendChild(b);
    });
  },

  /* 第 4 步：领取诗词贴纸 */
  renderAward(p, body) {
    Store.markPoemDone(p.id, 3);
    Store.markDailyStep('culture');
    Sfx.win();
    body.innerHTML = `
      <div class="award-wrap">
        <div class="award-sticker pop-in">${p.sticker.icon}</div>
        <h2>小诗人真棒！</h2>
        <p>你已经学会欣赏《${p.title}》，获得 <b>${p.sticker.name}</b> 和 <b>⭐⭐⭐</b>！</p>
        <div class="award-art"><img src="${p.img}" alt="${p.title}"></div>
        <div class="poem-actions center">
          <button type="button" class="pillbtn alt" id="btnPoemRecite">🔊 完整朗诵</button>
          <button type="button" class="pillbtn" id="btnPoemDone">✅ 完成</button>
        </div>
      </div>
    `;
    Voice.say([zhClip(`哇，你真是个厉害的小诗人！获得${p.sticker.name}！`)]);
    body.querySelector('#btnPoemRecite').onclick = () => {
      Voice.say([zhClip(`${p.title}，${p.dynasty}，${p.author}。`), ...p.lines.map(l => zhClip(l.tts || l.text))], { rate: 0.82, gap: 300 });
    };
    body.querySelector('#btnPoemDone').onclick = () => {
      Sfx.tap();
      if (this.onComplete) this.onComplete();
      else showPoemShelf();
    };
  },

  showToast(msg) {
    const t = $('#toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => t.classList.remove('on'), 2800);
  },
};
