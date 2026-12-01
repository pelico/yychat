// Service Worker：游戏资源缓存（秒开）+ 通知点击聚焦聊天页
var CACHE_NAME = "yychat-games-v2";

self.addEventListener("install", function (e) {
  self.skipWaiting();
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== CACHE_NAME && k.indexOf("yychat-games-") === 0) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

// 只缓存 games/ 下的 HTML：stale-while-revalidate
// 命中缓存立即返回（秒开），同时后台拉取新版本更新缓存，避免改版后一直看到旧内容
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return;
  if (!/^\/games\/[^/]+\.html$/.test(url.pathname)) return;

  e.respondWith(
    caches.match(req).then(function (cached) {
      var network = fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (c) { c.put(req, copy); });
        }
        return res;
      });
      if (cached) {
        e.waitUntil(network.catch(function () {}));
        return cached;
      }
      return network;
    })
  );
});

self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (clientList) {
      // 找到已打开的同源页面，聚焦它
      for (var i = 0; i < clientList.length; i++) {
        var c = clientList[i];
        if (c.url && c.url.indexOf(self.location.origin) === 0 && "focus" in c) {
          try { c.postMessage({ type: "notif-click" }); } catch (err) {}
          return c.focus();
        }
      }
      // 没有打开的页面才新开
      if (self.clients.openWindow) return self.clients.openWindow("/");
    })
  );
});
