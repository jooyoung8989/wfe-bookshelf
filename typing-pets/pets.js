/* 🐾 해율이 타자 키우기 — 30마리 커스텀 SVG 캐릭터 (1·2·3단계 진화) */
(function () {
  'use strict';

  const OUT = '#3A3355';
  let uid = 0;

  /* ── 색 도우미 ── */
  function hex2rgb(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function rgb2hex(r, g, b) {
    var f = function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return ('0' + v.toString(16)).slice(-2); };
    return '#' + f(r) + f(g) + f(b);
  }
  function shade(hex, f) { // f < 0 어둡게, f > 0 밝게
    var c = hex2rgb(hex);
    var t = f < 0 ? 0 : 255, p = Math.abs(f);
    return rgb2hex(c[0] + (t - c[0]) * p, c[1] + (t - c[1]) * p, c[2] + (t - c[2]) * p);
  }
  function mix(a, b, t) {
    var x = hex2rgb(a), y = hex2rgb(b);
    return rgb2hex(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t);
  }

  /* ── 기본 파츠 ── */
  function sparkle(x, y, s, fill, op, cls) {
    fill = fill || '#FFE066'; op = op == null ? 1 : op; cls = cls || '';
    var k = s * 0.3;
    return '<path class="sp ' + cls + '" d="M' + x + ' ' + (y - s) + ' L' + (x + k) + ' ' + (y - k) + ' L' + (x + s) + ' ' + y + ' L' + (x + k) + ' ' + (y + k) + ' L' + x + ' ' + (y + s) + ' L' + (x - k) + ' ' + (y + k) + ' L' + (x - s) + ' ' + y + ' L' + (x - k) + ' ' + (y - k) + ' Z" fill="' + fill + '" opacity="' + op + '"/>';
  }
  function eye(x, y, rx, ry, fill) {
    rx = rx || 7.5; ry = ry || 9.5; fill = fill || OUT;
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '"/>' +
      '<circle cx="' + (x - rx * 0.34) + '" cy="' + (y - ry * 0.36) + '" r="' + (rx * 0.36) + '" fill="#fff"/>' +
      '<circle cx="' + (x + rx * 0.32) + '" cy="' + (y + ry * 0.34) + '" r="' + (rx * 0.16) + '" fill="#fff" opacity=".85"/>';
  }
  function cheeks(x1, x2, y, rx, ry, fill) {
    rx = rx || 8; ry = ry || 5; fill = fill || '#FF8FA3';
    return '<ellipse cx="' + x1 + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '" opacity=".55"/>' +
      '<ellipse cx="' + x2 + '" cy="' + y + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '" opacity=".55"/>';
  }
  function mirror(inner) { return '<g transform="translate(200 0) scale(-1 1)">' + inner + '</g>'; }

  function crown(x, y, s) {
    s = s || 1;
    return '<g class="crown" transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<path d="M-22 8 L-25 -12 L-10 -2 L0 -18 L10 -2 L25 -12 L22 8 Z" fill="#FFD447" stroke="#C98A00" stroke-width="3" stroke-linejoin="round"/>' +
      '<rect x="-22" y="6" width="44" height="8" rx="4" fill="#FFB300" stroke="#C98A00" stroke-width="2.5"/>' +
      '<circle cx="0" cy="-2" r="4.4" fill="#FF5A7A" stroke="#fff" stroke-width="1.3"/>' +
      '<circle cx="-13" cy="2" r="3" fill="#5EC4FF"/><circle cx="13" cy="2" r="3" fill="#7ED957"/>' +
      '<path d="M-25 -12 L-28 -19 M0 -18 L0 -26 M25 -12 L28 -19" stroke="#FFD447" stroke-width="3.2" stroke-linecap="round"/>' +
      '<circle cx="-28" cy="-20" r="2.6" fill="#FFF6C2"/><circle cx="0" cy="-27" r="2.8" fill="#FFF6C2"/><circle cx="28" cy="-20" r="2.6" fill="#FFF6C2"/>' +
      '</g>';
  }
  function scarf(x, y, c, s) {
    c = c || '#FF7A59'; s = s || 1;
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<path d="M-34 -4 Q0 14 34 -4 L22 18 L2 8 L-14 20 Z" fill="' + c + '" stroke="' + shade(c, -0.3) + '" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<circle cx="0" cy="4" r="5.2" fill="#FFE17D" stroke="#C98A00" stroke-width="1.6"/>' +
      sparkle(0, 4, 2.6, '#fff') +
      '</g>';
  }
  function cape(c, y) {
    c = c || '#FF5D73'; y = y || 94;
    return '<g class="cape">' +
      '<path d="M70 ' + y + ' C44 ' + (y + 18) + ' 30 ' + (y + 52) + ' 28 ' + (y + 84) + ' C48 ' + (y + 74) + ' 74 ' + (y + 74) + ' 100 ' + (y + 86) + ' C126 ' + (y + 74) + ' 152 ' + (y + 74) + ' 172 ' + (y + 84) + ' C170 ' + (y + 52) + ' 156 ' + (y + 18) + ' 130 ' + y + ' Z" fill="' + c + '" stroke="' + shade(c, -0.32) + '" stroke-width="3" stroke-linejoin="round"/>' +
      '<path d="M64 ' + (y + 18) + ' C56 ' + (y + 40) + ' 50 ' + (y + 60) + ' 46 ' + (y + 72) + ' M136 ' + (y + 18) + ' C144 ' + (y + 40) + ' 150 ' + (y + 60) + ' 154 ' + (y + 72) + '" stroke="#fff" stroke-opacity=".35" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '</g>';
  }
  function aura(p, id) {
    return '<defs><radialGradient id="' + id + 'a" cx="50%" cy="50%" r="50%">' +
      '<stop offset="0%" stop-color="' + p.c1 + '" stop-opacity=".25"/>' +
      '<stop offset="58%" stop-color="' + p.c1 + '" stop-opacity=".28"/>' +
      '<stop offset="82%" stop-color="#FFE27A" stop-opacity=".5"/>' +
      '<stop offset="100%" stop-color="' + p.c1 + '" stop-opacity="0"/>' +
      '</radialGradient></defs>' +
      '<circle cx="100" cy="100" r="96" fill="url(#' + id + 'a)" class="aura-glow"/>' +
      '<circle cx="100" cy="100" r="86" fill="none" stroke="#FFD447" stroke-width="3" stroke-dasharray="3 11" stroke-linecap="round" class="aura-ring"/>';
  }
  function sparkleSet() {
    return '<g class="pet-sparkles">' + sparkle(22, 46, 7, '#FFE066', .95, 'tw') + sparkle(178, 58, 6, '#FFFFFF', .9, 'tw d2') +
      sparkle(182, 128, 5, '#FFE066', .9, 'tw d3') + sparkle(16, 130, 6, '#FFFFFF', .85, 'tw d2') + sparkle(160, 20, 4.5, '#FFE066', .9, 'tw d3') + '</g>';
  }
  function roundShape(d, fill, r, out, outline) {
    r = r || 6; out = out == null ? 3.2 : out; outline = outline || OUT;
    var w1 = 2 * r + 2 * out, w2 = 2 * r;
    return '<path d="' + d + '" fill="' + outline + '" stroke="' + outline + '" stroke-width="' + w1 + '" stroke-linejoin="round"/>' +
      '<path d="' + d + '" fill="' + fill + '" stroke="' + fill + '" stroke-width="' + w2 + '" stroke-linejoin="round"/>';
  }
  function starPath(cx, cy, R, r, n, rot) {
    n = n || 5; rot = rot == null ? -Math.PI / 2 : rot;
    var pts = [];
    for (var i = 0; i < n * 2; i++) {
      var a = rot + i * Math.PI / n, rad = (i % 2 === 0) ? R : r;
      pts.push((Math.round((cx + Math.cos(a) * rad) * 10) / 10) + ' ' + (Math.round((cy + Math.sin(a) * rad) * 10) / 10));
    }
    return 'M' + pts.join(' L') + ' Z';
  }
  function bolt(x, y, s, fill, rot) {
    s = s || 1; fill = fill || '#FFE24A'; rot = rot || 0;
    return '<path transform="translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(' + s + ')" d="M4 -22 L-12 2 H-2 L-6 22 L12 -4 H2 L8 -22 Z" fill="' + fill + '" stroke="#B8860B" stroke-width="1.5" stroke-linejoin="round"/>';
  }
  function carWheel(x, y, r, hub) {
    r = r || 18; hub = hub || '#FFE066';
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#333A4D" stroke="#1F2433" stroke-width="3"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.52) + '" fill="' + hub + '" stroke="#1F2433" stroke-width="2"/>' +
      '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.18) + '" fill="#1F2433"/>';
  }

  /* ══════════════ 🐶 강아지 ══════════════ */
  function drawDog(p, st) {
    var v = p.art.variant, c1 = p.c1, c2 = p.c2, c3 = p.c3;
    var ear = v === 'husky' ? '#6F97C9' : shade(c1, -0.14);
    var earIn = v === 'husky' ? '#C6DDF5' : '#FFC8D8';
    var o = '';

    // 꼬리
    o += '<g class="pet-tail"><path d="M132 150 C156 146 168 130 164 108" fill="none" stroke="' + OUT + '" stroke-width="20" stroke-linecap="round"/>' +
      '<path d="M132 150 C156 146 168 130 164 108" fill="none" stroke="' + c1 + '" stroke-width="13" stroke-linecap="round"/>' +
      '<circle cx="164" cy="108" r="9" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.6"/></g>';

    // 귀 (머리 뒤)
    var earL = '';
    if (v === 'retriever') {
      earL = '<path d="M70 60 C44 56 28 86 32 112 C36 132 56 134 64 116 C68 100 66 82 70 60 Z" fill="' + ear + '" stroke="' + OUT + '" stroke-width="3.2" stroke-linejoin="round"/>' +
        '<path d="M52 82 C46 94 46 104 50 114" stroke="' + c2 + '" stroke-width="3" fill="none" opacity=".65" stroke-linecap="round"/>';
    } else if (v === 'corgi') {
      earL = '<path d="M62 64 L40 12 L94 42 Z" fill="' + ear + '" stroke="' + OUT + '" stroke-width="3.2" stroke-linejoin="round"/>' +
        '<path d="M60 54 L50 30 L80 44 Z" fill="' + earIn + '"/>';
    } else if (v === 'shiba') {
      earL = '<path d="M64 62 L52 20 L90 44 Z" fill="' + ear + '" stroke="' + OUT + '" stroke-width="3.2" stroke-linejoin="round"/>' +
        '<path d="M63 52 L58 34 L80 44 Z" fill="' + earIn + '"/>';
    } else if (v === 'husky') {
      earL = '<path d="M64 60 L52 20 L90 42 Z" fill="' + ear + '" stroke="' + OUT + '" stroke-width="3.2" stroke-linejoin="round"/>' +
        '<path d="M63 50 L58 32 L80 42 Z" fill="' + earIn + '"/>';
    } else { // bichon — 구름 귀
      earL = '<g fill="' + ear + '" stroke="' + OUT + '" stroke-width="3"><circle cx="58" cy="62" r="15"/><circle cx="44" cy="82" r="16"/><circle cx="44" cy="102" r="13"/></g>' +
        '<g fill="' + ear + '"><circle cx="58" cy="62" r="12"/><circle cx="45" cy="82" r="13"/><circle cx="45" cy="102" r="10"/></g>';
    }
    o += earL + mirror(earL);

    // 몸통
    o += '<ellipse cx="100" cy="150" rx="38" ry="31" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.2"/>' +
      '<ellipse cx="100" cy="155" rx="23" ry="21" fill="' + c2 + '"/>';
    o += '<ellipse cx="78" cy="176" rx="14" ry="8" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.8"/>' +
      '<ellipse cx="122" cy="176" rx="14" ry="8" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.8"/>';

    // 머리
    o += '<circle cx="100" cy="98" r="46" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.2"/>';
    if (v === 'bichon' || v === 'retriever' || v === 'corgi') {
      o += '<path d="M89 58 q4 -14 10 -4 q5 -12 11 2" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>';
    }

    // 얼굴 무늬
    if (v === 'retriever') {
      o += '<ellipse cx="100" cy="114" rx="27" ry="18" fill="' + c2 + '"/>';
    } else if (v === 'corgi') {
      o += '<path d="M100 52 C86 62 84 84 88 102 C91 118 109 118 112 102 C116 84 114 62 100 52 Z" fill="' + c2 + '"/>' +
        '<ellipse cx="100" cy="115" rx="24" ry="16" fill="' + c2 + '"/>';
    } else if (v === 'bichon') {
      o += '<ellipse cx="100" cy="115" rx="26" ry="17" fill="' + c2 + '" stroke="' + c3 + '" stroke-width="1.5" stroke-opacity=".55"/>';
    } else if (v === 'shiba') {
      o += '<path d="M60 104 q-12 4 -10 16 q12 0 18 -8 Z" fill="' + c2 + '"/>' + mirror('<path d="M60 104 q-12 4 -10 16 q12 0 18 -8 Z" fill="' + c2 + '"/>') +
        '<ellipse cx="100" cy="115" rx="27" ry="17" fill="' + c2 + '"/>';
    } else if (v === 'husky') {
      o += '<path d="M100 54 C80 58 66 80 70 102 C74 128 126 128 130 102 C134 80 120 58 100 54 Z" fill="' + c2 + '"/>';
    }

    // 눈·코·입
    var eyeFill = v === 'husky' ? '#2F7FE0' : OUT;
    o += eye(83, 95, 7.2, 9.2, eyeFill) + eye(117, 95, 7.2, 9.2, eyeFill);
    if (v !== 'husky' || st > 1) {
      o += '<path d="M94 120 q6 -2 12 0 l-1 8 q-1 5 -5 5 q-4 0 -5 -5 Z" fill="#FF7C90" stroke="#E25A70" stroke-width="1.5" stroke-linejoin="round"/>';
    }
    o += '<path d="M93 106 Q100 103 107 106 Q106 114 100 116 Q94 114 93 106 Z" fill="' + (v === 'bichon' ? '#5B4B45' : OUT) + '"/>';
    o += '<path d="M100 116 q-6 8 -12 3 M100 116 q6 8 12 3" stroke="' + OUT + '" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
    o += cheeks(65, 135, 110, 8, 5.2);

    // 목걸이·이름표
    if (st < 3) {
      o += '<path d="M70 130 Q100 144 130 130" fill="none" stroke="#FF6B6B" stroke-width="7" stroke-linecap="round"/>' +
        '<circle cx="100" cy="142" r="7" fill="#FFD447" stroke="#C98A00" stroke-width="2"/>' + sparkle(100, 142, 3.6, '#fff');
    } else {
      o += '<path d="M68 129 Q100 146 132 129" fill="none" stroke="#FFD447" stroke-width="8" stroke-linecap="round"/>' +
        '<circle cx="100" cy="144" r="9" fill="#FFD447" stroke="#C98A00" stroke-width="2.2"/>' + sparkle(100, 144, 5, '#fff');
    }
    if (st === 2) o += scarf(100, 136, '#FF8A5C', 0.88);
    if (st === 3) o += crown(100, 38, 0.95);
    return o;
  }

  /* ══════════════ 🚗 자동차 ══════════════ */
  function drawCar(p, st) {
    var v = p.art.variant, c1 = p.c1, c2 = p.c2, c3 = p.c3;
    var o = '';
    var flag = function (x, y) {
      return '<path d="M' + x + ' ' + y + ' L' + (x + 6) + ' ' + (y - 26) + '" stroke="' + OUT + '" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M' + (x + 6) + ' ' + (y - 26) + ' L' + (x + 28) + ' ' + (y - 20) + ' L' + (x + 6) + ' ' + (y - 12) + ' Z" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.5" stroke-linejoin="round"/>';
    };

    if (v === 'beetle') {
      o += '<path d="M30 150 C30 104 62 66 100 66 C138 66 170 104 170 150 C170 160 164 166 154 166 L46 166 C36 166 30 160 30 150 Z" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.4"/>';
      o += '<path d="M52 106 C58 84 76 74 92 72" stroke="#fff" stroke-opacity=".5" stroke-width="5" fill="none" stroke-linecap="round"/>';
      o += '<path d="M64 122 C64 92 80 78 100 78 C120 78 136 92 136 122 Z" fill="#CDEBFF" stroke="#6A93C4" stroke-width="2.5"/>';
      o += eye(86, 100, 7, 8.4) + eye(114, 100, 7, 8.4);
      o += '<path d="M91 136 q9 9 18 0" fill="none" stroke="' + OUT + '" stroke-width="2.8" stroke-linecap="round"/>';
      o += cheeks(62, 138, 136, 7, 4.4);
      o += '<circle cx="46" cy="144" r="7" fill="#FFF3A6" stroke="#D9A400" stroke-width="2.2"/><circle cx="154" cy="144" r="7" fill="#FFF3A6" stroke="#D9A400" stroke-width="2.2"/>';
      o += carWheel(54, 164, 18, c2) + carWheel(146, 164, 18, c2);
      o += '<rect x="58" y="148" width="84" height="14" rx="7" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.6"/>';
      if (st >= 2) o += flag(128, 72);
      if (st === 3) o += crown(100, 52, 0.82);
    } else if (v === 'taxi') {
      o += '<rect x="34" y="104" width="132" height="60" rx="24" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.4"/>';
      o += '<path d="M58 108 C58 78 74 60 100 60 C126 60 142 78 142 108 Z" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.4"/>';
      o += '<path d="M66 104 C66 82 80 70 100 70 C120 70 134 82 134 104 Z" fill="#CDEBFF" stroke="#6A93C4" stroke-width="2.5"/>';
      o += eye(86, 88, 7, 8.4) + eye(114, 88, 7, 8.4);
      // 체크무늬 띠
      for (var i = 0; i < 8; i++) {
        o += '<rect x="' + (54 + i * 12) + '" y="112" width="12" height="12" fill="' + (i % 2 === 0 ? '#FFF6C9' : '#178C5B') + '"/>';
      }
      o += '<path d="M91 134 q9 9 18 0" fill="none" stroke="' + OUT + '" stroke-width="2.8" stroke-linecap="round"/>';
      o += cheeks(62, 138, 130, 7, 4.4);
      o += '<circle cx="46" cy="144" r="7" fill="#FFF3A6" stroke="#D9A400" stroke-width="2.2"/><circle cx="154" cy="144" r="7" fill="#FFF3A6" stroke="#D9A400" stroke-width="2.2"/>';
      o += carWheel(54, 164, 18, c2) + carWheel(146, 164, 18, c2);
      o += '<rect x="58" y="148" width="84" height="14" rx="7" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.6"/>';
      // 택시 표지판
      o += '<rect x="78" y="36" width="44" height="24" rx="8" fill="#FFE36E" stroke="#C98A00" stroke-width="2.5"/>' +
        '<text x="100" y="53" text-anchor="middle" font-size="13" font-weight="900" font-family="Arial, sans-serif" fill="#6B4E00">TAXI</text>';
      if (st >= 2) o += '<rect x="24" y="98" width="14" height="12" rx="5" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.5"/><rect x="162" y="98" width="14" height="12" rx="5" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.5"/>';
      if (st === 3) o += crown(100, 22, 0.8);
    } else if (v === 'sport') {
      if (st >= 2) o += '<rect x="34" y="74" width="132" height="10" rx="5" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="3"/><rect x="52" y="80" width="8" height="14" fill="' + c3 + '"/><rect x="140" y="80" width="8" height="14" fill="' + c3 + '"/>';
      o += '<rect x="26" y="106" width="148" height="58" rx="24" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.4"/>';
      o += '<path d="M50 110 C50 88 68 74 100 74 C132 74 150 88 150 110 Z" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.4"/>';
      o += '<path d="M60 106 C60 88 78 80 100 80 C122 80 140 88 140 106 Z" fill="#CDEBFF" stroke="#6A93C4" stroke-width="2.5"/>';
      o += eye(86, 94, 7, 8) + eye(114, 94, 7, 8);
      o += '<path d="M91 126 q9 9 18 0" fill="none" stroke="' + OUT + '" stroke-width="2.8" stroke-linecap="round"/>';
      o += cheeks(62, 138, 124, 7, 4.2);
      o += bolt(48, 136, 0.82, '#FFE24A', 0) + mirror(bolt(48, 136, 0.82, '#FFE24A', 0));
      o += '<circle cx="38" cy="144" r="7" fill="#FFF3A6" stroke="#D9A400" stroke-width="2.2"/><circle cx="162" cy="144" r="7" fill="#FFF3A6" stroke="#D9A400" stroke-width="2.2"/>';
      o += carWheel(54, 164, 18, c2) + carWheel(146, 164, 18, c2);
      o += '<rect x="58" y="148" width="84" height="14" rx="7" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.6"/>';
      if (st === 3) {
        o += crown(100, 56, 0.82);
        o += '<path d="M12 112 h14 M174 130 h14" stroke="#FFE24A" stroke-width="4" stroke-linecap="round"/>';
      }
    } else if (v === 'dump') {
      o += '<path d="M24 68 L176 68 L158 30 L42 30 Z" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="3.4" stroke-linejoin="round"/>';
      o += '<path d="M44 42 q16 -18 34 -6 q14 -16 32 -4 q20 -10 34 10 L146 48 L46 48 Z" fill="#FFD66B" stroke="#D9A400" stroke-width="2.5" stroke-linejoin="round"/>';
      o += '<circle cx="72" cy="42" r="4.5" fill="#E0A83C"/><circle cx="112" cy="38" r="5" fill="#E0A83C"/><circle cx="132" cy="44" r="3.5" fill="#E0A83C"/>';
      o += '<path d="M34 60 h132" stroke="#fff" stroke-opacity=".3" stroke-width="4" stroke-dasharray="10 10"/>';
      o += '<rect x="34" y="104" width="132" height="60" rx="24" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.4"/>';
      o += '<path d="M60 108 C60 80 76 62 100 62 C124 62 140 80 140 108 Z" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.4"/>';
      o += '<path d="M68 104 C68 84 82 72 100 72 C118 72 132 84 132 104 Z" fill="#CDEBFF" stroke="#6A93C4" stroke-width="2.5"/>';
      o += eye(86, 89, 7, 8.2) + eye(114, 89, 7, 8.2);
      o += '<path d="M91 126 q9 9 18 0" fill="none" stroke="' + OUT + '" stroke-width="2.8" stroke-linecap="round"/>';
      o += cheeks(62, 138, 124, 7, 4.4);
      o += '<circle cx="46" cy="144" r="7" fill="#FFF3A6" stroke="#D9A400" stroke-width="2.2"/><circle cx="154" cy="144" r="7" fill="#FFF3A6" stroke="#D9A400" stroke-width="2.2"/>';
      o += carWheel(54, 164, 18, c2) + carWheel(146, 164, 18, c2);
      o += '<rect x="58" y="148" width="84" height="14" rx="7" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.6"/>';
      if (st >= 2) o += '<path d="M164 38 V12" stroke="' + OUT + '" stroke-width="3" stroke-linecap="round"/><path d="M164 12 L186 18 L164 26 Z" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.5" stroke-linejoin="round"/>';
      if (st === 3) o += crown(100, 18, 0.8);
    } else { // fire
      if (st >= 2) {
        o += '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M58 58 H142 M58 46 H142 M70 46 V58 M84 46 V58 M98 46 V58 M112 46 V58 M126 46 V58" stroke="' + OUT + '" stroke-width="8"/><path d="M58 58 H142 M58 46 H142 M70 46 V58 M84 46 V58 M98 46 V58 M112 46 V58 M126 46 V58" stroke="#DCE7F2" stroke-width="4.5"/></g>';
      }
      o += '<rect x="34" y="102" width="132" height="62" rx="24" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.4"/>';
      o += '<path d="M58 104 C58 76 74 58 100 58 C126 58 142 76 142 104 Z" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.4"/>';
      o += '<path d="M66 100 C66 80 80 68 100 68 C120 68 134 80 134 100 Z" fill="#CDEBFF" stroke="#6A93C4" stroke-width="2.5"/>';
      o += eye(86, 86, 7, 8.2) + eye(114, 86, 7, 8.2);
      o += '<path d="M40 116 H160" stroke="#FFD34E" stroke-width="7"/>';
      o += '<path d="M91 130 q9 9 18 0" fill="none" stroke="' + OUT + '" stroke-width="2.8" stroke-linecap="round"/>';
      o += cheeks(62, 138, 128, 7, 4.4);
      o += '<circle cx="46" cy="144" r="7" fill="#FFF3A6" stroke="#D9A400" stroke-width="2.2"/><circle cx="154" cy="144" r="7" fill="#FFF3A6" stroke="#D9A400" stroke-width="2.2"/>';
      o += carWheel(54, 164, 18, c2) + carWheel(146, 164, 18, c2);
      o += '<rect x="58" y="148" width="84" height="14" rx="7" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.6"/>';
      // 사이렌
      o += '<rect x="83" y="36" width="34" height="22" rx="10" fill="#FF5347" stroke="' + OUT + '" stroke-width="2.8"/>' +
        '<rect x="86" y="40" width="13" height="14" rx="6" fill="#4D96FF"/><rect x="101" y="40" width="12" height="14" rx="6" fill="#FF8A80"/>';
      if (st === 3) o += crown(100, 18, 0.78);
    }
    return o;
  }

  /* ══════════════ 🚀 우주 ══════════════ */
  function drawStar(p, st) {
    var c1 = p.c1, c2 = p.c2, o = '';
    var d = starPath(100, 106, 60, 29, 5);
    if (st >= 2) o += sparkle(34, 62, 10, '#FFE066', .95, 'tw') + sparkle(166, 78, 8, '#FFF6C2', .9, 'tw d2') + sparkle(158, 148, 6, '#FFE066', .9, 'tw d3');
    o += roundShape(d, c1, 7, 3.2, OUT);
    o += '<path d="' + starPath(100, 106, 42, 21, 5) + '" fill="' + c2 + '" opacity=".45"/>';
    o += eye(82, 102, 7.5, 9.5) + eye(118, 102, 7.5, 9.5);
    o += '<path d="M94 119 q6 -2 12 0 l-1 7 q-1 4 -5 4 q-4 0 -5 -4 Z" fill="#FF7C90" stroke="#E25A70" stroke-width="1.5" stroke-linejoin="round"/>';
    o += '<path d="M92 116 q8 9 16 0" fill="none" stroke="' + OUT + '" stroke-width="2.8" stroke-linecap="round"/>';
    o += cheeks(68, 132, 114, 7, 4.6);
    if (st === 2) o += scarf(100, 135, '#FF8A5C', 0.85);
    if (st === 3) o += crown(100, 34, 0.84);
    return o;
  }

  function drawMoon(p, st) {
    var c1 = p.c1, c2 = p.c2, o = '';
    var id = 'moon' + (++uid);
    o += '<defs><mask id="' + id + '"><rect x="0" y="0" width="200" height="200" fill="#fff"/><circle cx="138" cy="98" r="46" fill="#000"/></mask>' +
      '<radialGradient id="' + id + 'g" cx="35%" cy="35%" r="75%"><stop offset="0%" stop-color="' + c2 + '"/><stop offset="70%" stop-color="' + c1 + '"/><stop offset="100%" stop-color="#FFD86B"/></radialGradient></defs>';
    o += '<circle cx="88" cy="100" r="66" fill="' + c1 + '" opacity=".2"/>';
    o += '<g mask="url(#' + id + ')"><circle cx="100" cy="100" r="61" fill="' + OUT + '"/><circle cx="100" cy="100" r="57.5" fill="url(#' + id + 'g)"/></g>';
    o += '<circle cx="64" cy="134" r="5" fill="#E9C96B" opacity=".7"/><circle cx="74" cy="72" r="4" fill="#E9C96B" opacity=".7"/><circle cx="54" cy="114" r="3" fill="#E9C96B" opacity=".6"/>';
    o += eye(58, 96, 5.6, 7.4) + eye(80, 96, 5.6, 7.4);
    o += '<path d="M63 109 q6 6 12 0" fill="none" stroke="' + OUT + '" stroke-width="2.5" stroke-linecap="round"/>';
    o += cheeks(49, 87, 107, 4.6, 3.1);
    o += sparkle(146, 62, 9, '#FFE066', .95, 'tw') + sparkle(158, 128, 6, '#FFF6C2', .9, 'tw d2') + sparkle(122, 154, 5, '#FFE066', .85, 'tw d3');
    if (st === 2) {
      o += '<path d="M42 78 Q48 34 88 38 Q72 52 70 74 Z" fill="#7C6CF6" stroke="' + OUT + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<circle cx="90" cy="37" r="8" fill="#FFF6C2" stroke="' + OUT + '" stroke-width="2.5"/>';
    }
    if (st === 3) o += crown(84, 32, 0.8);
    return o;
  }

  function drawRocket(p, st) {
    var c1 = p.c1, c2 = p.c2, c3 = p.c3, o = '';
    o += '<g class="flame"><path d="M78 146 C76 162 88 170 100 186 C112 170 124 162 122 146 Z" fill="#FF9A3C" stroke="#E0680F" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M88 148 C89 158 94 164 100 174 C106 164 111 158 112 148 Z" fill="#FFE66D"/></g>';
    var fin = '<path d="M66 110 C46 120 36 144 36 168 C50 160 60 152 68 150 Z" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.2" stroke-linejoin="round"/>';
    o += fin + mirror(fin);
    o += '<path d="M100 26 C128 42 136 78 136 108 L136 146 L64 146 L64 108 C64 78 72 42 100 26 Z" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="3.4" stroke-linejoin="round"/>';
    o += '<path d="M100 26 C114 36 122 52 125 66 L75 66 C78 52 86 36 100 26 Z" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.2" stroke-linejoin="round"/>';
    o += '<rect x="66" y="130" width="68" height="16" rx="6" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="2.6"/>';
    o += '<circle cx="100" cy="98" r="26" fill="#CDEBFF" stroke="#6A93C4" stroke-width="3.2"/><path d="M84 88 q5 -8 14 -8" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".9"/>';
    o += eye(90, 97, 5.8, 7.5) + eye(110, 97, 5.8, 7.5);
    o += '<path d="M94 107 q6 6 12 0" fill="none" stroke="' + OUT + '" stroke-width="2.4" stroke-linecap="round"/>';
    o += cheeks(80, 120, 106, 5, 3.2);
    o += '<circle cx="74" cy="84" r="3" fill="' + c3 + '"/><circle cx="126" cy="84" r="3" fill="' + c3 + '"/>';
    if (st === 2) {
      o += '<path d="M132 78 L142 56" stroke="' + OUT + '" stroke-width="3" stroke-linecap="round"/><path d="M142 56 L162 62 L142 70 Z" fill="#FFD447" stroke="' + OUT + '" stroke-width="2.4" stroke-linejoin="round"/>';
      o += sparkle(72, 118, 6, '#FFE066');
    }
    if (st === 3) o += crown(100, 19, 0.72);
    return o;
  }

  function drawAlien(p, st) {
    var c1 = p.c1, c2 = p.c2, c3 = p.c3, o = '';
    o += '<path d="M86 62 Q70 40 60 24" fill="none" stroke="' + OUT + '" stroke-width="3.5" stroke-linecap="round"/><circle cx="59" cy="22" r="8" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.8"/><circle cx="56" cy="19" r="2.5" fill="#fff"/>';
    o += '<path d="M114 62 Q130 40 140 24" fill="none" stroke="' + OUT + '" stroke-width="3.5" stroke-linecap="round"/><circle cx="141" cy="22" r="8" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.8"/><circle cx="138" cy="19" r="2.5" fill="#fff"/>';
    if (st === 2) o += '<path d="M100 56 V32" stroke="' + OUT + '" stroke-width="3.5" stroke-linecap="round"/><circle cx="100" cy="28" r="6" fill="#FFD447" stroke="' + OUT + '" stroke-width="2.5"/>';
    var arm = '<path d="M52 128 q-16 6 -10 18" stroke="' + OUT + '" stroke-width="14" stroke-linecap="round" fill="none"/><path d="M52 128 q-16 6 -10 18" stroke="' + c1 + '" stroke-width="9" stroke-linecap="round" fill="none"/>';
    o += arm + mirror(arm);
    o += '<ellipse cx="80" cy="176" rx="16" ry="9" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="3"/><ellipse cx="120" cy="176" rx="16" ry="9" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="3"/>';
    o += '<path d="M100 54 C136 54 156 82 156 116 C156 152 130 172 100 172 C70 172 44 152 44 116 C44 82 64 54 100 54 Z" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.4"/>';
    o += '<ellipse cx="100" cy="152" rx="30" ry="17" fill="' + c2 + '" opacity=".8"/>';
    o += '<circle cx="78" cy="72" r="6" fill="' + c3 + '" opacity=".5"/><circle cx="100" cy="64" r="4.5" fill="' + c3 + '" opacity=".5"/><circle cx="122" cy="72" r="6" fill="' + c3 + '" opacity=".5"/>';
    o += '<ellipse cx="82" cy="108" rx="11" ry="14" fill="' + OUT + '"/><circle cx="78" cy="102" r="4.2" fill="#fff"/><circle cx="85" cy="113" r="2" fill="#fff" opacity=".85"/>';
    o += '<ellipse cx="118" cy="108" rx="11" ry="14" fill="' + OUT + '"/><circle cx="114" cy="102" r="4.2" fill="#fff"/><circle cx="121" cy="113" r="2" fill="#fff" opacity=".85"/>';
    o += '<path d="M91 130 q9 9 18 0" fill="none" stroke="' + OUT + '" stroke-width="2.8" stroke-linecap="round"/>';
    o += cheeks(64, 136, 124, 7, 4.4);
    o += sparkle(100, 153, 8, c2);
    if (st === 3) o += crown(100, 36, 0.82);
    return o;
  }

  function drawAstro(p, st) {
    var c1 = '#F2F7FF', c2 = '#FF8B5E', c3 = '#5A7FD6', o = '';
    o += '<rect x="50" y="110" width="100" height="54" rx="18" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="3.2"/>';
    var arm = '<rect x="36" y="124" width="32" height="18" rx="9" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3"/><circle cx="38" cy="133" r="9" fill="#FFD447" stroke="' + OUT + '" stroke-width="2.5"/>';
    o += arm + mirror(arm);
    o += '<rect x="72" y="160" width="24" height="18" rx="8" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3"/><rect x="104" y="160" width="24" height="18" rx="8" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3"/>';
    o += '<rect x="68" y="170" width="32" height="10" rx="5" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="2.5"/><rect x="100" y="170" width="32" height="10" rx="5" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="2.5"/>';
    o += '<rect x="64" y="118" width="72" height="50" rx="22" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.4"/>';
    o += '<rect x="84" y="132" width="32" height="22" rx="7" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.5"/><circle cx="93" cy="140" r="2.6" fill="#FFF6C2"/><circle cx="107" cy="140" r="2.6" fill="#7FE3D2"/><rect x="91" y="146" width="18" height="4" rx="2" fill="#FFF6C2" opacity=".9"/>';
    o += '<circle cx="100" cy="84" r="46" fill="#E8F2FF" stroke="' + OUT + '" stroke-width="3.4"/>';
    o += '<circle cx="100" cy="86" r="36" fill="#C5E6FF" stroke="#6A93C4" stroke-width="2.5"/>';
    o += '<path d="M74 70 q8 -14 24 -16" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".9"/>';
    o += eye(86, 86, 6.8, 8.6) + eye(114, 86, 6.8, 8.6);
    o += '<path d="M93 98 q7 7 14 0" fill="none" stroke="' + OUT + '" stroke-width="2.5" stroke-linecap="round"/>';
    o += cheeks(72, 128, 98, 5.5, 3.4);
    o += '<path d="M66 114 Q100 130 134 114" fill="none" stroke="#BFD8FF" stroke-width="7" stroke-linecap="round"/>';
    if (st === 2) o += '<path d="M132 54 L142 36" stroke="' + OUT + '" stroke-width="3" stroke-linecap="round"/><circle cx="143" cy="34" r="6" fill="#FF5A6E" stroke="' + OUT + '" stroke-width="2.5"/>';
    if (st === 3) o += crown(100, 28, 0.82);
    return o;
  }

  /* ══════════════ 🤖 로봇 ══════════════ */
  function drawRobot(p, st) {
    var v = p.art.variant, c1 = p.c1, c2 = p.c2, c3 = p.c3, o = '';
    if (v === 'round') {
      o += '<path d="M100 48 V30" stroke="' + OUT + '" stroke-width="3.5" stroke-linecap="round"/><circle cx="100" cy="25" r="8" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.8"/>';
      o += '<circle cx="51" cy="82" r="9" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="3"/><circle cx="149" cy="82" r="9" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="3"/>';
      o += '<rect x="54" y="46" width="92" height="68" rx="28" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.4"/>';
      o += '<rect x="68" y="62" width="64" height="42" rx="16" fill="#22304D"/>';
      o += '<circle cx="85" cy="80" r="6.5" fill="#7FF5FF"/><circle cx="83" cy="78" r="2" fill="#fff"/><circle cx="115" cy="80" r="6.5" fill="#7FF5FF"/><circle cx="113" cy="78" r="2" fill="#fff"/>';
      o += '<path d="M92 92 q8 6 16 0" fill="none" stroke="#7FF5FF" stroke-width="3" stroke-linecap="round"/>';
      o += '<rect x="66" y="118" width="68" height="46" rx="18" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="3.2"/>';
      o += sparkle(100, 140, 9, c1) + '<circle cx="66" cy="126" r="4" fill="' + c3 + '"/><circle cx="134" cy="126" r="4" fill="' + c3 + '"/>';
      o += '<circle cx="50" cy="140" r="11" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3"/><circle cx="150" cy="140" r="11" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3"/>';
      o += '<rect x="72" y="160" width="24" height="14" rx="7" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="2.8"/><rect x="104" y="160" width="24" height="14" rx="7" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="2.8"/>';
      if (st >= 2) o += '<circle cx="88" cy="152" r="3" fill="' + c3 + '"/><circle cx="100" cy="152" r="3" fill="#FF6B6B"/><circle cx="112" cy="152" r="3" fill="' + c3 + '"/>';
      if (st === 3) {
        o += '<path d="M78 174 l7 13 l7 -13 Z" fill="#FFD447" stroke="#E09B00" stroke-width="2" stroke-linejoin="round"/><path d="M108 174 l7 13 l7 -13 Z" fill="#FFD447" stroke="#E09B00" stroke-width="2" stroke-linejoin="round"/>';
        o += crown(100, 34, 0.82);
      }
    } else if (v === 'boxy') {
      o += '<path d="M100 46 V28" stroke="' + OUT + '" stroke-width="3.5" stroke-linecap="round"/><circle cx="100" cy="25" r="7" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.8"/>';
      o += '<rect x="42" y="122" width="24" height="14" rx="7" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3"/><rect x="134" y="122" width="24" height="14" rx="7" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3"/>';
      o += '<rect x="52" y="48" width="96" height="64" rx="14" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.4"/>';
      o += '<rect x="62" y="62" width="76" height="34" rx="10" fill="#22304D"/>';
      o += '<rect x="77" y="71" width="15" height="15" rx="5" fill="#7FF5FF"/><rect x="108" y="71" width="15" height="15" rx="5" fill="#7FF5FF"/><circle cx="81" cy="75" r="2.4" fill="#fff"/><circle cx="112" cy="75" r="2.4" fill="#fff"/>';
      o += '<path d="M94 89 q6 5 12 0" fill="none" stroke="#7FF5FF" stroke-width="2.6" stroke-linecap="round"/>';
      o += '<rect x="62" y="114" width="76" height="50" rx="12" fill="' + mix(c2, '#ffffff', .45) + '" stroke="' + OUT + '" stroke-width="3.2"/>';
      o += bolt(100, 138, 1.05, '#3A6BD6');
      o += '<rect x="70" y="160" width="24" height="14" rx="4" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="2.8"/><rect x="106" y="160" width="24" height="14" rx="4" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="2.8"/>';
      o += '<circle cx="52" cy="82" r="6" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.5"/><circle cx="148" cy="82" r="6" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.5"/>';
      if (st >= 2) o += '<rect x="34" y="116" width="24" height="20" rx="6" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="3"/><rect x="142" y="116" width="24" height="20" rx="6" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="3"/>';
      if (st === 3) o += crown(100, 36, 0.82);
    } else if (v === 'repair') {
      o += '<path d="M100 48 V30" stroke="' + OUT + '" stroke-width="3.5" stroke-linecap="round"/><circle cx="100" cy="26" r="7" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="2.8"/>';
      o += '<rect x="56" y="48" width="88" height="64" rx="22" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.4"/>';
      o += '<path d="M56 78 H68 M132 78 H144" stroke="#7A3E00" stroke-width="6"/><path d="M98 78 H102" stroke="#7A3E00" stroke-width="6"/>';
      o += '<circle cx="82" cy="78" r="16" fill="#DFF8FF" stroke="#7A3E00" stroke-width="4"/><circle cx="118" cy="78" r="16" fill="#DFF8FF" stroke="#7A3E00" stroke-width="4"/>';
      o += eye(82, 78, 5.6, 7.2) + eye(118, 78, 5.6, 7.2);
      o += '<path d="M91 102 q9 8 18 0" fill="none" stroke="' + OUT + '" stroke-width="2.8" stroke-linecap="round"/>';
      o += cheeks(68, 132, 100, 6, 3.8);
      o += '<rect x="64" y="112" width="72" height="50" rx="16" fill="' + mix(c2, '#ffffff', .3) + '" stroke="' + OUT + '" stroke-width="3.2"/>';
      o += '<rect x="64" y="142" width="72" height="11" fill="#8A5A2B" stroke="' + OUT + '" stroke-width="2.5"/><rect x="93" y="139" width="14" height="16" rx="3" fill="#FFD447" stroke="' + OUT + '" stroke-width="2.2"/>';
      o += '<rect x="40" y="122" width="28" height="14" rx="7" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3"/><circle cx="42" cy="129" r="8" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="2.8"/>';
      o += '<g transform="translate(153 122) rotate(24)"><path d="M-12 -8 L-12 -22 L-4 -22 L-4 -16 L4 -16 L4 -22 L12 -22 L12 -8 L4 -8 L4 22 L-4 22 L-4 -8 Z" fill="#DCE7F2" stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round"/></g>';
      o += '<rect x="74" y="160" width="24" height="14" rx="6" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="2.8"/><rect x="102" y="160" width="24" height="14" rx="6" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="2.8"/>';
      if (st >= 2) o += '<circle cx="142" cy="56" r="9" fill="#FFD447" stroke="' + OUT + '" stroke-width="2.5"/><circle cx="142" cy="56" r="3.2" fill="' + OUT + '"/><rect x="132" y="144" width="8" height="18" rx="3" fill="#5B8DEF" stroke="' + OUT + '" stroke-width="2"/>';
      if (st === 3) o += crown(100, 36, 0.82);
    } else if (v === 'tank') {
      o += '<path d="M122 48 L132 28" stroke="' + OUT + '" stroke-width="3.5" stroke-linecap="round"/><circle cx="134" cy="25" r="6.5" fill="#FF6B6B" stroke="' + OUT + '" stroke-width="2.5"/>';
      o += '<rect x="80" y="46" width="40" height="26" rx="10" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="3.2"/>';
      o += '<rect x="20" y="102" width="22" height="18" rx="9" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3"/><rect x="158" y="102" width="22" height="18" rx="9" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3"/>';
      o += '<rect x="36" y="68" width="128" height="86" rx="28" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.4"/>';
      o += '<circle cx="52" cy="82" r="4" fill="' + c3 + '"/><circle cx="148" cy="82" r="4" fill="' + c3 + '"/><circle cx="52" cy="142" r="4" fill="' + c3 + '"/><circle cx="148" cy="142" r="4" fill="' + c3 + '"/>';
      o += '<path d="M62 86 q16 -6 30 2" fill="none" stroke="' + OUT + '" stroke-width="5" stroke-linecap="round"/><path d="M138 86 q-16 -6 -30 2" fill="none" stroke="' + OUT + '" stroke-width="5" stroke-linecap="round"/>';
      o += eye(78, 104, 8.5, 10.5) + eye(122, 104, 8.5, 10.5);
      o += '<path d="M88 124 q12 10 24 0" fill="none" stroke="' + OUT + '" stroke-width="3" stroke-linecap="round"/>';
      o += cheeks(58, 142, 120, 7, 4.4);
      o += '<rect x="24" y="146" width="64" height="30" rx="14" fill="#3B4A38" stroke="' + OUT + '" stroke-width="3.2"/><rect x="112" y="146" width="64" height="30" rx="14" fill="#3B4A38" stroke="' + OUT + '" stroke-width="3.2"/>';
      o += '<circle cx="40" cy="161" r="6.5" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2"/><circle cx="58" cy="161" r="6.5" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2"/><circle cx="76" cy="161" r="6.5" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2"/>';
      o += '<circle cx="128" cy="161" r="6.5" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2"/><circle cx="146" cy="161" r="6.5" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2"/><circle cx="164" cy="161" r="6.5" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2"/>';
      if (st >= 2) o += '<rect x="152" y="70" width="12" height="22" rx="5" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="2.6"/><circle cx="166" cy="64" r="7" fill="#fff" opacity=".75"/><circle cx="174" cy="52" r="5" fill="#fff" opacity=".6"/>';
      if (st === 3) o += crown(96, 36, 0.8);
    } else { // hero
      o += '<path d="M82 56 L100 36 L118 56 L100 50 Z" fill="' + c2 + '" stroke="#C98A00" stroke-width="2.5" stroke-linejoin="round"/>';
      o += '<path d="M56 70 L40 58 L44 84 Z" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.5" stroke-linejoin="round"/>' + mirror('<path d="M56 70 L40 58 L44 84 Z" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.5" stroke-linejoin="round"/>');
      o += '<circle cx="46" cy="124" r="17" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="3.2"/><circle cx="154" cy="124" r="17" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="3.2"/>';
      o += '<rect x="38" y="136" width="18" height="14" rx="7" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="2.8"/><rect x="144" y="136" width="18" height="14" rx="7" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="2.8"/>';
      o += '<rect x="58" y="48" width="84" height="62" rx="20" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.4"/>';
      o += '<rect x="70" y="66" width="60" height="34" rx="14" fill="#FFF6E6" stroke="' + OUT + '" stroke-width="2.5"/>';
      o += eye(86, 82, 6.6, 8.4) + eye(114, 82, 6.6, 8.4);
      o += '<path d="M93 92 q7 6 14 0" fill="none" stroke="' + OUT + '" stroke-width="2.5" stroke-linecap="round"/>';
      o += '<rect x="62" y="112" width="76" height="50" rx="14" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.4"/>';
      o += '<circle cx="100" cy="136" r="15" fill="' + c2 + '" stroke="#C98A00" stroke-width="2.5"/>' + sparkle(100, 136, 9, '#fff');
      o += '<rect x="72" y="160" width="24" height="16" rx="6" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="3"/><rect x="104" y="160" width="24" height="16" rx="6" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="3"/>';
      o += '<rect x="72" y="156" width="24" height="8" rx="4" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.4"/><rect x="104" y="156" width="24" height="8" rx="4" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.4"/>';
      if (st >= 2) o += sparkle(42, 108, 5, '#FFE066') + sparkle(158, 108, 5, '#FFE066');
      if (st === 3) {
        o += '<path d="M80 176 l6 10 l6 -10 Z" fill="#FFD447" stroke="#E09B00" stroke-width="2" stroke-linejoin="round"/><path d="M108 176 l6 10 l6 -10 Z" fill="#FFD447" stroke="#E09B00" stroke-width="2" stroke-linejoin="round"/>';
        o += crown(100, 26, 0.82);
      }
    }
    return o;
  }

  /* ══════════════ 🦖 공룡 ══════════════ */
  function drawDino(p, st) {
    var v = p.art.variant, c1 = p.c1, c2 = p.c2, c3 = p.c3, o = '';
    if (v === 'trex') {
      o += '<path d="M134 150 C158 152 172 140 178 122" fill="none" stroke="' + OUT + '" stroke-width="22" stroke-linecap="round"/><path d="M134 150 C158 152 172 140 178 122" fill="none" stroke="' + c1 + '" stroke-width="15" stroke-linecap="round"/>';
      if (st >= 2) o += '<path d="M62 62 L50 42 L74 54 Z M78 50 L76 28 L94 46 Z M100 46 L106 24 L120 46 Z" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.8" stroke-linejoin="round"/>';
      o += '<ellipse cx="100" cy="146" rx="40" ry="32" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.2"/><ellipse cx="100" cy="152" rx="24" ry="22" fill="' + c2 + '"/>';
      if (st > 1) o += '<ellipse cx="78" cy="176" rx="15" ry="8" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="2.8"/><ellipse cx="122" cy="176" rx="15" ry="8" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="2.8"/>';
      var arm = '<path d="M64 130 q-14 4 -10 16" fill="none" stroke="' + OUT + '" stroke-width="12" stroke-linecap="round"/><path d="M64 130 q-14 4 -10 16" fill="none" stroke="' + c1 + '" stroke-width="7" stroke-linecap="round"/>';
      o += arm + mirror(arm);
      o += '<path d="M100 48 C138 48 150 74 150 98 C150 122 130 134 100 134 C70 134 50 122 50 98 C50 74 62 48 100 48 Z" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.2"/>';
      o += '<path d="M74 68 q10 -12 26 -12" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="5" stroke-linecap="round"/>';
      o += eye(82, 92, 7.5, 9.5) + eye(118, 92, 7.5, 9.5);
      o += cheeks(64, 136, 106, 7, 4.4);
      o += '<circle cx="92" cy="102" r="1.8" fill="' + OUT + '"/><circle cx="108" cy="102" r="1.8" fill="' + OUT + '"/>';
      o += '<path d="M76 110 Q100 126 124 110" fill="none" stroke="' + OUT + '" stroke-width="3" stroke-linecap="round"/>';
      if (st === 3) o += '<path d="M84 113 l4 8 l4 -6 Z M112 113 l4 6 l4 -8 Z" fill="#fff" stroke="' + OUT + '" stroke-width="1.5" stroke-linejoin="round"/>';
      if (st === 1) {
        o += '<path d="M52 152 L62 142 L72 154 L84 142 L96 154 L108 142 L120 154 L132 142 L142 154 L148 150 C144 176 124 188 100 188 C76 188 56 176 52 152 Z" fill="#FFFBF0" stroke="#D8C7A8" stroke-width="3" stroke-linejoin="round"/>';
        o += '<path d="M72 168 q8 6 16 0 M112 168 q8 6 16 0" stroke="#E6D9C0" stroke-width="3" fill="none" stroke-linecap="round"/>';
      }
      if (st === 2) o += scarf(100, 131, '#FF8A5C', 0.82);
      if (st === 3) o += crown(100, 36, 0.9);
    } else if (v === 'tri') {
      o += '<path d="M100 30 C150 30 174 64 168 98 C162 126 134 140 100 140 C66 140 38 126 32 98 C26 64 50 30 100 30 Z" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="3.2"/>';
      o += '<g fill="' + c2 + '" opacity=".85"><circle cx="100" cy="40" r="7"/><circle cx="136" cy="52" r="7"/><circle cx="158" cy="80" r="7"/><circle cx="152" cy="112" r="6"/><circle cx="64" cy="52" r="7"/><circle cx="42" cy="80" r="7"/><circle cx="48" cy="112" r="6"/></g>';
      o += '<path d="M72 64 L54 30 L90 52 Z" fill="#FFF6E6" stroke="' + OUT + '" stroke-width="3" stroke-linejoin="round"/><path d="M128 64 L146 30 L110 52 Z" fill="#FFF6E6" stroke="' + OUT + '" stroke-width="3" stroke-linejoin="round"/>';
      o += '<ellipse cx="100" cy="154" rx="36" ry="25" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.2"/><ellipse cx="100" cy="158" rx="20" ry="16" fill="' + c2 + '"/>';
      o += '<ellipse cx="80" cy="178" rx="14" ry="8" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="2.8"/><ellipse cx="120" cy="178" rx="14" ry="8" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="2.8"/>';
      o += '<circle cx="100" cy="98" r="42" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.2"/>';
      o += eye(82, 90, 7, 9) + eye(118, 90, 7, 9);
      o += '<path d="M100 112 L94 86 L106 86 Z" fill="#FFF6E6" stroke="' + OUT + '" stroke-width="2.8" stroke-linejoin="round"/>';
      o += '<path d="M86 116 Q100 130 114 116 Q100 122 86 116 Z" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.4" stroke-linejoin="round"/>';
      o += cheeks(62, 138, 102, 7, 4.4);
      if (st === 2) o += scarf(100, 133, '#FF8A5C', 0.82);
      if (st === 3) o += crown(100, 24, 0.85);
    } else if (v === 'brachio') {
      o += '<path d="M138 152 C162 150 174 136 176 118" fill="none" stroke="' + OUT + '" stroke-width="20" stroke-linecap="round"/><path d="M138 152 C162 150 174 136 176 118" fill="none" stroke="' + c1 + '" stroke-width="13" stroke-linecap="round"/>';
      o += '<ellipse cx="100" cy="150" rx="40" ry="28" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.2"/><ellipse cx="100" cy="156" rx="24" ry="18" fill="' + c2 + '"/>';
      o += '<ellipse cx="80" cy="177" rx="15" ry="8" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="2.8"/><ellipse cx="122" cy="177" rx="15" ry="8" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="2.8"/>';
      o += '<path d="M84 148 C76 116 80 86 96 68" fill="none" stroke="' + OUT + '" stroke-width="32" stroke-linecap="round"/><path d="M84 148 C76 116 80 86 96 68" fill="none" stroke="' + c1 + '" stroke-width="25" stroke-linecap="round"/>';
      o += '<circle cx="80" cy="118" r="4.5" fill="' + c3 + '" opacity=".5"/><circle cx="86" cy="96" r="4" fill="' + c3 + '" opacity=".5"/><circle cx="82" cy="136" r="5" fill="' + c3 + '" opacity=".5"/>';
      o += '<ellipse cx="100" cy="58" rx="30" ry="28" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.2"/>';
      o += eye(88, 55, 5.8, 7.6) + eye(112, 55, 5.8, 7.6);
      o += '<path d="M92 68 q8 7 16 0" fill="none" stroke="' + OUT + '" stroke-width="2.6" stroke-linecap="round"/>';
      o += cheeks(74, 126, 65, 6, 3.8);
      o += '<circle cx="122" cy="142" r="5" fill="' + c3 + '" opacity=".45"/><circle cx="136" cy="152" r="4" fill="' + c3 + '" opacity=".45"/>';
      if (st === 2) o += '<path d="M116 70 q16 -8 24 2 q-14 8 -24 -2 Z" fill="#7ED957" stroke="#3A8F2A" stroke-width="2" stroke-linejoin="round"/>';
      if (st === 3) o += crown(100, 18, 0.76);
    } else if (v === 'ptero') {
      var wing = '<path d="M82 112 C54 98 30 72 16 36 C44 46 68 62 86 86 Z" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="3.2" stroke-linejoin="round"/><path d="M82 104 C58 88 42 68 32 50" fill="none" stroke="' + c3 + '" stroke-width="2.5" opacity=".6"/><path d="M82 112 L52 90" stroke="' + c3 + '" stroke-width="2.5" opacity=".5"/>';
      o += wing + mirror(wing);
      o += '<path d="M114 56 L144 24 L134 62 Z" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="3" stroke-linejoin="round"/>';
      o += '<path d="M84 150 l-8 14 M84 150 l-2 15 M84 150 l6 13" stroke="#F59E0B" stroke-width="4.5" stroke-linecap="round" fill="none"/><path d="M116 150 l-6 13 M116 150 l2 15 M116 150 l8 14" stroke="#F59E0B" stroke-width="4.5" stroke-linecap="round" fill="none"/>';
      o += '<ellipse cx="100" cy="120" rx="31" ry="38" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.2"/><ellipse cx="100" cy="130" rx="18" ry="22" fill="' + c2 + '"/>';
      o += '<circle cx="100" cy="78" r="31" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.2"/>';
      o += eye(84, 74, 6.6, 8.4) + eye(116, 74, 6.6, 8.4);
      o += '<path d="M88 86 L112 86 L100 104 Z" fill="#FFB23E" stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round"/>';
      o += cheeks(68, 132, 88, 6, 3.8);
      if (st === 2) o += scarf(100, 110, '#FF8A5C', 0.8);
      if (st === 3) o += crown(100, 36, 0.82);
    } else { // stego
      o += '<g fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.8" stroke-linejoin="round"><path d="M46 116 L58 78 L76 106 Z"/><path d="M68 100 L86 58 L104 94 Z"/><path d="M98 94 L118 54 L136 96 Z"/><path d="M128 104 L148 72 L158 114 Z"/></g>';
      o += '<path d="M142 138 C164 136 178 124 182 106" fill="none" stroke="' + OUT + '" stroke-width="20" stroke-linecap="round"/><path d="M142 138 C164 136 178 124 182 106" fill="none" stroke="' + c1 + '" stroke-width="13" stroke-linecap="round"/>';
      o += '<path d="M170 122 L182 108 L174 132 Z" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.5" stroke-linejoin="round"/>';
      o += '<ellipse cx="100" cy="122" rx="46" ry="44" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.2"/>';
      o += '<circle cx="70" cy="102" r="5" fill="' + c3 + '" opacity=".4"/><circle cx="132" cy="108" r="5" fill="' + c3 + '" opacity=".4"/>';
      o += '<ellipse cx="78" cy="172" rx="15" ry="9" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="2.8"/><ellipse cx="122" cy="172" rx="15" ry="9" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="2.8"/>';
      o += '<circle cx="100" cy="124" r="32" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.2"/>';
      o += eye(86, 121, 6.6, 8.4) + eye(114, 121, 6.6, 8.4);
      o += '<path d="M91 135 q9 7 18 0" fill="none" stroke="' + OUT + '" stroke-width="2.6" stroke-linecap="round"/>';
      o += cheeks(70, 130, 133, 6, 3.8);
      if (st === 2) o += '<path d="M100 96 q4 -14 14 -12 q-2 12 -14 12 Z" fill="#7ED957" stroke="#3A8F2A" stroke-width="2" stroke-linejoin="round"/>';
      if (st === 3) o += crown(100, 70, 0.76);
    }
    return o;
  }

  /* ══════════════ ✂️ 만들기 ══════════════ */
  function drawCraft(p, st) {
    var t = p.art.type, c1 = p.c1, c2 = p.c2, c3 = p.c3, o = '';
    var studs = function (x, y, w, c) {
      return '<rect x="' + (x + w * 0.16) + '" y="' + (y - 11) + '" width="' + (w * 0.22) + '" height="13" rx="4" fill="' + c + '" stroke="' + OUT + '" stroke-width="2.8"/>' +
        '<rect x="' + (x + w * 0.62) + '" y="' + (y - 11) + '" width="' + (w * 0.22) + '" height="13" rx="4" fill="' + c + '" stroke="' + OUT + '" stroke-width="2.8"/>';
    };
    if (t === 'block') {
      if (st === 1) {
        o += '<rect x="30" y="116" width="24" height="14" rx="7" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3"/><rect x="146" y="116" width="24" height="14" rx="7" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3"/>';
        o += studs(52, 86, 96, c1) + '<rect x="52" y="86" width="96" height="80" rx="12" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.4"/>';
        o += '<rect x="72" y="164" width="24" height="12" rx="6" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="2.8"/><rect x="104" y="164" width="24" height="12" rx="6" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="2.8"/>';
        o += eye(82, 124, 7.5, 9.5) + eye(118, 124, 7.5, 9.5);
        o += '<path d="M91 140 q9 9 18 0" fill="none" stroke="' + OUT + '" stroke-width="2.8" stroke-linecap="round"/>';
        o += cheeks(68, 132, 136, 7, 4.4);
      } else if (st === 2) {
        o += '<rect x="44" y="138" width="112" height="36" rx="12" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="3.2"/>';
        o += '<rect x="26" y="98" width="26" height="14" rx="7" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3"/><rect x="148" y="98" width="26" height="14" rx="7" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3"/>';
        o += studs(58, 80, 84, c1) + '<rect x="58" y="80" width="84" height="60" rx="12" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.4"/>';
        o += eye(83, 104, 7, 8.8) + eye(117, 104, 7, 8.8);
        o += '<path d="M92 118 q8 8 16 0" fill="none" stroke="' + OUT + '" stroke-width="2.8" stroke-linecap="round"/>';
        o += cheeks(70, 130, 114, 6.5, 4);
      } else {
        o += '<rect x="40" y="148" width="120" height="30" rx="12" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="3.2"/>';
        o += '<rect x="52" y="116" width="96" height="34" rx="12" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="3.2"/>';
        o += '<rect x="30" y="86" width="26" height="14" rx="7" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3"/><rect x="144" y="86" width="26" height="14" rx="7" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3"/>';
        o += studs(60, 66, 80, c1) + '<rect x="60" y="66" width="80" height="52" rx="12" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.4"/>';
        o += eye(84, 88, 6.6, 8.2) + eye(116, 88, 6.6, 8.2);
        o += '<path d="M92 101 q8 7 16 0" fill="none" stroke="' + OUT + '" stroke-width="2.6" stroke-linecap="round"/>';
        o += cheeks(72, 128, 98, 6, 3.6);
        o += crown(100, 56, 0.8);
      }
    } else if (t === 'crayon') {
      if (st >= 2) o += '<g fill="none" stroke-linecap="round" stroke-width="6" opacity=".8"><path d="M40 150 q-14 -30 6 -46" stroke="#FF8FB1"/><path d="M160 150 q14 -30 -6 -46" stroke="#FFD36B"/><path d="M28 120 q2 -24 18 -32" stroke="#7FD1FF"/></g>';
      o += '<ellipse cx="84" cy="172" rx="15" ry="9" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="2.8"/><ellipse cx="116" cy="172" rx="15" ry="9" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="2.8"/>';
      var arm = '<path d="M68 126 q-16 2 -14 16" fill="none" stroke="' + OUT + '" stroke-width="12" stroke-linecap="round"/><path d="M68 126 q-16 2 -14 16" fill="none" stroke="' + c1 + '" stroke-width="7" stroke-linecap="round"/>';
      o += arm + mirror(arm);
      o += '<path d="M78 72 L100 22 L122 72 Z" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.4" stroke-linejoin="round"/>';
      o += '<path d="M90 40 L100 22 L110 40 Q100 36 90 40 Z" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="2.5" stroke-linejoin="round"/>';
      o += '<rect x="66" y="70" width="68" height="98" rx="16" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.4"/>';
      o += '<rect x="66" y="88" width="68" height="30" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="3"/>';
      o += '<path d="M68 92 q16 10 32 0 q16 -10 32 0" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>';
      o += sparkle(100, 103, 7, '#FFF6C2');
      o += eye(85, 130, 7, 9) + eye(115, 130, 7, 9);
      o += '<path d="M92 142 q8 8 16 0" fill="none" stroke="' + OUT + '" stroke-width="2.8" stroke-linecap="round"/>';
      o += cheeks(72, 128, 140, 6.5, 4);
      if (st === 3) o += crown(100, 13, 0.72);
    } else if (t === 'scissors') {
      o += '<path d="M92 110 C84 80 72 52 62 26 C82 40 100 72 108 106 Z" fill="#DCE7F2" stroke="' + OUT + '" stroke-width="3.2" stroke-linejoin="round"/><path d="M108 110 C116 80 128 52 138 26 C118 40 100 72 92 106 Z" fill="#EEF5FB" stroke="' + OUT + '" stroke-width="3.2" stroke-linejoin="round"/>';
      var loop = '<ellipse cx="78" cy="152" rx="21" ry="26" fill="none" stroke="' + OUT + '" stroke-width="17"/><ellipse cx="78" cy="152" rx="21" ry="26" fill="none" stroke="' + c1 + '" stroke-width="10"/>';
      o += loop + mirror(loop);
      var arm2 = '<path d="M76 118 q-14 4 -12 16" fill="none" stroke="' + OUT + '" stroke-width="11" stroke-linecap="round"/><path d="M76 118 q-14 4 -12 16" fill="none" stroke="' + c1 + '" stroke-width="6" stroke-linecap="round"/>';
      o += arm2 + mirror(arm2);
      o += '<circle cx="100" cy="110" r="27" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="3.4"/>';
      o += eye(91, 106, 5.5, 7) + eye(109, 106, 5.5, 7);
      o += '<path d="M94 116 q6 6 12 0" fill="none" stroke="' + OUT + '" stroke-width="2.5" stroke-linecap="round"/>';
      o += cheeks(81, 119, 117, 4.5, 3);
      o += '<circle cx="100" cy="89" r="3.6" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="1.5"/>';
      if (st === 2) o += '<g transform="translate(100 84)"><path d="M0 0 L-16 -9 L-16 9 Z M0 0 L16 -9 L16 9 Z" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="2.6" stroke-linejoin="round"/><circle cx="0" cy="0" r="4.5" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2"/></g>';
      if (st === 3) o += crown(100, 18, 0.75);
    } else if (t === 'glue') {
      o += '<ellipse cx="84" cy="172" rx="15" ry="9" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.8"/><ellipse cx="116" cy="172" rx="15" ry="9" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="2.8"/>';
      var arm3 = '<path d="M64 118 q-16 4 -13 18" fill="none" stroke="' + OUT + '" stroke-width="12" stroke-linecap="round"/><path d="M64 118 q-16 4 -13 18" fill="none" stroke="' + c1 + '" stroke-width="7" stroke-linecap="round"/>';
      o += arm3 + mirror(arm3);
      o += '<rect x="64" y="60" width="72" height="108" rx="24" fill="' + c1 + '" stroke="' + OUT + '" stroke-width="3.4"/>';
      o += '<rect x="82" y="34" width="36" height="30" rx="10" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="3.2"/>';
      o += '<path d="M92 36 L100 14 L108 36 Z" fill="' + c2 + '" stroke="' + OUT + '" stroke-width="3" stroke-linejoin="round"/>';
      o += '<path d="M134 74 q14 4 10 20 q-12 -2 -14 -10 Z" fill="#DDF4FF" stroke="#7CC6EA" stroke-width="2.5" stroke-linejoin="round"/>';
      o += eye(86, 96, 6.8, 8.8) + eye(114, 96, 6.8, 8.8);
      o += '<path d="M92 108 q8 8 16 0" fill="none" stroke="' + OUT + '" stroke-width="2.8" stroke-linecap="round"/>';
      o += cheeks(72, 128, 106, 6, 3.8);
      o += '<rect x="76" y="126" width="48" height="30" rx="10" fill="' + c3 + '" stroke="' + OUT + '" stroke-width="2.6"/>';
      o += '<text x="100" y="147" text-anchor="middle" font-size="19" font-weight="900" font-family="Jua, Noto Sans KR, sans-serif" fill="#fff">풀</text>';
      if (st === 2) o += sparkle(50, 84, 8, c3) + sparkle(152, 116, 6, '#FFD447');
      if (st === 3) o += crown(100, 13, 0.68);
    } else { // plane
      if (st >= 2) o += '<g fill="#fff" opacity=".92"><circle cx="46" cy="168" r="12"/><circle cx="62" cy="172" r="16"/><circle cx="82" cy="170" r="10"/><circle cx="154" cy="164" r="11"/><circle cx="140" cy="170" r="15"/><circle cx="124" cy="172" r="9"/></g>';
      o += '<path d="M100 32 L174 152 L100 126 L26 152 Z" fill="' + c1 + '" stroke="' + c3 + '" stroke-width="3.8" stroke-linejoin="round"/>';
      o += '<path d="M100 32 L26 152 L100 126 Z" fill="#E4F1FF" opacity=".95"/>';
      o += '<path d="M100 32 L100 126 M100 126 L70 138 M100 126 L130 138" stroke="' + c3 + '" stroke-width="2.6" opacity=".75" stroke-linejoin="round" fill="none"/>';
      o += '<path d="M42 144 L58 118 M158 144 L142 118" stroke="' + c2 + '" stroke-width="5" stroke-linecap="round"/>';
      o += eye(86, 86, 6.4, 8.2) + eye(114, 86, 6.4, 8.2);
      o += '<path d="M93 98 q7 7 14 0" fill="none" stroke="' + OUT + '" stroke-width="2.6" stroke-linecap="round"/>';
      o += cheeks(74, 126, 96, 5.5, 3.4);
      if (st === 2) o += '<path d="M100 122 V150" stroke="' + c2 + '" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 8"/>';
      if (st === 3) o += crown(100, 20, 0.75);
    }
    return o;
  }

  function drawBody(pet, st) {
    var t = pet.art.type;
    if (t === 'dog') return drawDog(pet, st);
    if (t === 'car') return drawCar(pet, st);
    if (t === 'robot') return drawRobot(pet, st);
    if (t === 'dino') return drawDino(pet, st);
    if (t === 'star') return drawStar(pet, st);
    if (t === 'moon') return drawMoon(pet, st);
    if (t === 'rocket') return drawRocket(pet, st);
    if (t === 'alien') return drawAlien(pet, st);
    if (t === 'astro') return drawAstro(pet, st);
    return drawCraft(pet, st);
  }

  function render(pet, stage, opts) {
    opts = opts || {};
    var st = Math.min(3, Math.max(1, (stage | 0) || 1));
    var id = 'pp' + (++uid);
    var scale = st === 1 ? 0.76 : st === 2 ? 0.87 : 0.95;
    var back = st === 3 ? aura(pet, id) : '';
    var capeMark = st === 3 ? cape(opts.capeColor || '#FF5D73', pet.capeY || 94) : '';
    var body = drawBody(pet, st);
    var front = st === 3 ? sparkleSet() : '';
    return '<svg viewBox="0 0 200 200" class="pet-svg' + (opts.cls ? ' ' + opts.cls : '') + '" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + pet.name + ' ' + st + '단계">' +
      back +
      '<g transform="translate(100 100) scale(' + scale + ') translate(-100 -100)">' +
      '<ellipse cx="100" cy="185" rx="54" ry="8" fill="#2B2A4A" opacity=".13"/>' +
      capeMark + body +
      '</g>' + front + '</svg>';
  }

  window.PetArt = { render: render, starPath: starPath, sparkle: sparkle };
})();
