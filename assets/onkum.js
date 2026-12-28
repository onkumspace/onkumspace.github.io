/* ============================================================
   ONKKUM SPACE — shared behaviour (2026-12-28 · 15 languages)
   tone (light / deep / dark / pink · 4색 원형 구슬)
   language (15 languages · ?lang= · #langSel · browser auto) · RTL
   copy · share · qr dialog · reveal motion
   ============================================================ */
(function () {
  'use strict';

  var LANGS = ['ko', 'en', 'ja', 'zh', 'es', 'fr', 'hi', 'de', 'ar', 'pt', 'it', 'th', 'id', 'vi', 'nl'];
  var RTL = { ar: 1 };
  var TONES = ['light', 'deep', 'dark', 'pink'];
  var LANG_KEY = 'onkum-lang';
  var TONE_KEY = 'onkum-tone';

  var UI15 = window.ONKUM_UI_15 || {};
  var PAGE_ALL = window.ONKUM_PAGE_15 || {};
  var bodyClass = (document.body && document.body.className) || '';
  var pageKey = bodyClass.indexOf('page-hub') > -1 ? 'hub' : (bodyClass.indexOf('page-card') > -1 ? 'card' : 'home');
  var PAGE = PAGE_ALL[pageKey] || window.ONKUM_I18N || {};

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

  function t(key) {
    var lang = document.documentElement.getAttribute('data-lang') || 'ko';
    var pd = PAGE[lang];
    if (pd && Object.prototype.hasOwnProperty.call(pd, key)) return pd[key];
    var u = UI15[lang];
    if (u && Object.prototype.hasOwnProperty.call(u, key)) return u[key];
    var pk = PAGE.ko;
    if (pk && Object.prototype.hasOwnProperty.call(pk, key)) return pk[key];
    if (UI15.ko && Object.prototype.hasOwnProperty.call(UI15.ko, key)) return UI15.ko[key];
    return key;
  }

  function applyLang(lang) {
    if (!isValid(lang)) lang = 'ko';
    var root = document.documentElement;
    root.setAttribute('data-lang', lang);
    root.setAttribute('lang', lang);
    root.setAttribute('dir', RTL[lang] ? 'rtl' : 'ltr');
    store(LANG_KEY, lang);

    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var val = t(el.getAttribute('data-i18n'));
      if (val !== null && val !== undefined) el.textContent = val;
    }
    var arias = document.querySelectorAll('[data-i18n-aria]');
    for (var j = 0; j < arias.length; j++) {
      arias[j].setAttribute('aria-label', t(arias[j].getAttribute('data-i18n-aria')));
    }
    var titles = document.querySelectorAll('[data-i18n-title]');
    for (var k = 0; k < titles.length; k++) {
      titles[k].setAttribute('title', t(titles[k].getAttribute('data-i18n-title')));
    }
    var title = t('meta.title');
    if (title && title !== 'meta.title') document.title = title;
    var desc = t('meta.desc');
    if (desc && desc !== 'meta.desc') {
      var md = document.querySelector('meta[name="description"]');
      if (md) md.setAttribute('content', desc);
    }

    var sel = document.getElementById('langSel');
    if (sel && sel.value !== lang) sel.value = lang;
    var btns = document.querySelectorAll('[data-set-lang]');
    for (var b = 0; b < btns.length; b++) {
      btns[b].setAttribute('aria-pressed', btns[b].getAttribute('data-set-lang') === lang ? 'true' : 'false');
    }
    try { document.dispatchEvent(new CustomEvent('onkum:lang', { detail: { lang: lang } })); } catch (e) {}
  }

  function applyTone(tone) {
    if (TONES.indexOf(tone) < 0) tone = 'deep';
    var root = document.documentElement;
    root.setAttribute('data-tone', tone);
    store(TONE_KEY, tone);
    var btns = document.querySelectorAll('[data-set-tone]');
    for (var b = 0; b < btns.length; b++) {
      btns[b].setAttribute('aria-pressed', btns[b].getAttribute('data-set-tone') === tone ? 'true' : 'false');
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', tone === 'light' ? '#F7F2E8' : (tone === 'pink' ? '#FBEFF3' : (tone === 'dark' ? '#04060B' : '#071021')));
  }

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
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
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

  function init() {
    var sel = document.getElementById('langSel');
    if (sel) {
      sel.addEventListener('change', function () { applyLang(sel.value); });
    }
    var savedLang = store(LANG_KEY);
    var savedTone = store(TONE_KEY);
    applyLang(savedLang || detectLang());
    applyTone(savedTone || document.documentElement.getAttribute('data-tone') || 'deep');

    document.addEventListener('click', function (ev) {
      var el = ev.target.closest ? ev.target.closest('[data-set-lang],[data-set-tone],[data-copy],[data-share],[data-open-qr],[data-close-qr]') : null;
      if (!el) return;

      if (el.hasAttribute('data-set-lang')) {
        applyLang(el.getAttribute('data-set-lang'));
      } else if (el.hasAttribute('data-set-tone')) {
        applyTone(el.getAttribute('data-set-tone'));
      } else if (el.hasAttribute('data-copy')) {
        var val = el.getAttribute('data-copy');
        copyText(val).then(function () { toast(t('copied')); });
      } else if (el.hasAttribute('data-share')) {
        var url = el.getAttribute('data-share') || location.href;
        if (navigator.share) {
          navigator.share({ title: 'ONKKUM SPACE', url: url }).catch(function () {});
        } else {
          copyText(url).then(function () { toast(t('share.copied')); });
        }
      } else if (el.hasAttribute('data-open-qr')) {
        var dlg = document.getElementById('qrDlg');
        if (dlg && dlg.showModal) dlg.showModal();
      } else if (el.hasAttribute('data-close-qr')) {
        var dlg2 = document.getElementById('qrDlg');
        if (dlg2 && dlg2.open) dlg2.close();
      }
    });

    var dlg = document.getElementById('qrDlg');
    if (dlg) {
      dlg.addEventListener('click', function (ev) { if (ev.target === dlg) dlg.close(); });
    }

    var revealNodes = document.querySelectorAll('.reveal');
    if (revealNodes.length && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
      for (var r = 0; r < revealNodes.length; r++) io.observe(revealNodes[r]);
    } else {
      for (var s = 0; s < revealNodes.length; s++) revealNodes[s].classList.add('in');
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
