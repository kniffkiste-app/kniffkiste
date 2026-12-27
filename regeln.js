/* ============================================================
   REGELN: passt auf, was in die Kiste kommt
   ------------------------------------------------------------
   Zwei Arten von Funden:
   - "stopp":   Text könnte zum Umgehen einer Schutzeinrichtung
                anleiten. So wird ein Kniff nicht gespeichert.
   - "hinweis": eine Schutzeinrichtung kommt vor, oder es könnte
                ein Firmengeheimnis oder ein Name sein. Die App
                fragt nach, du entscheidest.
   Die Prüfung sucht nur nach typischen Mustern. Sie ist eine
   Hilfe und ersetzt nicht das eigene Nachdenken.
   ============================================================ */

/* Gefahren zum Antippen. Aus jeder wird ein fertiger Satz auf der Karte. */
const GEFAHREN = {
  heiss:   { name: "Heiß", satz: "Verbrennungsgefahr: Trage Hitzeschutzhandschuhe und lass Teile erst abkühlen." },
  scharf:  { name: "Scharf", satz: "Schnittgefahr: Trage Schnittschutzhandschuhe, aber nie an drehenden Teilen." },
  quetsch: { name: "Quetschen, Einziehen", satz: "Greife nur in die Maschine, wenn sie abgeschaltet und gegen Wiedereinschalten gesichert ist." },
  druck:   { name: "Druck", satz: "Mach Leitungen und Speicher drucklos, bevor du sie öffnest." },
  strom:   { name: "Strom", satz: "Arbeiten an elektrischen Teilen darf nur eine Elektrofachkraft ausführen." },
  chemie:  { name: "Dämpfe, Chemie", satz: "Sorge für frische Luft und halte dich an das Sicherheitsdatenblatt." },
  last:    { name: "Schwere Teile", satz: "Stell dich nie unter schwebende Lasten und nimm ein Hebezeug." },
  keine:   { name: "Nichts Besonderes", satz: "Beim Erfassen wurde keine besondere Gefahr genannt." }
};

/* Wörter für Schutzeinrichtungen. Schutzhandschuhe, Gesichtsschutz und Ähnliches zählen nicht dazu. */
const SCHUTZ = "(?:schutz(?:tür|gitter|haube|zaun|einrichtung|abdeckung|scheibe)[a-zäöüß]*|(?:^|[^a-zäöüß])schutz(?!hand|brill|schuh|kleid|ausr|gas|leiter|foli|kapp|schicht|lack|öl)[a-zäöüß]*|lichtschranken?|lichtgitter[ns]?|lichtvorh[aä]ng[a-z]*|not-?\\s?(?:aus|halt)(?:-?[a-zäöüß]+)?|sicherheits(?:schalter|kreis|t[uü]r|abfrage|einrichtung)[a-zäöüß]*|t[uü]r(?:schalter|kontakt|verriegelung)[a-zäöüß]*|endschalter[ns]?|verriegelung(?:en)?|zweihand[a-zäöüß]*|trittmatten?|zuhaltung(?:en)?|bws|muting|zustimm(?:taster|schalter)|zweiten? (?:taster|knopf))";
/* Diese Wörter meinen zusammen mit einer Schutzeinrichtung fast immer das Umgehen, ... */
const TRICK = "(?:überbrück|ueberbrück|umgeh(?!end)|umgangen|umging|aushebel|ausgehebelt|manipulier|austricks|ausgetrickst|abkleb|abgekleb|zukleb|zugekleb|lahmleg|lahmgelegt|kurzgeschl|kurzschließ|gebrückt|brücke(?![a-zäöüß])|stummgeschalt|stummschalt|kabelbinder|klebeband|panzertape|zugebunden|festgebunden|zubinden|festbinden|festgeklemmt|festklemm|einklemm|eingeklemmt)";
/* ... diese nur, wenn sie im selben Satzteil dicht dabeistehen. */
const AUSSER_BETRIEB = "(?:deaktivier|außer betrieb|weggebaut|weggenommen|abgedeckt|abdecken|draht|dauerhaft|schraubendreher|ausgehängt|aushäng|ausgesteckt|rausgezogen|weglass|weggelass|entfern|abmontier|abgebaut|abbau|abklemm|abgeklemm|abschalt|abgeschalt|ausschalt|ausgeschalt|absteck|abgesteck|magnet|offen\\s?lass|offen\\s?gelass|auf\\s?lass)";
const UMGEHEN = [
  { ganzerSatz: true,  muster: new RegExp(`${SCHUTZ}.*?${TRICK}`, "i") },
  { ganzerSatz: true,  muster: new RegExp(`${TRICK}.*?${SCHUTZ}`, "i") },
  { ganzerSatz: false, muster: new RegExp(`${SCHUTZ}.{0,30}?${AUSSER_BETRIEB}`, "i") },
  { ganzerSatz: false, muster: new RegExp(`${AUSSER_BETRIEB}.{0,30}?${SCHUTZ}`, "i") },
  { ganzerSatz: false, muster: new RegExp(`(?:bei|mit|trotz) (?:offene|geöffnete|ausgeschaltete|abgeschaltete)[rnm]? ${SCHUTZ}`, "i") },
  { ganzerSatz: false, muster: new RegExp(`ohne ${SCHUTZ}`, "i") }
];
const VERNEINT = /(?:^|[^\p{L}])(?:nie|niemals|nicht|kein|keine|keinen|keiner|keinesfalls|verboten|statt)(?![\p{L}])/iu;

