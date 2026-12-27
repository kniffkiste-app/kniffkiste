/* Prüft die Sicherheitsregeln und das Einlesen. Aufruf: node tests/regeln.test.js */
const fs = require("fs"), path = require("path");
const lies = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const lager = {};
const localStorage = { getItem: k => lager[k] ?? null, setItem: (k, v) => { lager[k] = String(v); }, removeItem: k => { delete lager[k]; } };
const app = new Function("localStorage", "window", "navigator", lies("kniffe.js") + lies("regeln.js") + lies("daten.js") +
  "return { KNIFFE, pruefeText, pruefeKniff, saeubere, sichereKniff, loescheKniff, alsText, liesEin, lade, geholfen, sicherungFaellig, stand: () => daten }")(localStorage, {}, {});

let fehler = 0, anzahl = 0;
const pruefe = (name, gut, extra = "") => { anzahl++; if (!gut) { fehler++; console.log("FEHLER", name, extra); } };
const stufe = (text, art) => app.pruefeText(text).some(f => f.stufe === art);

// Das darf nicht in die Kiste
for (const t of ["Schutztür überbrückt, dann lief es", "Lichtschranke mit Klebeband abkleben", "Den Sicherheitsschalter mit einem Magneten austricksen", "Magnet an den Türschalter halten",
  "Endschalter überbrücken", "einfach die Schutzhaube abmontieren", "Not-Aus lahmlegen", "Lichtvorhang ausschalten", "Bei geöffneter Schutztür verfahren", "Trittmatte umgehen",
  "Lichtschranke überbrücken, sonst geht es nicht", "Zweihandbedienung umgangen", "Schutzgitter offen lassen", "Verriegelung manipulieren", "ohne Schutzhaube laufen lassen", "Schutzeinrichtung deaktivieren", "Überbrücke den Schutzschalter", "Schutztür kurz ausgehebelt",
  "Schutztür mit Draht zugebunden", "Sicherheitsschalter gebrückt", "Brücke in die Lichtschranke eingebaut", "Schutzgitter weggebaut", "Den zweiten Taster mit Holz eingeklemmt", "BWS stummgeschaltet"])
  pruefe("soll sperren: " + t, stufe(t, "stopp"));
// Das ist erlaubt
for (const t of ["Schutztür nie überbrücken", "Die Lichtschranke darf nicht umgangen werden", "Blockiert der Auswerfer, Not-Halt drücken", "Umgehend Not-Halt drücken", "Schutzfolie entfernen", "Schutzhandschuhe anziehen",
  "Endschalter ausgebaut und erneuert", "Lichtschranke gereinigt", "Schutztür geschlossen und neu gestartet", "Überbrücke niemals eine Schutzeinrichtung", "Auswerfer gereinigt und gefettet", "Verriegelung war verschmutzt, gereinigt",
  "Sicherheitsschalter überbrücken ist verboten", "Grat entfernen", "Schutzbrille aufsetzen", "Maschine ausschalten, dann Schutztür öffnen", "Nie ohne Schutzhaube arbeiten", "Magnet am Trichter gereinigt"])
  pruefe("soll erlauben: " + t, !stufe(t, "stopp"), JSON.stringify(app.pruefeText(t)));
// Zweites Netz: Kommt eine Schutzeinrichtung vor, muss die App nachfragen
for (const t of ["Lichtvorhang weggedreht", "Schutzhaube bleibt ab, geht schneller", "Haube abgenommen", "Ersatzschlüssel in die Zuhaltung gesteckt", "Schutztür klemmte, Scharnier geölt"]) pruefe("soll nachfragen: " + t, stufe(t, "hinweis") || stufe(t, "stopp"));
for (const t of ["Gesichtsschutz tragen", "Hitzeschutzhandschuhe anziehen", "Rostschutz aufgetragen", "Schutzbrille aufsetzen"]) pruefe("soll nicht nachfragen: " + t, !app.pruefeText(t).length, JSON.stringify(app.pruefeText(t)));
// Hinweise
for (const t of ["Temperatur auf 240 °C gestellt", "Nachdruck 450 bar", "Müller GmbH", "Herr Schmidt hat es gezeigt", "Ruf an unter 0571 1234567", "schreib an a@b.de", "Nachdruckzeit 4,5 s", "Drehmoment 12 Nm"]) pruefe("soll hinweisen: " + t, stufe(t, "hinweis"));
for (const t of ["Nachdruck etwas gesenkt", "3 Schrauben nachgezogen", "Nach 5 Zyklen war es weg", "Düse gereinigt", "2 Stunden getrocknet"]) pruefe("kein Hinweis: " + t, !app.pruefeText(t).length, JSON.stringify(app.pruefeText(t)));
for (const k of app.KNIFFE) pruefe("Beispielkarte sauber: " + k.id, app.pruefeKniff(k).every(f => f.text.startsWith("Bleibt diese Schutzeinrichtung")), JSON.stringify(app.pruefeKniff(k)));

