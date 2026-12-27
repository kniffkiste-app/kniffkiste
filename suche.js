/* ============================================================
   SUCHE: findet Kniffe auch mit Tippfehlern
   ------------------------------------------------------------
   So läuft eine Suche ab, zum Beispiel nach "Einfalstele":
   1. Klangschrift: beide Seiten werden vereinfacht, damit gleich
      klingende Wörter gleich aussehen (ll = l, ie = i, ä = a ...)
   2. Vergleichen: Passt das Wort genau, am Anfang, mittendrin
      oder bis auf ein, zwei falsche Buchstaben?
   3. Punkte: Ein Treffer im Titel zählt mehr als einer in den
      Schritten. Seltene Wörter zählen mehr als häufige.
   4. Sortieren: Die Karte mit den meisten Punkten steht oben.
   ============================================================ */

/* Wörter, die nichts über den Fehler sagen. Sie werden überlesen. */
const FUELLWOERTER = new Set(("der die das den dem des ein eine einen einem einer eines und oder aber ist sind war hat habe haben " +
  "wird werden wurde ich du er sie es wir ihr man mir mich dir dich sich am an auf aus bei beim bis fur im in ins mit nach " +
  "von vom vor zu zum zur nicht kein keine so wie was wo warum wenn als auch nur noch schon immer mal da dann hier dort mein meine meinem " +
  "etwas irgendwie irgendwas ganz sehr teil teile teils teilen").split(" "));

/* Schritt 1: Klangschrift. "Einfallstelle" und "Einfalstele" werden beide zu "einfalstele". */
function klang(wort) {
  return wort.toLowerCase()
    .replace(/ä|ae/g, "a").replace(/ö|oe/g, "o").replace(/ü|ue/g, "u").replace(/ß/g, "s")
    .replace(/ph|v/g, "f").replace(/th|dt/g, "t").replace(/ck/g, "k")
    .replace(/ie/g, "i").replace(/([aeiou])h(?=[^aeiou]|$)/g, "$1")
    .replace(/(.)\1+/g, "$1"); // doppelte Buchstaben zusammenziehen
}

/* Zerlegt einen Text in Wörter. */
const woerter = text => String(text).match(/[\p{L}\d]+/gu) || [];

/* Wie viele falsche Buchstaben sind erlaubt? Kurze Wörter müssen stimmen. */
const erlaubt = laenge => laenge < 4 ? 0 : laenge < 7 ? 1 : 2;

/* Zählt, wie viele Buchstaben man ändern muss, damit "gesucht" zum Anfang von
   "wort" wird. Fehlend, zu viel, falsch oder vertauscht zählt je 1. */
function abstand(gesucht, wort) {
  let vorvor, vor = Array.from({ length: wort.length + 1 }, (_, j) => j);
  for (let i = 1; i <= gesucht.length; i++) {
    const zeile = [i];
    for (let j = 1; j <= wort.length; j++) {
      const gleich = gesucht[i - 1] === wort[j - 1] ? 0 : 1;
      zeile[j] = Math.min(vor[j] + 1, zeile[j - 1] + 1, vor[j - 1] + gleich);
      if (i > 1 && j > 1 && gesucht[i - 1] === wort[j - 2] && gesucht[i - 2] === wort[j - 1])
        zeile[j] = Math.min(zeile[j], vorvor[j - 2] + 1);
    }
    vorvor = vor;
    vor = zeile;
  }
  return Math.min(...vor);
}

/* Schritt 2: Wie gut passt ein gesuchtes Wort zu einem Wort auf der Karte?
   1 = genau gleich, 0 = passt nicht. */
function guete(gesucht, wort) {
  if (gesucht === wort) return 1;
  if (wort.startsWith(gesucht)) return 0.8 + 0.15 * gesucht.length / wort.length; // je vollständiger, desto besser
  if (gesucht.length >= 4 && wort.includes(gesucht)) return 0.75;
  if (wort.length >= 4 && gesucht.startsWith(wort)) return 0.7; // "Gratbildung" enthält "Grat"
  if (wort.length >= 5 && gesucht.endsWith(wort)) return 0.4;   // "Silberstreifen" enthält "Streifen"
  const grenze = erlaubt(gesucht.length);
  if (!grenze || gesucht[0] !== wort[0] || wort.length < gesucht.length - grenze) return 0;
  if (gesucht.length < 7 && wort.length > gesucht.length + 2) return 0; // sonst wäre "Grad" fast "Granulat"
  const fehler = abstand(gesucht, wort);
  return fehler <= grenze ? 0.6 - fehler * 0.1 : 0;
}

