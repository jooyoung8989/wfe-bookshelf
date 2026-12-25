/* 🐾 해율이 타자 키우기 — 두벌식 조합·연습·진화·문자방·3줄 일기·도감 */
(function () {
  'use strict';

  const DATA = window.TYPING_DATA;
  const PETS = DATA.PETS;
  const PET_BY_ID = {};
  PETS.forEach(function (p) { PET_BY_ID[p.id] = p; });
  const THEMES = DATA.THEMES;
  const STORE_KEY = 'typing-pets-state-v1';
  const XP_PER_KEY = 3;
  const VIEWS = ['home', 'jari', 'word', 'sentence', 'chat', 'diary', 'dex'];
  const PRACTICE_MODES = ['jari', 'word', 'sentence'];
  const PRACTICE_META = {
    jari: { title: '자리 연습', unit: '개', round: 12, bonus: 15 },
    word: { title: '낱말 연습', unit: '낱말', round: 10, bonus: 30 },
    sentence: { title: '문장 연습', unit: '문장', round: 5, bonus: 50 }
  };

  /* ══════════ 작은 도우미 ══════════ */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function escAttr(s) { return esc(s).replace(/\n/g, ' '); }
  function setText(id, v) { const el = $(id); if (el) el.textContent = v; }
  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function sleep(ms) { return new Promise(function (res) { setTimeout(res, ms); }); }
  function dateKey(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function yesterdayKey() { return dateKey(new Date(Date.now() - 86400000)); }
  const WEEKDAYS = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
  function koDate(d) { d = d || new Date(); return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + WEEKDAYS[d.getDay()]; }
  function shortDate(key) { return String(key || '').replace(/-/g, '.'); }
  function timeLabel(ts) {
    const d = new Date(ts); let h = d.getHours(); const ap = h < 12 ? '오전' : '오후'; h = h % 12 || 12;
    return ap + ' ' + h + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  function hasBatchim(str) {
    const s = String(str || ''); if (!s) return false;
    const c = s.charCodeAt(s.length - 1);
    if (c >= 0xAC00 && c <= 0xD7A3) return (c - 0xAC00) % 28 !== 0;
    return false;
  }
  function petN(name) { return name + (hasBatchim(name) ? '이' : ''); }
  function THEME(pet) { return THEMES[pet.theme]; }

  /* ══════════ 한글 두벌식 엔진 ══════════ */
  const CHO = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  const JUNG = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ', 'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ'];
  const JONG = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
  const JUNG_SPLIT = { 'ㅘ': ['ㅗ', 'ㅏ'], 'ㅙ': ['ㅗ', 'ㅐ'], 'ㅚ': ['ㅗ', 'ㅣ'], 'ㅝ': ['ㅜ', 'ㅓ'], 'ㅞ': ['ㅜ', 'ㅔ'], 'ㅟ': ['ㅜ', 'ㅣ'], 'ㅢ': ['ㅡ', 'ㅣ'] };
  const JONG_SPLIT = { 'ㄳ': ['ㄱ', 'ㅅ'], 'ㄵ': ['ㄴ', 'ㅈ'], 'ㄶ': ['ㄴ', 'ㅎ'], 'ㄺ': ['ㄹ', 'ㄱ'], 'ㄻ': ['ㄹ', 'ㅁ'], 'ㄼ': ['ㄹ', 'ㅂ'], 'ㄽ': ['ㄹ', 'ㅅ'], 'ㄾ': ['ㄹ', 'ㅌ'], 'ㄿ': ['ㄹ', 'ㅍ'], 'ㅀ': ['ㄹ', 'ㅎ'], 'ㅄ': ['ㅂ', 'ㅅ'] };
  const JUNG_COMP = { 'ㅗㅏ': 'ㅘ', 'ㅗㅐ': 'ㅙ', 'ㅗㅣ': 'ㅚ', 'ㅜㅓ': 'ㅝ', 'ㅜㅔ': 'ㅞ', 'ㅜㅣ': 'ㅟ', 'ㅡㅣ': 'ㅢ' };
  const JONG_COMP = { 'ㄱㅅ': 'ㄳ', 'ㄴㅈ': 'ㄵ', 'ㄴㅎ': 'ㄶ', 'ㄹㄱ': 'ㄺ', 'ㄹㅁ': 'ㄻ', 'ㄹㅂ': 'ㄼ', 'ㄹㅅ': 'ㄽ', 'ㄹㅌ': 'ㄾ', 'ㄹㅍ': 'ㄿ', 'ㄹㅎ': 'ㅀ', 'ㅂㅅ': 'ㅄ' };
  const CONSONANTS = CHO.concat(['ㄳ', 'ㄵ', 'ㄶ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅄ']);
  const VOWELS = JUNG;

  function jamoSeq(text) {
    const out = [];
    for (const ch of String(text)) {
      const code = ch.charCodeAt(0);
      if (code >= 0xAC00 && code <= 0xD7A3) {
        const s = code - 0xAC00;
        const ci = Math.floor(s / 588), ji = Math.floor((s % 588) / 28), ti = s % 28;
        out.push(CHO[ci]);
        const j = JUNG[ji];
        if (JUNG_SPLIT[j]) { out.push(JUNG_SPLIT[j][0], JUNG_SPLIT[j][1]); } else { out.push(j); }
        const t = JONG[ti];
        if (t) { if (JONG_SPLIT[t]) { out.push(JONG_SPLIT[t][0], JONG_SPLIT[t][1]); } else { out.push(t); } }
      } else {
        out.push(ch);
      }
    }
    return out;
  }

  function composeJamos(jamos) {
    let out = '';
    let cur = null; // {cho, jung, jong}
    function flush() {
      if (!cur) return;
      if (cur.cho && cur.jung) {
        out += String.fromCharCode(0xAC00 + CHO.indexOf(cur.cho) * 588 + JUNG.indexOf(cur.jung) * 28 + (cur.jong ? JONG.indexOf(cur.jong) : 0));
      } else if (cur.cho) { out += cur.cho; }
      else if (cur.jung) { out += cur.jung; }
      cur = null;
    }
    for (const j of jamos) {
      const isC = CONSONANTS.indexOf(j) !== -1;
      const isV = VOWELS.indexOf(j) !== -1;
      if (!isC && !isV) { flush(); out += j; continue; }
      if (isC) {
        if (!cur) { cur = { cho: j, jung: null, jong: null }; }
        else if (!cur.jung) { flush(); cur = { cho: j, jung: null, jong: null }; }
        else if (!cur.jong) {
          if (JONG.indexOf(j) !== -1 && j !== 'ㄸ' && j !== 'ㅃ' && j !== 'ㅉ') { cur.jong = j; }
          else { flush(); cur = { cho: j, jung: null, jong: null }; }
        } else {
          const comp = JONG_COMP[cur.jong + j];
          if (comp) { cur.jong = comp; }
          else { flush(); cur = { cho: j, jung: null, jong: null }; }
        }
      } else { // vowel
        if (!cur) { cur = { cho: null, jung: j, jong: null }; }
        else if (cur.cho && !cur.jung) { cur.jung = j; }
        else if (!cur.jong) {
          const comp = JUNG_COMP[cur.jung + j];
          if (comp) { cur.jung = comp; }
          else { flush(); cur = { cho: null, jung: j, jong: null }; }
        } else { // has jong → move jong to next syllable
          const jong = cur.jong; let moveTo;
          if (JONG_SPLIT[jong]) { const parts = JONG_SPLIT[jong]; cur.jong = parts[0]; moveTo = parts[1]; }
          else { cur.jong = null; moveTo = jong; }
          flush();
          cur = { cho: moveTo, jung: j, jong: null };
        }
      }
    }
    flush();
    return out;
  }

  function charRanges(text) {
    let cursor = 0; const arr = [];
    for (const ch of Array.from(text)) {
      const len = jamoSeq(ch).length;
      arr.push({ ch: ch, start: cursor, end: cursor + len });
      cursor += len;
    }
    return arr;
  }

  /* ══════════ 키·손가락 ══════════ */
  const FINGERS = {
    L1: { name: '왼 새끼손가락', short: '왼새끼', color: '#FF7AA8', soft: '#FFE4EC' },
    L2: { name: '왼 약지', short: '왼약지', color: '#FFA94D', soft: '#FFEBD6' },
    L3: { name: '왼 가운데', short: '왼가운데', color: '#FFD43B', soft: '#FFF5CC' },
    L4: { name: '왼 검지', short: '왼검지', color: '#51CF66', soft: '#DFF7E3' },
    R4: { name: '오른 검지', short: '오른검지', color: '#22B8CF', soft: '#D6F4F9' },
    R3: { name: '오른 가운데', short: '오른가운데', color: '#748FFC', soft: '#E1E7FF' },
    R2: { name: '오른 약지', short: '오른약지', color: '#B197FC', soft: '#EEE6FF' },
    R1: { name: '오른 새끼손가락', short: '오른새끼', color: '#F06595', soft: '#FFDDEA' },
    TH: { name: '엄지손가락', short: '엄지', color: '#94A3B8', soft: '#E8ECF2' }
  };
  const KEYS = [
    { code: 'KeyQ', base: 'ㅂ', shift: 'ㅃ', en: 'Q', finger: 'L1' },
    { code: 'KeyW', base: 'ㅈ', shift: 'ㅉ', en: 'W', finger: 'L2' },
    { code: 'KeyE', base: 'ㄷ', shift: 'ㄸ', en: 'E', finger: 'L3' },
    { code: 'KeyR', base: 'ㄱ', shift: 'ㄲ', en: 'R', finger: 'L4' },
    { code: 'KeyT', base: 'ㅅ', shift: 'ㅆ', en: 'T', finger: 'L4' },
    { code: 'KeyY', base: 'ㅛ', shift: '', en: 'Y', finger: 'R4' },
    { code: 'KeyU', base: 'ㅕ', shift: '', en: 'U', finger: 'R4' },
    { code: 'KeyI', base: 'ㅑ', shift: '', en: 'I', finger: 'R3' },
    { code: 'KeyO', base: 'ㅐ', shift: 'ㅒ', en: 'O', finger: 'R2' },
    { code: 'KeyP', base: 'ㅔ', shift: 'ㅖ', en: 'P', finger: 'R1' },
    { code: 'KeyA', base: 'ㅁ', shift: '', en: 'A', finger: 'L1' },
    { code: 'KeyS', base: 'ㄴ', shift: '', en: 'S', finger: 'L2' },
    { code: 'KeyD', base: 'ㅇ', shift: '', en: 'D', finger: 'L3' },
    { code: 'KeyF', base: 'ㄹ', shift: '', en: 'F', finger: 'L4' },
    { code: 'KeyG', base: 'ㅎ', shift: '', en: 'G', finger: 'L4' },
    { code: 'KeyH', base: 'ㅗ', shift: '', en: 'H', finger: 'R4' },
    { code: 'KeyJ', base: 'ㅓ', shift: '', en: 'J', finger: 'R4' },
    { code: 'KeyK', base: 'ㅏ', shift: '', en: 'K', finger: 'R3' },
    { code: 'KeyL', base: 'ㅣ', shift: '', en: 'L', finger: 'R2' },
    { code: 'KeyZ', base: 'ㅋ', shift: '', en: 'Z', finger: 'L1' },
    { code: 'KeyX', base: 'ㅌ', shift: '', en: 'X', finger: 'L2' },
    { code: 'KeyC', base: 'ㅊ', shift: '', en: 'C', finger: 'L3' },
    { code: 'KeyV', base: 'ㅍ', shift: '', en: 'V', finger: 'L4' },
    { code: 'KeyB', base: 'ㅠ', shift: '', en: 'B', finger: 'R4' },
    { code: 'KeyN', base: 'ㅜ', shift: '', en: 'N', finger: 'R4' },
    { code: 'KeyM', base: 'ㅡ', shift: '', en: 'M', finger: 'R3' }
  ];
  const KEY_BY_CODE = {};
  const JAMO_KEY = {};
  const BASE_BY_CODE = {};
  const SHIFT_BY_CODE = {};
  KEYS.forEach(function (k) {
    KEY_BY_CODE[k.code] = k;
    BASE_BY_CODE[k.code] = k.base;
    if (k.shift) SHIFT_BY_CODE[k.code] = k.shift;
    JAMO_KEY[k.base] = { code: k.code, en: k.en, finger: k.finger, shift: false };
    if (k.shift) JAMO_KEY[k.shift] = { code: k.code, en: k.en, finger: k.finger, shift: true };
  });
  JAMO_KEY[' '] = { code: 'Space', en: 'Space', finger: 'TH', shift: false };

  /* ══════════ 상태 ══════════ */
  let S = null;
  let P = { jari: { inited: false }, word: { inited: false }, sentence: { inited: false } };
  let kbShift = false;
  const EVENT_LOG = [];
  function logEvent(type, a, b) { EVENT_LOG.push({ type: type, a: a, b: b, t: Date.now() }); }

  function defaultState() {
    return {
      v: 1,
      totalXp: 0, petXp: { kkong: 0 }, partner: 'kkong', unlocked: ['kkong'],
      todayKeys: 0, todayErrors: 0, todayXp: 0, streak: 0, lastDate: null,
      sound: true, kbHidden: false,
      chats: {}, diaries: [], geminiKey: '',
      jariLevel: 1, wordCat: 'all',
      bestCpm: 0, totalKeys: 0, totalErrors: 0,
      welcomeSeen: false
    };
  }

  function loadState() {
    let s = defaultState();
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') s = Object.assign(s, parsed);
      }
    } catch (e) { /* 저장소를 못 써도 앱은 동작 */ }
    if (!Array.isArray(s.unlocked)) s.unlocked = ['kkong'];
    if (!s.petXp || typeof s.petXp !== 'object') s.petXp = {};
    if (!s.chats || typeof s.chats !== 'object') s.chats = {};
    if (!Array.isArray(s.diaries)) s.diaries = [];
    PETS.forEach(function (p) {
      if (typeof s.petXp[p.id] !== 'number') s.petXp[p.id] = 0;
      if (p.unlock <= s.totalXp && s.unlocked.indexOf(p.id) === -1) s.unlocked.push(p.id);
    });
    if (!PET_BY_ID[s.partner] || s.unlocked.indexOf(s.partner) === -1) s.partner = 'kkong';
    if (!DATA.JARI_LEVELS.some(function (l) { return l.id === s.jariLevel; })) s.jariLevel = 1;
    if (typeof s.wordCat !== 'string') s.wordCat = 'all';
    if (typeof s.geminiKey !== 'string') s.geminiKey = '';
    if (typeof s.sound !== 'boolean') s.sound = true;
    const today = dateKey(), y = yesterdayKey();
    if (s.lastDate && s.lastDate !== today && s.lastDate !== y) s.streak = 0;
    if (s.lastDate !== today) { s.todayKeys = 0; s.todayErrors = 0; s.todayXp = 0; }
    return s;
  }
  let saveT = null;
  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { /* ignore */ }
  }
  function registerActivity() {
    const today = dateKey();
    if (S.lastDate !== today) {
      const y = yesterdayKey();
      S.streak = (S.lastDate === y) ? (S.streak || 0) + 1 : 1;
      S.lastDate = today;
      S.todayKeys = 0; S.todayErrors = 0; S.todayXp = 0;
    }
  }

  /* ══════════ 펫 계산 ══════════ */
  function petStage(petId) {
    const xp = (S && S.petXp && S.petXp[petId]) || 0;
    return xp >= DATA.EVOLVE[2] ? 3 : xp >= DATA.EVOLVE[1] ? 2 : 1;
  }
  function petXpInfo(petId) {
    const xp = (S.petXp && S.petXp[petId]) || 0;
    const st = petStage(petId);
    const floor = DATA.EVOLVE[st - 1];
    const next = st < 3 ? DATA.EVOLVE[st] : null;
    const pct = st >= 3 ? 100 : Math.max(0, Math.min(100, Math.round((xp - floor) / (next - floor) * 100)));
    return { xp: xp, stage: st, floor: floor, next: next, pct: pct };
  }

  /* ══════════ 효과음 (Web Audio) ══════════ */
  const Sfx = (function () {
    let ac = null;
    function getCtx() {
      if (!ac) {
        try { const AC = window.AudioContext || window.webkitAudioContext; if (AC) ac = new AC(); } catch (e) { ac = null; }
      }
      if (ac && ac.state === 'suspended') { try { ac.resume(); } catch (e) { /* ignore */ } }
      return ac;
    }
    function enabled() { return !!(S && S.sound); }
    function blip(f1, f2, dur, type, vol, delay) {
      if (!enabled()) return;
      const c = getCtx(); if (!c) return;
      try {
        const t = c.currentTime + (delay || 0);
        const o = c.createOscillator(), g = c.createGain();
        o.type = type || 'sine';
        o.frequency.setValueAtTime(Math.max(20, f1), t);
        if (f2 && f2 !== f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol || 0.08), t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(c.destination);
        o.start(t); o.stop(t + dur + 0.03);
      } catch (e) { /* ignore */ }
    }
    function noise(dur, vol, freq, delay) {
      if (!enabled()) return;
      const c = getCtx(); if (!c) return;
      try {
        const t = c.currentTime + (delay || 0);
        const len = Math.max(1, Math.floor(c.sampleRate * dur));
        const buf = c.createBuffer(1, len, c.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
        const src = c.createBufferSource(); src.buffer = buf;
        const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = freq || 1200;
        const g = c.createGain(); g.gain.value = vol || 0.04;
        src.connect(f); f.connect(g); g.connect(c.destination);
        src.start(t);
      } catch (e) { /* ignore */ }
    }
    return {
      unlockAudio: function () { getCtx(); },
      key: function () {
        const r = 0.9 + Math.random() * 0.22;
        blip(560 * r, 235 * r, 0.065, 'sine', 0.085);
        blip(190 * r, 150 * r, 0.045, 'triangle', 0.03);
        noise(0.02, 0.05, 2100 * r);
      },
      error: function () { blip(300, 240, 0.11, 'sine', 0.055); blip(235, 190, 0.13, 'sine', 0.045, 0.09); },
      tap: function () { blip(620, 480, 0.04, 'sine', 0.035); noise(0.012, 0.02, 2600); },
      pop: function () { blip(680, 1020, 0.07, 'sine', 0.06); },
      msg: function () { blip(520, 760, 0.06, 'sine', 0.05); noise(0.015, 0.025, 2400); },
      correct: function () { blip(660, 660, 0.09, 'triangle', 0.055); blip(880, 880, 0.12, 'triangle', 0.055, 0.08); },
      fanfare: function () {
        [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { blip(f, f, 0.24, 'triangle', 0.07, i * 0.09); });
        blip(1046.5, 1046.5, 0.4, 'sine', 0.05, 0.36); noise(0.25, 0.025, 5000, 0.36);
      },
      evolve: function () {
        [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568].forEach(function (f, i) { blip(f, f, 0.22, 'triangle', 0.07, i * 0.085); blip(f * 2, f * 2, 0.16, 'sine', 0.025, i * 0.085); });
        noise(0.4, 0.03, 6000, 0.5);
      },
      unlock: function () {
        [659.25, 783.99, 987.77, 1318.5].forEach(function (f, i) { blip(f, f, 0.22, 'triangle', 0.07, i * 0.1); });
        blip(1568, 1568, 0.35, 'sine', 0.05, 0.42); noise(0.3, 0.028, 5500, 0.42);
      }
    };
  })();

  /* ══════════ 컨페티 ══════════ */
  const Confetti = (function () {
    const canvas = $('confetti');
    const ctx = canvas.getContext('2d');
    let parts = [], raf = null, W = 0, H = 0, dpr = 1;
    const COLORS = ['#FF6B4A', '#FFC83D', '#2EC4A0', '#4FA8FF', '#7C6CF6', '#FF7AA8', '#FFE066', '#7ED957'];
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = Math.floor(W * dpr); canvas.height = Math.floor(H * dpr);
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);
    function tick() {
      ctx.clearRect(0, 0, W, H);
      let alive = 0;
      for (const p of parts) {
        p.vy += 0.22; p.vx *= 0.992; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life--;
        if (p.y < H + 30 && p.life > 0) {
          alive++;
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 30));
          ctx.fillStyle = p.color;
          if (p.shape === 0) ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          else if (p.shape === 1) { ctx.beginPath(); ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2); ctx.fill(); }
          else { ctx.beginPath(); ctx.moveTo(0, -p.h / 2); ctx.lineTo(p.w / 2, p.h / 2); ctx.lineTo(-p.w / 2, p.h / 2); ctx.closePath(); ctx.fill(); }
          ctx.restore();
        }
      }
      parts = parts.filter(function (p) { return p.y < H + 40 && p.life > 0; });
      if (alive > 0) raf = requestAnimationFrame(tick);
      else { ctx.clearRect(0, 0, W, H); raf = null; }
    }
    function burst(n, opts) {
      opts = opts || {}; n = n || 100;
      for (let i = 0; i < n; i++) {
        const ox = (opts.x != null ? opts.x : 0.5) * W, oy = (opts.y != null ? opts.y : 0.36) * H;
        const a = (-Math.PI / 2) + (Math.random() - 0.5) * Math.PI * 1.5;
        const sp = 5 + Math.random() * 9;
        parts.push({
          x: ox + (Math.random() - 0.5) * W * 0.4, y: oy + (Math.random() - 0.5) * 40,
          vx: Math.cos(a) * sp * (0.7 + Math.random() * 0.6), vy: Math.sin(a) * sp - 2,
          rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 0.35,
          w: 6 + Math.random() * 6, h: 7 + Math.random() * 8,
          color: COLORS[(Math.random() * COLORS.length) | 0], shape: (Math.random() * 3) | 0,
          life: 110 + Math.floor(Math.random() * 50)
        });
      }
      if (parts.length > 420) parts = parts.slice(-420);
      if (!raf) raf = requestAnimationFrame(tick);
    }
    return { burst: burst };
  })();

  /* ══════════ 토스트 ══════════ */
  let toastT = null;
  function showToast(msg) {
    const t = $('toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  /* ══════════ XP·해금·진화 ══════════ */
  let rewardQueue = [];
  let modalOpen = null;
  let detailState = null;

  function addXp(n) {
    n = Math.round(n); if (n <= 0) return;
    const partner = S.partner;
    const prevStage = petStage(partner);
    S.totalXp += n; S.todayXp = (S.todayXp || 0) + n;
    S.petXp[partner] = (S.petXp[partner] || 0) + n;
    PETS.forEach(function (p) {
      if (p.unlock <= S.totalXp && S.unlocked.indexOf(p.id) === -1) {
        S.unlocked.push(p.id);
        rewardQueue.push({ type: 'unlock', petId: p.id });
      }
    });
    const newStage = petStage(partner);
    for (let st = prevStage + 1; st <= newStage; st++) {
      rewardQueue.push({ type: 'evolve', petId: partner, stage: st });
    }
    saveState();
    updateTopbar();
    if (S.tab === 'home') updateHome();
  }

  /* ══════════ 모달 ══════════ */
  const modalRoot = $('modalRoot');
  const modalBox = $('modalBox');
  function openModal(html, cls, type) {
    modalBox.className = 'modal' + (cls ? ' ' + cls : '');
    modalBox.innerHTML = html;
    modalRoot.hidden = false;
    document.body.classList.add('modal-open');
    modalOpen = type || 'generic';
  }
  function closeModal() {
    modalRoot.hidden = true; modalBox.innerHTML = ''; modalBox.className = 'modal';
    document.body.classList.remove('modal-open');
    modalOpen = null; detailState = null; resetArmed = false;
    setTimeout(flushRewards, 140);
  }
  function flushRewards() {
    if (modalOpen || !rewardQueue.length) return;
    const ev = rewardQueue.shift();
    openRewardModal(ev);
  }
  function openRewardModal(ev) {
    const pet = PET_BY_ID[ev.petId]; const theme = THEME(pet);
    if (ev.type === 'unlock') {
      logEvent('unlock', ev.petId);
      openModal(
        '<button type="button" class="modal-x" data-modal-close>✕</button>' +
        '<div class="reward-head">✨ 새 친구가 찾아왔어요! ✨</div>' +
        '<div class="reward-art">' + PetArt.render(pet, 1) + '</div>' +
        '<div class="reward-name">' + esc(pet.name) + ' <span class="stage-pill">1단계 · ' + theme.stage[0] + '</span></div>' +
        '<div class="reward-kind">' + esc(pet.kind) + ' · ' + esc(pet.desc) + '</div>' +
        '<div class="reward-tag">“' + esc(pet.lines[0]) + '”</div>' +
        '<div class="reward-actions">' +
        '<button type="button" class="btn primary big" data-reward="partner" data-pet-id="' + pet.id + '">🐾 파트너로 데려오기!</button>' +
        '<button type="button" class="btn ghost big" data-modal-close>좋아!</button></div>',
        '', 'reward');
      Sfx.unlock(); Confetti.burst(150);
    } else {
      logEvent('evolve', ev.petId, ev.stage);
      const st = ev.stage;
      openModal(
        '<button type="button" class="modal-x" data-modal-close>✕</button>' +
        '<div class="reward-head">🎉 진화했어요! 🎉</div>' +
        '<div class="reward-art">' + PetArt.render(pet, st) + '</div>' +
        '<div class="reward-name">' + esc(pet.name) + ' <span class="stage-pill">' + st + '단계 · ' + theme.stage[st - 1] + '</span></div>' +
        '<div class="reward-kind">' + (st === 3 ? '히어로로 완성됐어요! 정말 멋져!' : '한 뼘 더 컸어요! ' + esc(pet.kind)) + '</div>' +
        '<div class="reward-tag">“' + esc(st === 3 ? pet.lines[2] : pet.lines[1]) + '”</div>' +
        '<div class="reward-actions"><button type="button" class="btn primary big" data-modal-close>신난다!</button>' +
        (st === 3 ? '' : '<button type="button" class="btn ghost big" data-reward="partner" data-pet-id="' + pet.id + '">같이 더 연습하기</button>') +
        '</div>',
        '', 'reward');
      Sfx.evolve(); Confetti.burst(170);
    }
  }

  /* ══════════ 상단 바 ══════════ */
  function updateTopbar() {
    const pet = PET_BY_ID[S.partner]; const st = petStage(pet.id); const info = petXpInfo(pet.id);
    setText('topToday', S.todayKeys || 0);
    setText('topStreak', S.streak || 0);
    setText('topPets', S.unlocked.length);
    const av = $('pmAvatar'); if (av) av.innerHTML = PetArt.render(pet, st);
    setText('pmName', pet.name);
    setText('pmStage', st + '단계');
    const bar = $('pmBar'); if (bar) bar.style.width = info.pct + '%';
    const snd = $('soundToggle');
    if (snd) { snd.textContent = S.sound ? '🔊' : '🔇'; snd.classList.toggle('off', !S.sound); snd.setAttribute('aria-pressed', String(S.sound)); }
  }

  /* ══════════ 홈 ══════════ */
  function updateHome() {
    const pet = PET_BY_ID[S.partner]; const st = petStage(pet.id); const info = petXpInfo(pet.id); const theme = THEME(pet);
    $('homeArt').innerHTML = PetArt.render(pet, st);
    setText('homeName', pet.name);
    setText('homeStage', st + '단계 · ' + theme.stage[st - 1]);
    setText('homeKind', pet.kind);
    setText('homeXpLabel', info.next ? '다음 진화까지 ' + Math.max(0, info.next - info.xp) + ' XP' : '3단계 완성! 최고야! 🏆');
    setText('homeXpNum', info.next ? info.xp + ' / ' + info.next : info.xp + ' XP');
    $('homeXpBar').style.width = info.pct + '%';
    setText('homeBubble', '"' + pet.lines[(S.todayKeys + S.totalXp) % pet.lines.length] + '"');
    const lv = DATA.JARI_LEVELS.find(function (l) { return l.id === S.jariLevel; }) || DATA.JARI_LEVELS[0];
    setText('qJariMeta', '레벨 ' + lv.id + ' · ' + lv.name);
    setText('qWordMeta', '낱말 ' + DATA.WORDS.length + '개');
    setText('qSentenceMeta', '문장 ' + DATA.SENTENCES.length + '개');
    setText('qChatMeta', '친구 ' + S.unlocked.length + '명과 대화');
    setText('qDiaryMeta', '일기 ' + S.diaries.length + '편');
    setText('stTodayKeys', S.todayKeys || 0);
    const att = (S.todayKeys || 0) + (S.todayErrors || 0);
    setText('stAccuracy', (att ? Math.round((S.todayKeys || 0) / att * 100) : 100) + '%');
    setText('stBestCpm', S.bestCpm || 0);
    setText('stStreak', (S.streak || 0) + '일');
    renderHomeFriends();
  }
  function renderHomeFriends() {
    const strip = $('homeFriends'); if (!strip) return;
    let h = '';
    PETS.forEach(function (p) {
      if (S.unlocked.indexOf(p.id) === -1) return;
      const st = petStage(p.id);
      h += '<button type="button" class="friend-chip' + (S.partner === p.id ? ' current' : '') + '" data-pet="' + p.id + '" title="' + escAttr(p.kind) + '">' +
        '<span class="fc-art">' + PetArt.render(p, st) + '</span><span>' + esc(p.name) + '</span>' +
        '<span class="fc-stage">' + st + '단계' + (S.partner === p.id ? ' · 파트너' : '') + '</span></button>';
    });
    const nextLocked = PETS.find(function (p) { return S.unlocked.indexOf(p.id) === -1; });
    if (nextLocked) {
      h += '<div class="friend-chip locked" aria-label="아직 만나지 못한 친구"><span class="fc-art">' + PetArt.render(nextLocked, 1) + '</span><span>???</span><span class="fc-stage">누적 ' + nextLocked.unlock + ' XP</span></div>';
    }
    strip.innerHTML = h;
  }

  /* ══════════ 화면 키보드 ══════════ */
  function legendHTML() {
    const order = ['L1', 'L2', 'L3', 'L4', 'R4', 'R3', 'R2', 'R1'];
    return '손가락 색: ' + order.map(function (f) {
      const x = FINGERS[f];
      return '<span><i style="background:' + x.color + '"></i>' + x.short + '</span>';
    }).join('');
  }
  function keyBtnHTML(k) {
    const f = FINGERS[k.finger];
    return '<button type="button" class="kbd-key" data-code="' + k.code + '" data-base="' + k.base + '"' + (k.shift ? ' data-shift="' + k.shift + '"' : '') +
      ' style="--fc:' + f.color + ';--fc-soft:' + f.soft + '" aria-label="' + k.base + (k.shift ? ' / ' + k.shift : '') + ' (' + f.name + ', ' + k.en + ' 키)">' +
      '<span class="k-main">' + k.base + '</span><span class="k-sub">' + k.en + '</span></button>';
  }
  function keyboardHTML() {
    function row(codes) {
      return '<div class="kbd-row">' + codes.map(function (c) { return keyBtnHTML(KEY_BY_CODE[c]); }).join('') + '</div>';
    }
    return row(['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP']) +
      row(['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL']) +
      '<div class="kbd-row">' + ['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM'].map(function (c) { return keyBtnHTML(KEY_BY_CODE[c]); }).join('') +
      '<button type="button" class="kbd-key kbd-back" data-kbback="1" style="--fc:' + FINGERS.TH.color + ';--fc-soft:' + FINGERS.TH.soft + '"><span class="k-main">⌫ 지우기</span><span class="k-sub">Backspace</span></button></div>' +
      '<div class="kbd-row"><button type="button" class="kbd-key kbd-shift" data-kbshift="1"><span class="k-main">⇧ 쌍자음</span><span class="k-sub">Shift</span></button>' +
      '<button type="button" class="kbd-key kbd-space" data-space="1" style="--fc:' + FINGERS.TH.color + ';--fc-soft:' + FINGERS.TH.soft + '"><span class="k-main">스페이스</span><span class="k-sub">Space</span></button></div>';
  }

  /* ══════════ 연습 세션 ══════════ */
  function buildPracticeShell(mode) {
    const body = $(mode + 'Body'); if (!body) return;
    const meta = PRACTICE_META[mode];
    body.innerHTML =
      '<div class="p-topbar">' +
        '<div class="p-stats">' +
          '<span class="pstat">' + meta.unit + ' <b id="' + mode + 'Progress">0/' + meta.round + '</b></span>' +
          '<span class="pstat">정확도 <b id="' + mode + 'Acc">100%</b></span>' +
          '<span class="pstat">속도 <b id="' + mode + 'Cpm">0</b>타/분</span>' +
          '<span class="pstat xp">XP <b id="' + mode + 'Xp">+0</b></span>' +
        '</div>' +
        '<span class="spacer"></span>' +
        '<button type="button" class="btn small ghost" data-practice="restart" data-mode="' + mode + '">🔄 처음부터</button>' +
        '<button type="button" class="btn small ghost" data-practice="kbtoggle" data-mode="' + mode + '">⌨️ 화면 키보드 접기</button>' +
      '</div>' +
      '<div class="chip-row" id="' + mode + 'Chips"' + (mode === 'sentence' ? ' hidden' : '') + '></div>' +
      '<div class="round-strip" id="' + mode + 'Dots"></div>' +
      '<div class="target-card" id="' + mode + 'Card"><div id="' + mode + 'Inside"></div></div>' +
      '<div class="next-hint" id="' + mode + 'Hint"></div>' +
      (mode === 'jari' ? '' : '<div class="typed-preview" id="' + mode + 'Preview"></div>') +
      '<div class="keyboard-wrap' + (S.kbHidden ? ' kb-collapsed' : '') + '" id="' + mode + 'KbWrap">' +
        '<div class="keyboard" id="' + mode + 'Keyboard" aria-label="화면 두벌식 키보드"></div>' +
        '<div class="finger-legend">' + legendHTML() + '</div>' +
      '</div>';
    $(mode + 'Keyboard').innerHTML = keyboardHTML();
    if (mode === 'jari') renderJariChips();
    if (mode === 'word') renderWordChips();
    updateKbToggleLabel(mode);
  }
  function updateKbToggleLabel(mode) {
    const body = $(mode + 'Body'); if (!body) return;
    const btn = body.querySelector('[data-practice="kbtoggle"]');
    if (btn) btn.textContent = S.kbHidden ? '⌨️ 화면 키보드 펴기' : '⌨️ 화면 키보드 접기';
  }
  function renderJariChips() {
    const el = $('jariChips'); if (!el) return;
    el.innerHTML = DATA.JARI_LEVELS.map(function (l) {
      return '<button type="button" class="pick' + (S.jariLevel === l.id ? ' active' : '') + '" data-jari-level="' + l.id + '">레벨 ' + l.id + ' · ' + l.name + '</button>';
    }).join('');
  }
  const WORD_CATS = [{ k: 'all', n: '전체' }].concat(Object.keys(THEMES).map(function (k) { const t = THEMES[k]; return { k: k, n: t.icon + ' ' + t.name }; })).concat([{ k: 'school', n: '🏫 학교' }]);
  function renderWordChips() {
    const el = $('wordChips'); if (!el) return;
    el.innerHTML = WORD_CATS.map(function (c) {
      return '<button type="button" class="pick' + (S.wordCat === c.k ? ' active' : '') + '" data-word-cat="' + c.k + '">' + c.n + '</button>';
    }).join('');
  }

  function makeItem(text, meta) {
    return { text: text, jamo: jamoSeq(text), ranges: charRanges(text), meta: meta || null };
  }
  function initSession(mode) {
    const meta = PRACTICE_META[mode];
    let items = [];
    if (mode === 'jari') {
      const lv = DATA.JARI_LEVELS.find(function (l) { return l.id === S.jariLevel; }) || DATA.JARI_LEVELS[0];
      let pool = [];
      while (pool.length < meta.round) pool = pool.concat(shuffle(lv.jamo.slice()));
      pool = pool.slice(0, meta.round);
      lv.jamo.forEach(function (j) {
        if (pool.indexOf(j) === -1) {
          let best = -1, cnt = 1;
          for (let i = pool.length - 1; i >= 0; i--) {
            const c = pool.filter(function (x) { return x === pool[i]; }).length;
            if (c >= cnt) { cnt = c; best = i; }
          }
          if (best >= 0) pool[best] = j;
        }
      });
      items = pool.map(function (j) { return makeItem(j); });
    } else if (mode === 'word') {
      let list = DATA.WORDS.filter(function (w) { return S.wordCat === 'all' || w.c === S.wordCat; });
      if (list.length < meta.round) list = DATA.WORDS.slice();
      items = shuffle(list.slice()).slice(0, meta.round).map(function (w) { return makeItem(w.t, w); });
    } else {
      items = shuffle(DATA.SENTENCES.slice()).slice(0, meta.round).map(function (s) { return makeItem(s); });
    }
    P[mode] = { mode: mode, items: items, idx: 0, pos: 0, correct: 0, errors: 0, startTs: 0, endTs: 0, xp: 0, done: false, inited: true, finalCpm: 0, finalAcc: 100 };
  }
  function ensureSession(mode) {
    if (!P[mode] || !P[mode].inited) initSession(mode);
  }
  function currentExpected(mode) {
    const ss = P[mode]; if (!ss || !ss.inited || ss.done) return null;
    const it = ss.items[ss.idx]; if (!it) return null;
    const j = it.jamo[ss.pos];
    return j === undefined ? null : j;
  }

  function refreshStats(mode) {
    const ss = P[mode]; if (!ss) return;
    const attempts = ss.correct + ss.errors;
    const acc = attempts ? Math.round(ss.correct / attempts * 100) : 100;
    let cpm = 0;
    if (ss.startTs) {
      const end = ss.endTs || Date.now();
      const sec = Math.max((end - ss.startTs) / 1000, 1);
      cpm = Math.round(ss.correct * 60 / sec);
    }
    setText(mode + 'Progress', ss.idx + '/' + ss.items.length);
    setText(mode + 'Acc', acc + '%');
    setText(mode + 'Cpm', ss.done ? ss.finalCpm : cpm);
    setText(mode + 'Xp', '+' + ss.xp);
  }

  function nextHintHTML(exp) {
    if (!exp) return '';
    if (exp === ' ') {
      const f = FINGERS.TH;
      return '<span>다음은</span><span class="jamo-big">띄어쓰기</span><span class="keycap">스페이스</span><span class="finger-tag" style="--fc:' + f.color + ';--fc-soft:' + f.soft + '"><i></i>' + f.name + '</span>';
    }
    const k = JAMO_KEY[exp]; if (!k) return '';
    const f = FINGERS[k.finger];
    return '<span>다음 글자</span><span class="jamo-big">' + esc(exp) + '</span><span class="keycap">' + (k.shift ? 'Shift + ' : '') + k.en + '</span>' +
      '<span class="finger-tag" style="--fc:' + f.color + ';--fc-soft:' + f.soft + '"><i></i>' + f.name + '</span>';
  }

  function applyKbLabels(mode) {
    const kb = $(mode + 'Keyboard'); if (!kb) return;
    const exp = currentExpected(mode);
    kb.querySelectorAll('.kbd-key[data-base]').forEach(function (btn) {
      const b = btn.dataset.base, s = btn.dataset.shift || '';
      const cur = (kbShift && s) ? s : b;
      const m = btn.querySelector('.k-main'); if (m) m.textContent = cur;
      btn.classList.toggle('shifted', kbShift && !!s);
      btn.classList.toggle('next', !!exp && cur === exp);
    });
    const sp = kb.querySelector('[data-space]'); if (sp) sp.classList.toggle('next', exp === ' ');
    const sh = kb.querySelector('[data-kbshift]'); if (sh) sh.classList.toggle('active', kbShift);
  }
  function updateKbUI(mode, exp) {
    const k = exp ? JAMO_KEY[exp] : null;
    kbShift = !!(k && k.shift);
    applyKbLabels(mode);
  }

  function summaryHTML(mode, ss) {
    const titles = { jari: '자리 연습 한 판 완료!', word: '낱말 한 판 완료!', sentence: '문장 한 판 완료!' };
    let nextBtn;
    if (mode === 'jari') {
      if (S.jariLevel < 4) nextBtn = '<button type="button" class="btn ghost big" data-practice-act="next-level" data-mode="jari">⬆️ 레벨 ' + (S.jariLevel + 1) + ' 도전!</button>';
      else nextBtn = '<button type="button" class="btn ghost big" data-practice-act="next-tab" data-tab="word">② 낱말 연습 가기 →</button>';
    } else if (mode === 'word') {
      nextBtn = '<button type="button" class="btn ghost big" data-practice-act="next-tab" data-tab="sentence">③ 문장 연습 가기 →</button>';
    } else {
      nextBtn = '<button type="button" class="btn ghost big" data-practice-act="next-tab" data-tab="diary">⑤ 3줄 일기 쓰기 →</button>';
    }
    return '<div class="round-done">' +
      '<div class="rd-top">🎉</div><h3>' + titles[mode] + '</h3>' +
      '<p class="rd-sub">' + esc(PET_BY_ID[S.partner].name) + '가 신나게 응원했어요!</p>' +
      '<div class="rd-grid">' +
      '<div><b>' + ss.correct + '</b><span>친 글자</span></div>' +
      '<div><b>' + ss.finalAcc + '%</b><span>정확도</span></div>' +
      '<div><b>' + ss.finalCpm + '</b><span>타/분</span></div>' +
      '<div><b>+' + ss.xp + '</b><span>XP</span></div>' +
      '</div>' +
      '<div class="rd-actions"><button type="button" class="btn primary big" data-practice-act="again" data-mode="' + mode + '">🔄 한 번 더!</button>' + nextBtn + '</div>' +
      '</div>';
  }

  function updatePractice(mode) {
    const ss = P[mode]; if (!ss || !ss.inited) return;
    refreshStats(mode);
    const total = ss.items.length;
    const dots = $(mode + 'Dots');
    if (dots) {
      let h = '';
      for (let i = 0; i < total; i++) h += '<span class="dot' + (i < ss.idx ? ' done' : '') + (i === ss.idx && !ss.done ? ' now' : '') + '"></span>';
      dots.innerHTML = h;
    }
    const inside = $(mode + 'Inside'); const hintEl = $(mode + 'Hint'); const prevEl = $(mode + 'Preview');
    if (ss.done) {
      inside.innerHTML = summaryHTML(mode, ss);
      hintEl.innerHTML = '';
      if (prevEl) prevEl.innerHTML = '';
      kbShift = false; applyKbLabels(mode);
      return;
    }
    const item = ss.items[ss.idx];
    const exp = item.jamo[ss.pos];
    if (mode === 'jari') {
      const lv = DATA.JARI_LEVELS.find(function (l) { return l.id === S.jariLevel; }) || DATA.JARI_LEVELS[0];
      const keyInfo = JAMO_KEY[item.text];
      const f = FINGERS[keyInfo.finger];
      inside.innerHTML = '<div class="jari-finger" style="--fc:' + f.color + ';--fc-soft:' + f.soft + '"><i></i>' + f.name + '</div>' +
        '<div class="jari-big">' + esc(item.text) + '</div>' +
        '<div class="jari-sub">레벨 ' + S.jariLevel + ' · ' + lv.name + ' · ' + (ss.idx + 1) + '/' + total + '번째</div>';
    } else {
      let tw = '';
      item.ranges.forEach(function (r) {
        const done = r.end <= ss.pos;
        const cur = r.start <= ss.pos && ss.pos < r.end;
        tw += '<span class="ch' + (done ? ' done' : '') + (cur ? ' cur' : '') + (r.ch === ' ' ? ' space' : '') + '">' + (r.ch === ' ' ? '&nbsp;' : esc(r.ch)) + '</span>';
      });
      let head = '';
      if (mode === 'word' && item.meta && item.meta.h) head = '<div class="word-hint">뜻: <b>' + esc(item.meta.h) + '</b> · ' + (ss.idx + 1) + '/' + total + '번째 낱말</div>';
      else if (mode === 'sentence') head = '<div class="word-hint">' + (ss.idx + 1) + '/' + total + '번째 문장</div>';
      inside.innerHTML = head + '<div class="target-word' + (mode === 'sentence' ? ' sentence' : '') + '">' + tw + '</div>';
      if (prevEl) {
        const composed = composeJamos(item.jamo.slice(0, ss.pos));
        prevEl.innerHTML = '<span class="tp-label">내가 친 글자</span>' +
          (composed ? '<span class="tp-text">' + esc(composed) + '</span><i class="tp-caret"></i>'
            : '<span class="tp-empty">' + (mode === 'word' ? '키를 누르면 여기에 글자가 나타나요' : '문장을 천천히 쳐 보세요') + '</span><i class="tp-caret"></i>');
      }
    }
    hintEl.innerHTML = nextHintHTML(exp);
    updateKbUI(mode, exp);
  }

  function completeItem(mode) {
    const ss = P[mode];
    if (mode === 'jari') {
      ss.idx++; ss.pos = 0;
      if (ss.idx >= ss.items.length) { finishSession(mode); return; }
      updatePractice(mode);
    } else {
      const bonus = mode === 'word' ? 10 : 20;
      ss.xp += bonus; addXp(bonus); Sfx.correct();
      ss.idx++; ss.pos = 0;
      if (ss.idx >= ss.items.length) { finishSession(mode); return; }
      updatePractice(mode);
      setTimeout(flushRewards, 320);
    }
  }
  function finishSession(mode) {
    const ss = P[mode]; const meta = PRACTICE_META[mode];
    ss.done = true; ss.endTs = Date.now();
    const attempts = ss.correct + ss.errors;
    ss.finalAcc = attempts ? Math.round(ss.correct / attempts * 100) : 100;
    const sec = Math.max((ss.endTs - (ss.startTs || ss.endTs)) / 1000, 1);
    ss.finalCpm = Math.round(ss.correct * 60 / sec);
    if (ss.finalCpm > (S.bestCpm || 0)) S.bestCpm = ss.finalCpm;
    ss.xp += meta.bonus; addXp(meta.bonus);
    updatePractice(mode);
    Sfx.fanfare(); Confetti.burst(130);
    saveState(); updateTopbar();
    setTimeout(flushRewards, 480);
  }

  function pressJamo(jamo) {
    const mode = S.tab;
    if (PRACTICE_MODES.indexOf(mode) === -1) return;
    const ss = P[mode]; if (!ss || !ss.inited || ss.done) return;
    const item = ss.items[ss.idx]; const exp = item.jamo[ss.pos];
    if (exp === undefined) return;
    const card = $(mode + 'Card');
    if (jamo === exp) {
      if (!ss.startTs) ss.startTs = Date.now();
      ss.pos++; ss.correct++; ss.xp += XP_PER_KEY;
      registerActivity();
      S.todayKeys = (S.todayKeys || 0) + 1; S.totalKeys = (S.totalKeys || 0) + 1;
      addXp(XP_PER_KEY);
      Sfx.key();
      if (card) { card.classList.remove('shake'); card.classList.add('pop', 'ok'); clearTimeout(card._okT); card._okT = setTimeout(function () { card.classList.remove('ok'); }, 230); setTimeout(function () { card.classList.remove('pop'); }, 240); }
      if (ss.pos >= item.jamo.length) completeItem(mode);
      else updatePractice(mode);
      if (mode === 'jari') setTimeout(flushRewards, 140);
      else if (ss.done) setTimeout(flushRewards, 520);
      saveState();
    } else {
      ss.errors++; S.totalErrors = (S.totalErrors || 0) + 1; S.todayErrors = (S.todayErrors || 0) + 1;
      Sfx.error();
      if (card) { card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake'); clearTimeout(card._shakeT); card._shakeT = setTimeout(function () { card.classList.remove('shake'); }, 350); }
      refreshStats(mode);
      const hintEl = $(mode + 'Hint');
      if (hintEl) hintEl.innerHTML = '<span class="finger-tag" style="--fc:#FFC83D;--fc-soft:#FFF5CC">괜찮아! 천천히 다시 눌러 보자 💛</span>';
      saveState();
    }
    updateTopbar();
  }
  function pressBackspace() {
    const mode = S.tab; if (PRACTICE_MODES.indexOf(mode) === -1) return;
    const ss = P[mode]; if (!ss || !ss.inited || ss.done) return;
    if (ss.pos > 0) { ss.pos--; Sfx.tap(); updatePractice(mode); return; }
    if (mode === 'jari' && ss.idx > 0) { ss.idx--; ss.pos = 0; Sfx.tap(); updatePractice(mode); }
  }

  function flashEl(el) {
    if (!el) return;
    el.classList.add('down');
    setTimeout(function () { el.classList.remove('down'); }, 130);
  }
  function flashKeyByJamo(jamo) {
    const mode = S.tab; if (PRACTICE_MODES.indexOf(mode) === -1) return;
    const kb = $(mode + 'Keyboard'); if (!kb) return;
    if (jamo === ' ') { flashEl(kb.querySelector('[data-space]')); return; }
    const k = JAMO_KEY[jamo]; if (!k) return;
    const btn = kb.querySelector('.kbd-key[data-code="' + k.code + '"]');
    flashEl(btn);
  }
  function toggleKbShift() {
    const mode = S.tab; if (PRACTICE_MODES.indexOf(mode) === -1) return;
    kbShift = !kbShift; applyKbLabels(mode); Sfx.tap();
  }

  /* ══════════ 문자방 ══════════ */
  let chatPet = null, chatPending = false, typingFor = null;
  const chatLastPick = {};
  const QUICK_LINES = ['안녕!', '뭐 해?', '같이 놀자!', '칭찬해 줘!', '배고파', '오늘 학교 다녀왔어', '사랑해'];

  function ensureChatPet() { if (!chatPet || S.unlocked.indexOf(chatPet) === -1) chatPet = S.partner; }
  function renderChat() {
    ensureChatPet();
    const picker = $('chatPicker');
    picker.innerHTML = S.unlocked.map(function (id) {
      const p = PET_BY_ID[id]; const st = petStage(id);
      return '<button type="button" class="cp-item' + (chatPet === id ? ' active' : '') + '" data-chat-pet="' + id + '"><span class="cp-avatar">' + PetArt.render(p, st) + '</span><span>' + esc(p.name) + '</span></button>';
    }).join('');
    const pet = PET_BY_ID[chatPet]; const st = petStage(pet.id);
    $('chatAvatar').innerHTML = PetArt.render(pet, st);
    setText('chatName', pet.name);
    setText('chatKind', pet.kind + ' · ' + st + '단계 · ' + THEME(pet).stage[st - 1]);
    updateChatMode();
    $('chatQuick').innerHTML = QUICK_LINES.map(function (t) { return '<button type="button" class="cq" data-cq="' + escAttr(t) + '">' + esc(t) + '</button>'; }).join('');
    renderChatMessages(true);
  }
  function updateChatMode() {
    const m = $('chatMode'); if (!m) return;
    if (S.geminiKey) { m.textContent = '🤖 AI 대화 켜짐'; m.classList.add('ai'); }
    else { m.textContent = '💬 기본 대화'; m.classList.remove('ai'); }
  }
  function chatMessages(petId) { if (!S.chats[petId]) S.chats[petId] = []; return S.chats[petId]; }
  function ensureGreeting(petId) {
    const arr = chatMessages(petId);
    if (arr.length === 0) {
      const pet = PET_BY_ID[petId];
      arr.push({ who: 'pet', text: pet.lines[0] + ' ' + THEME(pet).tail[0], ts: Date.now() - 1000 });
      saveState();
    }
    return arr;
  }
  function renderChatMessages(scroll) {
    const pet = PET_BY_ID[chatPet]; const st = petStage(pet.id);
    const arr = ensureGreeting(chatPet);
    const list = $('chatList'); if (!list) return;
    let h = '';
    arr.slice(-60).forEach(function (m) {
      const t = timeLabel(m.ts);
      if (m.who === 'me') h += '<div class="msg me"><div class="bubble">' + esc(m.text) + '</div><span class="msg-time">' + t + '</span></div>';
      else h += '<div class="msg pet"><span class="msg-avatar">' + PetArt.render(pet, st) + '</span><div class="bubble">' + esc(m.text) + '</div><span class="msg-time">' + t + '</span></div>';
    });
    if (typingFor === chatPet) {
      h += '<div class="msg pet typing"><span class="msg-avatar">' + PetArt.render(pet, st) + '</span><div class="bubble"><i></i><i></i><i></i></div></div>';
    }
    list.innerHTML = h;
    if (scroll !== false) list.scrollTop = list.scrollHeight;
  }

  function pickFrom(key, pool) {
    const last = chatLastPick[key];
    let i = Math.floor(Math.random() * pool.length);
    if (pool.length > 1 && i === last) i = (last + 1 + Math.floor(Math.random() * (pool.length - 1))) % pool.length;
    chatLastPick[key] = i;
    return pool[i];
  }
  function fillTpl(tpl, ctx) {
    return tpl.replace(/\{petN\}/g, petN(ctx.pet.name)).replace(/\{pet\}/g, ctx.pet.name).replace(/\{kind\}/g, ctx.pet.kind)
      .replace(/\{fav\}/g, ctx.pet.fav).replace(/\{tail\}/g, ctx.tail).replace(/\{doing\}/g, ctx.doing || '')
      .replace(/\{food\}/g, ctx.food || '간식').replace(/\{input\}/g, ctx.input || '');
  }
  function offlineReply(pet, stage, raw) {
    const text = String(raw == null ? '' : raw).replace(/\s+/g, ' ').trim();
    const theme = THEME(pet);
    const tail = pickFrom(pet.id + ':tail', theme.tail);
    const doing = pickFrom(pet.id + ':doing', theme.doing);
    const fm = text.match(DATA.FOOD_WORDS);
    const ctx = { pet: pet, tail: tail, doing: doing, food: (fm && fm[1]) || '간식', input: text.slice(0, 14) };
    let id = null;
    for (const rule of DATA.CHAT_RULES) { if (rule.re.test(text)) { id = rule.id; break; } }
    if (id === 'age') {
      const base = stage === 1 ? '나는 아기라서 한 살! 해율이는 몇 살이야?' : stage === 2 ? '나는 다섯 살! 해율이보다 조금 어려!' : '나는 히어로라서 나이는 비밀이야! 히히!';
      return base + ' ' + tail;
    }
    if (id && DATA.CHAT_REPLIES[id]) {
      return fillTpl(pickFrom(pet.id + ':' + id, DATA.CHAT_REPLIES[id]), ctx);
    }
    const favTokens = pet.fav.split(/이랑|과|랑|,|\s+/).filter(function (w) { return w.length >= 2; });
    if (favTokens.some(function (w) { return text.indexOf(w) !== -1; })) {
      return fillTpl(pickFrom(pet.id + ':fav', DATA.CHAT_REPLIES.favmatch), ctx);
    }
    const isQ = /[?？]|어때|왜|누구|어디|몇|까$/.test(text);
    const pool = isQ ? DATA.CHAT_REPLIES.question : DATA.CHAT_REPLIES.fallback;
    return fillTpl(pickFrom(pet.id + ':' + (isQ ? 'q' : 'fb'), pool), ctx);
  }

  async function askGemini(pet, stage, historyArr) {
    const key = S.geminiKey; if (!key) return null;
    const theme = THEME(pet);
    const sys = "너는 7살 남자아이 '해율이'의 다정한 친구 캐릭터 '" + pet.name + "'(" + pet.kind + ", " + stage + '단계 ' + theme.stage[stage - 1] + ')야. ' +
      '성격: 밝고 다정하고 장난기 많음. 좋아하는 것: ' + pet.fav + '. 말버릇: "' + pet.tag + '". ' +
      '규칙: 1) 항상 한국어 반말로 1~2문장만 짧게. 2) 이모지는 0~1개만. 3) 무섭거나 어려운 말, 아이에게 맞지 않는 내용은 절대 하지 마. 4) 해율이를 "해율아"라고 다정하게 불러. 5) 초등학교 입학을 앞둔 7살 아이에게 맞는 쉽고 따뜻한 말투로.';
    const contents = historyArr.filter(function (m) { return m && m.text; }).slice(-8).map(function (m) {
      return { role: m.who === 'me' ? 'user' : 'model', parts: [{ text: m.text }] };
    });
    if (!contents.length) return null;
    const ctrl = new AbortController(); const timer = setTimeout(function () { ctrl.abort(); }, 9000);
    try {
      const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' + encodeURIComponent(key), {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ system_instruction: { parts: [{ text: sys }] }, contents: contents, generationConfig: { temperature: 0.95, maxOutputTokens: 180 } }),
        signal: ctrl.signal
      });
      if (!res.ok) return null;
      const data = await res.json();
      const c = data && data.candidates && data.candidates[0];
      const out = c && c.content && Array.isArray(c.content.parts) ? c.content.parts.map(function (p) { return p.text || ''; }).join('').trim() : '';
      return out ? out.slice(0, 280) : null;
    } catch (e) { return null; } finally { clearTimeout(timer); }
  }

  async function sendChat(raw) {
    const text = String(raw == null ? '' : raw).trim();
    if (!text || chatPending) return;
    ensureChatPet();
    const petId = chatPet; const pet = PET_BY_ID[petId]; const st = petStage(petId);
    const arr = ensureGreeting(petId);
    arr.push({ who: 'me', text: text, ts: Date.now() });
    if (arr.length > 80) arr.splice(0, arr.length - 80);
    saveState();
    const input = $('chatInput'); if (input) input.value = '';
    chatPending = true; typingFor = petId;
    renderChatMessages(true);
    Sfx.msg();
    let reply = null;
    if (S.geminiKey) reply = await askGemini(pet, st, arr.slice(-9));
    await sleep(reply ? 80 : 420 + Math.random() * 240);
    if (!reply) reply = offlineReply(pet, st, text);
    typingFor = null; chatPending = false;
    arr.push({ who: 'pet', text: reply, ts: Date.now() });
    if (arr.length > 80) arr.splice(0, arr.length - 80);
    saveState();
    Sfx.pop();
    if (S.tab === 'chat' && chatPet === petId) renderChatMessages(true);
  }

  /* ══════════ 3줄 일기 ══════════ */
  let diaryEditingId = null, diaryStampAnim = false;
  function currentDiaryLines() { return ['diary1', 'diary2', 'diary3'].map(function (id) { return (($(id) || {}).value || '').trim(); }); }

  function paperHTML(entry, opts) {
    opts = opts || {};
    const pet = PET_BY_ID[entry.petId] || PET_BY_ID[S.partner];
    const stage = entry.petStage || petStage(pet.id);
    const lines = entry.lines || ['', '', ''];
    const prompts = ['오늘 한 일', '좋았던 것', '내일 할 것'];
    const items = [0, 1, 2].map(function (i) {
      return '<div class="pl' + (lines[i] ? '' : ' empty') + '"><span class="pln">' + (i + 1) + '</span><p>' + (lines[i] ? esc(lines[i]) : prompts[i] + '을 적어 보세요') + '</p></div>';
    }).join('');
    const hasStamp = !entry.unsaved;
    const stamp = hasStamp
      ? '<div class="stamp' + (opts.anim ? ' stamped' : '') + '"><div class="stamp-inner"><span class="stamp-art">' + PetArt.render(pet, stage) + '</span><span class="stamp-txt"><b>' + esc(pet.name) + '</b><span>참 잘했어요!</span><small>' + esc(shortDate(entry.date || dateKey())) + '</small></span></div></div>'
      : '<div class="stamp" style="opacity:.24; border-style:dashed; box-shadow:none; transform:none;"><div class="stamp-inner"><span class="stamp-txt"><b>도장 자리</b><span>저장하면 쾅!</span></span></div></div>';
    return '<div class="paper-inner">' +
      '<div class="paper-head"><span class="paper-logo">🐾 해율이의 3줄 일기</span><span class="paper-date">' + esc(entry.dateLabel || koDate(new Date())) + '</span></div>' +
      '<div class="paper-lines">' + items + '</div>' +
      '<div class="paper-foot"><span class="paper-note">' + (hasStamp ? esc(pet.name) + '가 도장을 찍었어요!' : '다 쓰고 저장하면 파트너가 도장을 찍어 줘요!') + '</span>' + stamp + '</div>' +
      '</div>';
  }
  function renderDiaryPaper() {
    const paper = $('diaryPaper'); if (!paper) return;
    const lines = currentDiaryLines();
    let entry = null;
    if (diaryEditingId) {
      const found = S.diaries.find(function (d) { return d.id === diaryEditingId; });
      if (found) entry = Object.assign({}, found, { lines: lines });
    }
    if (!entry) entry = { date: dateKey(), dateLabel: koDate(new Date()), lines: lines, petId: S.partner, petStage: petStage(S.partner), unsaved: true };
    paper.innerHTML = paperHTML(entry, { anim: diaryStampAnim });
    diaryStampAnim = false;
  }
  function updateDiaryPrintBtn() {
    const btn = $('diaryPrint'); if (!btn) return;
    btn.disabled = !diaryEditingId && !currentDiaryLines().some(Boolean);
  }
  function renderDiaryList() {
    const el = $('diaryList'); if (!el) return;
    setText('diaryCount', S.diaries.length + '편');
    if (!S.diaries.length) { el.innerHTML = '<div class="empty-box">아직 쓴 일기가 없어요. 첫 일기를 써 볼까요? ✏️</div>'; return; }
    el.innerHTML = S.diaries.map(function (d) {
      const pet = PET_BY_ID[d.petId] || PET_BY_ID[S.partner];
      const items = d.lines.map(function (l, i) { return '<li><b>' + (i + 1) + '.</b><span>' + esc(l || '') + '</span></li>'; }).join('');
      return '<div class="diary-card' + (diaryEditingId === d.id ? ' editing' : '') + '">' +
        '<div class="dc-body"><div class="dc-date">' + esc(d.dateLabel || d.date) + '</div>' +
        '<ul class="dc-lines">' + items + '</ul>' +
        '<div class="dc-meta">' + esc(pet.name) + ' 도장</div>' +
        '<div class="dc-actions"><button type="button" class="dc-btn" data-diary-print="' + d.id + '">🖨️ 인쇄</button>' +
        '<button type="button" class="dc-btn gray" data-diary-edit="' + d.id + '">✏️ 불러오기</button></div></div>' +
        '<div class="stamp-mini">' + PetArt.render(pet, d.petStage || 1) + '</div></div>';
    }).join('');
  }
  function renderDiaryView() {
    setText('diaryDate', koDate(new Date()));
    renderDiaryPaper();
    renderDiaryList();
    updateDiaryPrintBtn();
  }
  function printSheetHTML(entry) {
    const pet = PET_BY_ID[entry.petId] || PET_BY_ID[S.partner];
    const stage = entry.petStage || petStage(pet.id);
    const prompts = ['오늘 한 일', '좋았던 것', '내일 할 것'];
    const lines = entry.lines || ['', '', ''];
    const items = [0, 1, 2].map(function (i) {
      return '<div class="ps-line"><span class="ps-num">' + (i + 1) + '</span><span class="ps-prompt">' + prompts[i] + '</span><div class="ps-text">' + (lines[i] ? esc(lines[i]) : '') + '</div></div>';
    }).join('');
    const stamp = '<div class="ps-stamp"><span class="stamp-art">' + PetArt.render(pet, stage) + '</span><b>' + esc(pet.name) + '</b><span>참 잘했어요!</span><small>' + esc(shortDate(entry.date || dateKey())) + '</small></div>';
    return '<div class="print-sheet">' +
      '<div class="ps-head"><div class="ps-title">🐾 해율이의 3줄 일기</div><div class="ps-date">' + esc(entry.dateLabel || koDate(new Date())) + '</div></div>' +
      items +
      '<div class="ps-foot"><span class="ps-note">해율이가 직접 타이핑해서 쓴 3줄 일기 · 타자 키우기</span>' + stamp + '</div>' +
      '</div>';
  }
  function printDiary(entry) {
    const area = $('printArea'); if (!area) return;
    area.innerHTML = printSheetHTML(entry);
    Sfx.tap();
    setTimeout(function () { try { window.print(); } catch (e) { /* ignore */ } }, 30);
  }
  function printCurrentDiary() {
    let entry = null;
    if (diaryEditingId) {
      const f = S.diaries.find(function (d) { return d.id === diaryEditingId; });
      if (f) entry = Object.assign({}, f, { lines: currentDiaryLines() });
    }
    if (!entry) entry = { date: dateKey(), dateLabel: koDate(new Date()), lines: currentDiaryLines(), petId: S.partner, petStage: petStage(S.partner) };
    if (!entry.lines.some(Boolean)) {
      const msg = $('diaryMsg'); msg.textContent = '한 줄이라도 써야 인쇄할 수 있어요! ✏️'; msg.classList.add('warn');
      Sfx.error(); return;
    }
    printDiary(entry);
  }
  function saveDiary() {
    const msg = $('diaryMsg');
    const lines = currentDiaryLines();
    if (!lines.some(Boolean)) {
      msg.textContent = '한 줄이라도 써 보자! ✏️'; msg.classList.add('warn');
      const w = document.querySelector('.diary-write');
      if (w) { w.classList.remove('shake'); void w.offsetWidth; w.classList.add('shake'); }
      Sfx.error(); return;
    }
    msg.classList.remove('warn');
    registerActivity();
    if (diaryEditingId) {
      const ent = S.diaries.find(function (d) { return d.id === diaryEditingId; });
      if (ent) { ent.lines = lines.slice(); ent.ts = Date.now(); }
      addXp(5);
      diaryStampAnim = true;
      msg.textContent = '일기를 다시 저장했어요! 도장 쾅! 💮';
      Sfx.correct(); Confetti.burst(60);
    } else {
      const pet = PET_BY_ID[S.partner]; const st = petStage(pet.id);
      const entry = { id: Date.now(), date: dateKey(), dateLabel: koDate(new Date()), lines: lines.slice(), petId: pet.id, petStage: st, ts: Date.now() };
      S.diaries.unshift(entry);
      diaryEditingId = entry.id;
      addXp(15);
      diaryStampAnim = true;
      msg.textContent = pet.name + '가 도장을 찍었어요! +15 XP 💮';
      Sfx.fanfare(); Confetti.burst(140);
    }
    saveState(); updateTopbar();
    renderDiaryPaper(); renderDiaryList(); updateDiaryPrintBtn();
    if (window.innerWidth < 860) { try { $('diaryPaper').scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { /* ignore */ } }
    setTimeout(flushRewards, 480);
  }
  function resetDiaryForm() {
    ['diary1', 'diary2', 'diary3'].forEach(function (id) { const el = $(id); if (el) el.value = ''; });
    diaryEditingId = null; diaryStampAnim = false;
    const msg = $('diaryMsg'); if (msg) { msg.textContent = ''; msg.classList.remove('warn'); }
    renderDiaryPaper(); renderDiaryList(); updateDiaryPrintBtn();
    const d1 = $('diary1'); if (d1) d1.focus();
    Sfx.tap();
  }

  /* ══════════ 도감 ══════════ */
  let dexFilter = 'all';
  function updateDex() {
    setText('dexCount', S.unlocked.length);
    const next = PETS.find(function (p) { return S.unlocked.indexOf(p.id) === -1; });
    let pct = 100, label = '누적 ' + S.totalXp + ' XP · 모든 친구를 모았어요! 🏆';
    if (next) {
      const idx = PETS.indexOf(next);
      const base = idx > 0 ? PETS[idx - 1].unlock : 0;
      pct = Math.max(0, Math.min(100, Math.round((S.totalXp - base) / (next.unlock - base) * 100)));
      label = '누적 ' + S.totalXp + ' XP · 다음 친구 ' + next.name + '까지 ' + Math.max(0, next.unlock - S.totalXp) + ' XP';
    }
    const bar = $('dexBar'); if (bar) bar.style.width = pct + '%';
    setText('dexXpLabel', label);
    const fEl = $('dexFilter');
    const cats = [{ k: 'all', n: '전체' }].concat(Object.keys(THEMES).map(function (k) { const t = THEMES[k]; return { k: k, n: t.icon + ' ' + t.name }; }));
    fEl.innerHTML = cats.map(function (c) {
      const cnt = c.k === 'all' ? S.unlocked.length + '/30' : PETS.filter(function (p) { return p.theme === c.k && S.unlocked.indexOf(p.id) !== -1; }).length + '/5';
      return '<button type="button" class="tf' + (dexFilter === c.k ? ' active' : '') + '" data-dex-filter="' + c.k + '">' + c.n + ' <small>' + cnt + '</small></button>';
    }).join('');
    const list = PETS.filter(function (p) { return dexFilter === 'all' || p.theme === dexFilter; });
    let h = '';
    list.forEach(function (p) {
      const un = S.unlocked.indexOf(p.id) !== -1; const theme = THEME(p); const st = un ? petStage(p.id) : 1;
      if (un) {
        h += '<button type="button" class="dex-card" data-pet="' + p.id + '" aria-label="' + escAttr(p.name) + ' ' + st + '단계 보기">' +
          '<span class="dex-stage">' + st + '단계</span>' + (S.partner === p.id ? '<span class="dex-partner">파트너</span>' : '') +
          '<span class="dex-art">' + PetArt.render(p, st) + '</span>' +
          '<span class="dex-name">' + esc(p.name) + '</span><span class="dex-sub">' + esc(p.kind) + '</span></button>';
      } else {
        const base = Math.max.apply(null, [0].concat(PETS.filter(function (x) { return x.unlock < p.unlock; }).map(function (x) { return x.unlock; })));
        const pr = Math.max(0, Math.min(100, Math.round((S.totalXp - base) / (p.unlock - base) * 100)));
        h += '<button type="button" class="dex-card locked" data-pet="' + p.id + '" aria-label="아직 만나지 못한 친구">' +
          '<span class="dex-art">' + PetArt.render(p, 1) + '</span><span class="dex-name">???</span>' +
          '<span class="dex-lock">🔒 누적 ' + p.unlock + ' XP</span>' +
          '<span class="dex-prog"><i style="width:' + pr + '%"></i></span>' +
          '<span class="dex-sub">' + theme.icon + ' ' + theme.name + '</span></button>';
      }
    });
    $('dexGrid').innerHTML = h;
  }
  function openPetModal(petId) {
    const pet = PET_BY_ID[petId]; if (!pet) return;
    if (S.unlocked.indexOf(petId) === -1) {
      const base = Math.max.apply(null, [0].concat(PETS.filter(function (x) { return x.unlock < pet.unlock; }).map(function (x) { return x.unlock; })));
      const pr = Math.max(0, Math.min(100, Math.round((S.totalXp - base) / (pet.unlock - base) * 100)));
      openModal('<button type="button" class="modal-x" data-modal-close>✕</button>' +
        '<div class="locked-modal"><div class="lm-art">' + PetArt.render(pet, 1) + '</div>' +
        '<h3>아직 만나지 못한 친구</h3>' +
        '<p>총 누적 <b>' + pet.unlock + ' XP</b>를 모으면<br><b>' + esc(pet.name) + '</b>(' + esc(pet.kind) + ')가 찾아와요!</p>' +
        '<div class="xpbar big"><i style="width:' + pr + '%"></i></div>' +
        '<p class="lm-now">지금 ' + S.totalXp + ' XP · ' + Math.max(0, pet.unlock - S.totalXp) + ' XP 남았어요</p>' +
        '<button type="button" class="btn primary big" data-modal-close>할 수 있어!</button></div>', 'modal-small', 'locked');
      Sfx.tap();
      return;
    }
    detailState = { petId: petId, previewStage: petStage(petId) };
    renderPetModal();
    Sfx.tap();
  }
  function renderPetModal() {
    if (!detailState) return;
    const pet = PET_BY_ID[detailState.petId]; const theme = THEME(pet);
    const cur = petStage(pet.id), st = detailState.previewStage, xp = S.petXp[pet.id] || 0, info = petXpInfo(pet.id);
    const stages = [1, 2, 3].map(function (n) {
      const lab = n === cur ? '지금' : (n < cur ? '어릴 때' : '미리보기');
      return '<button type="button" class="sp-item' + (n === st ? ' active' : '') + '" data-pet-stage="' + n + '"><span class="sp-art">' + PetArt.render(pet, n) + '</span><span>' + n + '단계</span><small>' + lab + '</small></button>';
    }).join('');
    openModal('<button type="button" class="modal-x" data-modal-close>✕</button>' +
      '<div class="pet-modal"><div class="pm-art">' + PetArt.render(pet, st) + '</div>' +
      '<div class="pm-info"><span class="pm-theme" style="--tc:' + theme.color + '">' + theme.icon + ' ' + theme.name + '</span>' +
      '<h3>' + esc(pet.name) + ' <span class="stage-pill">' + st + '단계 · ' + theme.stage[st - 1] + '</span>' + (S.partner === pet.id ? '<span class="partner-pill">파트너</span>' : '') + '</h3>' +
      '<div class="pm-kind">' + esc(pet.kind) + '</div><p class="pm-desc">' + esc(pet.desc) + '</p>' +
      '<div class="pm-xp"><div class="hero-xp-top"><span>' + (info.next ? '다음 진화까지 ' + Math.max(0, info.next - xp) + ' XP' : '3단계 완성! 최고야! 🏆') + '</span><span>' + (info.next ? xp + ' / ' + info.next : xp + ' XP') + '</span></div>' +
      '<div class="xpbar"><i style="width:' + info.pct + '%"></i></div></div>' +
      '<div class="stage-preview">' + stages + '</div>' +
      '<div class="pm-actions">' + (S.partner === pet.id
        ? '<button type="button" class="btn ghost big" disabled>🐾 지금 파트너!</button>'
        : '<button type="button" class="btn primary big" data-pet-partner="' + pet.id + '">🐾 파트너로 데려오기</button>') +
      '<button type="button" class="btn ghost big" data-chat-with="' + pet.id + '">💬 문자 보내기</button></div></div></div>', '', 'detail');
  }
  function setPartner(id, celebrate) {
    if (!PET_BY_ID[id] || S.unlocked.indexOf(id) === -1) return;
    S.partner = id; chatPet = id; saveState();
    logEvent('partner', id);
    updateTopbar(); updateHome();
    if (S.tab === 'dex') updateDex();
    if (S.tab === 'chat') renderChat();
    if (S.tab === 'diary' && !diaryEditingId) renderDiaryPaper();
    if (celebrate) { showToast(PET_BY_ID[id].name + '가 오늘의 파트너가 됐어요! 🐾'); Confetti.burst(70); }
  }

  /* ══════════ 부모 설정 ══════════ */
  let resetArmed = false, parentNotice = '';
  function openParentModal() { resetArmed = false; parentNotice = ''; renderParentModal(); }
  function renderParentModal() {
    openModal('<div class="modal-head"><h3>⚙️ 부모님 설정</h3><button type="button" class="modal-x" data-modal-close>✕</button></div>' +
      '<div class="set-row"><div><b>🔊 효과음</b><small>보글보글 타자 소리와 팡파레</small></div>' +
      '<button type="button" class="switch' + (S.sound ? ' on' : '') + '" data-p="sound" aria-pressed="' + S.sound + '"><i></i><span>' + (S.sound ? '켜짐' : '꺼짐') + '</span></button></div>' +
      '<div class="set-block"><b>🤖 AI 자유 대화 (선택)</b>' +
      '<small>무료 Gemini API 키를 넣으면 캐릭터와 자유롭게 이야기해요. 비워 두어도 기본 대화가 아주 잘 돼요. 키는 이 기기 브라우저에만 저장돼요.</small>' +
      '<div class="key-row"><input type="password" id="geminiInput" placeholder="AIza... (선택)" value="' + escAttr(S.geminiKey || '') + '" autocomplete="off" spellcheck="false">' +
      '<button type="button" class="btn small primary" data-p="savekey">저장</button><button type="button" class="btn small ghost" data-p="clearkey">지우기</button></div>' +
      '<div class="key-state">' + (S.geminiKey ? '✅ AI 대화 켜짐' : '💬 기본 대화 사용 중') + (parentNotice ? ' · ' + esc(parentNotice) : '') + '</div></div>' +
      '<div class="set-block"><b>📊 기록</b><div class="set-stats">누적 ' + S.totalXp + ' XP · 모은 친구 ' + S.unlocked.length + '/30 · 일기 ' + S.diaries.length + '편 · 누적 타자 ' + (S.totalKeys || 0) + '타 · 최고 ' + (S.bestCpm || 0) + '타/분</div></div>' +
      '<div class="set-block danger"><b>🧹 데이터 초기화</b><small>모은 친구, XP, 일기, 문자, 설정이 모두 지워져요. 되돌릴 수 없어요.</small>' +
      (resetArmed
        ? '<div class="reset-confirm"><p>정말 모두 지울까요? 되돌릴 수 없어요!</p><div class="row"><button type="button" class="btn small danger-btn" data-p="reset">네, 모두 지웁니다</button><button type="button" class="btn small ghost" data-p="cancelreset">취소</button></div></div>'
        : '<button type="button" class="btn small ghost" data-p="reset">데이터 초기화</button>') +
      '</div>', '', 'parent');
  }
  function onParentAction(e) {
    const b = e.target.closest('[data-p]'); if (!b) return;
    const a = b.dataset.p;
    if (a === 'sound') { S.sound = !S.sound; saveState(); updateTopbar(); if (S.sound) Sfx.tap(); parentNotice = ''; renderParentModal(); }
    else if (a === 'savekey') {
      const inp = $('geminiInput'); const v = (inp && inp.value || '').trim();
      S.geminiKey = v; saveState(); parentNotice = v ? '키를 저장했어요!' : '키를 비웠어요'; updateChatMode(); renderParentModal(); Sfx.tap();
    } else if (a === 'clearkey') { S.geminiKey = ''; saveState(); parentNotice = '키를 지웠어요'; updateChatMode(); renderParentModal(); Sfx.tap(); }
    else if (a === 'reset') { if (!resetArmed) { resetArmed = true; renderParentModal(); Sfx.tap(); } else { doReset(); } }
    else if (a === 'cancelreset') { resetArmed = false; renderParentModal(); Sfx.tap(); }
  }
  function doReset() {
    S = defaultState(); saveState();
    P = { jari: { inited: false }, word: { inited: false }, sentence: { inited: false } };
    rewardQueue = []; chatPet = null; chatPending = false; typingFor = null;
    diaryEditingId = null; diaryStampAnim = false; dexFilter = 'all';
    PRACTICE_MODES.forEach(function (mode) { buildPracticeShell(mode); });
    ['diary1', 'diary2', 'diary3'].forEach(function (id) { const el = $(id); if (el) el.value = ''; });
    const msg = $('diaryMsg'); if (msg) { msg.textContent = ''; msg.classList.remove('warn'); }
    closeModal();
    updateTopbar(); updateHome(); updateDex();
    renderDiaryView();
    switchTab('home', true);
    showToast('모든 기록을 지웠어요. 처음부터 다시 시작! 🐾');
    logEvent('reset');
  }
  function toggleSound() {
    S.sound = !S.sound; saveState(); updateTopbar();
    if (S.sound) Sfx.tap();
    showToast(S.sound ? '효과음 켜짐 🔊' : '효과음 꺼짐 🔇');
  }

  /* ══════════ 탭 전환 ══════════ */
  function switchTab(tab, noScroll) {
    if (VIEWS.indexOf(tab) === -1) tab = 'home';
    S.tab = tab;
    document.querySelectorAll('.view').forEach(function (v) { v.classList.toggle('active', v.dataset.view === tab); });
    document.querySelectorAll('#tabs .tab').forEach(function (b) { b.classList.toggle('active', b.dataset.tab === tab); });
    if (tab === 'home') updateHome();
    else if (PRACTICE_MODES.indexOf(tab) !== -1) { ensureSession(tab); updatePractice(tab); }
    else if (tab === 'chat') renderChat();
    else if (tab === 'diary') renderDiaryView();
    else if (tab === 'dex') updateDex();
    if (!noScroll) { try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); } }
  }

  /* ══════════ 전역 클릭 처리 ══════════ */
  function handleGlobalClick(e) {
    let t;
    if ((t = e.target.closest('[data-modal-close]'))) { Sfx.tap(); closeModal(); return; }
    if ((t = e.target.closest('[data-reward]'))) {
      if (t.dataset.reward === 'partner') setPartner(t.dataset.petId, true);
      Sfx.pop(); closeModal(); return;
    }
    if ((t = e.target.closest('[data-pet-stage]'))) {
      if (detailState) { detailState.previewStage = parseInt(t.dataset.petStage, 10); renderPetModal(); Sfx.tap(); }
      return;
    }
    if ((t = e.target.closest('[data-pet-partner]'))) { setPartner(t.dataset.petPartner, true); Sfx.pop(); closeModal(); return; }
    if ((t = e.target.closest('[data-chat-with]'))) { chatPet = t.dataset.chatWith; closeModal(); switchTab('chat'); return; }
    if ((t = e.target.closest('[data-p]'))) { if (modalOpen === 'parent') onParentAction(e); return; }
    if ((t = e.target.closest('[data-pet]'))) { openPetModal(t.dataset.pet); return; }
    if ((t = e.target.closest('[data-dex-filter]'))) { dexFilter = t.dataset.dexFilter; updateDex(); Sfx.tap(); return; }
    if ((t = e.target.closest('[data-chat-pet]'))) { chatPet = t.dataset.chatPet; Sfx.tap(); renderChat(); return; }
    if ((t = e.target.closest('[data-cq]'))) { sendChat(t.dataset.cq); return; }
    if ((t = e.target.closest('[data-practice]'))) {
      const mode = t.dataset.mode, a = t.dataset.practice;
      if (a === 'restart') { Sfx.tap(); initSession(mode); updatePractice(mode); showToast('처음부터 다시 시작! 🔄'); }
      else if (a === 'kbtoggle') {
        S.kbHidden = !S.kbHidden; saveState(); Sfx.tap();
        PRACTICE_MODES.forEach(function (m) { const w = $(m + 'KbWrap'); if (w) w.classList.toggle('kb-collapsed', S.kbHidden); updateKbToggleLabel(m); });
      }
      return;
    }
    if ((t = e.target.closest('[data-practice-act]'))) {
      const a = t.dataset.practiceAct, mode = t.dataset.mode;
      if (a === 'again') { Sfx.tap(); initSession(mode); updatePractice(mode); }
      else if (a === 'next-level') { Sfx.tap(); S.jariLevel = Math.min(4, S.jariLevel + 1); saveState(); renderJariChips(); initSession('jari'); updatePractice('jari'); updateHome(); showToast('레벨 ' + S.jariLevel + ' 도전! 화이팅! 💪'); }
      else if (a === 'next-tab') { Sfx.tap(); switchTab(t.dataset.tab); }
      return;
    }
    if ((t = e.target.closest('[data-jari-level]'))) { S.jariLevel = parseInt(t.dataset.jariLevel, 10); saveState(); renderJariChips(); initSession('jari'); updatePractice('jari'); updateHome(); Sfx.tap(); return; }
    if ((t = e.target.closest('[data-word-cat]'))) { S.wordCat = t.dataset.wordCat; saveState(); renderWordChips(); initSession('word'); updatePractice('word'); updateHome(); Sfx.tap(); return; }
    if ((t = e.target.closest('[data-diary-edit]'))) {
      const id = parseInt(t.dataset.diaryEdit, 10);
      const ent = S.diaries.find(function (d) { return d.id === id; });
      if (ent) {
        ['diary1', 'diary2', 'diary3'].forEach(function (fid, i) { const el = $(fid); if (el) el.value = ent.lines[i] || ''; });
        diaryEditingId = ent.id; diaryStampAnim = false;
        const msg = $('diaryMsg'); if (msg) { msg.textContent = '불러왔어요! 고치고 다시 저장해 보세요.'; msg.classList.remove('warn'); }
        renderDiaryPaper(); renderDiaryList(); updateDiaryPrintBtn();
        try { $('diary1').scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (er) { /* ignore */ }
        Sfx.tap();
      }
      return;
    }
    if ((t = e.target.closest('[data-diary-print]'))) {
      const id = parseInt(t.dataset.diaryPrint, 10);
      const ent = S.diaries.find(function (d) { return d.id === id; });
      if (ent) printDiary(ent);
      return;
    }
    if ((t = e.target.closest('[data-tab]'))) {
      if (t.classList.contains('btn') || t.classList.contains('quick-card') || t.classList.contains('link-btn') || t.classList.contains('tab') || t.classList.contains('friend-chip')) Sfx.tap();
      switchTab(t.dataset.tab);
      return;
    }
  }

  /* ══════════ 물리 키보드 ══════════ */
  function isTypingTarget(el) { return !!(el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)); }
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const mode = S.tab; if (PRACTICE_MODES.indexOf(mode) === -1) return;
    if (modalOpen) return;
    if (isTypingTarget(e.target)) return;
    if (e.code === 'Backspace' || e.key === 'Backspace') { e.preventDefault(); pressBackspace(); return; }
    if (e.code === 'Space' || e.key === ' ') { e.preventDefault(); if (e.repeat) return; pressJamo(' '); flashKeyByJamo(' '); return; }
    let j = null;
    if (e.shiftKey && SHIFT_BY_CODE[e.code]) j = SHIFT_BY_CODE[e.code];
    else if (BASE_BY_CODE[e.code]) j = BASE_BY_CODE[e.code];
    else if (JAMO_KEY[e.key] && e.key !== ' ') j = e.key;
    if (j) {
      e.preventDefault();
      if (e.repeat) return;
      Sfx.unlockAudio();
      pressJamo(j);
      flashKeyByJamo(j);
    }
  });

  /* 화면 키보드 터치/클릭 */
  document.addEventListener('pointerdown', function (e) {
    const k = e.target.closest('.kbd-key'); if (!k) return;
    e.preventDefault();
    Sfx.unlockAudio();
    if (k.dataset.kbshift) { toggleKbShift(); return; }
    if (k.dataset.kbback) { pressBackspace(); flashEl(k); return; }
    if (k.dataset.space) { pressJamo(' '); flashEl(k); return; }
    if (k.dataset.base) {
      const s = k.dataset.shift || '';
      const j = (kbShift && s) ? s : k.dataset.base;
      pressJamo(j); flashEl(k);
    }
  }, { passive: false });
  document.addEventListener('contextmenu', function (e) { if (e.target.closest('.kbd-key')) e.preventDefault(); });

  /* ══════════ 초기화 ══════════ */
  function boot() {
    S = loadState();
    PRACTICE_MODES.forEach(function (mode) { buildPracticeShell(mode); });
    document.addEventListener('click', handleGlobalClick);
    modalRoot.addEventListener('click', function (e) { if (e.target === modalRoot) closeModal(); });
    $('soundToggle').addEventListener('click', function () { Sfx.unlockAudio(); toggleSound(); });
    $('parentBtn').addEventListener('click', function () { Sfx.tap(); openParentModal(); });
    $('homeStart').addEventListener('click', function () { Sfx.tap(); switchTab('jari'); });
    $('chatForm').addEventListener('submit', function (e) {
      e.preventDefault();
      const inp = $('chatInput'); const v = inp ? inp.value : ''; if (inp) inp.value = '';
      sendChat(v);
    });
    $('diarySave').addEventListener('click', saveDiary);
    $('diaryNew').addEventListener('click', resetDiaryForm);
    $('diaryPrint').addEventListener('click', printCurrentDiary);
    ['diary1', 'diary2', 'diary3'].forEach(function (id) {
      const el = $(id); if (!el) return;
      el.addEventListener('input', function () {
        renderDiaryPaper(); updateDiaryPrintBtn();
        const msg = $('diaryMsg'); if (msg && !diaryEditingId) { msg.textContent = ''; msg.classList.remove('warn'); }
      });
    });
    document.querySelectorAll('[role="button"][data-tab]').forEach(function (el) {
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); switchTab(el.dataset.tab); } });
    });

    updateTopbar();
    updateHome();
    updateDex();
    renderDiaryView();
    switchTab('home', true);

    if (!S.welcomeSeen) {
      S.welcomeSeen = true; saveState();
      setTimeout(function () { showToast('🐾 뀽이와 29명의 친구가 기다리고 있어요!'); }, 700);
    }
  }

  /* ══════════ 테스트·디버그 훅 ══════════ */
  window.TP = {
    get state() { return S; },
    get sessions() { return P; },
    pets: PETS,
    eventLog: EVENT_LOG,
    petStage: petStage, petXpInfo: petXpInfo,
    jamoSeq: jamoSeq, composeJamos: composeJamos, charRanges: charRanges,
    JAMO_KEY: JAMO_KEY, KEYS: KEYS, FINGERS: FINGERS,
    switchTab: switchTab, openPetModal: openPetModal, setPartner: setPartner,
    offlineReply: offlineReply, sendChat: sendChat,
    nextJamo: function () { return currentExpected(S.tab); },
    currentItem: function () { const ss = P[S.tab]; if (!ss || !ss.inited) return null; return ss.items[ss.idx] || null; },
    remainingKeys: function () {
      const ss = P[S.tab]; if (!ss || !ss.inited || ss.done) return [];
      const it = ss.items[ss.idx]; if (!it) return [];
      return it.jamo.slice(ss.pos).map(function (j) { return { jamo: j, key: j === ' ' ? { code: 'Space', en: 'Space', finger: 'TH', shift: false } : JAMO_KEY[j] }; });
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
