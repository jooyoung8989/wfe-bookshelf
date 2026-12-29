/* ===== 기적의 영어리딩 — app.js ===== */
(function () {
  "use strict";

  var UNITS = window.MR_UNITS || [];
  var TABS = [
    { id: "listen", label: "🎧 듣기 & 따라 읽기" },
    { id: "words", label: "🧩 단어 맞추기" },
    { id: "order", label: "🔀 문장 순서 맞추기" },
    { id: "sheet", label: "📄 문장 워크지" },
    { id: "record", label: "⭐ 스티커판" }
  ];

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function html2el(str) { var d = document.createElement("div"); d.innerHTML = str.trim(); return d.firstElementChild; }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  function fmtTime(sec) {
    if (!isFinite(sec) || sec < 0) sec = 0;
    var m = Math.floor(sec / 60), s = Math.floor(sec % 60);
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  /* ---------------- storage ---------------- */
  var LS_STATE = "mr:v1:state";
  var LS_UI = "mr:v1:ui";
  var memStore = {};
  function loadJSON(key, fallback) {
    try { var raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
    catch (e) { return memStore[key] !== undefined ? memStore[key] : fallback; }
  }
  function saveJSON(key, val) {
    memStore[key] = val;
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  var state = loadJSON(LS_STATE, {});
  var ui = loadJSON(LS_UI, { unit: UNITS.length ? UNITS[0].id : null, tab: "listen" });

  function unitState(id) {
    if (!state[id]) state[id] = { rec: {}, stars: {} };
    var s = state[id];
    if (!s.rec) s.rec = {};
    if (!s.stars) s.stars = {};
    var keys = ["wordQuiz", "pairs", "sceneOrder", "sentenceBuild", "blanks"];
    for (var i = 0; i < keys.length; i++) if (typeof s.stars[keys[i]] !== "number") s.stars[keys[i]] = 0;
    return s;
  }
  function saveState() { saveJSON(LS_STATE, state); }
  function starTotal(id) {
    var s = unitState(id), t = 0;
    for (var k in s.stars) if (Object.prototype.hasOwnProperty.call(s.stars, k)) t += s.stars[k];
    var u = unitById(id); if (!u) return t;
    var recN = 0;
    allSentences(u).forEach(function (x) { if (s.rec[x.id]) recN++; });
    return t + recN;
  }

  /* ---------------- idb recordings ---------------- */
  var IDB_NAME = "miracle-reading", IDB_STORE = "recordings";
  var memRec = {}, recUrls = {}, dbPromise = null;
  function openDB() {
    if (!window.indexedDB) return Promise.reject(new Error("no idb"));
    if (!dbPromise) {
      dbPromise = new Promise(function (res, rej) {
        try {
          var r = indexedDB.open(IDB_NAME, 1);
          r.onupgradeneeded = function () { if (!r.result.objectStoreNames.contains(IDB_STORE)) r.result.createObjectStore(IDB_STORE); };
          r.onsuccess = function () { res(r.result); };
          r.onerror = function () { rej(r.error || new Error("idb error")); };
        } catch (e) { rej(e); }
      });
    }
    return dbPromise;
  }
  function idbOp(mode, fn) {
    return openDB().then(function (db) {
      return new Promise(function (res, rej) {
        try {
          var tx = db.transaction(IDB_STORE, mode);
          var req = fn(tx.objectStore(IDB_STORE));
          tx.oncomplete = function () { res(req ? req.result : undefined); };
          tx.onerror = function () { rej(tx.error || new Error("tx error")); };
          tx.onabort = function () { rej(tx.error || new Error("tx abort")); };
        } catch (e) { rej(e); }
      });
    });
  }
  function saveRec(key, blob) {
    memRec[key] = blob;
    idbOp("readwrite", function (st) { return st.put(blob, key); }).catch(function () {});
  }
  function loadRec(key) {
    if (memRec[key]) return Promise.resolve(memRec[key]);
    return idbOp("readonly", function (st) { return st.get(key); }).then(function (b) {
      if (b) memRec[key] = b;
      return b || null;
    }).catch(function () { return null; });
  }
  function deleteRec(key) {
    delete memRec[key];
    if (recUrls[key]) { try { URL.revokeObjectURL(recUrls[key]); } catch (e) {} delete recUrls[key]; }
    idbOp("readwrite", function (st) { return st.delete(key); }).catch(function () {});
  }

  /* ---------------- audio ---------------- */
  var curAudio = null;
  function stopAudio() {
    if (curAudio) { try { curAudio.pause(); } catch (e) {} curAudio = null; }
  }
  function playSrc(src, opts) {
    opts = opts || {};
    stopAudio();
    if (player.audio && !opts.keepPlayer) { try { player.audio.pause(); } catch (e) {} player.sync && player.sync(); }
    var a = new Audio(src);
    a.preload = "auto";
    try { a.playbackRate = opts.rate || 1; } catch (e) {}
    if (opts.onEnd) a.addEventListener("ended", opts.onEnd);
    curAudio = a;
    var p = a.play();
    if (p && p.catch) p.catch(function () { toast("소리를 재생할 수 없어요. 화면을 한 번 누른 뒤 다시 눌러 주세요."); });
    return a;
  }

  /* ---------------- sfx ---------------- */
  var actx = null;
  function beep(notes) {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      actx = actx || new AC();
      if (actx.state === "suspended") actx.resume();
      var t0 = actx.currentTime + 0.02;
      notes.forEach(function (n) {
        var o = actx.createOscillator(), g = actx.createGain();
        o.type = n[2] || "triangle";
        o.frequency.value = n[0];
        var st = t0 + (n[1] || 0), dur = n[3] || 0.2, vol = n[4] || 0.2;
        g.gain.setValueAtTime(0.0001, st);
        g.gain.exponentialRampToValueAtTime(vol, st + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, st + dur);
        o.connect(g); g.connect(actx.destination);
        o.start(st); o.stop(st + dur + 0.03);
      });
    } catch (e) {}
  }
  var SFX = {
    tap: function () { beep([[880, 0, "sine", 0.05, 0.07]]); },
    ok: function () { beep([[523.25, 0], [659.25, 0.09], [783.99, 0.18], [1046.5, 0.27, "triangle", 0.34]]); },
    win: function () {
      beep([[523.25, 0], [659.25, 0.1], [783.99, 0.2], [1046.5, 0.3, "triangle", 0.3],
        [1318.51, 0.46, "triangle", 0.16], [1567.98, 0.6, "triangle", 0.55]]);
    },
    wrong: function () { beep([[233, 0, "sawtooth", 0.16, 0.09], [185, 0.13, "sawtooth", 0.22, 0.09]]); }
  };

  /* ---------------- toast / stamp ---------------- */
  var toastTimer = null;
  function toast(msg) {
    var el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 2200);
  }
  function showStamp(container, text) {
    if (!container) return;
    var old = $(".stamp", container);
    if (old) old.remove();
    var sp = document.createElement("span");
    sp.className = "stamp";
    sp.textContent = text || "참 잘했어요!";
    container.appendChild(sp);
    setTimeout(function () { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 1250);
  }
  function celebrate(opts) {
    var old = $(".celebrate"); if (old) old.remove();
    var el = html2el(
      '<div class="celebrate"><div class="celebrate-card">' +
      '<div class="big-emo">' + (opts.emoji || "🎉") + '</div>' +
      '<h3>' + esc(opts.title || "잘했어요!") + '</h3>' +
      '<p>' + esc(opts.text || "") + '</p>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">' +
      (opts.actions || []).map(function (a, i) {
        return '<button type="button" class="btn ' + (a.cls || "btn-primary") + '" data-ci="' + i + '">' + esc(a.label) + '</button>';
      }).join("") +
      '</div></div></div>');
    document.body.appendChild(el);
    el.addEventListener("click", function (ev) {
      var b = ev.target.closest ? ev.target.closest("[data-ci]") : null;
      if (b) {
        var act = (opts.actions || [])[+b.getAttribute("data-ci")];
        el.remove();
        if (act && act.fn) act.fn();
      } else if (ev.target === el) { el.remove(); }
    });
    SFX.win();
  }

  /* ---------------- helpers on data ---------------- */
  function unitById(id) {
    for (var i = 0; i < UNITS.length; i++) if (UNITS[i].id === id) return UNITS[i];
    return null;
  }
  function currentUnit() { return unitById(ui.unit) || UNITS[0]; }
  function allSentences(unit) {
    var out = [];
    unit.scenes.forEach(function (sc) { sc.sentences.forEach(function (s) { out.push(s); }); });
    return out;
  }
  function findSentence(unit, sid) {
    for (var i = 0; i < unit.scenes.length; i++) {
      var ss = unit.scenes[i].sentences;
      for (var j = 0; j < ss.length; j++) if (ss[j].id === sid) return ss[j];
    }
    return null;
  }
  function sceneOfSentence(unit, sid) {
    for (var i = 0; i < unit.scenes.length; i++) {
      var ss = unit.scenes[i].sentences;
      for (var j = 0; j < ss.length; j++) if (ss[j].id === sid) return unit.scenes[i];
    }
    return null;
  }

  /* ---------------- header: unit bar & tabs ---------------- */
  function buildUnitBar() {
    var bar = $("#unitBar");
    bar.innerHTML = UNITS.map(function (u) {
      return '<button type="button" class="unit-chip" data-unit="' + u.id + '" role="tab">' +
        '<span class="u-no">Unit ' + u.no + '</span><span class="u-emo">' + u.emoji + '</span>' +
        '<span class="u-name">' + esc(u.title) + '</span></button>';
    }).join("") +
      '<span class="unit-note" title="새 유닛 사진을 올려 주시면 같은 구성으로 추가돼요">＋ 사진만 주시면 새 Unit도 쏙!</span>';
    bar.addEventListener("click", function (ev) {
      var b = ev.target.closest ? ev.target.closest(".unit-chip") : null;
      if (!b) return;
      SFX.tap();
      setUnit(b.getAttribute("data-unit"));
    });
  }
  function updateUnitBar() {
    $$("#unitBar .unit-chip").forEach(function (b) {
      var on = b.getAttribute("data-unit") === ui.unit;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    var u = currentUnit();
    if (u) $("#brandSub").textContent = "《" + u.book + "》 · Unit " + u.no + " " + u.title;
    document.title = "📘 기적의 영어리딩 · Unit " + (u ? u.no : "") + " " + (u ? u.title : "");
  }
  function buildTabs() {
    var tabs = $("#tabs");
    tabs.innerHTML = '<div class="tabs-inner">' + TABS.map(function (t) {
      return '<button type="button" class="tab-btn" data-tab="' + t.id + '">' + t.label + '</button>';
    }).join("") + '</div>';
    tabs.addEventListener("click", function (ev) {
      var b = ev.target.closest ? ev.target.closest(".tab-btn") : null;
      if (!b) return;
      SFX.tap();
      setTab(b.getAttribute("data-tab"));
    });
  }
  function updateTabs() {
    $$("#tabs .tab-btn").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-tab") === ui.tab);
    });
  }
  function setUnit(id) {
    if (!unitById(id)) return;
    ui.unit = id; saveJSON(LS_UI, ui);
    document.body.setAttribute("data-unit", id);
    updateUnitBar();
    renderTab();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function setTab(tab) {
    ui.tab = tab; saveJSON(LS_UI, ui);
    updateTabs();
    renderTab();
  }
  function renderTab() {
    stopAll();
    var unit = currentUnit();
    if (!unit) return;
    var main = $("#main");
    main.innerHTML = "";
    var panel;
    if (ui.tab === "listen") panel = renderListen(unit);
    else if (ui.tab === "words") panel = renderWords(unit);
    else if (ui.tab === "order") panel = renderOrder(unit);
    else if (ui.tab === "sheet") panel = renderSheet(unit);
    else panel = renderRecord(unit);
    main.appendChild(panel);
  }
  function stopAll() {
    stopAudio();
    if (player.audio) { try { player.audio.pause(); } catch (e) {} }
    if (rec) { try { rec.recorder.stop(); } catch (e) {} }
    closeVideo();
  }

  /* =========================================================
     TAB 1 — 듣기 & 따라 읽기
     ========================================================= */
  var player = { audio: new Audio(), idx: -1, rate: 1, sync: null };

  function renderListen(unit) {
    var us = unitState(unit.id);
    var total = allSentences(unit).length;
    var recN = 0;
    allSentences(unit).forEach(function (s) { if (us.rec[s.id]) recN++; });

    var tracksHTML = unit.tracks.map(function (t, i) {
      return '<button type="button" class="track-chip" data-track="' + i + '">' + esc(t.label) + '</button>';
    }).join("");

    var scenesHTML = unit.scenes.map(function (sc) {
      var sent = sc.sentences.map(function (s) {
        var rec = !!us.rec[s.id];
        return '<div class="sentence' + (rec ? " recorded" : "") + '" data-sid="' + s.id + '">' +
          '<div class="s-top"><span class="speaker ' + esc(s.speaker) + '">' + esc(s.speaker) + '</span>' +
          '<button type="button" class="btn-ko" data-act="ko">뜻 보기</button></div>' +
          '<p class="s-text">' + esc(s.text) + '</p>' +
          '<p class="s-ko" hidden>' + esc(s.ko) + '</p>' +
          '<div class="s-actions">' +
          '<button type="button" class="btn btn-listen" data-act="listen">🔊 듣기</button>' +
          '<button type="button" class="btn btn-rec" data-act="rec"' + (rec ? ' hidden' : '') + '>🎤 녹음</button>' +
          '<button type="button" class="btn btn-my" data-act="my"' + (rec ? '' : ' hidden') + '>▶ 내 녹음</button>' +
          '<button type="button" class="btn btn-redo" data-act="redo"' + (rec ? '' : ' hidden') + '>🔁 다시</button>' +
          '<span class="s-star"' + (rec ? '' : ' hidden') + '>⭐</span>' +
          '</div></div>';
      }).join("");
      return '<article class="scene-card">' +
        '<div class="scene-art"><img src="' + sc.img + '" alt="Unit ' + unit.no + ' Scene ' + sc.no + '" loading="lazy">' +
        '<span class="scene-tag">Scene ' + sc.no + ' · p.' + sc.page + '</span></div>' +
        '<div class="scene-body">' + sent + '</div></article>';
    }).join("");

    var panel = html2el(
      '<section class="panel" id="panel-listen">' +
      '<div class="panel-head"><h2>🎧 듣기 & 따라 읽기</h2><span class="sub">공식 음원을 듣고, 문장마다 직접 녹음해 보세요!</span></div>' +
      '<div class="player-card">' +
      '<div class="player-tracks">' + tracksHTML + '</div>' +
      '<div class="player-controls">' +
      '<button type="button" class="play-btn" id="playBtn" aria-label="재생 / 멈춤">▶</button>' +
      '<div class="seek-wrap"><input type="range" class="seek" id="seek" min="0" max="1000" value="0" step="1" aria-label="재생 위치">' +
      '<span class="time-label" id="timeLabel">0:00 / 0:00</span></div>' +
      '<button type="button" class="btn btn-ghost" id="speedBtn">속도 1.0x</button>' +
      '<button type="button" class="btn btn-yellow" id="videoBtn">🎬 ' + esc(unit.video.label) + ' 보기</button>' +
      '</div>' +
      '<div class="now-track" id="nowTrack">노래를 고르고 ▶ 를 눌러 보세요!</div>' +
      '</div>' +
      '<div class="rec-progress">' +
      '<div class="rp-top"><span>🎤 녹음한 문장</span><span><b id="recCount">' + recN + '</b> / ' + total + '</span></div>' +
      '<div class="bar"><i id="recBar" style="width:' + (total ? Math.round(recN / total * 100) : 0) + '%"></i></div>' +
      '</div>' +
      '<div class="scene-grid">' + scenesHTML + '</div>' +
      '</section>');

    /* --- player wiring --- */
    var audio = player.audio;
    player.idx = -1; player.rate = 1;
    audio.playbackRate = 1;
    var playBtn = $("#playBtn", panel), seek = $("#seek", panel), timeLabel = $("#timeLabel", panel),
      nowTrack = $("#nowTrack", panel), speedBtn = $("#speedBtn", panel);

    function syncPlayBtn() { playBtn.textContent = (!audio.paused && player.idx >= 0) ? "⏸" : "▶"; }
    player.sync = syncPlayBtn;

    function selectTrack(i, autoplay) {
      var u = currentUnit();
      if (i < 0 || i >= u.tracks.length) return;
      player.idx = i;
      audio.src = u.tracks[i].src;
      audio.playbackRate = player.rate;
      $$(".track-chip", panel).forEach(function (c, k) { c.classList.toggle("active", k === i); });
      nowTrack.textContent = "지금 듣는 중: " + u.tracks[i].label;
      timeLabel.textContent = "0:00 / 0:00";
      seek.value = 0;
      if (autoplay) playTrack();
    }
    function playTrack() {
      if (player.idx < 0) { selectTrack(0, false); }
      stopAudio();
      audio.playbackRate = player.rate;
      var p = audio.play();
      if (p && p.catch) p.catch(function () { toast("소리를 재생할 수 없어요. ▶ 를 다시 눌러 주세요."); });
      syncPlayBtn();
    }
    playBtn.addEventListener("click", function () {
      if (player.idx < 0) { selectTrack(0, false); }
      if (audio.paused) playTrack(); else audio.pause();
      syncPlayBtn();
    });
    audio.addEventListener("timeupdate", function () {
      if (!audio.duration || !isFinite(audio.duration)) return;
      seek.value = Math.round(audio.currentTime / audio.duration * 1000);
      timeLabel.textContent = fmtTime(audio.currentTime) + " / " + fmtTime(audio.duration);
    });
    audio.addEventListener("loadedmetadata", function () {
      timeLabel.textContent = fmtTime(0) + " / " + fmtTime(audio.duration);
    });
    audio.addEventListener("ended", function () { syncPlayBtn(); seek.value = 0; });
    audio.addEventListener("pause", function () { syncPlayBtn(); });
    audio.addEventListener("play", function () { syncPlayBtn(); });
    seek.addEventListener("input", function () {
      if (!audio.duration || !isFinite(audio.duration)) return;
      audio.currentTime = seek.value / 1000 * audio.duration;
    });
    speedBtn.addEventListener("click", function () {
      player.rate = player.rate === 1 ? 0.8 : 1;
      audio.playbackRate = player.rate;
      speedBtn.textContent = "속도 " + (player.rate === 1 ? "1.0x" : "0.8x");
    });
    $$(".track-chip", panel).forEach(function (c) {
      c.addEventListener("click", function () {
        selectTrack(+c.getAttribute("data-track"), true);
        SFX.tap();
      });
    });
    $("#videoBtn", panel).addEventListener("click", function () { openVideo(currentUnit()); });

    /* --- sentence buttons --- */
    panel.addEventListener("click", function (ev) {
      var btn = ev.target.closest ? ev.target.closest("[data-act]") : null;
      if (!btn) return;
      var row = btn.closest(".sentence");
      if (!row) return;
      var sid = row.getAttribute("data-sid");
      var unit = currentUnit();
      var s = findSentence(unit, sid);
      if (!s) return;
      var act = btn.getAttribute("data-act");
      if (act === "ko") {
        var ko = $(".s-ko", row);
        ko.hidden = !ko.hidden;
        btn.textContent = ko.hidden ? "뜻 보기" : "뜻 숨기기";
      } else if (act === "listen") {
        playSrc(s.audio, { rate: player.rate === 1 ? 1 : 0.85 });
        btn.classList.add("ok");
        setTimeout(function () { btn.classList.remove("ok"); }, 500);
      } else if (act === "rec" || act === "redo") {
        if (rec && rec.row === row) { stopRec(); return; }
        startRec(unit.id, sid, row);
      } else if (act === "my") {
        playMyRec(unit.id, sid);
      }
    });

    /* warm IDB for recorded blobs */
    allSentences(unit).forEach(function (s) {
      if (us.rec[s.id]) {
        loadRec(unit.id + ":" + s.id).then(function (b) {
          if (b && !recUrls[unit.id + ":" + s.id]) recUrls[unit.id + ":" + s.id] = URL.createObjectURL(b);
        });
      }
    });

    return panel;
  }

  function updateRecProgress() {
    var unit = currentUnit(); if (!unit) return;
    var us = unitState(unit.id);
    var total = allSentences(unit).length, recN = 0;
    allSentences(unit).forEach(function (s) { if (us.rec[s.id]) recN++; });
    var c = $("#recCount"), bar = $("#recBar");
    if (c) c.textContent = recN;
    if (bar) bar.style.width = (total ? Math.round(recN / total * 100) : 0) + "%";
  }

  function applyRecUI(unitId, sid, row, justNow) {
    if (!row) return;
    var us = unitState(unitId);
    var rec = !!us.rec[sid];
    row.classList.toggle("recorded", rec);
    var bRec = $('[data-act="rec"]', row), bMy = $('[data-act="my"]', row),
      bRedo = $('[data-act="redo"]', row), star = $(".s-star", row);
    if (bRec) { bRec.hidden = rec; bRec.classList.remove("on"); bRec.innerHTML = "🎤 녹음"; }
    if (bMy) bMy.hidden = !rec;
    if (bRedo) bRedo.hidden = !rec;
    if (star) star.hidden = !rec;
    if (justNow && star) { star.style.animation = "none"; void star.offsetWidth; star.style.animation = ""; }
  }

  /* ---------------- recording ---------------- */
  var rec = null;
  function pickMime() {
    if (!window.MediaRecorder) return null;
    var cands = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"];
    for (var i = 0; i < cands.length; i++) {
      try { if (MediaRecorder.isTypeSupported(cands[i])) return cands[i]; } catch (e) {}
    }
    return "";
  }
  function startRec(unitId, sid, row) {
    if (rec) { if (rec.row === row) stopRec(); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
      toast("이 브라우저에서는 녹음을 할 수 없어요."); return;
    }
    stopAudio();
    if (player.audio) { try { player.audio.pause(); } catch (e) {} }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      var mime = pickMime();
      var mr;
      try { mr = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream); }
      catch (e2) { mr = new MediaRecorder(stream); }
      rec = { unitId: unitId, sid: sid, recorder: mr, stream: stream, chunks: [], row: row };
      mr.ondataavailable = function (ev) { if (ev.data && ev.data.size && rec) rec.chunks.push(ev.data); };
      mr.onstop = function () { finishRec(); };
      mr.start();
      row.classList.add("recording");
      var btn = $('[data-act="rec"]', row) || $('[data-act="redo"]', row);
      if (btn) { btn.classList.add("on"); btn.innerHTML = '<span class="rec-dot"></span>멈추기'; }
      var other = $('[data-act="redo"]', row); if (other && other !== btn) { other.disabled = true; }
      rec.btn = btn; rec.other = other;
      rec.timer = setTimeout(function () { if (rec) stopRec(); }, 20000);
    }).catch(function (err) {
      var n = err && err.name ? err.name : "";
      if (n === "NotAllowedError" || n === "SecurityError") toast("마이크 권한을 허용해 주세요! 🎤");
      else if (n === "NotFoundError") toast("마이크를 찾을 수 없어요.");
      else toast("마이크를 켤 수 없어요. (" + (n || "오류") + ")");
    });
  }
  function stopRec() {
    if (!rec) return;
    try { rec.recorder.stop(); } catch (e) { finishRec(); }
  }
  function finishRec() {
    var r = rec; if (!r) return; rec = null;
    clearTimeout(r.timer);
    try { r.stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
    var blob = new Blob(r.chunks, { type: (r.recorder && r.recorder.mimeType) || "audio/webm" });
    var us = unitState(r.unitId);
    us.rec[r.sid] = true; saveState();
    var key = r.unitId + ":" + r.sid;
    if (recUrls[key]) { try { URL.revokeObjectURL(recUrls[key]); } catch (e) {} }
    recUrls[key] = URL.createObjectURL(blob);
    saveRec(key, blob);
    if (r.btn) { r.btn.classList.remove("on"); r.btn.innerHTML = "🎤 녹음"; }
    if (r.other) r.other.disabled = false;
    r.row.classList.remove("recording");
    applyRecUI(r.unitId, r.sid, r.row, true);
    SFX.ok();
    showStamp(r.row, "참 잘했어요!");
    updateRecProgress();
    toast("녹음 완료! ▶ 내 녹음 으로 들어 보세요");
  }
  function playMyRec(unitId, sid) {
    var key = unitId + ":" + sid;
    function go(blob) {
      if (!blob) { toast("아직 녹음이 없어요. 🎤 녹음 을 눌러 주세요!"); return; }
      if (!recUrls[key]) recUrls[key] = URL.createObjectURL(blob);
      playSrc(recUrls[key]);
    }
    if (memRec[key]) go(memRec[key]); else loadRec(key).then(go);
  }

  /* ---------------- video modal ---------------- */
  function openVideo(unit) {
    if (player.audio && !player.audio.paused) { player.audio.pause(); player.sync && player.sync(); }
    stopAudio();
    $("#videoTitle").textContent = "🎬 Unit " + unit.no + " · " + unit.video.label;
    $("#videoBody").innerHTML = '<iframe src="https://www.youtube.com/embed/' + unit.video.id +
      '?autoplay=1&rel=0&playsinline=1" title="' + esc(unit.video.label) +
      '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>';
    $("#videoModal").hidden = false;
  }
  function closeVideo() {
    var m = $("#videoModal");
    if (!m || m.hidden) return;
    m.hidden = true;
    $("#videoBody").innerHTML = "";
  }

  /* =========================================================
     TAB 2 — 단어 맞추기
     ========================================================= */
  var wq = null;

  function renderWords(unit) {
    wq = { mode: wq && wq.unit === unit.id ? wq.mode : "quiz", unit: unit.id, queue: [], qi: 0, roundStars: 0, roundDone: false, busy: false, flipped: [], matched: {}, moved: 0, deck: [] };
    var panel = html2el(
      '<section class="panel" id="panel-words">' +
      '<div class="panel-head"><h2>🧩 단어 맞추기</h2><span class="sub">그림을 보고 영어 단어를 골라 보세요!</span></div>' +
      '<div class="mode-switch">' +
      '<button type="button" class="mode-btn" data-mode="quiz">🖼️ 그림 보고 맞추기</button>' +
      '<button type="button" class="mode-btn" data-mode="pairs">🃏 짝 맞추기</button>' +
      '</div>' +
      '<div id="wordsBody"></div>' +
      '</section>');
    $$(".mode-btn", panel).forEach(function (b) {
      b.addEventListener("click", function () { wq.mode = b.getAttribute("data-mode"); SFX.tap(); drawWords(panel); });
    });
    drawWords(panel);
    return panel;
  }
  function drawWords(panel) {
    $$(".mode-btn", panel).forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-mode") === wq.mode); });
    var body = $("#wordsBody", panel);
    if (wq.mode === "quiz") { startQuiz(); drawQuiz(panel, body); }
    else { startPairs(); drawPairs(panel, body); }
  }
  function startQuiz() {
    var unit = currentUnit();
    wq.queue = shuffle(range(unit.words.length));
    wq.qi = 0; wq.roundStars = 0; wq.roundDone = false; wq.options = null;
  }
  function makeOptions(unit, correctIdx, pool) {
    var opts = [correctIdx];
    var others = shuffle(range(unit.words.length).filter(function (i) { return i !== correctIdx; }));
    while (opts.length < 4 && others.length) opts.push(others.pop());
    return shuffle(opts);
  }
  function drawQuiz(panel, body) {
    var unit = currentUnit();
    if (wq.roundDone) {
      body.innerHTML = '<div class="quiz-card"><div class="quiz-top"><span>완료!</span><span class="stars">⭐ ' + wq.roundStars + ' / 6</span></div>' +
        '<div class="quiz-prompt" style="font-size:30px">🎉 6문제를 모두 맞혔어요!</div>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center">' +
        '<button type="button" class="btn btn-primary btn-big" data-qact="again">🔄 한 번 더</button>' +
        '<button type="button" class="btn btn-yellow btn-big" data-qact="topairs">🃏 짝 맞추기 해보기</button></div></div>';
      bindQuizActions(panel, body);
      return;
    }
    var wi = wq.queue[wq.qi];
    if (!wq.options) wq.options = makeOptions(unit, wi);
    var w = unit.words[wi];
    body.innerHTML = '<div class="quiz-card">' +
      '<div class="quiz-top"><span>문제 <b>' + (wq.qi + 1) + '</b> / 6</span><span class="stars">⭐ ' + wq.roundStars + '</span></div>' +
      '<div class="quiz-pic"><img src="' + w.pic + '" alt="단어 그림"></div>' +
      '<div class="quiz-prompt">이 그림에 맞는 영어 단어는?</div>' +
      '<div class="quiz-options">' + wq.options.map(function (oi) {
        return '<button type="button" class="opt-btn" data-opt="' + oi + '">' + esc(unit.words[oi].word) + '</button>';
      }).join("") + '</div>' +
      '<button type="button" class="btn btn-ghost" data-qact="hear">🔊 발음 듣기</button>' +
      '</div>';
    bindQuizActions(panel, body, wi);
  }
  function bindQuizActions(panel, body, wi) {
    var unit = currentUnit();
    body.onclick = function (ev) {
      var opt = ev.target.closest ? ev.target.closest(".opt-btn") : null;
      var act = ev.target.closest ? ev.target.closest("[data-qact]") : null;
      if (opt && wi !== undefined) {
        var oi = +opt.getAttribute("data-opt");
        if (oi === wi) {
          if (opt.classList.contains("correct")) return;
          opt.classList.add("correct");
          SFX.ok();
          showStamp($(".quiz-card", body) || body, "딱 맞아!");
          wq.roundStars++;
          var us = unitState(unit.id); us.stars.wordQuiz++; saveState();
          var st = $(".stars", body); if (st) st.textContent = "⭐ " + wq.roundStars;
          $$(".opt-btn", body).forEach(function (b) { if (b !== opt) b.classList.add("faded"); });
          setTimeout(function () {
            wq.qi++; wq.options = null;
            if (wq.qi >= wq.queue.length) {
              wq.roundDone = true;
              drawQuiz(panel, body);
              celebrate({ emoji: "🌟", title: "단어 6개 모두 맞혔어요!", text: "정말 대단해요! ⭐ 스티커를 받았어요.", actions: [{ label: "🔄 한 번 더", cls: "btn-primary", fn: function () { wq.mode = "quiz"; drawWords(panel); } }, { label: "🃏 짝 맞추기", cls: "btn-yellow", fn: function () { wq.mode = "pairs"; drawWords(panel); } }] });
            } else drawQuiz(panel, body);
          }, 900);
        } else {
          opt.classList.remove("wrong"); void opt.offsetWidth; opt.classList.add("wrong");
          SFX.wrong();
          setTimeout(function () { opt.classList.remove("wrong"); }, 600);
        }
      } else if (act) {
        var a = act.getAttribute("data-qact");
        if (a === "hear" && wi !== undefined) playSrc(unit.words[wi].audio);
        else if (a === "again") { startQuiz(); drawQuiz(panel, body); }
        else if (a === "topairs") { wq.mode = "pairs"; drawWords(panel); }
      }
    };
  }
  /* ---- pairs memory ---- */
  function startPairs() {
    var unit = currentUnit();
    var deck = [];
    unit.words.forEach(function (w, i) { deck.push({ id: i, kind: "pic" }); deck.push({ id: i, kind: "word" }); });
    wq.deck = shuffle(deck);
    wq.flipped = []; wq.matched = {}; wq.busy = false; wq.moved = 0;
  }
  function drawPairs(panel, body) {
    var unit = currentUnit();
    var matchedN = Object.keys(wq.matched).length;
    body.innerHTML = '<div class="quiz-card" style="align-items:stretch">' +
      '<div class="quiz-top"><span>같은 짝을 찾아 뒤집어 보세요!</span><span class="stars">맞힌 짝: ' + (matchedN / 2) + ' / ' + unit.words.length + '</span></div>' +
      '<div class="pairs-grid">' + wq.deck.map(function (c, i) {
        var w = unit.words[c.id];
        var front = c.kind === "pic" ? '<img src="' + w.pic + '" alt="">' : esc(w.word);
        return '<div class="pair-card' + (wq.matched[i] ? " matched" : "") + '" data-card="' + i + '">' +
          '<div class="pair-inner"><div class="pair-face back">?</div>' +
          '<div class="pair-face front' + (c.kind === "word" ? " word" : "") + '">' + front + '</div></div></div>';
      }).join("") + '</div>' +
      '<div style="display:flex;justify-content:center"><button type="button" class="btn btn-ghost" data-qact="newpairs">🔄 다시 섞기</button></div>' +
      '</div>';
    body.onclick = function (ev) {
      var card = ev.target.closest ? ev.target.closest(".pair-card") : null;
      var act = ev.target.closest ? ev.target.closest("[data-qact]") : null;
      if (act && act.getAttribute("data-qact") === "newpairs") { startPairs(); drawPairs(panel, body); return; }
      if (!card || wq.busy) return;
      var i = +card.getAttribute("data-card");
      if (wq.matched[i] || card.classList.contains("flipped")) return;
      card.classList.add("flipped");
      wq.flipped.push(i);
      SFX.tap();
      if (wq.flipped.length === 2) {
        var a = wq.flipped[0], b = wq.flipped[1];
        wq.moved++;
        if (wq.deck[a].id === wq.deck[b].id) {
          wq.matched[a] = true; wq.matched[b] = true;
          wq.flipped = [];
          $$(".pair-card", body).forEach(function (el) {
            var k = +el.getAttribute("data-card");
            if (wq.matched[k]) el.classList.add("matched");
          });
          SFX.ok();
          showStamp($(".pairs-grid", body), "짝 찾기!");
          var us = unitState(unit.id);
          if (Object.keys(wq.matched).length === wq.deck.length) {
            us.stars.pairs++; saveState();
            setTimeout(function () {
              celebrate({ emoji: "🃏", title: "짝을 모두 찾았어요!", text: "별 스티커를 받았어요! ⭐", actions: [{ label: "🔄 다시 하기", cls: "btn-primary", fn: function () { startPairs(); drawPairs(panel, body); } }] });
            }, 400);
          }
          var top = $(".stars", body); if (top) top.textContent = "맞힌 짝: " + (Object.keys(wq.matched).length / 2) + " / " + unit.words.length;
        } else {
          wq.busy = true;
          setTimeout(function () {
            $$(".pair-card.flipped", body).forEach(function (el) {
              var k = +el.getAttribute("data-card");
              if (!wq.matched[k]) el.classList.remove("flipped");
            });
            wq.flipped = []; wq.busy = false;
          }, 850);
        }
      }
    };
  }

  /* =========================================================
     drag helper (Pointer Events + tap fallback)
     ========================================================= */
  function attachDrag(el, opts) {
    var state = { active: false, moved: false, pid: null, sx: 0, sy: 0, ghost: null, gx: 0, gy: 0, hover: null };
    el.addEventListener("pointerdown", function (ev) {
      if (ev.button && ev.button !== 0) return;
      if (opts.canDrag && !opts.canDrag(el)) return;
      state.active = true; state.moved = false; state.pid = ev.pointerId;
      state.sx = ev.clientX; state.sy = ev.clientY;
      try { el.setPointerCapture(state.pid); } catch (e) {}
    });
    el.addEventListener("pointermove", function (ev) {
      if (!state.active || ev.pointerId !== state.pid) return;
      var dx = ev.clientX - state.sx, dy = ev.clientY - state.sy;
      if (!state.moved && Math.sqrt(dx * dx + dy * dy) < 9) return;
      if (!state.moved) {
        state.moved = true;
        var r = el.getBoundingClientRect();
        state.gx = state.sx - r.left; state.gy = state.sy - r.top;
        var g = el.cloneNode(true);
        g.classList.add("drag-ghost");
        if (opts.ghostClass) g.className += " " + opts.ghostClass;
        g.style.width = r.width + "px";
        g.style.height = r.height + "px";
        document.body.appendChild(g);
        state.ghost = g;
        el.classList.add("dragging");
        if (opts.onDragStart) opts.onDragStart(el);
      }
      ev.preventDefault();
      state.ghost.style.left = (ev.clientX - state.gx) + "px";
      state.ghost.style.top = (ev.clientY - state.gy) + "px";
      var under = document.elementFromPoint(ev.clientX, ev.clientY);
      var tgt = under && under.closest ? under.closest(opts.targetSel || "[data-drop]") : null;
      if (tgt !== state.hover) {
        if (state.hover && opts.onHover) opts.onHover(state.hover, false, el);
        state.hover = tgt;
        if (tgt && opts.onHover) opts.onHover(tgt, true, el);
      }
    });
    function cleanup() {
      if (state.ghost) { if (state.ghost.parentNode) state.ghost.parentNode.removeChild(state.ghost); state.ghost = null; }
      el.classList.remove("dragging");
      if (state.hover && opts.onHover) opts.onHover(state.hover, false, el);
      state.hover = null;
    }
    function end(ev) {
      if (!state.active || (ev.pointerId !== undefined && ev.pointerId !== state.pid)) return;
      state.active = false;
      try { el.releasePointerCapture(state.pid); } catch (e) {}
      if (state.moved) {
        var x = ev.clientX, y = ev.clientY;
        cleanup();
        if (ev.type === "pointercancel") return;
        var under = document.elementFromPoint(x, y);
        var tgt = under && under.closest ? under.closest(opts.targetSel || "[data-drop]") : null;
        if (opts.onDrop) opts.onDrop(el, tgt);
      } else {
        cleanup();
        if (ev.type !== "pointercancel" && opts.onTap) opts.onTap(el);
      }
    }
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
  }

  /* =========================================================
     TAB 3 — 문장 순서 맞추기
     ========================================================= */
  var ord = null;

  function renderOrder(unit) {
    ord = { unit: unit.id, mode: "scene", order: [], selected: -1, buildIdx: 0, tokens: [], placed: [], bankSeq: 0, solved: false };
    var panel = html2el(
      '<section class="panel" id="panel-order">' +
      '<div class="panel-head"><h2>🔀 문장 순서 맞추기</h2><span class="sub">손으로 끌어서 놓거나, 두 번 눌러 자리를 바꿔 보세요!</span></div>' +
      '<div class="mode-switch">' +
      '<button type="button" class="mode-btn" data-mode="scene">🖼️ 장면 순서 맞추기</button>' +
      '<button type="button" class="mode-btn" data-mode="build">🧱 문장 조립하기</button>' +
      '</div>' +
      '<div id="orderBody"></div>' +
      '</section>');
    $$(".mode-btn", panel).forEach(function (b) {
      b.addEventListener("click", function () { ord.mode = b.getAttribute("data-mode"); SFX.tap(); drawOrder(panel); });
    });
    drawOrder(panel);
    return panel;
  }
  function drawOrder(panel) {
    $$(".mode-btn", panel).forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-mode") === ord.mode); });
    var body = $("#orderBody", panel);
    if (ord.mode === "scene") drawSceneOrder(panel, body);
    else drawBuild(panel, body);
  }

  /* ---- scene order ---- */
  function startSceneOrder() {
    var unit = currentUnit();
    ord.order = shuffle(range(unit.scenes.length));
    if (ord.order.every(function (v, i) { return v === i; })) ord.order = shuffle(ord.order);
    ord.selected = -1;
    ord.checked = false;
  }
  function drawSceneOrder(panel, body) {
    var unit = currentUnit();
    if (!ord.order.length) startSceneOrder();
    var okMap = null;
    if (ord.checked) okMap = ord.order.map(function (v, i) { return v === i; });

    body.innerHTML = '<div class="build-card">' +
      '<div class="build-top"><span class="build-ko">1 → 6 이야기 순서대로 장면을 놓아 보세요!</span>' +
      '<span class="build-hint">끌어서 놓기 · 누르고 다른 칸 누르면 자리가 바뀌어요</span></div>' +
      '<div class="tile-grid" id="tileGrid">' + ord.order.map(function (scIdx, pos) {
        var sc = unit.scenes[scIdx];
        var cls = "order-tile" + (ord.selected === pos ? " selected" : "") + (okMap ? (okMap[pos] ? " ok" : " bad") : "");
        return '<div class="' + cls + '" data-pos="' + pos + '">' +
          '<span class="slot-no">' + (pos + 1) + '</span>' +
          '<img src="' + sc.img + '" alt="scene tile" loading="lazy">' +
          '<div class="hint">' + esc(sc.hint) + '</div></div>';
      }).join("") + '</div>' +
      '<div class="build-actions">' +
      '<button type="button" class="btn btn-primary btn-big" data-oact="check">✅ 확인하기</button>' +
      '<button type="button" class="btn btn-ghost" data-oact="shuffle">🔄 다시 섞기</button>' +
      '</div></div>';

    var grid = $("#tileGrid", body);
    function swap(a, b) {
      if (a === b || a < 0 || b < 0) return;
      var t = ord.order[a]; ord.order[a] = ord.order[b]; ord.order[b] = t;
      ord.selected = -1; ord.checked = false;
      SFX.tap();
      drawSceneOrder(panel, body);
    }
    $$(".order-tile", grid).forEach(function (tile) {
      var pos = +tile.getAttribute("data-pos");
      attachDrag(tile, {
        targetSel: ".order-tile",
        ghostClass: "ghost-tile",
        onHover: function (t, on) { t.classList.toggle("selected", on); },
        onTap: function () {
          if (ord.selected === -1) { ord.selected = pos; SFX.tap(); drawSceneOrder(panel, body); }
          else if (ord.selected === pos) { ord.selected = -1; drawSceneOrder(panel, body); }
          else swap(ord.selected, pos);
        },
        onDrop: function (el, tgt) {
          if (tgt) swap(pos, +tgt.getAttribute("data-pos"));
          else drawSceneOrder(panel, body);
        }
      });
    });
    body.onclick = function (ev) {
      var b = ev.target.closest ? ev.target.closest("[data-oact]") : null;
      if (!b) return;
      var a = b.getAttribute("data-oact");
      if (a === "shuffle") { startSceneOrder(); drawSceneOrder(panel, body); return; }
      if (a === "check") {
        var allOk = ord.order.every(function (v, i) { return v === i; });
        ord.checked = true;
        drawSceneOrder(panel, body);
        if (allOk) {
          var us = unitState(unit.id); us.stars.sceneOrder++; saveState();
          SFX.ok();
          showStamp($("#tileGrid", body), "순서 완성!");
          celebrate({ emoji: "🎬", title: "이야기 순서 완성!", text: "장면을 1번부터 6번까지 딱 맞췄어요!", actions: [{ label: "🔄 다시 섞기", cls: "btn-primary", fn: function () { startSceneOrder(); drawSceneOrder(panel, body); } }] });
        } else {
          SFX.wrong();
          toast("초록색은 맞아요! 빨간색 장면만 다시 옮겨 보세요.");
        }
      }
    };
  }

  /* ---- sentence building ---- */
  function startBuild(idx) {
    var unit = currentUnit();
    var sents = allSentences(unit);
    ord.buildIdx = Math.max(0, Math.min(idx, sents.length - 1));
    var s = sents[ord.buildIdx];
    ord.tokens = s.tokens.slice();
    ord.placed = ord.tokens.map(function () { return null; });
    ord.bankSeq = 0;
    ord.bank = shuffle(ord.tokens.map(function (t, i) { return { t: t, idx: i, seq: ord.bankSeq++ }; }));
    ord.solved = false;
    ord.checked = false;
  }
  function bankLeft() {
    var inSlots = {};
    ord.placed.forEach(function (p) { if (p) inSlots[p.seq] = true; });
    return ord.bank.filter(function (b) { return !inSlots[b.seq]; });
  }
  function drawBuild(panel, body) {
    var unit = currentUnit();
    var sents = allSentences(unit);
    if (!ord.tokens.length) startBuild(0);
    var s = sents[ord.buildIdx];
    var left = bankLeft();

    body.innerHTML = '<div class="build-card">' +
      '<div class="build-top"><span class="build-ko">🧱 문장 만들기 <b>' + (ord.buildIdx + 1) + '</b> / ' + sents.length + ' · ' + esc(sceneOfSentence(unit, s.id).page) + '쪽</span>' +
      '<span class="build-hint">단어를 눌러도 되고, 손으로 끌어 놓아도 돼요!</span></div>' +
      '<div class="build-ko">🇰🇷 ' + esc(s.ko) + '</div>' +
      '<div class="build-actions">' +
      '<button type="button" class="btn btn-listen" data-oact="hear">🔊 문장 듣기</button>' +
      '<button type="button" class="btn btn-ghost" data-oact="reset">🔄 처음부터</button>' +
      '<button type="button" class="btn btn-primary" data-oact="check"' + (ord.solved ? ' hidden' : '') + '>✅ 확인하기</button>' +
      '<button type="button" class="btn btn-yellow" data-oact="next"' + (ord.solved ? '' : ' hidden') + '>' + (ord.buildIdx + 1 >= sents.length ? '🎉 끝내기' : '다음 문장 ➡️') + '</button>' +
      '</div>' +
      '<div class="slots-row" id="slotsRow">' + ord.placed.map(function (p, i) {
        var inner = p ? '<span class="chip in-slot' + (ord.solved ? ' ok' : '') + '" data-tok="' + p.seq + '" data-in="slot">' + esc(p.t) + '</span>' : '';
        var cls = "slot" + (p ? " filled" : "") + (ord.checked && p && !ord.solved && p.t !== ord.tokens[i] ? " bad" : "");
        return '<div class="' + cls + '" data-slot="' + i + '">' + inner + '</div>';
      }).join("") + '</div>' +
      '<div class="bank-row" id="bankRow">' + left.map(function (b) {
        return '<span class="chip" data-tok="' + b.seq + '" data-in="bank">' + esc(b.t) + '</span>';
      }).join("") + '</div>' +
      '</div>';

    var slotsRow = $("#slotsRow", body), bankRow = $("#bankRow", body);

    function findTok(seq) {
      for (var i = 0; i < ord.tokens.length; i++) {
        var p = ord.placed[i]; if (p && p.seq === seq) return p;
        var b = ord.bank.filter(function (x) { return x.seq === seq; })[0]; if (b) return b;
      }
      return null;
    }
    function place(seq, slotIdx) {
      if (ord.solved) return;
      var tok = findTok(seq); if (!tok) return;
      // remove from current slot if it is there
      var from = -1;
      for (var i = 0; i < ord.placed.length; i++) { if (ord.placed[i] && ord.placed[i].seq === seq) { from = i; break; } }
      if (from === slotIdx) return;
      var occupant = ord.placed[slotIdx];
      ord.placed[slotIdx] = tok;
      if (from >= 0) ord.placed[from] = occupant || null;
      ord.checked = false;
      SFX.tap();
      drawBuild(panel, body);
    }
    function unplace(seq) {
      if (ord.solved) return;
      for (var i = 0; i < ord.placed.length; i++) { if (ord.placed[i] && ord.placed[i].seq === seq) { ord.placed[i] = null; break; } }
      ord.checked = false;
      SFX.tap();
      drawBuild(panel, body);
    }
    function firstEmpty() { for (var i = 0; i < ord.placed.length; i++) if (!ord.placed[i]) return i; return -1; }

    $$(".chip", body).forEach(function (chip) {
      var seq = +chip.getAttribute("data-tok");
      var where = chip.getAttribute("data-in");
      attachDrag(chip, {
        targetSel: ".slot, .bank-row",
        ghostClass: "ghost-chip",
        onHover: function (t, on) { if (t.classList.contains("slot")) t.classList.toggle("over", on); },
        onTap: function () {
          if (where === "bank") { var fe = firstEmpty(); if (fe < 0) toast("빈칸이 없어요! 하나를 눌러 되돌려 보세요."); else place(seq, fe); }
          else unplace(seq);
        },
        onDrop: function (el, tgt) {
          if (!tgt) { if (where === "slot") unplace(seq); return; }
          if (tgt.classList.contains("slot")) place(seq, +tgt.getAttribute("data-slot"));
          else if (where === "slot") unplace(seq);
        }
      });
    });
    $$(".slot", slotsRow).forEach(function (sl) {
      sl.addEventListener("click", function (ev) {
        if (ev.target.closest && ev.target.closest(".chip")) return;
        var i = +sl.getAttribute("data-slot");
        if (ord.placed[i]) unplace(ord.placed[i].seq);
      });
    });

    body.onclick = function (ev) {
      var b = ev.target.closest ? ev.target.closest("[data-oact]") : null;
      if (!b) return;
      var a = b.getAttribute("data-oact");
      if (a === "hear") playSrc(s.audio);
      else if (a === "reset") { startBuild(ord.buildIdx); drawBuild(panel, body); }
      else if (a === "check") {
        if (ord.placed.some(function (p) { return !p; })) { toast("빈칸을 모두 채워 주세요! 🧱"); return; }
        var ok = ord.placed.every(function (p, i) { return p.t === ord.tokens[i]; });
        ord.checked = true;
        if (ok) {
          ord.solved = true;
          var us = unitState(unit.id); us.stars.sentenceBuild++; saveState();
          drawBuild(panel, body);
          SFX.ok();
          showStamp($("#slotsRow", body), "문장 완성!");
          var last = ord.buildIdx + 1 >= sents.length;
          if (!last) {
            setTimeout(function () { if (ord.mode === "build" && ord.solved) { startBuild(ord.buildIdx + 1); drawBuild(panel, body); } }, 1100);
          } else {
            celebrate({ emoji: "🏆", title: "모든 문장을 만들었어요!", text: "Unit " + unit.no + " 문장을 전부 완성했어요!", actions: [{ label: "🔄 처음부터", cls: "btn-primary", fn: function () { startBuild(0); drawBuild(panel, body); } }] });
          }
        } else {
          drawBuild(panel, body);
          SFX.wrong();
          toast("빨간 칸을 다시 생각해 보세요!");
        }
      } else if (a === "next") {
        var ns = ord.buildIdx + 1;
        if (ns >= sents.length) { celebrate({ emoji: "🏆", title: "모든 문장을 만들었어요!", text: "정말 대단해요!", actions: [{ label: "🔄 처음부터", cls: "btn-primary", fn: function () { startBuild(0); drawBuild(panel, body); } }] }); }
        else { startBuild(ns); drawBuild(panel, body); }
      }
    };
  }

  /* =========================================================
     TAB 4 — 문장 워크지
     ========================================================= */
  var bs = null;

  function renderSheet(unit) {
    bs = { unit: unit.id, q: 0, stars: 0, done: false, options: null, order: shuffle(range(unit.worksheet.blanks.length)) };
    var ws = unit.worksheet;
    var panel = html2el(
      '<section class="panel" id="panel-sheet">' +
      '<div class="panel-head"><h2>📄 문장 워크지</h2><span class="sub">빈칸 퀴즈로 먼저 연습하고, A4 워크지로 인쇄해서 써 보세요!</span></div>' +
      '<div class="pdf-card">' +
      '<span class="pdf-ico">📥</span>' +
      '<div class="pdf-txt"><h3>Unit ' + unit.no + ' 워크지 PDF</h3>' +
      '<p>A4 · 2쪽 — 그림-단어 잇기 · 따라 쓰기 · 빈칸 채우기 · 4선지 문장 따라 쓰기 · 나만의 문장</p></div>' +
      '<div class="pdf-links">' +
      '<a class="btn btn-pdf" href="./' + ws.pdf + '" download="' + esc(ws.pdfName) + '">📥 Unit ' + unit.no + ' 워크지 PDF 다운로드</a>' +
      '<a class="btn btn-ghost" href="./' + ws.pdf + '" target="_blank" rel="noopener">새 창에서 열기</a>' +
      '</div></div>' +
      '<div id="blankBox"></div>' +
      '<div class="sheet-preview-wrap">' +
      '<div class="sheet-tools">' +
      '<button type="button" class="btn btn-primary btn-big" id="printBtn">🖨️ A4 워크지 인쇄하기</button>' +
      '<span class="sub" style="color:#7a6248">아래는 인쇄될 A4 워크지 미리보기예요 (2쪽)</span>' +
      '</div>' +
      '<div class="sheet-preview" id="sheetPreview">' +
      '<div class="sheet-scaler" id="sheetScaler">' + buildWorksheetHTML(unit) + '</div>' +
      '</div></div>' +
      '</section>');

    drawBlank(panel);

    $("#printBtn", panel).addEventListener("click", function () {
      window.print();
    });

    // fit the A4 preview to the container width
    var scaler = $("#sheetScaler", panel), wrap = $("#sheetPreview", panel);
    function fit() {
      var w = wrap.clientWidth || 360;
      var pageW = 794; // 210mm @ 96dpi
      var scale = Math.min(1, w / pageW);
      scaler.style.width = pageW + "px";
      scaler.style.transform = "scale(" + scale + ")";
      scaler.style.transformOrigin = "top left";
      var h = scaler.offsetHeight || 0;
      wrap.style.height = Math.ceil(h * scale) + "px";
    }
    // wait for images to load then fit again
    setTimeout(fit, 30);
    setTimeout(fit, 400);
    var imgs = $$("img", scaler);
    imgs.forEach(function (im) { im.addEventListener("load", fit); });
    window.addEventListener("resize", fit);

    return panel;
  }

  function drawBlank(panel) {
    var unit = currentUnit();
    var ws = unit.worksheet;
    var box = $("#blankBox", panel);
    if (!box) return;
    if (bs.done) {
      box.innerHTML = '<div class="blank-card"><div class="blank-top"><span>✅ 빈칸 채우기 완료!</span><span>⭐ ' + bs.stars + ' / ' + ws.blanks.length + '</span></div>' +
        '<div class="blank-ko" style="font-size:22px;font-family:var(--f-kr);color:var(--accent-d)">모두 맞혔어요! 인쇄해서 손으로도 써 보세요 ✏️</div>' +
        '<div style="display:flex;gap:10px;flex-wrap:wrap"><button type="button" class="btn btn-primary btn-big" data-bact="again">🔄 다시 풀기</button>' +
        '<button type="button" class="btn btn-yellow btn-big" data-bact="scrollpdf" onclick="window.scrollTo({top:0,behavior:\'smooth\'})">📥 PDF 받으러 가기</button></div></div>';
      bindBlank(panel);
      return;
    }
    var qi = bs.order[bs.q];
    var q = ws.blanks[qi];
    if (!bs.options) {
      var others = shuffle(ws.bank.filter(function (w) { return w !== q.answer; }));
      bs.options = shuffle([q.answer].concat(others.slice(0, 3)));
    }
    box.innerHTML = '<div class="blank-card" id="blankCard">' +
      '<div class="blank-top"><span>✏️ 빈칸에 알맞은 단어를 골라 보세요 · <b>' + (bs.q + 1) + '</b> / ' + ws.blanks.length + '</span><span>⭐ ' + bs.stars + '</span></div>' +
      '<div class="blank-ko">🇰🇷 ' + esc(q.ko) + '</div>' +
      '<div class="blank-sentence"><span>' + esc(q.before) + '</span>' +
      '<span class="blank-slot" id="blankSlot">?</span>' +
      '<span>' + esc(q.after) + '</span></div>' +
      '<div class="blank-bank" id="blankBank">' + bs.options.map(function (w) {
        return '<span class="chip" data-word="' + esc(w) + '">' + esc(w) + '</span>';
      }).join("") + '</div>' +
      '<div class="blank-ko" style="font-size:15px">👉 단어를 누르거나, 빈칸으로 끌어다 놓아도 돼요!</div>' +
      '</div>';
    bindBlank(panel, qi);
  }

  function bindBlank(panel, qi) {
    var unit = currentUnit();
    var ws = unit.worksheet;
    var box = $("#blankBox", panel);
    box.onclick = function (ev) {
      var b = ev.target.closest ? ev.target.closest("[data-bact]") : null;
      if (b) {
        if (b.getAttribute("data-bact") === "again") { bs.q = 0; bs.stars = 0; bs.done = false; bs.options = null; bs.order = shuffle(range(ws.blanks.length)); drawBlank(panel); }
        return;
      }
      var chip = ev.target.closest ? ev.target.closest(".chip[data-word]") : null;
      if (chip && qi !== undefined) tryAns(chip.getAttribute("data-word"), panel, qi);
    };
    if (qi === undefined) return;
    var slot = $("#blankSlot", box);
    $$(".chip[data-word]", box).forEach(function (chip) {
      var w = chip.getAttribute("data-word");
      attachDrag(chip, {
        targetSel: ".blank-slot",
        ghostClass: "ghost-chip",
        onHover: function (t, on) { t.classList.toggle("over", on); },
        onTap: function () { tryAns(w, panel, qi); },
        onDrop: function (el, tgt) { if (tgt) tryAns(w, panel, qi); }
      });
    });
  }

  function tryAns(word, panel, qi) {
    var unit = currentUnit();
    var ws = unit.worksheet;
    var q = ws.blanks[qi];
    var card = $("#blankCard", panel);
    if (!card) return;
    var slot = $("#blankSlot", card);
    if (word === q.answer) {
      if (slot.classList.contains("ok")) return;
      slot.textContent = word;
      slot.classList.remove("wrong");
      slot.classList.add("ok");
      SFX.ok();
      showStamp(card, "딱 맞아!");
      bs.stars++;
      var us = unitState(unit.id); us.stars.blanks++; saveState();
      var top = $(".blank-top span:last-child", card); if (top) top.textContent = "⭐ " + bs.stars;
      setTimeout(function () {
        bs.q++; bs.options = null;
        if (bs.q >= ws.blanks.length) { bs.done = true; }
        drawBlank(panel);
        if (bs.done) {
          celebrate({ emoji: "📝", title: "빈칸 채우기 완성!", text: "8문제를 모두 맞혔어요! 이제 워크지를 인쇄해서 써 보세요.", actions: [{ label: "🔄 다시 풀기", cls: "btn-primary", fn: function () { bs.q = 0; bs.stars = 0; bs.done = false; bs.options = null; bs.order = shuffle(range(ws.blanks.length)); drawBlank(panel); } }] });
        }
      }, 950);
    } else {
      SFX.wrong();
      slot.classList.remove("wrong"); void slot.offsetWidth; slot.classList.add("wrong");
      setTimeout(function () { slot.classList.remove("wrong"); }, 600);
      toast("다시 생각해 보세요! 🤔");
    }
  }

  function buildWorksheetHTML(unit) {
    var ws = unit.worksheet;
    var words = unit.words;
    var matchIdx = ws.matchOrder || range(words.length);
    function guideSize(text, base) {
      var n = text.length;
      if (n <= 14) return base;
      if (n <= 22) return base - 3;
      if (n <= 30) return base - 5;
      return base - 7;
    }
    function ownHTML(line) {
      return esc(line).replace(/_{3,}/g, '</span><span class="ul"></span><span>').replace(/^/, '<span>').replace(/$/, '</span>');
    }
    var keyWords = words.map(function (w, i) { return (i + 1) + " " + w.word; }).join(" · ");
    var keyBlanks = ws.blanks.map(function (b, i) { return (i + 1) + " " + b.answer; }).join(" · ");

    var page1 =
      '<section class="a4-page">' +
      '<div class="ws-head">' +
      '<div><div class="ws-book">《' + esc(unit.book) + '》</div>' +
      '<h2 class="ws-title"><span class="u-no">Unit ' + unit.no + '</span>' + esc(unit.title) + '</h2></div>' +
      '<div class="ws-head-r"><div class="fields"><span>이름</span><i></i></div><div class="fields"><span>날짜</span><i></i></div></div>' +
      '</div>' +

      '<section class="ws-sec">' +
      '<h3><span class="num">1</span>Key Words <small>— 그림과 단어를 선으로 이어 보세요. 그리고 점선 위에 따라 써 보세요.</small></h3>' +
      '<div class="match-area">' +
      '<div class="match-col pics">' + words.map(function (w) {
        return '<div class="m-item"><span class="pic"><img src="' + w.pic + '" alt=""></span><span class="dot"></span></div>';
      }).join("") + '</div>' +
      '<div class="match-col words">' + matchIdx.map(function (i) {
        return '<div class="m-item"><span class="dot"></span><span class="w">' + esc(words[i].word) + '<em>' + esc(words[i].ko) + '</em></span></div>';
      }).join("") + '</div>' +
      '</div>' +
      '<div class="trace-list" style="margin-top:1.6mm">' + words.map(function (w, i) {
        var two = esc(w.word) + "&nbsp;&nbsp;&nbsp;&nbsp;" + esc(w.word);
        return '<div class="trace-row"><span class="no">' + (i + 1) + '</span>' +
          '<div class="stencil"><span class="guide" style="font-size:' + (w.word.length > 6 ? 20 : 25) + 'pt">' + two + '</span></div></div>';
      }).join("") + '</div>' +
      '</section>' +

      '<section class="ws-sec">' +
      '<h3><span class="num">2</span>빈칸 채우기 <small>— Word Bank의 단어를 골라 빈칸에 써 보세요.</small></h3>' +
      '<div class="wordbank"><span class="wb-l">Word Bank</span>' + ws.bank.map(function (b) { return '<span>' + esc(b) + '</span>'; }).join("") + '</div>' +
      '<div class="blank-list">' + ws.blanks.map(function (b, i) {
        return '<div class="blank-item"><span class="bno">' + (i + 1) + '.</span>' +
          '<span>' + esc(b.before) + '<span class="bl"></span>' + esc(b.after) + '</span>' +
          '<span class="ko-hint">(' + esc(b.ko) + ')</span></div>';
      }).join("") + '</div>' +
      '</section>' +
      '<div class="page-tag">1 / 2</div>' +
      '</section>';

    var page2 =
      '<section class="a4-page">' +
      '<section class="ws-sec" style="margin-top:0">' +
      '<h3><span class="num">3</span>4선지 문장 따라 쓰기 <small>— 문장을 소리 내어 읽고, 점선 위를 따라 써 보세요.</small></h3>' +
      '<div class="sent-list">' + ws.traceSentences.map(function (s, i) {
        return '<div class="sent-row"><span class="no">' + (i + 1) + '.</span>' +
          '<div class="sent-body"><div class="sent-print">' + esc(s) + '</div>' +
          '<div class="stencil"><span class="guide" style="font-size:' + guideSize(s, 21) + 'pt">' + esc(s) + '</span></div></div></div>';
      }).join("") + '</div>' +
      '</section>' +

      '<section class="ws-sec">' +
      '<h3><span class="num">4</span>나만의 문장 <small>— 빈칸을 채우고, 점선 위에 따라 써 보세요.</small></h3>' +
      '<div class="own-box">' +
      '<div class="own-line">' + ownHTML(ws.own.line) + '</div>' +
      '<div class="own-caption">' + esc(ws.own.caption) + '</div>' +
      '<div class="stencil"><span class="guide" style="font-size:' + guideSize(ws.own.line, 21) + 'pt">' + esc(ws.own.line) + '</span></div>' +
      '<div class="draw-box"><span>✎ 여기에 그려 보세요</span></div>' +
      '</div>' +
      '</section>' +

      '<div class="answer-key">' +
      '<div><b>1. Key Words (그림 위→아래)</b><br>' + esc(keyWords) + '</div>' +
      '<div><b>2. 빈칸 채우기</b><br>' + esc(keyBlanks) + '</div>' +
      '<div><b>3. 따라 쓰기 · 4. 나만의 문장</b><br>문장은 본문 그대로 따라 씁니다. 나만의 문장은 자유롭게!</div>' +
      '</div>' +
      '<div class="page-tag">2 / 2</div>' +
      '</section>';

    return page1 + page2;
  }

  /* =========================================================
     TAB 5 — 스티커판 / 내 기록
     ========================================================= */
  function renderRecord(unit) {
    var us = unitState(unit.id);
    var sents = allSentences(unit);
    var recN = 0; sents.forEach(function (s) { if (us.rec[s.id]) recN++; });
    var st = us.stars;

    var stickers = sents.map(function (s) {
      return '<span class="sticker' + (us.rec[s.id] ? " on" : "") + '" title="' + esc(s.text) + '">' + (us.rec[s.id] ? "⭐" : "☆") + '</span>';
    }).join("");

    var recList = sents.map(function (s) {
      var on = !!us.rec[s.id];
      return '<div class="rec-item"><span class="ri-star">' + (on ? "⭐" : "☆") + '</span><span class="ri-txt">' + esc(s.text) + '</span>' +
        (on ? '<button type="button" class="btn btn-my" data-rplay="' + s.id + '">▶</button>' : '') + '</div>';
    }).join("");

    var totalStars = starTotal(unit.id);

    var panel = html2el(
      '<section class="panel" id="panel-record">' +
      '<div class="panel-head"><h2>⭐ 스티커판 · 내 기록</h2><span class="sub">Unit ' + unit.no + ' 에서 모은 별이에요!</span></div>' +
      '<div class="rec-card" style="align-items:center;text-align:center">' +
      '<div class="rc-ico" style="font-size:44px">🏆</div>' +
      '<div class="rc-val" style="font-size:48px">⭐ ' + totalStars + '</div>' +
      '<div class="rc-sub">모은 별 스티커 (이 Unit)</div>' +
      '</div>' +
      '<div class="record-grid">' +
      '<div class="rec-card"><div class="rc-top"><span class="rc-ico">🎤</span>따라 읽기 녹음</div><div class="rc-val">' + recN + ' / ' + sents.length + '</div><div class="rc-sub">문장마다 녹음한 개수</div></div>' +
      '<div class="rec-card"><div class="rc-top"><span class="rc-ico">🖼️</span>단어 맞추기</div><div class="rc-val">' + st.wordQuiz + '</div><div class="rc-sub">맞힌 문제 수</div></div>' +
      '<div class="rec-card"><div class="rc-top"><span class="rc-ico">🃏</span>짝 맞추기</div><div class="rc-val">' + st.pairs + '</div><div class="rc-sub">완성한 판 수</div></div>' +
      '<div class="rec-card"><div class="rc-top"><span class="rc-ico">🖼️</span>장면 순서 맞추기</div><div class="rc-val">' + st.sceneOrder + '</div><div class="rc-sub">완성한 횟수</div></div>' +
      '<div class="rec-card"><div class="rc-top"><span class="rc-ico">🧱</span>문장 조립하기</div><div class="rc-val">' + st.sentenceBuild + '</div><div class="rc-sub">만든 문장 수</div></div>' +
      '<div class="rec-card"><div class="rc-top"><span class="rc-ico">📄</span>빈칸 채우기</div><div class="rc-val">' + st.blanks + '</div><div class="rc-sub">맞힌 문제 수</div></div>' +
      '</div>' +
      '<div class="rec-card"><div class="rc-top"><span class="rc-ico">🌟</span>따라 읽기 스티커</div><div class="sticker-row">' + stickers + '</div></div>' +
      '<div class="rec-card"><div class="rc-top"><span class="rc-ico">📜</span>문장별 녹음 목록</div><div class="rec-list">' + recList + '</div></div>' +
      '<div class="danger-zone">' +
      '<button type="button" class="btn btn-danger" id="resetBtn">🧹 이 Unit 기록 처음부터 다시</button>' +
      '<span class="sub" style="color:var(--muted);font-size:14px">⭐ 스티커와 녹음이 모두 지워져요</span>' +
      '</div>' +
      '</section>');

    panel.addEventListener("click", function (ev) {
      var b = ev.target.closest ? ev.target.closest("[data-rplay]") : null;
      if (b) { playMyRec(unit.id, b.getAttribute("data-rplay")); return; }
      if (ev.target.closest && ev.target.closest("#resetBtn")) {
        if (!window.confirm("Unit " + unit.no + " 의 별 스티커와 녹음을 모두 지울까요?\n(이 Unit만 지워지고 다른 Unit은 그대로예요)")) return;
        var sents2 = allSentences(unit);
        sents2.forEach(function (s) { deleteRec(unit.id + ":" + s.id); });
        state[unit.id] = { rec: {}, stars: { wordQuiz: 0, pairs: 0, sceneOrder: 0, sentenceBuild: 0, blanks: 0 } };
        saveState();
        toast("Unit " + unit.no + " 기록을 처음부터 다시 시작할게요!");
        renderTab();
      }
    });

    return panel;
  }

  /* ---------------- video modal wiring ---------------- */
  function initModal() {
    var m = $("#videoModal");
    $("#videoClose").addEventListener("click", closeVideo);
    m.addEventListener("click", function (ev) { if (ev.target === m) closeVideo(); });
    document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") closeVideo(); });
  }

  /* ---------------- screen wake lock (공부하는 동안 화면 꺼짐 방지) ---------------- */
  var wakeLock = null;
  var wakePending = false;
  function requestWakeLock() {
    if (!navigator.wakeLock || typeof navigator.wakeLock.request !== "function") return;
    if (document.visibilityState !== "visible") return;
    if (wakeLock || wakePending) return;
    wakePending = true;
    try {
      navigator.wakeLock.request("screen").then(function (lock) {
        wakePending = false;
        wakeLock = lock;
        lock.addEventListener("release", function () {
          if (wakeLock === lock) wakeLock = null;
        });
      }).catch(function () { wakePending = false; wakeLock = null; });
    } catch (e) { wakePending = false; wakeLock = null; }
  }
  function onVisibilityChange() {
    if (document.visibilityState === "visible") {
      if (wakeLock && wakeLock.released) wakeLock = null;
      requestWakeLock();
    } else if (wakeLock) {
      try { wakeLock.release(); } catch (e) {}
      wakeLock = null;
    }
  }
  if (navigator.wakeLock && typeof navigator.wakeLock.request === "function") {
    requestWakeLock();
    document.addEventListener("visibilitychange", onVisibilityChange);
    document.addEventListener("click", requestWakeLock, { passive: true });
    document.addEventListener("touchstart", requestWakeLock, { passive: true });
    document.addEventListener("pointerdown", requestWakeLock, { passive: true });
  }

  /* ---------------- boot ---------------- */
  function boot() {
    if (!UNITS.length) { $("#main").innerHTML = "<p>유닛 데이터가 없습니다.</p>"; return; }
    if (!unitById(ui.unit)) ui.unit = UNITS[0].id;
    if (!TABS.some(function (t) { return t.id === ui.tab; })) ui.tab = "listen";
    document.body.setAttribute("data-unit", ui.unit);
    buildUnitBar(); buildTabs(); initModal();
    updateUnitBar(); updateTabs();
    renderTab();
  }

  /* public hooks for automation / testing */
  window.MR_ACTIVATE = function (unitId, tabId) {
    if (unitId && unitById(unitId)) { ui.unit = unitId; document.body.setAttribute("data-unit", unitId); updateUnitBar(); }
    if (tabId) { ui.tab = tabId; updateTabs(); }
    renderTab();
    return true;
  };
  window.MR_WORKSHEET_HTML = function (unitId) { var u = unitById(unitId) || currentUnit(); return buildWorksheetHTML(u); };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
