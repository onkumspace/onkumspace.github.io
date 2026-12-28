/* ============================================================
   ONKKUM SPACE — MAGAZINE engine (2026-12-29 · ISSUE 01)
   · 언어(15개국어 선택 · ?lang= · 저장값) · 4색 구슬 톤 · 복사 · 카테고리 필터
   · 공통 UI 문구는 window.ONKUM_UI_15 (15개국어) · 본문은 한/영(.tx-ko / .tx-en)
   · onkum.js(홈 전용 사전) 대신 이 파일을 쓴다 — 매거진 페이지 전용
   ============================================================ */
(function () {
  'use strict';

  var LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'hi', 'de', 'ar', 'pt', 'it', 'th', 'id', 'vi', 'nl'];
  var RTL = { ar: 1 };
  var TONES = ['light', 'deep', 'dark', 'pink'];
  var LANG_KEY = 'onkum-lang';
  var TONE_KEY = 'onkum-tone';

  var root = document.documentElement;
  var page = root.getAttribute('data-page') || 'magazine';
  var UI15 = window.ONKUM_UI_15 || {};

  /* 페이지별 제목·설명 (ko / en — 그 외 13개 언어는 영어 문구를 쓴다) */
  var META = {
    'magazine': {
      ko: {
        title: '온꿈 매거진 | ONKKUM MAGAZINE — 비즈니스 & 스토리 | 온꿈 스페이스',
        desc: '온꿈 스페이스 공식 매거진. 💼 비즈니스 파트 — 전자명함에서 강마을 포탈, 현실 모델 에이전시까지. ✨ 스토리 파트 — 치과의사 크로미와 강마을의 10년, 그리고 귀환(가시놉시스 1호).'
      },
      en: {
        title: 'ONKKUM MAGAZINE — Business & Story | ONKKUM SPACE',
        desc: 'The official magazine of Onkkum Space. 💼 Business & Portal — from a digital card to the Gangmaeul portal and a real-world model agency. ✨ Story & World — Dr. Kromi, ten years in Gangmaeul, and the return (Teaser Synopsis No.1).'
      }
    },
    'business-01': {
      ko: {
        title: '전자명함 한 장이 문이 된다 — 명함에서 강마을, 현실 무대까지 | 온꿈 매거진 비즈니스 1호',
        desc: '우연히 받은 전자명함 한 장에서 시작해 내 얼굴이 캐릭터가 되고, 강마을(온꿈 스페이스) 포탈을 지나 현실 세계의 모델·아티스트 무대까지 이어지는 쌍방향 포탈 비즈니스 구조를 초등학생도 이해할 수 있게 정리했습니다. 초상권은 본인 소유, 실제 광고는 별도 동의·계약 후 진행합니다.'
      },
      en: {
        title: 'One Digital Card Opens the Door — from a card to Gangmaeul and the real stage | ONKKUM Magazine · Business No.1',
        desc: 'From a digital card you happened to receive to a character made from your own face, through the Gangmaeul (Onkkum Space) portal to real-world model and artist stages. A two-way portal business explained so anyone can understand. Portrait rights always stay with you; every real ad match is made only under separate consent and a signed contract.'
      }
    },
    'story-01': {
      ko: {
        title: '치과의사 크로미와 강마을의 10년, 그리고 귀환 — 가시놉시스 1호 | 온꿈 매거진 스토리',
        desc: '어느 눈 내리는 밤, 길을 잃은 치과의사 크로미가 숲에서 문을 만났습니다. 문 너머는 꿈의 씨앗이 자라는 곳, 강마을. 핵심 반전과 세부 전개는 비공개 원본에 보관하고, 세계의 윤곽과 분위기만 담은 가시놉시스 1호. © 2026 Onkkum Space · All Rights Reserved.'
      },
      en: {
        title: 'Dr. Kromi, Ten Years in Gangmaeul, and the Return — Teaser Synopsis No.1 | ONKKUM Magazine · Story',
        desc: 'On a snowy night, a dentist who had lost her way met a door in the forest. Beyond it lay Gangmaeul, where seeds of dreams grow. Key turns and detailed sequences stay in a private archive; this is Teaser Synopsis No.1 — the shape and mood of the world only. © 2026 Onkkum Space · All Rights Reserved.'
      }
    }
  };

  function isValid(l) { return typeof l === 'string' && LANGS.indexOf(l) >= 0; }

  function store(key, val) {
    try {
      if (val === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, val);
    } catch (e) { return null; }
  }

  function detectLang() {
    var q = new URLSearchParams(location.search).get('lang');
    if (q) q = q.toLowerCase().slice(0, 2);
    if (isValid(q)) return q;
    var saved = store(LANG_KEY);
    if (isValid(saved)) return saved;
    var nav = (navigator.languages && navigator.languages[0]) || navigator.language || 'ko';
    var base = String(nav).toLowerCase().split('-')[0];
    if (base === 'in') base = 'id';
    if (base === 'iw') base = 'ar';
    if (isValid(base)) return base;
    return 'ko';
  }

  function curLang() { return root.getAttribute('data-lang') || 'ko'; }

  /* 공통 UI 문구: 현재 언어 → 영어 → 한국어 순서 */
  function ui(key) {
    var l = curLang();
    var chain = [l, 'en', 'ko'];
    for (var i = 0; i < chain.length; i++) {
      var d = UI15[chain[i]];
      if (d && Object.prototype.hasOwnProperty.call(d, key) && d[key] != null) return d[key];
    }
    return null;
  }

  function setMeta(sel, attr, val) {
    var el = document.querySelector(sel);
    if (el && val) el.setAttribute(attr, val);
  }

  function applyLang(lang) {
    if (!isValid(lang)) lang = 'ko';
    root.setAttribute('lang', lang);
    root.setAttribute('dir', RTL[lang] ? 'rtl' : 'ltr');
    root.setAttribute('data-lang', lang);
    store(LANG_KEY, lang);

    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var v = ui(nodes[i].getAttribute('data-i18n'));
      if (v != null) nodes[i].textContent = v;
    }
    var arias = document.querySelectorAll('[data-i18n-aria]');
    for (var j = 0; j < arias.length; j++) {
      var a = ui(arias[j].getAttribute('data-i18n-aria'));
      if (a != null) arias[j].setAttribute('aria-label', a);
    }
    var titles = document.querySelectorAll('[data-i18n-title]');
    for (var k = 0; k < titles.length; k++) {
      var tt = ui(titles[k].getAttribute('data-i18n-title'));
      if (tt != null) titles[k].setAttribute('title', tt);
    }

    var m = META[page] || META.magazine;
    var md = (lang === 'ko') ? m.ko : m.en;
    if (md) {
      document.title = md.title;
      setMeta('meta[name="description"]', 'content', md.desc);
      setMeta('meta[property="og:title"]', 'content', md.title);
      setMeta('meta[property="og:description"]', 'content', md.desc);
      setMeta('meta[name="twitter:title"]', 'content', md.title);
      setMeta('meta[name="twitter:description"]', 'content', md.desc);
      setMeta('meta[property="og:locale"]', 'content', lang === 'ko' ? 'ko_KR' : 'en_US');
    }

    var sel = document.getElementById('langSel');
    if (sel && sel.value !== lang) sel.value = lang;

    try { document.dispatchEvent(new CustomEvent('onkum:lang', { detail: { lang: lang } })); } catch (e) {}
  }

  function applyTone(tone) {
    if (TONES.indexOf(tone) < 0) tone = 'deep';
    root.setAttribute('data-tone', tone);
    store(TONE_KEY, tone);
    var btns = document.querySelectorAll('[data-set-tone]');
    for (var b = 0; b < btns.length; b++) {
      btns[b].setAttribute('aria-pressed', btns[b].getAttribute('data-set-tone') === tone ? 'true' : 'false');
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', tone === 'light' ? '#F7F2E8' : (tone === 'pink' ? '#FBEFF3' : (tone === 'dark' ? '#04060B' : '#071021')));
  }

  /* ---------- 복사 토스트 ---------- */
  var toastTimer = null;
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
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () { legacyCopy(text); });
    }
    legacyCopy(text);
    return Promise.resolve();
  }
  function legacyCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    } catch (e) { /* noop */ }
  }

  /* ---------- 매거진 카테고리 필터 (전체 · 비즈니스 · 스토리) ---------- */
  function initFilters() {
    var bar = document.querySelector('[data-mag-filters]');
    if (!bar) return;
    var btns = [].slice.call(bar.querySelectorAll('[data-filter]'));
    var cards = [].slice.call(document.querySelectorAll('.mag-card[data-cat]'));
    if (!btns.length || !cards.length) return;

    function readHash() {
      var h = (location.hash || '').replace('#', '').toLowerCase();
      if (h === 'business' || h === 'story') return h;
      var q = (new URLSearchParams(location.search).get('cat') || '').toLowerCase();
      return (q === 'business' || q === 'story') ? q : 'all';
    }

    function apply(f, write) {
      if (f !== 'business' && f !== 'story') f = 'all';
      btns.forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-filter') === f ? 'true' : 'false');
      });
      cards.forEach(function (c) {
        var on = (f === 'all' || c.getAttribute('data-cat') === f);
        if (on) { c.hidden = false; c.classList.add('in'); }
        else { c.hidden = true; }
      });
      if (write) {
        try {
          var base = location.pathname + location.search;
          history.replaceState(null, '', f === 'all' ? base : base + '#' + f);
        } catch (e) {}
      }
    }

    btns.forEach(function (b) {
      b.addEventListener('click', function () { apply(b.getAttribute('data-filter'), true); });
    });
    window.addEventListener('hashchange', function () { apply(readHash(), false); });
    apply(readHash(), false);
  }

  /* ---------- 시작 ---------- */
  function init() {
    var sel = document.getElementById('langSel');
    if (sel) sel.addEventListener('change', function () { applyLang(sel.value); });

    applyLang(detectLang());
    applyTone(store(TONE_KEY) || root.getAttribute('data-tone') || 'deep');

    document.addEventListener('click', function (ev) {
      var el = ev.target && ev.target.closest ? ev.target.closest('[data-copy],[data-set-tone]') : null;
      if (!el) return;
      if (el.hasAttribute('data-set-tone')) {
        applyTone(el.getAttribute('data-set-tone'));
      } else if (el.hasAttribute('data-copy')) {
        copyText(el.getAttribute('data-copy')).then(function () {
          toast(ui('copied') || 'Copied');
        });
      }
    });

    initFilters();

    /* 모바일(1000px 미만)에서는 목차를 접어 본문이 먼저 보이게 */
    try {
      if (window.matchMedia && window.matchMedia('(max-width: 999px)').matches) {
        var tcs = document.querySelectorAll('details.art-toc[open]');
        for (var i = 0; i < tcs.length; i++) tcs[i].removeAttribute('open');
      }
    } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
