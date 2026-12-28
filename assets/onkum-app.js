/* ============================================================
   ONKKUM SPACE — app layer (2026-12-28 · VIP 1호 납품)
   · 📱 앱으로 깔기 (PWA): manifest + service worker + 설치 버튼/안내 모달
   · 💬 에볼브 톡 1:1 상담 연결: [data-otalk] · 떠 있는 상담 버튼
     → https://shortsevolve.com/_wip_v2/live/?client=onkkum&lang=<현재 언어>
   · 모든 문구는 window.ONKUM_UI_15 (15개국어) 에서 읽는다.
   ============================================================ */
(function () {
  'use strict';

  var TALK_BASE = 'https://shortsevolve.com/_wip_v2/live/?client=onkkum';

  function curLang() {
    return document.documentElement.getAttribute('data-lang') || document.documentElement.getAttribute('lang') || 'ko';
  }
  function ui(key) {
    var U = window.ONKUM_UI_15 || {};
    var l = curLang();
    if (U[l] && U[l][key] != null) return U[l][key];
    if (U.en && U.en[key] != null) return U.en[key];
    if (U.ko && U.ko[key] != null) return U.ko[key];
    return key;
  }
  function talkUrl() {
    return TALK_BASE + '&lang=' + encodeURIComponent(curLang());
  }

  /* ---------- 💬 에볼브 톡 링크 · 떠 있는 상담 버튼 ---------- */
  function syncTalk() {
    var as = document.querySelectorAll('a[data-otalk]');
    for (var i = 0; i < as.length; i++) as[i].setAttribute('href', talkUrl());
    var fab = document.querySelector('.otalk-fab');
    if (fab) {
      fab.setAttribute('href', talkUrl());
      fab.setAttribute('aria-label', ui('talk.aria'));
      var lab = fab.querySelector('.otalk-fab-t');
      if (lab) lab.textContent = ui('talk.launch');
    }
  }

  function buildFab() {
    if (document.querySelector('.otalk-fab') || !document.body) return;
    var a = document.createElement('a');
    a.className = 'otalk-fab';
    a.setAttribute('data-otalk', '');
    a.setAttribute('href', talkUrl());
    a.setAttribute('aria-label', ui('talk.aria'));
    var ic = document.createElement('span');
    ic.className = 'otalk-fab-ic';
    ic.setAttribute('aria-hidden', 'true');
    ic.textContent = '💬';
    var tx = document.createElement('span');
    tx.className = 'otalk-fab-t';
    tx.textContent = ui('talk.launch');
    a.appendChild(ic);
    a.appendChild(tx);
    document.body.appendChild(a);
  }

  /* ---------- 💬 떠 있는 버튼이 버튼(.btn · [복사])을 가리지 않게 ----------
     스크롤이 멈춘 뒤, 떠 있는 버튼 자리(오른쪽 아래)에 버튼이 걸리면
     상담 버튼을 잠시 투명하게 숨겨 그 버튼을 누를 수 있게 한다.
     스크롤을 다시 움직이면 바로 돌아온다. */
  function initFabDodge() {
    var fab = document.querySelector('.otalk-fab');
    if (!fab) return;
    var timer = null;
    var SEL = '.copy-btn, .btn, .collab-media, .mdl-filter, .mag-filter';
    function check() {
      timer = null;
      var f = fab.getBoundingClientRect();
      if (!f.width || !f.height) return;
      var els = document.querySelectorAll(SEL);
      var hit = false;
      for (var i = 0; i < els.length; i++) {
        var r = els[i].getBoundingClientRect();
        if (!r.width || !r.height) continue;
        if (r.bottom <= 0 || r.top >= window.innerHeight) continue;
        var ix = Math.min(f.right, r.right) - Math.max(f.left, r.left);
        var iy = Math.min(f.bottom, r.bottom) - Math.max(f.top, r.top);
        if (ix > 2 && iy > 2) { hit = true; break; }
      }
      fab.classList.toggle('is-dodging', hit);
    }
    function onMove() {
      fab.classList.remove('is-dodging');
      if (timer) clearTimeout(timer);
      timer = setTimeout(check, 160);
    }
    window.addEventListener('scroll', onMove, { passive: true });
    window.addEventListener('resize', onMove);
    setTimeout(check, 600);
  }

  /* ---------- 📱 PWA [앱으로 깔기] ---------- */
  var deferredPrompt = null;
  var installed = false;

  function isStandalone() {
    try {
      return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
    } catch (e) { return false; }
  }
  function syncInstallUi() {
    var btns = document.querySelectorAll('[data-install-app]');
    var hide = installed || isStandalone();
    for (var i = 0; i < btns.length; i++) {
      btns[i].hidden = hide;
      btns[i].setAttribute('aria-label', ui('app.installTitle'));
      btns[i].setAttribute('title', ui('app.installTitle'));
    }
  }

  function paintModal() {
    var m = document.getElementById('okappInstall');
    if (!m) return;
    var map = {
      okappTitle: 'app.installTitle', okappSub: 'app.installSub', okappIosTitle: 'app.installIosTitle',
      okappIosSteps: 'app.installIosSteps', okappAndTitle: 'app.installAndroidTitle',
      okappAndSteps: 'app.installAndroidSteps', okappNote: 'app.installNote', okappClose: 'app.installClose'
    };
    for (var id in map) {
      if (!Object.prototype.hasOwnProperty.call(map, id)) continue;
      var el = document.getElementById(id);
      if (el) el.textContent = ui(map[id]);
    }
    m.setAttribute('aria-label', ui('app.installTitle'));
  }

  function buildModal() {
    if (document.getElementById('okappInstall')) return;
    var m = document.createElement('div');
    m.className = 'okapp-modal';
    m.id = 'okappInstall';
    m.hidden = true;
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    var sheet = document.createElement('div');
    sheet.className = 'okapp-sheet';
    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'okapp-x';
    closeBtn.setAttribute('aria-label', ui('app.installClose'));
    closeBtn.innerHTML = '&#10005;';
    var h3 = document.createElement('h3'); h3.id = 'okappTitle';
    var sub = document.createElement('p'); sub.id = 'okappSub'; sub.className = 'okapp-sub';
    var s1 = document.createElement('div'); s1.className = 'okapp-step';
    var t1 = document.createElement('div'); t1.id = 'okappIosTitle'; t1.className = 'okapp-hd';
    var p1 = document.createElement('p'); p1.id = 'okappIosSteps';
    s1.appendChild(t1); s1.appendChild(p1);
    var s2 = document.createElement('div'); s2.className = 'okapp-step';
    var t2 = document.createElement('div'); t2.id = 'okappAndTitle'; t2.className = 'okapp-hd';
    var p2 = document.createElement('p'); p2.id = 'okappAndSteps';
    s2.appendChild(t2); s2.appendChild(p2);
    var note = document.createElement('p'); note.id = 'okappNote'; note.className = 'okapp-note';
    var okBtn = document.createElement('button');
    okBtn.type = 'button';
    okBtn.className = 'okapp-close';
    okBtn.id = 'okappClose';
    okBtn.textContent = ui('app.installClose');
    sheet.appendChild(closeBtn); sheet.appendChild(h3); sheet.appendChild(sub);
    sheet.appendChild(s1); sheet.appendChild(s2); sheet.appendChild(note); sheet.appendChild(okBtn);
    m.appendChild(sheet);
    document.body.appendChild(m);

    function closeModal() { m.hidden = true; }
    closeBtn.addEventListener('click', closeModal);
    okBtn.addEventListener('click', closeModal);
    m.addEventListener('click', function (ev) { if (ev.target === m) closeModal(); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !m.hidden) closeModal(); });
  }

  function openModal() {
    buildModal();
    paintModal();
    var m = document.getElementById('okappInstall');
    if (m) m.hidden = false;
  }

  function onInstallClick() {
    if (deferredPrompt && typeof deferredPrompt.prompt === 'function') {
      var ev = deferredPrompt;
      deferredPrompt = null;
      try {
        ev.prompt();
        if (ev.userChoice && typeof ev.userChoice.then === 'function') {
          ev.userChoice.then(function (c) { if (c && c.outcome === 'accepted') { installed = true; syncInstallUi(); } }).catch(function () {});
        }
        return;
      } catch (e) { /* fall through to guide */ }
    }
    openModal();
  }

  function init() {
    buildFab();
    syncTalk();
    initFabDodge();
    syncInstallUi();
    buildModal();
    paintModal();

    document.addEventListener('click', function (ev) {
      var b = ev.target && ev.target.closest ? ev.target.closest('[data-install-app]') : null;
      if (b) { ev.preventDefault(); onInstallClick(); }
    });
    document.addEventListener('onkum:lang', function () { syncTalk(); syncInstallUi(); paintModal(); });
    document.addEventListener('okc:lang', function () { syncTalk(); syncInstallUi(); paintModal(); });

    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferredPrompt = e;
    });
    window.addEventListener('appinstalled', function () {
      deferredPrompt = null;
      installed = true;
      syncInstallUi();
    });

    if ('serviceWorker' in navigator) {
      try {
        navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(function () {});
      } catch (e) {}
    }

    var reveal = document.querySelectorAll('.reveal');
    if (reveal.length && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
      for (var r = 0; r < reveal.length; r++) io.observe(reveal[r]);
    } else {
      for (var s = 0; s < reveal.length; s++) reveal[s].classList.add('in');
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
