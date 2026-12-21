/* ============================================================
   ONKKUM SPACE — shared behaviour
   tone (light / deep / dark) · language (ko / en / ja)
   copy · share · qr dialog · reveal motion
   ============================================================ */
(function () {
  'use strict';

  var SITE = 'https://onkumspace.github.io';
  var PAGE = {
    home: SITE + '/',
    hub: SITE + '/hub/',
    card: SITE + '/card/'
  };

  var COMMON = {
    ko: {
      'nav.label': '페이지 이동',
      'nav.home': '홈',
      'nav.hub': '링크 허브',
      'nav.card': '전자명함',
      'brand.name': '온꿈 스페이스',
      'lang.label': '언어 선택',
      'tone.label': '색감 톤 선택',
      'tone.light': '라이트 톤',
      'tone.deep': '딥 톤',
      'tone.dark': '다크 톤',
      'ch.youtube.desc': '뮤직비디오 · 쇼츠 · 스토리',
      'ch.instagram.desc': '공식 사진 · 비하인드',
      'ch.tiktok.desc': '댄스 챌린지 · 프리스타일',
      'ch.facebook.desc': '소식 · 릴스',
      'ch.threads.desc': '한 줄 이야기 · 소통',
      'share': '공유',
      'share.copied': '링크를 복사했어요',
      'copy': '복사',
      'copy.aria': '핸들 복사',
      'copied': '복사 완료',
      'foot.note': '공식 링크 허브 · 전자명함 · 공식 미니 홈페이지',
      'foot.rights': '© 2026 ONKKUM SPACE'
    },
    en: {
      'nav.label': 'Pages',
      'nav.home': 'Home',
      'nav.hub': 'Link Hub',
      'nav.card': 'Digital Card',
      'brand.name': 'Onkkum Space',
      'lang.label': 'Language',
      'tone.label': 'Colour tone',
      'tone.light': 'Light',
      'tone.deep': 'Deep',
      'tone.dark': 'Dark',
      'ch.youtube.desc': 'Music videos · Shorts · Stories',
      'ch.instagram.desc': 'Official photos · Behind the scenes',
      'ch.tiktok.desc': 'Dance challenges · Freestyle',
      'ch.facebook.desc': 'News · Reels',
      'ch.threads.desc': 'Short notes · Conversation',
      'share': 'Share',
      'share.copied': 'Link copied',
      'copy': 'Copy',
      'copy.aria': 'Copy handle',
      'copied': 'Copied',
      'foot.note': 'Official Link Hub · Digital Card · Mini Homepage',
      'foot.rights': '© 2026 ONKKUM SPACE'
    },
    ja: {
      'nav.label': 'ページ',
      'nav.home': 'ホーム',
      'nav.hub': 'リンクハブ',
      'nav.card': 'デジタル名刺',
      'brand.name': 'オンクム・スペース',
      'lang.label': '言語',
      'tone.label': 'カラートーン',
      'tone.light': 'ライト',
      'tone.deep': 'ディープ',
      'tone.dark': 'ダーク',
      'ch.youtube.desc': 'ミュージックビデオ・ショート・ストーリー',
      'ch.instagram.desc': '公式写真・舞台裏',
      'ch.tiktok.desc': 'ダンスチャレンジ・フリースタイル',
      'ch.facebook.desc': 'ニュース・リール',
      'ch.threads.desc': 'ひとこと・会話',
      'share': 'シェア',
      'share.copied': 'リンクをコピーしました',
      'copy': 'コピー',
      'copy.aria': 'ハンドルをコピー',
      'copied': 'コピー完了',
      'foot.note': '公式リンクハブ・デジタル名刺・公式ミニホームページ',
      'foot.rights': '© 2026 ONKKUM SPACE'
    }
  };

  var LANGS = ['ko', 'en', 'ja'];
  var TONES = ['light', 'deep', 'dark'];
  var pageDict = window.ONKUM_I18N || {};

  function store(key, val) {
    try { if (val === undefined) return localStorage.getItem(key); localStorage.setItem(key, val); } catch (e) { return null; }
  }

  function t(key) {
    var lang = document.documentElement.getAttribute('data-lang') || 'ko';
    var d = pageDict[lang];
    if (d && Object.prototype.hasOwnProperty.call(d, key)) return d[key];
    if (COMMON[lang] && Object.prototype.hasOwnProperty.call(COMMON[lang], key)) return COMMON[lang][key];
    if (COMMON.ko && Object.prototype.hasOwnProperty.call(COMMON.ko, key)) return COMMON.ko[key];
    return key;
  }

  function applyLang(lang) {
    if (LANGS.indexOf(lang) < 0) lang = 'ko';
    var root = document.documentElement;
    root.setAttribute('data-lang', lang);
    root.setAttribute('lang', lang);
    store('onkum-lang', lang);

    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var key = el.getAttribute('data-i18n');
      var val = t(key);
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

    var btns = document.querySelectorAll('[data-set-lang]');
    for (var b = 0; b < btns.length; b++) {
      btns[b].setAttribute('aria-pressed', btns[b].getAttribute('data-set-lang') === lang ? 'true' : 'false');
    }
  }

  function applyTone(tone) {
    if (TONES.indexOf(tone) < 0) tone = 'deep';
    var root = document.documentElement;
    root.setAttribute('data-tone', tone);
    store('onkum-tone', tone);
    var btns = document.querySelectorAll('[data-set-tone]');
    for (var b = 0; b < btns.length; b++) {
      btns[b].setAttribute('aria-pressed', btns[b].getAttribute('data-set-tone') === tone ? 'true' : 'false');
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', tone === 'light' ? '#F7F2E8' : (tone === 'deep' ? '#071021' : '#04060B'));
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
    var savedLang = store('onkum-lang');
    var savedTone = store('onkum-tone');
    applyLang(savedLang || document.documentElement.getAttribute('data-lang') || 'ko');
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
          navigator.share({ title: t('brand.name') + ' · ONKKUM SPACE', url: url }).catch(function () {});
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
