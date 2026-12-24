'use strict';
/* 使用时长守护 TimeGuard（v3.5.0）
   - 连续玩 N 分钟 → 强制休息 M 分钟：倒计时锁屏，刷新页面 / 杀掉 App 重开都无法绕过
   - 每日累计上限：用完当天锁定，次日「早上开放时间」自动解锁
   - 睡觉时间段：到点自动锁定，早上开放时间后解锁
   - 到点前 1 分钟语音 + 提示温柔预告；正在闯关/读诗/读绘本/玩游戏时，
     最多再宽限 2 分钟，等孩子做完回到列表或结算页再锁
   - 离开 App 超过「休息时长」视为已经休息过，回来自动重新计时
   - 家长算式门禁可：结束休息并重新计时 / 临时放行 15 分钟
   - 时间数据保存在 Store.data.usage（仅本机，不随备份导入覆盖） */

const GUARD_LINES = {
  rest: zhClip('呼啊，小狐狸豆豆有点困啦。我们玩了好一会儿，一起看看远处的大树和蓝天，让眼睛休息一下吧！'),
  daily: zhClip('今天的学习时间用完啦，你今天真棒！明天再来找豆豆玩吧！'),
  bedtime: zhClip('已经到睡觉时间啦，小朋友要早点休息，明天见！'),
  back: zhClip('休息好啦！欢迎回来，我们继续去学习岛玩吧！'),
  warnRest: zhClip('还有一分钟就要休息啦，我们抓紧把这一关做完吧！'),
  warnDaily: zhClip('今天的学习时间还剩一分钟啦，我们准备和豆豆说再见吧！'),
};

