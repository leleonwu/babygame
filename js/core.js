'use strict';
/* 核心基础工具：随机、双模语音队列（优先本地 mp3，缺失时自动回退原生/浏览器 TTS）、WebAudio 轻音效 */

const APP_VERSION = '3.8.0';
const SCHEMA_VERSION = 3;

const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));
const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = arr => arr[rand(0, arr.length - 1)];
const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* 语音片段辅助：自动查找 V3_AUDIO 预合成 mp3 映射，确保离线平板也有清晰童声 */
function zhClip(text, tts) {
  const speak = String(tts || text || '').trim();
  const id = (typeof V3_AUDIO !== 'undefined' && V3_AUDIO['zh|' + speak]) || null;
  return id ? { id, t: text, l: 'zh-CN', tts: speak } : { t: text, l: 'zh-CN', tts: speak };
}
function enClip(text) {
  const speak = String(text || '').trim();
  const id = (typeof V3_AUDIO !== 'undefined' && V3_AUDIO['en|' + speak]) || null;
  return id ? { id, t: text, l: 'en-US', tts: speak } : { t: text, l: 'en-US', tts: speak };
}

/* 语音队列：
   - 字符串：现有 v2 audio/<id>.mp3
   - 对象 { id?, t, l, tts? }：若提供 id 则先尝试 audio/<id>.mp3，失败自动回退浏览器 speechSynthesis */
const Voice = {
  el: new Audio(),
  run: 0,
  enabled: true,
  cancel: null,
  _voices: [],
  _voicesLoaded: false,
  _initVoices() {
    if (this._voicesLoaded || typeof speechSynthesis === 'undefined') return;
    const load = () => {
      const vs = speechSynthesis.getVoices();
      if (vs && vs.length) {
        this._voices = vs;
        this._voicesLoaded = true;
      }
    };
    load();
    try { speechSynthesis.addEventListener('voiceschanged', load); } catch (e) {}
  },
  _pickVoice(lang) {
    this._initVoices();
    const list = this._voices || [];
    const want = lang.toLowerCase();
    const exact = list.filter(v => (v.lang || '').toLowerCase().startsWith(want.slice(0, 2)));
    if (want.startsWith('zh')) {
      const pref = ['Xiaoyi', 'Xiaoxiao', 'Yaoyao', 'Huihui', 'Tingting', 'Meijia', 'Google'];
      for (const kw of pref) {
        const hit = exact.find(v => v.name.includes(kw));
        if (hit) return hit;
      }
    } else {
      const pref = ['Ana', 'Aria', 'Samantha', 'Zira', 'Jenny', 'Google'];
      for (const kw of pref) {
        const hit = exact.find(v => v.name.includes(kw));
        if (hit) return hit;
      }
    }
    return exact[0] || null;
  },
  _preloaded: [],
  preload(items) {
    const list = [].concat(items || []).filter(Boolean);
    list.forEach(item => {
      const id = typeof item === 'string' ? item : item.id;
      if (!id) return;
      const src = 'audio/' + id + '.mp3';
      if (this._preloaded.some(a => a.dataset && a.dataset.src === src)) return;
      try {
        const a = new Audio();
        a.preload = 'auto';
        a.dataset.src = src;
        a.src = src;
        a.load();
        this._preloaded.push(a);
        if (this._preloaded.length > 10) this._preloaded.shift();
      } catch (e) {}
    });
  },
  stop() {
    this.run++;
    try { this.el.pause(); this.el.onended = null; this.el.onerror = null; } catch (e) {}
    try { if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel(); } catch (e) {}
    try { if (window.AndroidTTS && typeof window.AndroidTTS.stop === 'function') window.AndroidTTS.stop(); } catch (e) {}
    if (this.cancel) { const c = this.cancel; this.cancel = null; c(); }
  },
  _speakTts(text, lang, rate, my, done) {
    // 优先使用 APK 内置原生 Android TextToSpeech 兜底（防止部分平板 WebView 无网页 TTS）
    if (window.AndroidTTS && typeof window.AndroidTTS.speak === 'function') {
      try {
        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          clearTimeout(guard);
          if (my === this.run) done();
        };
        window.__onAndroidTtsDone = finish;
        const guard = setTimeout(finish, Math.max(4000, text.length * 420 + 2500));
        const ok = window.AndroidTTS.speak(text, lang || 'zh-CN', Number(rate) || (String(lang).startsWith('en') ? 0.84 : 0.9));
        if (ok) return;
        clearTimeout(guard);
      } catch (e) {}
    }
    if (typeof speechSynthesis === 'undefined' || !text) {
      return setTimeout(done, 120);
    }
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang || 'zh-CN';
      u.rate = rate || (u.lang.startsWith('en') ? 0.84 : 0.9);
      u.pitch = u.lang.startsWith('zh') ? 1.06 : 1.04;
      const v = this._pickVoice(u.lang);
      if (v) u.voice = v;
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        clearTimeout(guard);
        if (my === this.run) done();
      };
      u.onend = finish;
      u.onerror = finish;
      const guard = setTimeout(finish, Math.max(4000, text.length * 420 + 2500));
      speechSynthesis.speak(u);
    } catch (e) {
      setTimeout(done, 120);
    }
  },
  say(items, opts = {}) {
    this.stop();
    // 休息锁屏期间只允许守护模块（force）发声
    if (window.__voiceBlocked && !opts.force) return Promise.resolve(false);
    if (!this.enabled) {
      const list = [].concat(items || []).filter(Boolean);
      if (opts.onStep) {
        list.forEach((it, idx) => opts.onStep(idx, it));
      }
      return Promise.resolve(true);
    }
    const my = this.run;
    const el = this.el;
    const list = [].concat(items || []).filter(Boolean);
    const rate = opts.rate || null;
    const gap = typeof opts.gap === 'number' ? opts.gap : 0;

    return new Promise(resolve => {
      let i = 0, timer = 0, over = false;
      const end = ok => { if (!over) { over = true; clearTimeout(timer); resolve(ok); } };
      this.cancel = () => end(false);

      const step = () => {
        clearTimeout(timer);
        if (my !== this.run) return end(false);
        if (i >= list.length) { this.cancel = null; return end(true); }
        const idx = i;
        const item = list[i++];
        if (opts.onStep) {
          try { opts.onStep(idx, item); } catch (e) {}
        }
        const n = i;
        const next = () => {
          if (n !== i || my !== this.run) return;
          if (gap > 0 && i < list.length) timer = setTimeout(step, gap);
          else step();
        };

        if (typeof item === 'string') {
          el.onended = next;
          el.onerror = next;
          timer = setTimeout(next, 20000);
          el.src = 'audio/' + item + '.mp3';
          const p = el.play();
          if (p) p.catch(() => setTimeout(next, 160));
          return;
        }

        const speakFallback = () => {
          if (n !== i || my !== this.run) return;
          this._speakTts(item.tts || item.t, item.l || 'zh-CN', item.rate || rate, my, next);
        };

        if (item.id) {
          el.onended = next;
          el.onerror = speakFallback;
          timer = setTimeout(next, 20000);
          el.src = 'audio/' + item.id + '.mp3';
          const p = el.play();
          if (p) p.catch(speakFallback);
        } else {
          speakFallback();
        }
      };
      step();
    });
  },
};

