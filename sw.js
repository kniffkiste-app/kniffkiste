/* ============================================================
   SW ("Service Worker"): macht die Kniffkiste offline nutzbar
   ------------------------------------------------------------
   Dieses kleine Programm läuft im Hintergrund, zwischen App und
   Internet. Wie ein Lagerist: Beim ersten Besuch holt es alle
   Dateien ins Lager. Danach gibt es sie immer aus dem Lager
   heraus, auch ohne Netz. Bei jedem Start mit Netz sieht es nach,
   ob es neue Teile gibt.

   Neue Datei in der App? Dann hier in die Liste eintragen.
   ============================================================ */
const LAGER = "kniffkiste-lager";
const DATEIEN = [
  "index.html", "schriften.css", "stil.css", "manifest.json",
  "kniffe.js", "bilder.js", "regeln.js", "daten.js", "suche.js", "formular.js", "offline.js", "app.js",
  "symbole/symbol-180.png", "symbole/symbol-192.png", "symbole/symbol-512.png"
];

/* Holt alle Dateien und tauscht aus, was sich geändert hat.
   Erst wenn wirklich alle da sind, kommt etwas ins Lager. Bricht das
   Netz mittendrin ab, bleibt die alte Fassung vollständig erhalten. */
async function aktualisiere() {
  const lager = await caches.open(LAGER);
  const geholt = await Promise.all(DATEIEN.map(async name => {
    const antwort = await fetch(name, { cache: "no-cache" });
    if (!antwort.ok) throw new Error(name + " fehlt");
    return { name, inhalt: await antwort.arrayBuffer(), art: antwort.headers.get("content-type") || "" };
  }));
  let geaendert = false;
  for (const { name, inhalt, art } of geholt) {
    const alt = await lager.match(name);
    if (alt && gleich(await alt.arrayBuffer(), inhalt)) continue;
    // "no-cache" heißt: Der Browser muss jedes Mal hier im Lager nachfragen. Sonst zeigt er
    // nach einer Aktualisierung noch eine Weile die alte Datei aus seinem Kurzzeitspeicher.
    await lager.put(name, new Response(inhalt, { headers: { "content-type": art, "cache-control": "no-cache" } }));
    geaendert = true;
  }
  return geaendert;
}

function gleich(a, b) {
  if (a.byteLength !== b.byteLength) return false;
  const x = new Uint8Array(a), y = new Uint8Array(b);
  return x.every((wert, i) => wert === y[i]);
}

self.addEventListener("install", e => e.waitUntil(aktualisiere().then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

/* Die App fragt beim Start: Gibt es etwas Neues? */
self.addEventListener("message", e => {
  if (e.data !== "nachsehen") return;
  e.waitUntil(aktualisiere().then(neu => { if (neu) e.source.postMessage("neue-fassung"); }).catch(() => { /* kein Netz, dann eben später */ }));
});

/* Jede Anfrage der App: zuerst ins Lager schauen, sonst ins Netz */
self.addEventListener("fetch", e => {
  const anfrage = e.request;
  if (anfrage.method !== "GET" || !anfrage.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const lager = await caches.open(LAGER);
    return await lager.match(anfrage.mode === "navigate" ? "index.html" : anfrage, { ignoreSearch: true }) || fetch(anfrage);
  })());
});
