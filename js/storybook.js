'use strict';
/* 绘本书屋：翻页伴读 + 水彩插画热区 + 页内微互动（如分草莓减法）+ 尾页亲子提问 */

const StoryBook = {
  book: null,
  pageIdx: 0,
  onComplete: null,
  _completedThisRead: false,

  open(book, onComplete) {
    this.book = book;
    this.pageIdx = 0;
    this.onComplete = onComplete || null;
    this._completedThisRead = false;
    show('bookScreen');
    this.renderPage();
  },

  close() {
    Voice.stop();
  },

  renderPage() {
    const b = this.book;
    const p = b.pages[this.pageIdx];
    const total = b.pages.length;
    const nextPg = b.pages[this.pageIdx + 1];
    if (nextPg) {
      if (nextPg.img) preloadImages([nextPg.img]);
      if (nextPg.say) Voice.preload([zhClip(nextPg.say)]);
      if (nextPg.text) Voice.preload([zhClip(nextPg.text)]);
    }
    $('#bookHeaderTitle').textContent = `《${b.title}》`;
    $('#bookProgress').textContent = `${this.pageIdx + 1} / ${total}`;
    const body = $('#bookBody');
    body.innerHTML = '';

    if (p.kind === 'cover') {
      body.innerHTML = `
        <div class="book-cover">
          <img src="${p.img}" alt="${p.title}">
          <div class="book-cover-card">
            <span class="book-tag">${b.tag}</span>
            <h2>《${p.title}》</h2>
            <p>${p.subtitle}</p>
            <button type="button" class="bigbtn" id="btnOpenBook">📖 翻开绘本</button>
          </div>
        </div>
      `;
      Voice.say([zhClip(p.say)]);
      body.querySelector('#btnOpenBook').onclick = () => {
        Sfx.page();
        this.pageIdx = 1;
        this.renderPage();
      };
      return;
    }

    if (p.kind === 'story') {
      body.innerHTML = `
        <div class="book-spread">
          <div class="art-frame">
            <img src="${p.img}" alt="">
            <div class="hotspots" id="bkHotspots"></div>
            ${p.badge ? `<div class="story-badge">${p.badge}</div>` : ''}
          </div>
          <div class="story-text-box">
            <p class="py">${p.pinyin || ''}</p>
            <p class="tx">${p.text}</p>
            <div class="story-controls">
              <button type="button" class="pillbtn alt" id="bkPrev">⬅ 上一页</button>
              <button type="button" class="pillbtn alt2" id="bkReplay">🔊 再读一遍</button>
              <button type="button" class="pillbtn" id="bkNext">下一页 ➜</button>
            </div>
          </div>
        </div>
      `;
      const hsBox = body.querySelector('#bkHotspots');
      (p.hotspots || []).forEach(h => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'hotspot-dot';
        dot.style.left = h.x + '%';
        dot.style.top = h.y + '%';
        dot.innerHTML = `<span>${h.emoji}</span>`;
        dot.onclick = () => {
          Sfx.pop();
          dot.classList.remove('pop-ring');
          void dot.offsetWidth;
          dot.classList.add('pop-ring');
          PoemStage.showToast(h.label + '：' + h.say);
          Voice.say([zhClip(h.say)]);
        };
        hsBox.appendChild(dot);
      });
      this._bindNav(body);
      body.querySelector('#bkReplay').onclick = () => Voice.say([zhClip(p.text)], { rate: 0.88 });
      Voice.say([zhClip(p.text)], { rate: 0.88 });
      return;
    }

    if (p.kind === 'share') {
      let given = 0;
      const leftNow = () => p.startCount - given;
      body.innerHTML = `
        <div class="book-spread">
          <div class="art-frame compact">
            <img src="${p.img}" alt="">
            <div class="story-badge eq-live" id="bkEq">${p.startCount} − 0 = ${p.startCount}</div>
          </div>
          <div class="story-text-box">
            <p class="tx small">${p.text}</p>
            <div class="share-mini-stage">
              <div class="share-pool" id="bkPool"></div>
              <div class="share-friend">
                <span class="pic sm">${p.friendEmoji}</span>
                <div class="given-row" id="bkGiven"></div>
                <span class="mini-lbl">${p.friendName} (<b id="bkGivenNum">0</b>/${p.giveCount})</span>
              </div>
            </div>
            <div class="mini-tip" id="bkTaskTip">${p.taskPrompt}</div>
            <div class="story-controls">
              <button type="button" class="pillbtn alt" id="bkPrev">⬅ 上一页</button>
              <button type="button" class="pillbtn alt2" id="bkReplay">🔊 再读一遍</button>
              <button type="button" class="pillbtn" id="bkNext" disabled style="opacity:.45">下一页 ➜</button>
            </div>
          </div>
        </div>
      `;
      const pool = body.querySelector('#bkPool');
      const givenBox = body.querySelector('#bkGiven');
      const nextBtn = body.querySelector('#bkNext');
      const eqEl = body.querySelector('#bkEq');
      const numEl = body.querySelector('#bkGivenNum');

      for (let i = 0; i < p.startCount; i++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'berry-btn';
        btn.textContent = p.itemEmoji;
        btn.onclick = () => {
          if (btn.classList.contains('moved') || given >= p.giveCount) return;
          btn.classList.add('moved');
          given++;
          const chip = document.createElement('span');
          chip.className = 'pop-in';
          chip.textContent = p.itemEmoji;
          givenBox.appendChild(chip);
          numEl.textContent = given;
          eqEl.textContent = `${p.startCount} − ${given} = ${leftNow()}`;
          Sfx.step(given);
          if (given === p.giveCount) {
            nextBtn.disabled = false;
            nextBtn.style.opacity = '1';
            nextBtn.classList.add('pulse-soft');
            body.querySelector('#bkTaskTip').textContent = `太棒啦！${p.afterSay}`;
            Sfx.good();
            Store.recordMastery(`book:${b.id}:${p.startCount}-${p.giveCount}`, true);
            Voice.say([zhClip(p.afterSay)]);
          }
        };
        pool.appendChild(btn);
      }

      this._bindNav(body);
      body.querySelector('#bkReplay').onclick = () => Voice.say([zhClip(p.text + ' ' + p.taskPrompt)]);
      Voice.say([zhClip(p.text + ' ' + p.taskPrompt)], { rate: 0.88 });
      return;
    }

    if (p.kind === 'quiz') {
      body.innerHTML = `
        <div class="book-spread">
          <div class="art-frame compact"><img src="${p.img}" alt=""></div>
          <div class="story-text-box">
            <p class="tx small">${p.text}</p>
            <div class="opts-inline" id="bkQuizOpts"></div>
            <div class="story-controls">
              <button type="button" class="pillbtn alt" id="bkPrev">⬅ 上一页</button>
              <button type="button" class="pillbtn" id="bkNext" disabled style="opacity:.45">下一页 ➜</button>
            </div>
          </div>
        </div>
      `;
      const qOpts = body.querySelector('#bkQuizOpts');
      const nextBtn = body.querySelector('#bkNext');
      p.options.forEach(val => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'opt';
        btn.innerHTML = `<span class="big">${val}</span><span class="lbl">颗</span>`;
        btn.onclick = () => {
          if (val === p.answer) {
            btn.classList.add('right');
            Sfx.good();
            nextBtn.disabled = false;
            nextBtn.style.opacity = '1';
            nextBtn.classList.add('pulse-soft');
            Voice.say([zhClip(p.afterSay)]);
          } else {
            btn.classList.add('wrong');
            Sfx.bad();
            Voice.say(pick(BANK.lines.retry));
          }
        };
        qOpts.appendChild(btn);
      });
      this._bindNav(body);
      Voice.say([zhClip(p.text)]);
      return;
    }

    if (p.kind === 'ending') {
      if (!this._completedThisRead) {
        this._completedThisRead = true;
        Store.markBookDone(b.id);
        Store.markDailyStep('culture');
      }
      Sfx.win();
      body.innerHTML = `
        <div class="book-ending">
          <img src="${p.img}" alt="">
          <div class="ending-card">
            <div class="award-sticker pop-in">${b.sticker.icon}</div>
            <h2>绘本读完啦！</h2>
            <p class="tx small">${p.text}</p>
            <div class="parent-prompts">
              <div class="pp-head">👨‍👩‍👧 亲子小聊时刻</div>
              ${p.prompts.map(q => `<div class="pp-q">💬 ${q}</div>`).join('')}
            </div>
            <div class="story-controls">
              <button type="button" class="pillbtn alt" id="bkPrev">⬅ 再翻回去</button>
              <button type="button" class="pillbtn" id="bkFinish">🏅 盖章完成</button>
            </div>
          </div>
        </div>
      `;
      this._bindNav(body);
      body.querySelector('#bkFinish').onclick = () => {
        Sfx.win();
        if (this.onComplete) this.onComplete();
        else showBookShelf();
      };
      Voice.say([zhClip(p.say)]);
    }
  },

  _bindNav(body) {
    const prev = body.querySelector('#bkPrev');
    const next = body.querySelector('#bkNext');
    if (prev) prev.onclick = () => {
      if (this.pageIdx > 0) { Sfx.page(); this.pageIdx--; this.renderPage(); }
    };
    if (next) next.onclick = () => {
      if (this.pageIdx + 1 < this.book.pages.length) { Sfx.page(); this.pageIdx++; this.renderPage(); }
    };
  },
};
