"use strict";
/* ============================================================
   APERTA & SOLTA v2.1.0 — Service Worker (cache-first, offline)
   ============================================================ */
var CACHE = "apertaesolta-v2.1.0";
var ASSETS = [
  "./",
  "./index.html",
  "./css/style.css",
  "./js/games.js",
  "./js/app.js",
  "./manifest.webmanifest",
  "./icons/icon.svg"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE)
      .then(function (c) { return c.addAll(ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== CACHE; })
          .map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      if (hit) return hit;
      return fetch(e.request).then(function (res) {
        try {
          if (res && res.ok && e.request.url.indexOf("http") === 0) {
            var copy = res.clone();
            caches.open(CACHE).then(function (c) { c.put(e.request, copy); }).catch(function () {});
          }
        } catch (err) {}
        return res;
      }).catch(function () {
        return caches.match("./index.html");
      });
    })
  );
});
