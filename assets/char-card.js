/* ============================================================
   ONKKUM SPACE — Artist Digital Card engine
   15 languages (?lang= · manual select · browser auto) · RTL
   light/dark theme · QR dialog · copy · reveal
   ============================================================ */
(function () {
  'use strict';

  var LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'hi', 'de', 'ar', 'pt', 'it', 'th', 'id', 'vi', 'nl'];
  var RTL = { ar: 1 };
  var TONES = ['light', 'deep', 'dark', 'pink'];
  var LANG_KEY = 'onkum-lang';
  var TONE_KEY = 'onkum-tone';

  var root = document.documentElement;
  var charKey = root.getAttribute('data-char') || 'luna';
  var ALL = window.ONKUM_I18N_15 || {};
  var UI15 = window.ONKUM_UI_15 || {};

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
    if (base === 'in') base = 'id'; /* legacy Indonesian code */
    if (base === 'iw') base = 'ar';
    if (isValid(base)) return base;
    return 'en';
  }

  function dictFor(lang) {
    var pack = ALL[lang] || ALL.en || {};
    var out = {};
    var u = UI15[lang] || UI15.en || {};
    var ui = pack.ui || {};
    var ch = pack[charKey] || {};
    var k;
    for (k in u) if (Object.prototype.hasOwnProperty.call(u, k)) out[k] = u[k];
    for (k in ui) if (Object.prototype.hasOwnProperty.call(ui, k)) out[k] = ui[k];
    for (k in ch) if (Object.prototype.hasOwnProperty.call(ch, k)) { out[k] = ch[k]; out[charKey + '.' + k] = ch[k]; }
    return out;
  }

  function setMeta(sel, attr, val) {
    var el = document.querySelector(sel);
    if (el && val) el.setAttribute(attr, val);
  }

  function applyLang(lang) {
    if (!isValid(lang)) lang = 'en';
    var d = dictFor(lang);
    root.setAttribute('lang', lang);
    root.setAttribute('dir', RTL[lang] ? 'rtl' : 'ltr');
    root.setAttribute('data-lang', lang);
    store(LANG_KEY, lang);

    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var key = nodes[i].getAttribute('data-i18n');
      if (Object.prototype.hasOwnProperty.call(d, key) && d[key] != null) nodes[i].textContent = d[key];
    }
    var arias = document.querySelectorAll('[data-i18n-aria]');
    for (var j = 0; j < arias.length; j++) {
      var ak = arias[j].getAttribute('data-i18n-aria');
      if (Object.prototype.hasOwnProperty.call(d, ak) && d[ak] != null) arias[j].setAttribute('aria-label', d[ak]);
    }
    var phs = document.querySelectorAll('[data-i18n-ph]');
    for (var p = 0; p < phs.length; p++) {
      var pk = phs[p].getAttribute('data-i18n-ph');
      if (Object.prototype.hasOwnProperty.call(d, pk) && d[pk] != null) phs[p].setAttribute('placeholder', d[pk]);
    }

    if (d['meta.title']) document.title = d['meta.title'];
    if (d['meta.desc']) {
      setMeta('meta[name="description"]', 'content', d['meta.desc']);
      setMeta('meta[property="og:description"]', 'content', d['meta.desc']);
      setMeta('meta[name="twitter:description"]', 'content', d['meta.desc']);
    }
    if (d['meta.title']) {
      setMeta('meta[property="og:title"]', 'content', d['meta.title']);
      setMeta('meta[name="twitter:title"]', 'content', d['meta.title']);
    }
    setMeta('meta[property="og:locale"]', 'content', lang);
    setMeta('link[hreflang="x-default"]', 'href', location.pathname);

    var sel = document.getElementById('langSel');
    if (sel && sel.value !== lang) sel.value = lang;

    try {
      document.dispatchEvent(new CustomEvent('okc:lang', { detail: { lang: lang, dict: d } }));
    } catch (e) {}
  }

  /* ---------- theme (4색 원형 구슬: light · deep · dark · pink) ---------- */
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

  /* ---------- toast ---------- */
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
    } catch (e) {}
  }

  function currentDict() { return dictFor(root.getAttribute('data-lang') || 'en'); }

  function init() {
    var sel = document.getElementById('langSel');
    if (sel) {
      sel.addEventListener('change', function () { applyLang(sel.value); });
    }
    applyLang(detectLang());
    applyTone(store(TONE_KEY) || root.getAttribute('data-tone') || 'deep');

    document.addEventListener('click', function (ev) {
      var t = ev.target;
      var el = t && t.closest ? t.closest('[data-copy],[data-set-tone],[data-open-qr],[data-close-qr],[data-open-motion],[data-close-motion]') : null;
      if (!el) return;
      if (el.hasAttribute('data-set-tone')) {
        applyTone(el.getAttribute('data-set-tone'));
      } else if (el.hasAttribute('data-copy')) {
        var val = el.getAttribute('data-copy');
        copyText(val).then(function () { toast(currentDict()['toast.copied'] || 'Copied'); });
      } else if (el.hasAttribute('data-open-qr')) {
        var dlg = document.getElementById('qrDlg');
        if (dlg && dlg.showModal) dlg.showModal();
      } else if (el.hasAttribute('data-close-qr')) {
        var dlg2 = document.getElementById('qrDlg');
        if (dlg2 && dlg2.open) dlg2.close();
      } else if (el.hasAttribute('data-open-motion')) {
        var mdlg = document.getElementById('motionDlg');
        if (mdlg && mdlg.showModal) {
          mdlg.showModal();
          var mv = document.getElementById('motionBig');
          if (mv) { try { mv.currentTime = 0; var mp = mv.play(); if (mp && mp.catch) mp.catch(function () {}); } catch (e) {} }
        }
      } else if (el.hasAttribute('data-close-motion')) {
        var mdlg2 = document.getElementById('motionDlg');
        if (mdlg2 && mdlg2.open) mdlg2.close();
      }
    });

    var dlg = document.getElementById('qrDlg');
    if (dlg) dlg.addEventListener('click', function (ev) { if (ev.target === dlg) dlg.close(); });

    /* 5-second motion logo dialog (2026-12-26) */
    var mdig = document.getElementById('motionDlg');
    if (mdig) {
      mdig.addEventListener('click', function (ev) { if (ev.target === mdig) mdig.close(); });
      mdig.addEventListener('close', function () {
        var mv = document.getElementById('motionBig');
        if (mv) { try { mv.pause(); } catch (e) {} }
      });
    }
    /* prefers-reduced-motion → stop the looping logo videos (poster stays visible) */
    try {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        var mvs = document.querySelectorAll('.idcard-motion-video,.cml-video');
        for (var mi = 0; mi < mvs.length; mi++) { try { mvs[mi].pause(); } catch (e) {} }
      }
    } catch (e) {}

    var revealNodes = document.querySelectorAll('.reveal');
    if (revealNodes.length && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
      for (var r = 0; r < revealNodes.length; r++) io.observe(revealNodes[r]);
    } else {
      for (var s = 0; s < revealNodes.length; s++) revealNodes[s].classList.add('in');
    }
  }

  window.OkkumCard = {
    LANGS: LANGS,
    applyLang: applyLang,
    currentLang: function () { return root.getAttribute('data-lang') || 'en'; },
    dict: dictFor
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
