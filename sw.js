/* ONKKUM SPACE PWA — 최소 안전 서비스 워커 (2026-12-28 · VIP 1호 납품)
   · 설치 가능 조건(매니페스트 + 서비스 워커 + fetch 핸들러)을 채운다
   · 같은 출처(onkkumspace.github.io)의 GET 요청만 다룬다 — API·외부 요청은 그대로 통과
   · 네트워크 우선: 항상 최신을 받고, 성공한 응답만 캐시에 덮어쓴다(오프라인일 때만 캐시 사용) */
var CACHE = 'onkkum-shell-v6';
var SHELL = [
  '/', '/hub/', '/card/', '/luna/', '/kromi/', '/magazine/', '/magazine/business-01/', '/magazine/story-01/', '/models/', '/manifest.webmanifest',
  '/assets/onkum.css', '/assets/onkum.js', '/assets/onkum-app.js', '/assets/magazine.css', '/assets/magazine.js', '/assets/models.css', '/assets/models.js',
  '/assets/onkum-i18n-15.js', '/assets/avatar.css', '/assets/avatar.js', '/assets/char-i18n.js', '/assets/char-card.js', '/assets/char-card.css',
  '/assets/img/emblem.webp', '/assets/img/app-icon-192.png',
  '/assets/media/gangmaeul-evolve-collab-6s-poster.webp'
];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(SHELL.map(function (u) { return c.add(u).catch(function () {}); }));
  }).catch(function () {}));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k.indexOf('onkkum-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;                       // POST 등은 그대로 통과
  var u;
  try { u = new URL(req.url); } catch (err) { return; }
  if (u.origin !== self.location.origin) return;          // 워커 · 유튜브 · 폰트 등 외부 요청 그대로 통과
  if (/\.(mp4|webm|mp3|wav|m4a|ogg)$/i.test(u.pathname)) return;  // 동영상·음성은 브라우저가 직접 받게 둔다

  // 페이지 · 스크립트 · 이미지 · 매니페스트: 네트워크 우선, 오프라인일 때만 캐시 폴백
  e.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
      }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        if (req.mode === 'navigate') return caches.match('/').then(function (home) { return home || Response.error(); });
        return Response.error();
      });
    })
  );
});