/* 轻音效：WebAudio 合成，无需外部音频文件 */
const Sfx = {
  ctx: null,
  enabled: true,
  unlock() {
    try {
      this.ctx = this.ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state === 'suspended') this.ctx.resume();
    } catch (e) {}
  },
  tone(freq, at, dur, type = 'sine', vol = 0.18) {
    if (!this.enabled || !this.ctx) return;
    try {
      const t = this.ctx.currentTime + at;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = type;
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(this.ctx.destination);
      o.start(t);
      o.stop(t + dur + 0.05);
    } catch (e) {}
  },
  tap()   { this.tone(540, 0, 0.07, 'sine', 0.12); },
  pop()   { this.tone(420, 0, 0.06, 'sine', 0.14); this.tone(760, 0.04, 0.09, 'sine', 0.14); },
  page()  { this.tone(360, 0, 0.09, 'triangle', 0.09); this.tone(480, 0.07, 0.12, 'triangle', 0.07); },
  step(n) { this.tone(440 + Math.min(n, 8) * 65, 0, 0.12, 'sine', 0.16); },
  good()  { this.tone(659, 0, 0.16, 'sine', 0.18); this.tone(988, 0.12, 0.3, 'sine', 0.18); },
  bad()   { this.tone(210, 0, 0.24, 'triangle', 0.14); },
  win()   { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, i * 0.13, 0.35, 'sine', 0.18)); },
  yawn()  { [440, 392, 349, 294].forEach((f, i) => this.tone(f, i * 0.25, 0.4, 'sine', 0.12)); },
};

/* 预加载插画 WebP 与轻盈纸屑礼花动效 */
function preloadImages(urls) {
  [].concat(urls || []).filter(Boolean).forEach(u => {
    try { const im = new Image(); im.src = u; } catch (e) {}
  });
}

function fxBurst(count = 16) {
  try {
    let layer = document.getElementById('fxLayer');
    if (!layer) {
      layer = document.createElement('div');
      layer.id = 'fxLayer';
      layer.className = 'fx-layer';
      document.body.appendChild(layer);
    }
    const icons = ['⭐', '✨', '🎉', '🌸', '💛', '💙', '💚'];
    for (let i = 0; i < count; i++) {
      const sp = document.createElement('span');
      sp.className = 'fx-dot';
      sp.textContent = icons[i % icons.length];
      sp.style.left = (25 + Math.random() * 50) + 'vw';
      sp.style.top = (25 + Math.random() * 25) + 'vh';
      sp.style.setProperty('--dx', ((Math.random() - 0.5) * 38) + 'vmin');
      sp.style.setProperty('--dy', (-14 - Math.random() * 24) + 'vmin');
      sp.style.setProperty('--rot', ((Math.random() - 0.5) * 420) + 'deg');
      sp.style.animationDelay = (Math.random() * 0.18).toFixed(2) + 's';
      layer.appendChild(sp);
      setTimeout(() => sp.remove(), 1200);
    }
  } catch (e) {}
}
