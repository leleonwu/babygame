'use strict';
/* v3 本地存档：自动平滑迁移 v2（doudou-island-v2）已有星星进度；使用时长由 js/guard.js（TimeGuard）管理 */

const Store = {
  key: 'doudou-island-v3',
  oldKey: 'doudou-island-v2',
  isDebug: false,
  data: {
    best: {},
    spentStars: 0,
    unlocked: ['scarf_blue'],
    equipped: { hat: '', garden: ['flower_pink'] },
    stickers: {},
    mastery: {},
    daily: { date: '', done: [] },
    weekly: {},
    poemsRead: {},
    booksRead: {},
    settings: {
      voice: true,
      sfx: true,
      restMinutes: 15,
      showChallenge: false,
      hanziTier: 150,
      kaiti: false,
      pinyin: true,
      autoAdvance: true,
      breakMinutes: 10,
      dailyMinutes: 60,
      bedtime: '',
      wakeTime: '07:00',
    },
    usage: { date: '', todaySec: 0, sessionSec: 0, lastActive: 0, lockUntil: 0, lockReason: '', lockStart: 0, passUntil: 0 },
  },

  _defaults() {
    return JSON.parse(JSON.stringify({
      best: {},
      spentStars: 0,
      unlocked: ['scarf_blue'],
      equipped: { hat: '', garden: ['flower_pink'] },
      stickers: {},
      mastery: {},
      daily: { date: '', done: [] },
      weekly: {},
      poemsRead: {},
      booksRead: {},
      arcade: { klotski: {}, jigsaw: {}, flip: {}, piano: {}, bubble: 0 },
      settings: {
        voice: true,
        sfx: true,
        restMinutes: 15,      // 每次最多连续玩（分钟），0 = 不限制
        breakMinutes: 10,     // 每次强制休息（分钟）
        dailyMinutes: 60,     // 每天最多玩（分钟），0 = 不限制
        bedtime: '',          // 睡觉时间禁用起点 'HH:MM'，空 = 关闭
        wakeTime: '07:00',    // 早上开放时间
        showChallenge: false,
        hanziTier: 150,
        kaiti: false,
        pinyin: true,
        autoAdvance: true,
        seasonTheme: 'auto',  // 节日装扮：auto / on / off
      },
      events: {},             // 节日活动领取记录，如 { xmas2026: '2026-12-24' }
      // 设备本地使用时长（不随备份导入覆盖）
      usage: { date: '', todaySec: 0, sessionSec: 0, lastActive: 0, lockUntil: 0, lockReason: '', lockStart: 0, passUntil: 0 },
    }));
  },

  load() {
    const def = this._defaults();
    try {
      const raw = localStorage.getItem(this.key);
      if (raw) {
        const d = JSON.parse(raw);
        this.data = Object.assign(def, d);
        this.data.settings = Object.assign(this._defaults().settings, d.settings || {});
        this.data.equipped = Object.assign(this._defaults().equipped, d.equipped || {});
        this.data.daily = Object.assign({ date: '', done: [] }, d.daily || {});
        this.data.arcade = Object.assign({ klotski: {}, jigsaw: {}, flip: {}, piano: {}, bubble: 0 }, d.arcade || {});
        this.data.usage = Object.assign(this._defaults().usage, d.usage || {});
        if (!Array.isArray(this.data.unlocked)) this.data.unlocked = ['scarf_blue'];
        if (!Array.isArray(this.data.equipped.garden)) this.data.equipped.garden = [];
        this._pruneWeekly();
      } else {
        // 兼容迁移 v2 存档
        const old = localStorage.getItem(this.oldKey);
        if (old) {
          const parsed = JSON.parse(old);
          if (parsed && parsed.best && typeof parsed.best === 'object') {
            Object.entries(parsed.best).forEach(([game, arr]) => {
              if (!Array.isArray(arr)) return;
              const obj = {};
              arr.forEach((v, idx) => { if (v > 0) obj[String(idx)] = v; });
              if (Object.keys(obj).length) def.best[game] = obj;
            });
          }
        }
        this.data = def;
        this.save();
      }
    } catch (e) {
      this.data = def;
    }
    this.applySettings();
  },

  /* 学习周报只保留最近 120 天，避免存档无限增长 */
  _pruneWeekly() {
    const d = new Date();
    d.setDate(d.getDate() - 120);
    const cutoff = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    Object.keys(this.data.weekly || {}).forEach(k => { if (k < cutoff) delete this.data.weekly[k]; });
  },

  save() {
    if (this.isDebug) return;
    try { localStorage.setItem(this.key, JSON.stringify(this.data)); } catch (e) {}
  },

  applySettings() {
    const s = this.data.settings;
    Voice.enabled = !!s.voice;
    Sfx.enabled = !!s.sfx;
    document.documentElement.classList.toggle('font-kaiti', !!s.kaiti);
    document.documentElement.classList.toggle('hide-pinyin', !s.pinyin);
  },

  best(game, levelKey) {
    const g = this.data.best[game];
    if (!g) return 0;
    const k = String(levelKey);
    return (typeof g === 'object' ? g[k] : 0) || 0;
  },

  setBest(game, levelKey, stars) {
    const g = this.data.best[game] || (this.data.best[game] = {});
    const k = String(levelKey);
    if (stars > (g[k] || 0)) {
      g[k] = stars;
      this.save();
    }
  },

  stars(game) {
    const g = this.data.best[game];
    if (!g || typeof g !== 'object') return 0;
    return Object.values(g).reduce((sum, v) => sum + (Number(v) || 0), 0);
  },

  earnedStars() {
    let total = 0;
    Object.keys(this.data.best).forEach(g => { total += this.stars(g); });
    return total + (Number(this.data.bonusStars) || 0);   // bonusStars：节日红包等奖励星星
  },

  availableStars() {
    return Math.max(0, this.earnedStars() - (this.data.spentStars || 0));
  },

  unlockSticker(id) {
    if (!this.data.stickers[id]) {
      this.data.stickers[id] = todayStr();
      this.save();
      return true;
    }
    return false;
  },

  buyItem(id, cost) {
    if (this.data.unlocked.includes(id)) return true;
    if (this.availableStars() < cost) return false;
    this.data.spentStars = (this.data.spentStars || 0) + cost;
    this.data.unlocked.push(id);
    this.save();
    return true;
  },

  toggleGardenItem(id) {
    if (!this.data.unlocked.includes(id)) return false;
    const arr = this.data.equipped.garden;
    const idx = arr.indexOf(id);
    if (idx >= 0) arr.splice(idx, 1);
    else arr.push(id);
    this.save();
    return true;
  },

  equipHat(id) {
    if (id && !this.data.unlocked.includes(id)) return false;
    this.data.equipped.hat = this.data.equipped.hat === id ? '' : id;
    this.save();
    return true;
  },

  recordMastery(key, firstTry) {
    if (!key) return;
    const today = todayStr();
    const rec = this.data.mastery[key] || { lvl: 'new', ok: 0, err: 0, firstDay: today, last: today };
    if (firstTry) {
      rec.ok = (rec.ok || 0) + 1;
      if (rec.ok >= 2 && rec.firstDay !== today) rec.lvl = 'mastered';
      else if (rec.ok >= 3) rec.lvl = 'mastered';
      else rec.lvl = 'learning';
    } else {
      rec.err = (rec.err || 0) + 1;
      if (rec.lvl === 'mastered') rec.lvl = 'learning';
      else if (rec.lvl === 'new') rec.lvl = 'learning';
    }
    rec.last = today;
    this.data.mastery[key] = rec;
    this._touchWeekly('items', 1);
    this.save();
  },

  getWeakKeys(limit = 5) {
    return Object.entries(this.data.mastery || {})
      .filter(([, v]) => v && (v.err || 0) >= 1 && v.lvl !== 'mastered')
      .sort((a, b) => ((b[1].err || 0) - (b[1].ok || 0)) - ((a[1].err || 0) - (a[1].ok || 0)))
      .slice(0, limit)
      .map(([k]) => k);
  },

  markPoemDone(poemId, stars) {
    this.data.poemsRead[poemId] = Math.max(this.data.poemsRead[poemId] || 0, stars || 3);
    this.setBest('poem', poemId, Math.max(stars || 3, 1));
    this.unlockSticker('poem_' + poemId);
    this._touchWeekly('poems', 1);
    this.save();
  },

  markBookDone(bookId) {
    this.data.booksRead[bookId] = (this.data.booksRead[bookId] || 0) + 1;
    this.setBest('book', bookId, 3);
    this.unlockSticker('book_' + bookId);
    this._touchWeekly('books', 1);
    this.save();
  },

  dailyStatus() {
    const today = todayStr();
    if (this.data.daily.date !== today) {
      this.data.daily = { date: today, done: [] };
      this.save();
    }
    return this.data.daily;
  },

  markDailyStep(stepId) {
    const d = this.dailyStatus();
    if (!d.done.includes(stepId)) {
      d.done.push(stepId);
      if (d.done.length >= 3) this.unlockSticker('daily_' + d.date);
      this.save();
    }
  },

  _touchWeekly(field, add) {
    const t = todayStr();
    const row = this.data.weekly[t] || { items: 0, books: 0, poems: 0, sec: 0 };
    row[field] = (row[field] || 0) + add;
    this.data.weekly[t] = row;
  },

  weeklySummary() {
    const out = { items: 0, books: 0, poems: 0, mins: 0, mastered: 0, learning: 0, needHelp: [] };
    const now = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const r = this.data.weekly[k];
      if (!r) continue;
      out.items += r.items || 0;
      out.books += r.books || 0;
      out.poems += r.poems || 0;
      out.mins += Math.round((r.sec || 0) / 60);
    }
    Object.entries(this.data.mastery).forEach(([k, v]) => {
      if (v.lvl === 'mastered') out.mastered++;
      else out.learning++;
      if ((v.err || 0) >= 2 && v.err >= (v.ok || 0)) out.needHelp.push(k);
    });
    out.needHelp = out.needHelp.slice(0, 6);
    return out;
  },

  minutesUsed() {
    return Math.floor(((this.data.usage || {}).sessionSec || 0) / 60);
  },

  /* 导出 / 导入存档（供切换在线版或跨平板迁移使用） */
  exportBackup() {
    return JSON.stringify({
      app: 'doudou-island',
      schemaVersion: 3,
      exportedAt: todayStr(),
      data: this.data,
    }, null, 2);
  },

  importBackup(raw) {
    let parsed;
    try {
      parsed = typeof raw === 'string' ? JSON.parse(raw.trim()) : raw;
    } catch (e) {
      return { ok: false, msg: '存档格式无法识别，请确认内容完整无缺。' };
    }
    const payload = (parsed && parsed.data && typeof parsed.data === 'object') ? parsed.data : parsed;
    if (!payload || typeof payload !== 'object' || (!payload.best && !payload.settings && !payload.stickers)) {
      return { ok: false, msg: '这不是有效的垚垚学习岛存档数据。' };
    }
    const def = this._defaults();
    const keepUsage = this.data.usage;   // 使用时长属于本机，不被备份覆盖（防止导入旧存档绕过休息锁）
    this.data = Object.assign(def, payload);
    this.data.usage = Object.assign(this._defaults().usage, keepUsage || {});
    this.data.settings = Object.assign(this._defaults().settings, payload.settings || {});
    this.data.equipped = Object.assign(this._defaults().equipped, payload.equipped || {});
    this.data.daily = Object.assign({ date: '', done: [] }, payload.daily || {});
    this.data.arcade = Object.assign({ klotski: {}, jigsaw: {}, flip: {}, piano: {}, bubble: 0 }, payload.arcade || {});
    if (!Array.isArray(this.data.unlocked)) this.data.unlocked = ['scarf_blue'];
    if (!Array.isArray(this.data.equipped.garden)) this.data.equipped.garden = [];
    this.save();
    this.applySettings();
    return { ok: true, msg: `导入成功！已恢复累计 ${this.earnedStars()} 颗星星与全部进度。` };
  },
};
