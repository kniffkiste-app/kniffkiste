/* ============================================================
   OFFLINE: meldet den Helfer aus sw.js an
   ------------------------------------------------------------
   Das geht nur, wenn die Kniffkiste über eine Internetadresse
   geöffnet wurde. Beim Doppelklick auf index.html ist sie auch
   so ohne Internet da, weil alle Dateien auf dem PC liegen.
   ============================================================ */

/* Läuft die Kniffkiste als App vom Home-Bildschirm oder im Browser? */
const alsApp = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
const amHandy = matchMedia("(pointer: coarse)").matches;

let offlineBereit = false; // liegen alle Dateien auf dem Gerät?
let neueFassung = false;   // wurde eine neue Fassung geholt?

/* beiAenderung: wird gerufen, wenn sich einer der beiden Werte ändert */
async function starteOffline(beiAenderung) {
  if (!("serviceWorker" in navigator) || !location.protocol.startsWith("http")) return;
  const helfer = navigator.serviceWorker;
  try {
    const warSchonDa = Boolean(helfer.controller);
    await helfer.register("sw.js");
    const anmeldung = await helfer.ready; // erst fertig, wenn alle Dateien im Lager sind
    offlineBereit = true;
    if (!warSchonDa && (alsApp || !amHandy)) melde( // im Handy-Browser steht es schon im Hinweis
      "Fertig: Die Kniffkiste geht jetzt auch ohne Internet.");
    beiAenderung();

    helfer.onmessage = e => { if (e.data === "neue-fassung") { neueFassung = true; beiAenderung(); } };
    let zuletzt = 0;
    const nachsehen = () => { // höchstens einmal pro Stunde
      if (document.hidden || Date.now() - zuletzt < 3600000) return;
      zuletzt = Date.now();
      anmeldung.active.postMessage("nachsehen");
    };
    document.addEventListener("visibilitychange", nachsehen);
    if (warSchonDa) nachsehen(); else zuletzt = Date.now();
  } catch { /* zum Beispiel in der Vorschau nicht erlaubt */ }
}