/* Welche Texte einer Karte werden durchsucht, und wie viel zählen sie? */
const FELDER = [
  { name: "",              punkte: 10, texte: k => [k.titel] },
  { name: "Auch genannt",  punkte: 10, texte: k => k.auch || [] },
  { name: "",              punkte: 7,  texte: k => [k.problem] },
  { name: "Symptom",       punkte: 7,  texte: k => k.symptome },
  { name: "Stichwort",     punkte: 6,  texte: k => k.stichworte || [] },
  { name: "Ursache",       punkte: 4,  texte: k => k.ursachen.map(u => u.text + ". " + u.zeichen) },
  { name: "Lösung",        punkte: 2,  texte: k => k.schritte.map(s => s.tun + " " + s.achte) },
  { name: "Erklärung",     punkte: 2,  texte: k => [k.warum, k.merksatz] }
];

/* Zerlegt alle Karten einmal vorab in Wörter. Dann geht das Suchen schnell. */
function baueVerzeichnis(kniffe) {
  return kniffe.map(kniff => ({
    kniff,
    stellen: FELDER.flatMap(feld => feld.texte(kniff).filter(Boolean).map(text => ({ feld, text, woerter: woerter(text).map(klang) })))
  }));
}

/* Die Wörter einer Eingabe, nach denen es sich zu suchen lohnt.
   Einzelne Buchstaben und Füllwörter fallen weg. */
function suchwoerter(eingabe) {
  return [...new Set(woerter(eingabe).map(w => w.toLowerCase())
    .filter(w => w.length > 1 && !FUELLWOERTER.has(w.replace(/ü/g, "u")))
    .map(klang))];
}

/* Schritt 3 und 4: Punkte vergeben und sortieren.
   Ergebnis: [{ kniff, punkte, stelle, gefunden }], die beste Karte zuerst.
   "gefunden" sind die passenden Wörter, damit die App sie markieren kann. */
function suche(verzeichnis, eingabe) {
  const gesucht = suchwoerter(eingabe);
  if (!gesucht.length) return [];

  // Steht ein Wort irgendwo richtig, zählen ungefähre Treffer auf anderen Karten nur halb
  const stehtRichtig = gesucht.map(g => verzeichnis.some(v => v.stellen.some(s => s.woerter.some(w => w.startsWith(g)))));

  // Für jede Karte und jedes gesuchte Wort die beste Stelle merken
  const karten = verzeichnis.map(({ kniff, stellen }) => {
    const gefunden = new Set();
    const beste = gesucht.map((g, i) => {
      let top = { punkte: 0 };
      for (const stelle of stellen) for (const wort of stelle.woerter) {
        const ungefaehr = stehtRichtig[i] && !wort.startsWith(g) ? 0.5 : 1;
        const punkte = guete(g, wort) * ungefaehr * stelle.feld.punkte;
        if (punkte > 0) gefunden.add(wort);
        if (punkte > top.punkte) top = { punkte, stelle };
      }
      return top;
    });
    return { kniff, beste, gefunden };
  });

  // Ein Wort, das nur auf einer Karte vorkommt, verrät mehr als eines, das auf allen steht
  const seltenheit = gesucht.map((_, i) => {
    const anzahl = karten.filter(k => k.beste[i].punkte > 0).length;
    return anzahl ? Math.log2(1 + karten.length / anzahl) : 0;
  });

  const treffer = karten
    .filter(k => k.beste.filter(b => b.punkte > 0).length >= gesucht.length / 2)
    .map(k => {
      const gewichtet = k.beste.map((b, i) => ({ ...b, punkte: b.punkte * seltenheit[i] }));
      const beste = gewichtet.reduce((a, b) => b.punkte > a.punkte ? b : a);
      return { kniff: k.kniff, gefunden: k.gefunden, stelle: beste.stelle, punkte: gewichtet.reduce((s, b) => s + b.punkte, 0) };
    })
    .sort((a, b) => b.punkte - a.punkte);

  // Karten weglassen, die das Wort nur nebenbei erwähnen
  return treffer.filter(t => t.punkte >= treffer[0].punkte * 0.4);
}
