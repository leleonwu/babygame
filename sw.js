/* 垚垚学习岛 Service Worker（仅在 HTTPS 或 localhost 安全上下文下启用；HTTP 公网测试服务器自动走浏览器缓存头） */
'use strict';

const CACHE_SHELL = 'doudou-shell-v3.9.0';
const CACHE_MEDIA = 'doudou-media-v1';
const SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './version.json',
  './css/style.css?v=3.9.0',
  './css/v3.css?v=3.9.0',
  './css/arcade.css?v=3.9.0',
  './css/season.css?v=3.9.0',
  './css/studio.css?v=3.9.0',
  './css/math-fun.css?v=3.9.0',
  './js/v3-audio-map.js?v=3.9.0',
  './js/core.js?v=3.9.0',
  './js/store.js?v=3.9.0',
  './js/bank.js?v=3.9.0',
  './js/v3-data.js?v=3.9.0',
  './js/v3-extra.js?v=3.9.0',
  './js/engines.js?v=3.9.0',
  './js/math-fun.js?v=3.9.0',
  './js/poem.js?v=3.9.0',
  './js/storybook.js?v=3.9.0',
  './js/arcade.js?v=3.9.0',
  './js/arcade2.js?v=3.9.0',
  './js/studio.js?v=3.9.0',
  './js/parent.js?v=3.9.0',
  './js/season.js?v=3.9.0',
  './js/guard.js?v=3.9.0',
  './js/app.js?v=3.9.0',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_SHELL).then(cache => cache.addAll(SHELL_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k.startsWith('doudou-shell-') && k !== CACHE_SHELL).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // version.json 永远优先拉取最新
  if (url.pathname.endsWith('/version.json')) {
    event.respondWith(fetch(req, { cache: 'no-store' }).catch(() => caches.match(req)));
    return;
  }

  // audio/ 与 img/ 按 hash 永久缓存优先（读过一次即离线秒开）
  if (url.pathname.includes('/audio/') || url.pathname.includes('/img/')) {
    event.respondWith(
      caches.open(CACHE_MEDIA).then(cache =>
        cache.match(req).then(hit => hit || fetch(req).then(res => {
          if (res.ok) cache.put(req, res.clone());
          return res;
        }))
      )
    );
    return;
  }

  // 页面与脚本：网络优先，断网回退缓存
  event.respondWith(
    fetch(req).then(res => {
      if (res.ok) {
        const clone = res.clone();
        caches.open(CACHE_SHELL).then(cache => cache.put(req, clone));
      }
      return res;
    }).catch(() => caches.match(req))
  );
});
