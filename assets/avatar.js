/* ============================================================
   ONKKUM SPACE — 강마을 아바타 고르기 (2027-01-02)
   · 실제 이미지가 있는 캐릭터 3종(루나 · 크로미 · 강마을)만 선택 가능
   · 배경 빛깔 5색(별빛 골드 · 오로라 민트 · 노을 핑크 · 밤하늘 블루 · 달빛 바이올렛)
   · 선택은 localStorage 에 저장 (onkum-avatar-char / onkum-avatar-bg)
   · 「✨ 아바타 이미지 저장」 → Canvas 1024×1024 PNG 즉시 합성 · 다운로드 (외부 API 0)
   · 15개국어: onkum.js 가 쏘는 document 'onkum:lang' 이벤트에 맞춰 다시 그림
   ============================================================ */
(function () {
  'use strict';

  /* 실제 이미지가 준비된 캐릭터만 (assets/img) — 다음 친구들은 HTML 의 「곧 합류」 티저로만 표기 */
  var CHARS = [
    { id: 'luna', img: 'assets/img/luna-portrait.webp', nameKey: 'luna.name', latinKey: 'luna.latin', roleKey: 'luna.role', quoteKey: 'av.quote.luna' },
    { id: 'kromi', img: 'assets/img/kromi-portrait.webp', nameKey: 'chromie.name', latinKey: 'chromie.latin', roleKey: 'chromie.role', quoteKey: 'av.quote.kromi' },
    { id: 'gangmaeul', img: 'assets/img/gangmaeul.webp', nameKey: 'gangmaeul.name', latinKey: 'gangmaeul.latin', roleKey: 'gangmaeul.role', quoteKey: 'av.quote.gangmaeul', crop: { sx: 0, sy: 81, sw: 648, sh: 648 } }
  ];
  /* avatar.css 의 팔레트와 같은 값 (캔버스용) */
  var BGS = {
    gold: { a: '#FFE7B0', b: '#DE9F45', c: '#4E2E0E' },
    mint: { a: '#B8F2E4', b: '#2BA595', c: '#06323C' },
    rose: { a: '#FFD2E2', b: '#DD6F9F', c: '#431538' },
    sky: { a: '#C6DAFF', b: '#3B6DD6', c: '#081A44' },
    violet: { a: '#E3D4FF', b: '#8560DE', c: '#251348' }
  };
  var CHAR_KEY = 'onkum-avatar-char';
  var BG_KEY = 'onkum-avatar-bg';

  var state = { char: 'luna', bg: 'gold' };
  var els = {};
  var toastTimer = null;

  function store(key, val) {
    try {
      if (val === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, val);
    } catch (e) { return null; }
  }

  function findChar(id) {
    for (var i = 0; i < CHARS.length; i++) if (CHARS[i].id === id) return CHARS[i];
    return CHARS[0];
  }

  /* 현재 언어 문구: home(현재 언어) → en → ko → 공통 UI → 키 */
  function t(key) {
    var lang = document.documentElement.getAttribute('data-lang') || 'ko';
    var home = (window.ONKUM_PAGE_15 || {}).home || {};
    var ui = window.ONKUM_UI_15 || {};
    var chain = [lang, 'en', 'ko'];
    for (var i = 0; i < chain.length; i++) {
      var d = home[chain[i]];
      if (d && d[key] != null) return d[key];
    }
    for (var j = 0; j < chain.length; j++) {
      var u = ui[chain[j]];
      if (u && u[key] != null) return u[key];
    }
    return key;
  }

  function load() {
    var c = store(CHAR_KEY);
    if (c) { for (var i = 0; i < CHARS.length; i++) if (CHARS[i].id === c) state.char = c; }
    var b = store(BG_KEY);
    if (b && Object.prototype.hasOwnProperty.call(BGS, b)) state.bg = b;
  }

  function toast(msg) {
    var el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2400);
  }

  function paint() {
    var ch = findChar(state.char);
    for (var i = 0; i < els.chips.length; i++) {
      els.chips[i].setAttribute('aria-pressed', els.chips[i].getAttribute('data-av-char') === ch.id ? 'true' : 'false');
    }
    for (var j = 0; j < els.bgs.length; j++) {
      els.bgs[j].setAttribute('aria-pressed', els.bgs[j].getAttribute('data-av-bg') === state.bg ? 'true' : 'false');
    }
    els.preview.setAttribute('data-av-bg', state.bg);
    if (els.face.getAttribute('src') !== ch.img) els.face.setAttribute('src', ch.img);
    els.name.textContent = t(ch.nameKey);
    els.face.setAttribute('alt', t(ch.nameKey));
    var latinTx = t(ch.latinKey);
    var nm = t(ch.nameKey);
    var showLatin = !!latinTx && latinTx !== nm;
    els.latin.textContent = showLatin ? latinTx : '';
    els.latin.hidden = !showLatin;
    els.role.textContent = t(ch.roleKey);
    els.quote.textContent = t(ch.quoteKey);
  }

  function pop() {
    if (!els.preview) return;
    els.preview.classList.remove('av-pop');
    void els.preview.offsetWidth;
    els.preview.classList.add('av-pop');
  }

  function selectChar(id) {
    if (state.char === id) return;
    state.char = findChar(id).id;
    store(CHAR_KEY, state.char);
    paint();
    pop();
  }

  function selectBg(id) {
    if (!Object.prototype.hasOwnProperty.call(BGS, id) || state.bg === id) return;
    state.bg = id;
    store(BG_KEY, id);
    paint();
    pop();
  }

  /* ---------- Canvas 1024×1024 아바타 PNG 합성 ---------- */
  function loadImg(src) {
    return new Promise(function (resolve, reject) {
      var im = new Image();
      im.onload = function () { resolve(im); };
      im.onerror = function () { reject(new Error('image: ' + src)); };
      im.src = src;
    });
  }

  function ensureFonts(text) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var jobs = [];
    try {
      jobs.push(document.fonts.load('600 84px "Cormorant Garamond"', text));
      jobs.push(document.fonts.load('600 84px "Noto Serif KR"', text));
      jobs.push(document.fonts.load('italic 500 36px "Noto Serif KR"', text));
      jobs.push(document.fonts.load('700 22px "Manrope"', 'ONKKUM SPACE'));
    } catch (e) { /* noop */ }
    return Promise.all(jobs).catch(function () {});
  }

  function drawCard(img, ch, bg) {
    var W = 1024, H = 1024;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');
    var i;

    /* 1) 배경: 3색 대각 그라데이션 */
    var g = ctx.createLinearGradient(0, 0, W * 0.55, H);
    g.addColorStop(0, bg.a); g.addColorStop(0.5, bg.b); g.addColorStop(1, bg.c);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    /* 2) 위쪽 은은한 빛 */
    var rg = ctx.createRadialGradient(512, 120, 0, 512, 120, 760);
    rg.addColorStop(0, 'rgba(255,255,255,0.50)');
    rg.addColorStop(0.45, 'rgba(255,255,255,0.14)');
    rg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);

    /* 3) 별가루 */
    var stars = [[170, 120, 4, .85], [820, 150, 3, .7], [110, 430, 3.4, .55], [905, 470, 2.8, .5], [720, 70, 3.4, .6], [300, 62, 2.6, .55], [860, 640, 2.4, .45], [150, 610, 2.6, .4], [640, 920, 2.2, .35], [390, 960, 2, .3]];
    for (i = 0; i < stars.length; i++) {
      ctx.beginPath();
      ctx.arc(stars[i][0], stars[i][1], stars[i][2], 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,' + stars[i][3] + ')';
      ctx.fill();
    }

    /* 4) 아래쪽 스크림 (글자 가독성) */
    var sg = ctx.createLinearGradient(0, H * 0.52, 0, H);
    sg.addColorStop(0, 'rgba(0,0,0,0)');
    sg.addColorStop(1, 'rgba(0,0,0,0.36)');
    ctx.fillStyle = sg;
    ctx.fillRect(0, H * 0.52, W, H * 0.48);

    /* 5) 동그란 아바타 (흰 테두리 + 빛) */
    var cx = 512, cy = 364, r = 226;
    ctx.save();
    ctx.shadowColor = 'rgba(255,255,255,0.55)';
    ctx.shadowBlur = 64;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 10, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    ctx.fill();
    ctx.restore();

    var iw = img.naturalWidth || img.width;
    var ih = img.naturalHeight || img.height;
    var cr = ch.crop;
    if (!cr) {
      var s = Math.min(iw, ih);
      cr = { sx: (iw - s) / 2, sy: (ih - s) / 2, sw: s, sh: s };
    }
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(img, cr.sx, cr.sy, cr.sw, cr.sh, cx - r, cy - r, r * 2, r * 2);
    ctx.restore();

    ctx.beginPath();
    ctx.arc(cx, cy, r + 1, 0, Math.PI * 2);
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.stroke();

    /* 6) 이름 (큰 세리프 · 폭에 맞춰 자동 축소) */
    var name = t(ch.nameKey);
    var latin = t(ch.latinKey);
    var showLatin = !!latin && latin !== name;
    var role = t(ch.roleKey);
    var quote = t(ch.quoteKey);
    var SERIF = '"Cormorant Garamond", "Noto Serif KR", "Noto Serif JP", Georgia, serif';
    var SANS = '"Manrope", "Noto Sans KR", "Noto Sans JP", sans-serif';

    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    var namePx = 88;
    ctx.font = '600 ' + namePx + 'px ' + SERIF;
    while (namePx > 36 && ctx.measureText(name).width > 780) {
      namePx -= 2;
      ctx.font = '600 ' + namePx + 'px ' + SERIF;
    }
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.38)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(name, 512, 716);
    ctx.restore();

    /* 7) 라틴 이름(있으면) · 역할 (자간 넓게) */
    var canSpace = ('letterSpacing' in ctx);
    if (showLatin) {
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.font = '600 28px ' + SERIF;
      if (canSpace) ctx.letterSpacing = '10px';
      ctx.fillText(latin, 512 + (canSpace ? 5 : 0), 764);
      if (canSpace) ctx.letterSpacing = '0px';
    }

    var roleY = showLatin ? 814 : 774;
    var rolePx = 26;
    ctx.font = '700 ' + rolePx + 'px ' + SANS;
    while (rolePx > 18 && ctx.measureText(role).width + (canSpace ? role.length * 5 : 0) > 820) {
      rolePx -= 1;
      ctx.font = '700 ' + rolePx + 'px ' + SANS;
    }
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    if (canSpace) ctx.letterSpacing = '5px';
    ctx.fillText(role.toUpperCase(), 512 + (canSpace ? 2.5 : 0), roleY);
    if (canSpace) ctx.letterSpacing = '0px';

    /* 8) 한 줄 대사 (자동 줄바꿈 · 최대 2줄 폭에 맞춰 축소) */
    function wrapText(text, maxW) {
      var tokens = /\s/.test(text) ? text.split(/\s+/) : text.split('');
      var sep = /\s/.test(text) ? ' ' : '';
      var lines = [], cur = '', i2, tk, test, piece, k;
      for (i2 = 0; i2 < tokens.length; i2++) {
        tk = tokens[i2];
        test = cur ? cur + sep + tk : tk;
        if (ctx.measureText(test).width <= maxW) {
          cur = test;
        } else if (!cur) {
          piece = '';
          for (k = 0; k < tk.length; k++) {
            if (piece && ctx.measureText(piece + tk[k]).width > maxW) { lines.push(piece); piece = tk[k]; }
            else piece += tk[k];
          }
          cur = piece;
        } else {
          lines.push(cur);
          cur = tk;
        }
      }
      if (cur) lines.push(cur);
      return lines;
    }

    var qPx = 38, qLines = [];
    for (qPx = 38; qPx >= 22; qPx -= 2) {
      ctx.font = 'italic 500 ' + qPx + 'px ' + SERIF;
      qLines = wrapText(quote, 800);
      if (qLines.length <= 2) break;
    }
    ctx.fillStyle = 'rgba(255,255,255,0.96)';
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.42)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 3;
    var qY = qLines.length > 1 ? 856 : 880;
    for (i = 0; i < qLines.length; i++) {
      ctx.fillText(qLines[i], 512, qY + i * Math.round(qPx * 1.32));
    }
    ctx.restore();

    /* 9) 워드마크 */
    ctx.fillStyle = 'rgba(255,255,255,0.76)';
    ctx.font = '700 22px ' + SANS;
    if (canSpace) ctx.letterSpacing = '9px';
    ctx.fillText('ONKKUM SPACE', 512 + (canSpace ? 4.5 : 0), 974);
    if (canSpace) ctx.letterSpacing = '0px';

    return cv;
  }

  function save() {
    if (!els.save || els.save.disabled) return;
    var ch = findChar(state.char);
    var bg = BGS[state.bg] || BGS.gold;
    els.save.disabled = true;
    els.save.setAttribute('aria-busy', 'true');
    var sample = [t(ch.nameKey), t(ch.roleKey), t(ch.quoteKey)].join(' ');
    Promise.all([loadImg(ch.img), ensureFonts(sample)])
      .then(function (res) {
        var canvas = drawCard(res[0], ch, bg);
        return new Promise(function (resolve, reject) {
          try {
            canvas.toBlob(function (blob) { if (blob) resolve(blob); else reject(new Error('toBlob')); }, 'image/png');
          } catch (e) { reject(e); }
        });
      })
      .then(function (blob) {
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'gangmaeul-avatar-' + ch.id + '-' + state.bg + '.png';
        a.rel = 'noopener';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 6000);
        toast(t('av.saved'));
      })
      .catch(function () { toast(t('av.error')); })
      .then(function () {
        els.save.disabled = false;
        els.save.removeAttribute('aria-busy');
      });
  }

  function init() {
    var w = document.getElementById('avWidget');
    if (!w) return;
    els.widget = w;
    els.chips = [].slice.call(w.querySelectorAll('.av-chip[data-av-char]'));
    els.bgs = [].slice.call(w.querySelectorAll('.av-bg[data-av-bg]'));
    els.preview = document.getElementById('avPreview');
    els.face = document.getElementById('avFace');
    els.name = document.getElementById('avName');
    els.latin = document.getElementById('avLatin');
    els.role = document.getElementById('avRole');
    els.quote = document.getElementById('avQuote');
    els.save = document.getElementById('avSave');
    if (!els.preview || !els.face || !els.name || !els.save) return;

    load();
    paint();

    w.addEventListener('click', function (ev) {
      var el = ev.target;
      var chip = el && el.closest ? el.closest('.av-chip[data-av-char]') : null;
      if (chip) { selectChar(chip.getAttribute('data-av-char')); return; }
      var bgBtn = el && el.closest ? el.closest('.av-bg[data-av-bg]') : null;
      if (bgBtn) { selectBg(bgBtn.getAttribute('data-av-bg')); }
    });
    els.save.addEventListener('click', save);
    document.addEventListener('onkum:lang', paint);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
