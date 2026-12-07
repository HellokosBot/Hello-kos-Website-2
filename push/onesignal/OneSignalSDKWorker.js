// Hello Kos welcome notification (local, tag hk-welcome). Listen first so we
// can handle our own notification without OneSignal swallowing the click.
// OneSignal notifications are left alone and handled by the script below.
self.addEventListener("notificationclick", function (event) {
  var n = event.notification;
  if (!n || n.tag !== "hk-welcome") return;
  event.stopImmediatePropagation();
  try { n.close(); } catch (e) {}
  var url = (n.data && n.data.url) || "";
  if (!url) {
    try { url = new URL("../../", self.registration.scope).href; } catch (e) { url = "/"; }
  }
  event.waitUntil((self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
    var origin;
    try { origin = new URL(url, self.location.href).origin; } catch (e) { origin = ""; }
    for (var i = 0; i < (list || []).length; i++) {
      var c = list[i];
      try {
        if (origin && c.url && new URL(c.url).origin === origin) {
          var go = c.navigate ? c.navigate(url) : Promise.resolve(c);
          return Promise.resolve(go).then(function (w) { w = w || c; return w.focus ? w.focus() : w; });
        }
      } catch (e) {}
    }
    if (self.clients.openWindow) return self.clients.openWindow(url);
  })));
});
importScripts("https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js");
