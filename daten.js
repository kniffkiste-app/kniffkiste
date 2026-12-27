/* ============================================================
   DATEN: speichern, sichern (Export) und einlesen (Import)
   ------------------------------------------------------------
   Deine Kniffe liegen im Speicher des Browsers auf diesem Gerät
   ("localStorage"). Nichts davon geht ins Internet. Löschst du
   die Browserdaten, sind sie weg. Deshalb gibt es die Sicherung
   als Datei.
   ============================================================ */

/* Macht aus Text sicheren HTML-Text. Ohne diese Zeile könnte ein
   eingetipptes "<" die Seite kaputt machen. */
const sicher = t => String(t ?? "").replace(/[&<>"']/g, z => "&#" + z.charCodeAt(0) + ";");

const FACH = "kniffkiste.v1", FACH_ENTWURF = "kniffkiste.entwurf.";
let speicherOk = true;  // wird false, wenn der Browser das Speichern verbietet
let unlesbar = false;   // wird true, wenn die gespeicherten Daten kaputt sind

/* Alles, was sich die App merkt */
let daten = { eigene: [], geholfen: {}, erledigt: {}, gesichertAm: null, ungesichert: 0, offenSeit: null };

/* ---------- Fremde Daten säubern ----------
   Eine Datei kann kaputt oder verändert sein. Darum übernehmen wir nur
   Felder, die wir kennen, und nur in der Form, die wir erwarten. */
const zeile = (t, laenge = 600) => typeof t === "string" ? t.trim().slice(0, laenge) : "";
const liste = (l, machen) => (Array.isArray(l) ? l : []).slice(0, 30).map(machen).filter(Boolean);
const zeitpunkt = t => typeof t === "string" && !isNaN(Date.parse(t)) ? new Date(t).toISOString() : new Date(0).toISOString();
const neueId = () => "k-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
const istId = id => typeof id === "string" && /^k-[a-z0-9-]{4,40}$/.test(id);

function saeubere(k) {
  if (!k || typeof k !== "object") return null;
  const sauber = {
    id: istId(k.id) ? k.id : neueId(),
    titel: zeile(k.titel, 90),
    problem: zeile(k.problem),
    auch: liste(k.auch, t => zeile(t, 60)),
    symptome: liste(k.symptome, t => zeile(t)),
    ursachen: liste(k.ursachen, u => u && zeile(u.text) ? { wo: ["material", "maschine", "werkzeug", "einstellung"].includes(u.wo) ? u.wo : "", text: zeile(u.text), zeichen: zeile(u.zeichen) } : null),
    gefahren: liste(k.gefahren, g => Object.hasOwn(GEFAHREN, g) ? g : null),
    sicherheit: zeile(k.sicherheit),
    schritte: liste(k.schritte, s => s && zeile(s.tun) ? { tun: zeile(s.tun), achte: zeile(s.achte) } : null),
    warum: zeile(k.warum, 2000),
    merksatz: zeile(k.merksatz, 200),
    erstellt: zeitpunkt(k.erstellt),
    geaendert: zeitpunkt(k.geaendert)
  };
  return sauber.titel && sauber.symptome.length && sauber.schritte.length ? sauber : null;
}

const saeubereZaehler = z => Object.fromEntries(Object.entries(z && typeof z === "object" ? z : {})
  .filter(([id, n]) => /^[a-z0-9-]{1,45}$/.test(id) && Number.isInteger(n) && n > 0 && n < 10000));

/* ---------- Speichern und Laden ---------- */
function lade() {
  let text = null;
  try {
    text = localStorage.getItem(FACH);
    localStorage.setItem("kniffkiste.probe", "1");
    localStorage.removeItem("kniffkiste.probe");
  } catch { speicherOk = false; }
  if (!text) return;
  try {
    const d = JSON.parse(text);
    daten = {
      eigene: (Array.isArray(d.eigene) ? d.eigene : []).map(saeubere).filter(Boolean),
      geholfen: saeubereZaehler(d.geholfen),
      erledigt: d.erledigt && typeof d.erledigt === "object" ? d.erledigt : {},
      gesichertAm: d.gesichertAm ? zeitpunkt(d.gesichertAm) : null,
      ungesichert: Number(d.ungesichert) || 0,
      offenSeit: d.offenSeit ? zeitpunkt(d.offenSeit) : null
    };
  } catch {
    // Unlesbar? Dann das Original beiseitelegen, statt es zu überschreiben.
    unlesbar = true;
    try { localStorage.setItem(FACH + ".unlesbar", text); } catch { /* kein Platz */ }
  }
}

function speichere() {
  try { localStorage.setItem(FACH, JSON.stringify(daten)); speicherOk = true; }
  catch { speicherOk = false; }
  return speicherOk;
}

/* Nach jeder Änderung: mitzählen, was noch in keiner Datei steht, und speichern */
function geaendertUndSpeichern() {
  daten.ungesichert++;
  daten.offenSeit ??= new Date().toISOString();
  navigator.storage?.persist?.().catch(() => {}); // Bitte an den Browser, nicht von selbst aufzuräumen
  return speichere();
}

const tageSeit = t => t ? Math.floor((Date.now() - Date.parse(t)) / 86400000) : 0;
const sicherungFaellig = () => daten.ungesichert >= 5 || (daten.ungesichert > 0 && tageSeit(daten.offenSeit) >= 3);

/* ---------- Lesen ---------- */
const alleKniffe = () => [...daten.eigene, ...KNIFFE];
const findeKniff = id => alleKniffe().find(k => k.id === id);
const geholfen = id => daten.geholfen[id] || 0;
const haken = k => k.schritte.map((_, i) => Boolean(daten.erledigt[k.id]?.[i]));

/* Diese sechs Teile gehören zu einem vollständigen Kniff */
const TEILE = [
  ["Problem", k => k.titel], ["Symptome", k => k.symptome.length], ["Ursachen", k => k.ursachen.length],
  ["Lösung", k => k.schritte.length], ["Sicherheit", k => k.sicherheit || k.gefahren?.length], ["Warum", k => k.warum]
];
const fehlendeTeile = k => TEILE.filter(([, da]) => !da(k)).map(([name]) => name);

/* ---------- Ändern ---------- */
function sichereKniff(k) { // legt neu an oder ersetzt
  const sauber = saeubere({ ...k, geaendert: new Date().toISOString() });
  if (!sauber) return null;
  const platz = daten.eigene.findIndex(x => x.id === sauber.id);
  if (platz < 0) { daten.eigene.unshift(sauber); daten.geholfen[sauber.id] = 1; } // du schreibst auf, was geholfen hat
  else daten.eigene[platz] = sauber;
  daten.erledigt[sauber.id] = [];
  geaendertUndSpeichern();
  return sauber;
}

function loescheKniff(id) {
  daten.eigene = daten.eigene.filter(k => k.id !== id);
  delete daten.geholfen[id];
  delete daten.erledigt[id];
  merkeEntwurf(id, null);
  geaendertUndSpeichern();
}

function zaehleGeholfen(id, plus) {
  daten.geholfen[id] = Math.max(0, geholfen(id) + plus);
  if (!daten.geholfen[id]) delete daten.geholfen[id];
  geaendertUndSpeichern();
}

/* ---------- Entwurf: hält fest, was noch nicht gespeichert ist ----------
   "fuer" ist "neu" oder die Kennung der Karte, die gerade geändert wird. */
function merkeEntwurf(fuer, f) {
  try { f ? localStorage.setItem(FACH_ENTWURF + fuer, JSON.stringify(f)) : localStorage.removeItem(FACH_ENTWURF + fuer); } catch { /* dann eben ohne */ }
}
function holeEntwurf(fuer) {
  try { return JSON.parse(localStorage.getItem(FACH_ENTWURF + fuer)); } catch { return null; }
}

/* ---------- Sichern als Datei (Export) ---------- */
function alsText() {
  return JSON.stringify({ app: "kniffkiste", version: 1, gesichertAm: new Date().toISOString(), kniffe: daten.eigene, geholfen: daten.geholfen }, null, 2);
}

function dateiname() {
  const h = new Date(), zwei = n => String(n).padStart(2, "0");
  return `kniffkiste-${h.getFullYear()}-${zwei(h.getMonth() + 1)}-${zwei(h.getDate())}.json`;
}

/* In der Vorschau auf claude.ai speichert die Umgebung die Datei, sonst der Browser. */
const vorschauSpeicher = window.claude?.use ? window.claude.use("downloads").catch(() => null) : null;

/* Gibt zurück: "fertig", "abgebrochen" oder "geht-nicht" */
async function sichereAlsDatei() {
  const text = alsText(), name = dateiname();
  if (vorschauSpeicher) {
    const speicher = await Promise.race([vorschauSpeicher, new Promise(r => setTimeout(r, 4000, null))]);
    if (!speicher) return "geht-nicht";
    try { await speicher.save({ filename: name, data: text }); return "fertig"; }
    catch (fehler) { return fehler?.code === "declined" ? "abgebrochen" : "geht-nicht"; }
  }
  // Handy: Teilen-Menü öffnen, dort gibt es "In Dateien sichern", AirDrop und mehr
  const datei = new File([text], name, { type: "application/json" });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [datei] })) {
    try { await navigator.share({ files: [datei] }); return "fertig"; }
    catch (fehler) { if (fehler.name === "AbortError") return "abgebrochen"; }
  }
  // PC: ganz normal herunterladen
  const link = document.createElement("a");
  link.href = URL.createObjectURL(datei);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  return "fertig";
}

