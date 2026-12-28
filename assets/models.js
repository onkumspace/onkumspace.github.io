/* ============================================================
   ONKKUM SPACE — MODELS SHOWCASE engine (2026-12-29)
   · 언어(15개국어 선택 · ?lang= · 저장값) · 4색 구슬 톤 · 카테고리 필터
   · 공통 UI 문구는 window.ONKUM_UI_15 (15개국어) · 본문은 한/영(.tx-ko / .tx-en)
   · 필터: 전체(all) · 오리지널 IP(original) · 실사·AI 신예 모델(rookie)
   ============================================================ */
(function () {
  'use strict';

  var LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'hi', 'de', 'ar', 'pt', 'it', 'th', 'id', 'vi', 'nl'];
  var RTL = { ar: 1 };
  var TONES = ['light', 'deep', 'dark', 'pink'];
  var CATS = ['original', 'rookie'];
  var LANG_KEY = 'onkum-lang';
  var TONE_KEY = 'onkum-tone';

  var root = document.documentElement;
  var page = root.getAttribute('data-page') || 'models';
  var UI15 = window.ONKUM_UI_15 || {};

  /* 페이지별 제목·설명 (ko / en — 그 외 13개 언어는 영어 문구를 쓴다) */
  var META = {
    'models': {
      ko: {
        title: '글로벌 모델·캐릭터 쇼케이스 | ONKKUM MODELS — 온꿈 스페이스',
        desc: '온꿈 스페이스 글로벌 모델·캐릭터 프로필 쇼케이스 — 오리지널 IP 루나(LUNA)·크로미(KROMI)와 전자명함 포탈로 모인 실사·AI 애니메이션 캐릭터 모델 풀. 전 세계 글로벌 스튜디오·음반사·영화사·광고 기획사의 스카우트·캐스팅 문의를 15개국어로 받습니다.'
      },
      en: {
        title: 'Global Model & Character Showcase | ONKKUM MODELS — ONKKUM SPACE',
        desc: 'The global model and character profile showcase of Onkkum Space — original IP LUNA and KROMI, plus a pool of real and AI-animated character models gathered through the digital-card portal. Scouting, casting and licensing inquiries from studios and agencies worldwide, in 15 languages.'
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

    var m = META[page] || META.models;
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

  /* ---------- 쇼케이스 카테고리 필터 (전체 · 오리지널 IP · 실사·AI 신예 모델) ---------- */
  function initFilters() {
    var bar = document.querySelector('[data-mdl-filters]');
    if (!bar) return;
    var btns = [].slice.call(bar.querySelectorAll('[data-filter]'));
    var cards = [].slice.call(document.querySelectorAll('.mdl-grid [data-cat]'));
    if (!btns.length || !cards.length) return;

    function readHash() {
      var h = (location.hash || '').replace('#', '').toLowerCase();
      if (CATS.indexOf(h) >= 0) return h;
      var q = (new URLSearchParams(location.search).get('cat') || '').toLowerCase();
      return (CATS.indexOf(q) >= 0) ? q : 'all';
    }

    function apply(f, write) {
      if (CATS.indexOf(f) < 0) f = 'all';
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
      var el = ev.target && ev.target.closest ? ev.target.closest('[data-set-tone]') : null;
      if (el) applyTone(el.getAttribute('data-set-tone'));
    });

    initFilters();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
