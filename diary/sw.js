/* Diary & Remarks – offline copy of the app page.
   The page is always fetched fresh when the network answers within 6 s (so nobody runs old code);
   with no or very weak signal the copy saved on the phone opens instead. Data calls to Google are not touched. */
const SHELL = "diary-shell-v1";
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(SHELL).then(c => c.add("./")).catch(() => {})); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
function timeout(p, ms){ return new Promise((ok, no) => { const t = setTimeout(() => no(new Error("timeout")), ms); p.then(r => { clearTimeout(t); ok(r); }, e => { clearTimeout(t); no(e); }); }); }
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  const u = new URL(r.url); if (u.origin !== self.location.origin) return;
  const scope = new URL("./", self.location).pathname;
  if (!(r.mode === "navigate" || u.pathname === scope || u.pathname === scope + "index.html")) return;
  e.respondWith(timeout(fetch(r, {cache: "no-store"}), 6000).then(res => {
    if (res && res.ok && r.mode === "navigate") { const cp = res.clone(); caches.open(SHELL).then(c => c.put("./", cp)); }
    return res;
  }).catch(() => caches.match("./", {ignoreSearch: true}).then(m => m || fetch(r))));
});