/* Findet Sätze, die zum Umgehen anleiten könnten. "Schutztür nie überbrücken" ist dagegen
   ein guter Rat. Darum muss das Verneinen im Fund selbst oder direkt davor stehen. */
function umgehtSchutz(satz) {
  return UMGEHEN.some(({ ganzerSatz, muster }) => (ganzerSatz ? [satz] : satz.split(/[,;:]/)).some(stueck => {
    const fund = stueck.match(muster);
    if (!fund) return false;
    const davor = stueck.slice(0, fund.index).split(/[,;:]/).pop().slice(-30);
    const danach = stueck.slice(fund.index + fund[0].length).match(/^[\p{L}]*(?: ist| sind)? (?:streng )?verboten/iu);
    return !danach && !VERNEINT.test(davor + fund[0]);
  }));
}

const HINWEISE = [
  { art: "ein genauer Einstellwert", rat: "Schreib lieber die Richtung, zum Beispiel „etwas höher“.",
    muster: /\d+(?:[.,]\d+)?\s?(?:°\s?C?|grad\b|bar\b|kn\b|mpa\b|mm\/s|cm³|u\/min|1\/min|sek(?:unden?)?\b|s\b|ms\b|nm\b|%)/i },
  { art: "ein Firmenname", rat: "Lass Firmen- und Kundennamen weg.", muster: /\S+ (?:GmbH|AG|KG|SE|OHG|e\.\s?K\.)(?![\p{L}])/u },
  { art: "ein Personenname", rat: "Schreib lieber „ein Kollege“ oder „der Werkzeugbau“.", muster: /\b(?:Herrn?|Frau) \p{Lu}\p{L}+/u },
  { art: "eine E-Mail-Adresse", rat: "Lass Kontaktdaten weg.", muster: /\S+@\S+\.\S+/ },
  { art: "eine Telefonnummer", rat: "Lass Kontaktdaten weg.", muster: /(?:\+|\b0)\d[\d\s/-]{6,}\d/ }
];

/* Prüft einen Text und gibt alle Funde zurück: [{ stufe, fund, text }] */
function pruefeText(text) {
  const funde = [];
  for (const satz of String(text).split(/[.!?\n]+/)) {
    if (umgehtSchutz(satz))
      funde.push({ stufe: "stopp", fund: satz.trim(), text: "Das klingt nach dem Umgehen einer Schutzeinrichtung. So etwas gehört nicht in die Kiste." });
  }
  // Zweites Netz: Keine Wortliste kennt alle Umschreibungen. Darum fragt die App bei jeder Schutzeinrichtung nach.
  const schutz = String(text).match(new RegExp(`${SCHUTZ}|(?:schutz)?hauben?(?![a-zäöüß])`, "i"));
  if (schutz && !funde.length) funde.push({ stufe: "hinweis", fund: schutz[0].trim(), text: "Bleibt diese Schutzeinrichtung bei deinem Weg die ganze Zeit in Betrieb? Speichere nur, wenn du sicher Ja sagen kannst." });
  for (const h of HINWEISE) {
    const fund = String(text).match(h.muster);
    if (fund) funde.push({ stufe: "hinweis", fund: fund[0].trim(), text: `Das könnte ${h.art} sein. ${h.rat}` });
  }
  return funde;
}

/* Prüft alle Texte eines Kniffs auf einmal. */
function pruefeKniff(k) {
  const texte = [k.titel, k.problem, k.sicherheit, k.warum, k.merksatz, ...(k.auch || []), ...(k.symptome || []),
    ...(k.ursachen || []).flatMap(u => [u.text, u.zeichen]), ...(k.schritte || []).flatMap(s => [s.tun, s.achte])];
  return pruefeText(texte.filter(Boolean).join("\n"));
}
