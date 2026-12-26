'use strict';
/* 家长控制台（防误触算式门禁）、使用时间管理、小狐狸花园与贴纸册 */

const Parent = {
  _gateAns: 0,
  _statusTimer: 0,

  openGate() {
    Sfx.tap();
    const a = rand(12, 28), b = rand(13, 29);
    this._gateAns = a + b;
    $('#gateQuestion').textContent = `${a} + ${b} = ?`;
    $('#gateInput').value = '';
    $('#gateErr').textContent = '';
    $('#parentGateModal').classList.add('on');
    setTimeout(() => $('#gateInput').focus(), 100);
  },

  closeGate() {
    $('#parentGateModal').classList.remove('on');
  },

  checkGate() {
    const val = Number($('#gateInput').value.trim());
    if (val === this._gateAns) {
      this.closeGate();
      this.openPanel();
    } else {
      $('#gateErr').textContent = '答案不对哦，请家长再算一下~';
    }
  },

  openPanel() {
    const s = Store.data.settings;
    const sum = Store.weeklySummary();
    $('#pVoice').checked = !!s.voice;
    $('#pSfx').checked = !!s.sfx;
    $('#pKaiti').checked = !!s.kaiti;
    $('#pPinyin').checked = !!s.pinyin;
    $('#pAutoAdvance').checked = s.autoAdvance !== false;
    $('#pChallenge').checked = !!s.showChallenge;
    $('#pRestMin').value = String(s.restMinutes);
    $('#pBreakMin').value = String(s.breakMinutes || 10);
    $('#pDailyMin').value = String(s.dailyMinutes || 0);
    $('#pBedtime').value = s.bedtime || '';
    $('#pWake').value = s.wakeTime || '07:00';
    $('#pHanziTier').value = String(s.hanziTier);
    $('#pSeason').value = (s.seasonTheme === 'on' ? 'xmas' : s.seasonTheme) || 'auto';
    $('#pSessionUsed').textContent = `v${APP_VERSION} · 存档v${SCHEMA_VERSION}`;
    this._refreshTimeStatus();
    clearInterval(this._statusTimer);
    this._statusTimer = setInterval(() => this._refreshTimeStatus(), 1000);
    const msgEl = $('#pBackupMsg');
    if (msgEl) msgEl.textContent = '';
    const box = $('#pBackupText');
    if (box) box.value = '';

    $('#pReport').innerHTML = `
      <div class="rep-cell"><b>${sum.mins}</b><span>近7天分钟</span></div>
      <div class="rep-cell"><b>${sum.items}</b><span>互动次数</span></div>
      <div class="rep-cell"><b>${sum.poems}</b><span>学完古诗</span></div>
      <div class="rep-cell"><b>${sum.books}</b><span>读完绘本</span></div>
      <div class="rep-cell"><b>${sum.mastered}</b><span>已熟练项</span></div>
      <div class="rep-cell"><b>${sum.learning}</b><span>练习中</span></div>
    `;
    $('#pHelpTip').textContent = sum.needHelp.length
      ? `建议亲子陪练：${sum.needHelp.map(k => this.formatKey(k)).join('、')}`
      : '目前没有明显卡壳的知识点，继续快乐探索吧！';

    $('#parentModal').classList.add('on');
  },

  formatKey(k) {
    const parts = String(k).split(':');
    if (parts[0] === 'math') {
      const m = { split: '分合', add5: '5以内加', sub5: '5以内减', bond10: '凑十', add20: '凑十加', sub20: '拆十减', sadd: '加法小剧场', ssub: '减法小剧场', hop: '跳跳兔' };
      return `${m[parts[1]] || '数学'} ${parts[2] || ''}`.trim();
    }
    if (parts[0] === 'poem') {
      const p = V3_DATA.poems.find(x => x.id === parts[1]);
      return p ? `古诗《${p.title}》` : k;
    }
    if (parts[0] === 'en') {
      if (parts[1] === 'phonics') return `英语首音 ${parts[2] || ''}`;
      if (parts[1] === 'act') return `英语指令 ${parts[3] || ''}`;
    }
    if (parts[0] === 'zh' && parts[1] === 'origin') return `象形字「${parts[2] || ''}」`;
    return k;
  },

  _refreshTimeStatus() {
    const el = $('#pTimeStatus');
    if (el && typeof TimeGuard !== 'undefined') el.textContent = TimeGuard.statusText();
  },

  saveAndClose() {
    const s = Store.data.settings;
    s.voice = $('#pVoice').checked;
    s.sfx = $('#pSfx').checked;
    s.kaiti = $('#pKaiti').checked;
    s.pinyin = $('#pPinyin').checked;
    s.autoAdvance = $('#pAutoAdvance').checked;
    s.showChallenge = $('#pChallenge').checked;
    s.restMinutes = Number($('#pRestMin').value);
    s.breakMinutes = Number($('#pBreakMin').value) || 10;
    s.dailyMinutes = Number($('#pDailyMin').value);
    s.bedtime = $('#pBedtime').value;
    s.wakeTime = $('#pWake').value || '07:00';
    s.hanziTier = Number($('#pHanziTier').value);
    s.seasonTheme = $('#pSeason').value || 'auto';
    Store.save();
    Store.applySettings();
    if (typeof Season !== 'undefined') Season.apply();
    clearInterval(this._statusTimer);
    $('#parentModal').classList.remove('on');
    if ($('#map').classList.contains('on')) showMap(false);
    Sfx.tap();
    TimeGuard.onSettingsChanged();
  },

  resetRestTimer() {
    TimeGuard.parentResetSession();
    this._refreshTimeStatus();
    PoemStage.showToast('已结束休息，本轮计时重新开始');
    Sfx.tap();
  },

  grantPass() {
    TimeGuard.parentGrantPass(15);
    this._refreshTimeStatus();
    PoemStage.showToast('已临时放行 15 分钟');
    Sfx.tap();
  },

  exportFile() {
    const json = Store.exportBackup();
    try {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `doudou-backup-${todayStr()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      $('#pBackupMsg').textContent = '已生成备份文件 doudou-backup-' + todayStr() + '.json';
    } catch (e) {
      $('#pBackupText').value = json;
      $('#pBackupMsg').textContent = '当前环境不支持直接下载，已填入下方文本框，可手动复制保存。';
    }
  },

  copyCode() {
    const json = Store.exportBackup();
    const box = $('#pBackupText');
    box.value = json;
    box.select();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(json).then(() => {
          $('#pBackupMsg').textContent = '存档码已复制到剪贴板，请妥善粘贴保存！';
        }).catch(() => {
          $('#pBackupMsg').textContent = '已选中存档码，请长按或 Ctrl+C 复制。';
        });
      } else {
        document.execCommand('copy');
        $('#pBackupMsg').textContent = '存档码已复制（或长按文本框手动复制）！';
      }
    } catch (e) {
      $('#pBackupMsg').textContent = '已填入下方文本框，请长按全选复制。';
    }
  },

  importFromText() {
    const raw = ($('#pBackupText').value || '').trim();
    if (!raw) {
      $('#pBackupMsg').textContent = '请先将备份 JSON 内容粘贴到文本框中。';
      return;
    }
    const res = Store.importBackup(raw);
    $('#pBackupMsg').textContent = res.msg;
    if (res.ok) {
      Sfx.good();
      this.openPanel();
      $('#pBackupMsg').textContent = res.msg;
      if ($('#map').classList.contains('on')) showMap(false);
    }
  },

  importFromFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = Store.importBackup(String(reader.result || ''));
      if (res.ok) {
        Sfx.good();
        this.openPanel();
        if ($('#map').classList.contains('on')) showMap(false);
      }
      $('#pBackupMsg').textContent = res.msg;
    };
    reader.onerror = () => { $('#pBackupMsg').textContent = '读取文件失败，请重试。'; };
    reader.readAsText(file, 'utf-8');
  },
};

/* ---------- 小狐狸花园与贴纸册 ---------- */
const Garden = {
  open() {
    Sfx.tap();
    show('gardenScreen');
    this.render();
    Voice.say([zhClip('欢迎来到豆豆的小花园！用收集的星星，可以兑换小礼物装扮这里哦。')]);
  },

  render() {
    const avail = Store.availableStars();
    const earned = Store.earnedStars();
    $('#gardenAvailStars').textContent = avail;
    $('#gardenTotalEarned').textContent = earned;

    // 预览小狐狸戴帽子 + 花园摆设
    const hatItem = V3_DATA.shopItems.find(x => x.id === Store.data.equipped.hat);
    const slot = $('#foxHatSlot');
    if (hatItem && hatItem.id === 'hat_santa') slot.innerHTML = '<span class="santa-hat"><i></i></span>';
    else slot.textContent = hatItem ? hatItem.icon : '';
    const gBox = $('#gardenProps');
    gBox.innerHTML = '';
    (Store.data.equipped.garden || []).forEach(id => {
      const it = V3_DATA.shopItems.find(x => x.id === id);
      if (it) {
        const sp = document.createElement('span');
        sp.className = 'g-prop pop-in';
        sp.textContent = it.icon;
        gBox.appendChild(sp);
      }
    });

    // 商店列表
    const shop = $('#gardenShop');
    shop.innerHTML = '';
    V3_DATA.shopItems.forEach(it => {
      const owned = Store.data.unlocked.includes(it.id);
      const active = it.slot === 'hat'
        ? Store.data.equipped.hat === it.id
        : (Store.data.equipped.garden || []).includes(it.id);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'shop-card' + (owned ? ' owned' : '') + (active ? ' equipped' : '');
      card.innerHTML = `
        <span class="ic">${it.icon}</span>
        <span class="nm">${it.name}</span>
        <span class="pr">${owned ? (active ? '✅ 已摆好' : '点击使用') : '⭐ ' + it.cost}</span>
      `;
      card.onclick = () => {
        if (!owned) {
          if (Store.buyItem(it.id, it.cost)) {
            Sfx.win();
            if (it.slot === 'hat') Store.equipHat(it.id);
            else Store.toggleGardenItem(it.id);
            Voice.say([zhClip(`太好了！兑换了${it.name}！`)]);
          } else {
            Sfx.bad();
            PoemStage.showToast(`还差 ${it.cost - Store.availableStars()} 颗星星哦，去闯关收集吧！`);
            return;
          }
        } else {
          Sfx.tap();
          if (it.slot === 'hat') Store.equipHat(it.id);
          else Store.toggleGardenItem(it.id);
        }
        this.render();
      };
      shop.appendChild(card);
    });

    // 贴纸收集册
    const stkBox = $('#stickerWall');
    stkBox.innerHTML = '';
    const allStickers = [
      ...V3_DATA.poems.map(p => p.sticker),
      ...V3_DATA.books.map(b => b.sticker),
    ];
    allStickers.forEach(st => {
      const got = !!Store.data.stickers[st.id];
      const d = document.createElement('div');
      d.className = 'sticker-slot' + (got ? ' got' : '');
      d.innerHTML = `<span class="ic">${st.icon}</span><span class="nm">${got ? st.name : '未获得'}</span>`;
      stkBox.appendChild(d);
    });
  },
};