const TimeGuard = {
  GRACE_MS: 120000,
  BUSY_SCREENS: ['game', 'poemScreen', 'bookScreen', 'arcadeScreen', 'studioScreen'],
  TIPS: [
    '👀 看看窗外远处的绿树和蓝天',
    '💧 去喝几口温开水',
    '🤸 站起来跳一跳，伸个大懒腰',
    '😌 闭上眼睛，慢慢数到 20',
    '🧸 和爸爸妈妈说说今天学会了什么',
    '🙆 转转脖子，揉揉小肩膀',
  ],
  _timer: 0,
  _lastSave: 0,
  _pending: null,
  _endSince: 0,
  _tipTimer: 0,
  _tipIdx: 0,
  _weeklyAcc: 0,
  _warnedRest: false,
  _warnedDaily: false,
  _warnedPass: false,

  /* ---------------- 数据与规则 ---------------- */
  u() {
    const d = Store.data;
    const def = { date: '', todaySec: 0, sessionSec: 0, lastActive: 0, lockUntil: 0, lockReason: '', lockStart: 0, passUntil: 0 };
    if (!d.usage || typeof d.usage !== 'object') d.usage = def;
    else Object.keys(def).forEach(k => { if (d.usage[k] === undefined) d.usage[k] = def[k]; });
    return d.usage;
  },
  s() { return Store.data.settings; },
  playLimitSec() { return Math.max(0, Number(this.s().restMinutes) || 0) * 60; },
  breakSec() { return Math.max(1, Number(this.s().breakMinutes) || 10) * 60; },
  dailyLimitSec() { return Math.max(0, Number(this.s().dailyMinutes) || 0) * 60; },
  isLocked() { return this.u().lockUntil > Date.now(); },
  _passing() { return this.u().passUntil > Date.now(); },

  _hm(str) {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(str || ''));
    return m ? Number(m[1]) * 60 + Number(m[2]) : null;
  },
  _wakeMin() {
    const v = this._hm(this.s().wakeTime);
    return v === null ? 420 : v;
  },
  _inBedtime(now = new Date()) {
    const bed = this._hm(this.s().bedtime);
    const wake = this._wakeMin();
    if (bed === null || bed === wake) return false;
    const cur = now.getHours() * 60 + now.getMinutes();
    return bed > wake ? (cur >= bed || cur < wake) : (cur >= bed && cur < wake);
  },
  _nextWake() {
    const w = this._wakeMin();
    const d = new Date();
    d.setHours(Math.floor(w / 60), w % 60, 0, 0);
    if (d.getTime() <= Date.now()) d.setDate(d.getDate() + 1);
    return d.getTime();
  },
  _tomorrowWake() {
    const w = this._wakeMin();
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(Math.floor(w / 60), w % 60, 0, 0);
    return d.getTime();
  },
  _screen() {
    const el = document.querySelector('.screen.on');
    return el ? el.id : '';
  },
  _busy() { return this.BUSY_SCREENS.includes(this._screen()); },
  _parentOpen() {
    const g = $('#parentGateModal'), p = $('#parentModal');
    return (g && g.classList.contains('on')) || (p && p.classList.contains('on'));
  },

  /* ---------------- 生命周期 ---------------- */
  init() {
    this._rollover();
    this._naturalRest();
    this._evaluate(true);
    clearInterval(this._timer);
    this._timer = setInterval(() => this._tick(), 1000);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { this._flush(); return; }
      this._rollover();
      this._naturalRest();
      this._evaluate(true);
    });
    window.addEventListener('pagehide', () => this._flush());
    const btn = $('#btnLockParent');
    if (btn) btn.onclick = () => Parent.openGate();
  },

  _tick() {
    this._rollover();
    if (this._evaluate(false)) return;
    if (document.hidden || this._parentOpen()) return;
    const u = this.u();
    u.sessionSec++;
    u.todaySec++;
    u.lastActive = Date.now();
    if (++this._weeklyAcc >= 30) { Store._touchWeekly('sec', this._weeklyAcc); this._weeklyAcc = 0; }
    this._checkLimits();
    this._persist(false);
  },

  _rollover() {
    const u = this.u();
    const t = todayStr();
    if (u.date !== t) {
      u.date = t;
      u.todaySec = 0;
      this._warnedDaily = false;
    }
  },

  /* 离开 App 的时间超过休息时长 = 已经休息过 */
  _naturalRest() {
    const u = this.u();
    if (this.isLocked() || !u.lastActive) return;
    if (Date.now() - u.lastActive >= this.breakSec() * 1000) {
      u.sessionSec = 0;
      this._warnedRest = false;
    }
  },

  /* 返回 true 表示当前处于锁定状态。isInit=true 时对已超限情况立即硬锁（打开/回到 App 时） */
  _evaluate(isInit) {
    const u = this.u();
    const now = Date.now();
    if (u.lockUntil > now) { this._showLock(false); return true; }
    if (u.lockUntil) this._endLock();
    if (!isInit || this._passing()) return false;
    if (this._inBedtime()) { this._applyLock('bedtime', this._nextWake()); return true; }
    const dl = this.dailyLimitSec();
    if (dl > 0 && u.todaySec >= dl) { this._applyLock('daily', this._tomorrowWake()); return true; }
    const pl = this.playLimitSec();
    if (pl > 0 && u.sessionSec >= pl) { this._applyLock('rest', now + this.breakSec() * 1000); return true; }
    return false;
  },

  _checkLimits() {
    const u = this.u();
    const now = Date.now();
    if (this._passing()) {
      if (!this._warnedPass && u.passUntil - now <= 60000) {
        this._warnedPass = true;
        PoemStage.showToast('家长放行时间还剩 1 分钟啦～');
      }
      return;
    }
    if (this._pending) {
      if (this._screen() === 'end') {
        this._endSince = this._endSince || now;
        if (now - this._endSince < 3000) return;   // 让孩子先看到结算星星
      } else {
        this._endSince = 0;
      }
      if (now - this._pending.at >= this.GRACE_MS || !this._busy()) this._fire();
      return;
    }
    if (this._inBedtime()) return this._request('bedtime');
    const pl = this.playLimitSec();
    const dl = this.dailyLimitSec();
    if (dl > 0 && u.todaySec >= dl) return this._request('daily');
    if (pl > 0 && u.sessionSec >= pl) return this._request('rest');
    if (dl > 0 && !this._warnedDaily && u.todaySec >= dl - 60) {
      this._warnedDaily = true;
      this._warn(GUARD_LINES.warnDaily, '今天的学习时间还剩 1 分钟啦～');
      return;
    }
    if (pl > 0 && !this._warnedRest && u.sessionSec >= pl - 60) {
      this._warnedRest = true;
      this._warn(GUARD_LINES.warnRest, '还有 1 分钟就要休息啦，抓紧做完这一关吧！');
    }
  },

  _warn(clip, text) {
    PoemStage.showToast(text);
    Voice.say([clip]);
  },

  _request(reason) {
    this._pending = { reason, at: Date.now() };
    if (this._busy()) {
      PoemStage.showToast('时间到啦～做完这一关，我们就去休息哦！');
      return;
    }
    this._fire();
  },

  _fire() {
    const p = this._pending;
    this._pending = null;
    this._endSince = 0;
    if (!p) return;
    const until = p.reason === 'bedtime' ? this._nextWake()
      : p.reason === 'daily' ? this._tomorrowWake()
      : Date.now() + this.breakSec() * 1000;
    this._applyLock(p.reason, until);
  },

  _applyLock(reason, until) {
    const u = this.u();
    u.lockUntil = until;
    u.lockReason = reason;
    u.lockStart = Date.now();
    this._pending = null;
    this._flush();
    this._showLock(true);
  },

  /* ---------------- 锁屏界面 ---------------- */
  _showLock(announce) {
    const el = $('#lockScreen');
    if (!el) return;
    const first = !el.classList.contains('on');
    if (first) {
      el.classList.add('on');
      window.__voiceBlocked = true;
      try { Voice.stop(); } catch (e) {}
      try { if (typeof clearAutoNext === 'function') clearAutoNext(); } catch (e) {}
      try { if (typeof Arcade !== 'undefined') Arcade.stop(); } catch (e) {}
      try { if (typeof token !== 'undefined') token++; } catch (e) {}
      this._startTips();
    }
    this._renderLock();
    if (first || announce) {
      try { Sfx.yawn(); } catch (e) {}
      Voice.say([GUARD_LINES[this.u().lockReason] || GUARD_LINES.rest], { force: true });
    }
  },

  _renderLock() {
    const u = this.u();
    const s = this.s();
    const pad = n => String(n).padStart(2, '0');
    const wake = s.wakeTime || '07:00';
    const texts = {
      rest: ['🌙 休息一下，保护小眼睛', `已经连续玩了 ${s.restMinutes} 分钟啦，休息 ${s.breakMinutes || 10} 分钟后再回来吧～`],
      daily: ['⭐ 今天的学习时间用完啦', `今天一共玩了 ${Math.floor(u.todaySec / 60)} 分钟，真棒！明天 ${wake} 以后再来吧～`],
      bedtime: ['💤 到睡觉时间啦', `早睡早起身体好！明天 ${wake} 以后再来找豆豆玩哦～`],
    };
    const [title, msg] = texts[u.lockReason] || texts.rest;
    $('#lockTitle').textContent = title;
    $('#lockMsg').textContent = msg;
    const left = Math.max(0, u.lockUntil - Date.now());
    const clock = $('#lockClock');
    if (left < 3600000) {
      clock.textContent = `${pad(Math.floor(left / 60000))}:${pad(Math.floor((left % 60000) / 1000))}`;
    } else {
      const d = new Date(u.lockUntil);
      const tomorrow = d.toDateString() !== new Date().toDateString();
      clock.textContent = `${tomorrow ? '明天 ' : ''}${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }
    const total = Math.max(1000, u.lockUntil - (u.lockStart || Date.now()));
    $('#lockBar').style.width = `${Math.max(0, Math.min(100, (1 - left / total) * 100)).toFixed(1)}%`;
  },

  _endLock() {
    const u = this.u();
    u.lockUntil = 0;
    u.lockReason = '';
    u.lockStart = 0;
    u.sessionSec = 0;
    u.lastActive = Date.now();
    this._warnedRest = false;
    this._flush();
    const el = $('#lockScreen');
    const wasShown = !!(el && el.classList.contains('on'));
    if (el) el.classList.remove('on');
    window.__voiceBlocked = false;
    this._stopTips();
    if (wasShown) {
      try { Sfx.win(); } catch (e) {}
      if (!$('#start').classList.contains('on') && typeof showMap === 'function') showMap(false);
      Voice.say([GUARD_LINES.back]);
    }
  },

  _startTips() {
    this._stopTips();
    this._tipIdx = rand(0, this.TIPS.length - 1);
    const next = () => {
      const el = $('#lockTip');
      if (el) el.textContent = this.TIPS[this._tipIdx++ % this.TIPS.length];
    };
    next();
    this._tipTimer = setInterval(next, 7000);
  },
  _stopTips() {
    if (this._tipTimer) { clearInterval(this._tipTimer); this._tipTimer = 0; }
  },

  _persist(force) {
    const now = Date.now();
    if (!force && now - this._lastSave < 10000) return;
    if (force && this._weeklyAcc) { Store._touchWeekly('sec', this._weeklyAcc); this._weeklyAcc = 0; }
    Store.save();
    this._lastSave = now;
  },
  _flush() { this._persist(true); },

  /* ---------------- 家长操作 ---------------- */
  parentResetSession() {
    const u = this.u();
    this._pending = null;
    this._warnedRest = false;
    u.sessionSec = 0;
    u.lastActive = Date.now();
    if (u.lockUntil && u.lockReason === 'rest') u.lockUntil = 1;
    this._flush();
    this._evaluate(false);
  },

  parentGrantPass(min = 15) {
    const u = this.u();
    u.passUntil = Date.now() + min * 60000;
    u.sessionSec = 0;
    this._pending = null;
    this._warnedRest = false;
    this._warnedDaily = false;
    this._warnedPass = false;
    if (u.lockUntil) u.lockUntil = 1;
    this._flush();
    this._evaluate(false);
  },

  /* 家长修改规则后：按新规则重新判断当前锁定 */
  onSettingsChanged() {
    const u = this.u();
    if (u.lockUntil > Date.now()) {
      if (u.lockReason === 'bedtime') {
        u.lockUntil = this._inBedtime() ? this._nextWake() : 1;
      } else if (u.lockReason === 'daily') {
        const dl = this.dailyLimitSec();
        if (!dl || u.todaySec < dl) u.lockUntil = 1;
      } else if (u.lockReason === 'rest') {
        if (!this.playLimitSec()) u.lockUntil = 1;
        else u.lockUntil = Math.min(u.lockUntil, (u.lockStart || Date.now()) + this.breakSec() * 1000);
      }
    }
    this._warnedRest = false;
    this._warnedDaily = false;
    this._flush();
    this._evaluate(true);
  },

  statusText() {
    const u = this.u();
    const s = this.s();
    const m = x => Math.floor(x / 60);
    const out = [];
    const dm = Number(s.dailyMinutes) || 0;
    out.push(`今日 ${m(u.todaySec)}${dm ? ' / ' + dm : ''} 分钟`);
    if (this.playLimitSec()) out.push(`本轮 ${m(u.sessionSec)} / ${s.restMinutes} 分钟`);
    const now = Date.now();
    if (u.lockUntil > now) {
      const lab = { rest: '休息中', daily: '今日已达上限', bedtime: '睡觉时间' }[u.lockReason] || '锁定中';
      const left = u.lockUntil - now;
      const leftTxt = left >= 3600000 ? `${Math.ceil(left / 3600000)} 小时` : `${Math.ceil(left / 60000)} 分钟`;
      out.push(`🔒 ${lab}（还剩 ${leftTxt}）`);
    } else if (u.passUntil > now) {
      out.push(`✅ 临时放行，还剩 ${Math.ceil((u.passUntil - now) / 60000)} 分钟`);
    }
    return out.join(' · ');
  },
};