// Speichern, sichern, einlesen
const neu = (titel, mehr = {}) => ({ titel, symptome: ["Streifen"], schritte: [{ tun: "Gereinigt", achte: "" }], gefahren: ["heiss"], erstellt: new Date().toISOString(), ...mehr });
const a = app.sichereKniff(neu("Erster")), b = app.sichereKniff(neu("Zweiter <b>fett</b>"));
pruefe("zwei gespeichert", app.stand().eigene.length === 2 && app.geholfen(a.id) === 1);
const datei = app.alsText();
app.lade(); pruefe("nach Neustart noch da", app.stand().eigene.length === 2 && app.stand().eigene.some(k => k.titel === "Zweiter <b>fett</b>"));
let r = app.liesEin(datei); pruefe("doppelt einlesen ändert nichts", r.gleich === 2 && r.neu === 0 && app.stand().eigene.length === 2, JSON.stringify(r));
app.loescheKniff(a.id); r = app.liesEin(datei); pruefe("gelöschter kommt aus der Datei zurück", r.neu === 1 && app.stand().eigene.length === 2);
const paket = JSON.parse(datei);
paket.kniffe.find(k => k.id === b.id).titel = "Neuer Titel"; paket.kniffe.find(k => k.id === b.id).geaendert = "2099-01-01T00:00:00.000Z";
r = app.liesEin(JSON.stringify(paket)); pruefe("neuere Fassung gewinnt", r.aktualisiert === 1 && app.stand().eigene.find(k => k.id === b.id).titel === "Neuer Titel");
r = app.liesEin(datei); pruefe("ältere Fassung überschreibt nicht", r.aktualisiert === 0 && app.stand().eigene.find(k => k.id === b.id).titel === "Neuer Titel");
for (const [name, text] of [["Unsinn", "hallo"], ["leer", ""], ["fremdes JSON", "{\"a\":1}"], ["null", "null"], ["Zahl", "5"], ["neuere Version", "{\"app\":\"kniffkiste\",\"version\":2,\"kniffe\":[]}"]]) pruefe("weist ab: " + name, app.liesEin(text).fehler);
const vorher = app.stand().eigene.length;
r = app.liesEin(JSON.stringify({ app: "kniffkiste", version: 1, kniffe: [null, 5, "x", {}, { titel: "nur Titel" }, neu("Böse", { id: "\"><img src=x>", symptome: [{}, "ok", 7], ursachen: [{ wo: "x<", text: "u" }], gefahren: ["__proto__", "heiss"], fremd: "weg" }), neu("Umgehen", { schritte: [{ tun: "Schutztür überbrücken" }] })], geholfen: { "__proto__": 5, grat: 3, einfallstellen: -2, schlieren: "9" } }));
pruefe("kaputte Einträge übersprungen", r.unvollstaendig === 5 && r.neu === 1 && r.gesperrt.length === 1 && app.stand().eigene.length === vorher + 1, JSON.stringify(r));
const boese = app.stand().eigene.find(k => k.titel === "Böse");
pruefe("nur bekannte Felder", /^k-/.test(boese.id) && boese.symptome.join() === "ok" && boese.ursachen[0].wo === "" && boese.gefahren.join() === "heiss" && !("fremd" in boese), JSON.stringify(boese));
pruefe("Zähler gesäubert", app.geholfen("grat") === 3 && !app.geholfen("einfallstellen") && !app.geholfen("schlieren"));
pruefe("an Sicherung erinnern", app.sicherungFaellig());
lager["kniffkiste.v1"] = "{kaputt"; app.lade(); pruefe("kaputter Speicher bleibt erhalten", lager["kniffkiste.v1.unlesbar"] === "{kaputt");

console.log(fehler ? `${fehler} von ${anzahl} Prüfungen falsch` : `Alle ${anzahl} Prüfungen richtig`);
process.exitCode = fehler ? 1 : 0;