function merkeSicherung() {
  daten.gesichertAm = new Date().toISOString();
  daten.ungesichert = 0;
  daten.offenSeit = null;
  speichere();
}

/* ---------- Einlesen (Import) ----------
   Einlesen ergänzt und löscht nie. Gibt es einen Kniff schon, gewinnt die neuere Fassung. */
function liesEin(text) {
  let paket;
  try { paket = JSON.parse(text); } catch { return { fehler: "Das ist keine lesbare Kniffkiste-Datei." }; }
  if (paket?.app !== "kniffkiste" || !Array.isArray(paket.kniffe)) return { fehler: "Das ist keine Kniffkiste-Datei." };
  if (paket.version > 1) return { fehler: "Die Datei stammt aus einer neueren Kniffkiste. Aktualisiere zuerst die App." };

  const bericht = { neu: 0, aktualisiert: 0, gleich: 0, unvollstaendig: 0, gesperrt: [] };
  for (const roh of paket.kniffe.slice(0, 5000)) {
    const k = saeubere(roh);
    if (!k) { bericht.unvollstaendig++; continue; }
    if (pruefeKniff(k).some(f => f.stufe === "stopp")) { bericht.gesperrt.push(k.titel); continue; }
    const platz = daten.eigene.findIndex(x => x.id === k.id);
    if (platz < 0) { daten.eigene.push(k); bericht.neu++; }
    else if (k.geaendert > daten.eigene[platz].geaendert) { daten.eigene[platz] = k; daten.erledigt[k.id] = []; bericht.aktualisiert++; }
    else bericht.gleich++;
  }
  for (const [id, n] of Object.entries(saeubereZaehler(paket.geholfen)))
    if (findeKniff(id)) daten.geholfen[id] = Math.max(geholfen(id), n);
  daten.eigene.sort((a, b) => a.erstellt < b.erstellt ? 1 : -1);
  bericht.gespeichert = bericht.neu || bericht.aktualisiert ? geaendertUndSpeichern() : speichere();
  return bericht;
}
