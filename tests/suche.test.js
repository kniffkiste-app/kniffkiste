/* Prüft die Suche. Aufruf: node tests/suche.test.js
   Links die Eingabe, rechts die Karte, die oben stehen muss (null = nichts gefunden). */
const fs = require("fs"), path = require("path");
const lies = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const { KNIFFE, baueVerzeichnis, suche } = new Function(lies("kniffe.js") + lies("suche.js") + "return { KNIFFE, baueVerzeichnis, suche }")();

const FAELLE = [
  // richtig geschrieben
  ["Grat", "grat"], ["Einfallstellen", "einfallstellen"], ["Schlieren", "schlieren"], ["Brandstelle", "brandstellen"], ["Teil wird nicht voll", "nicht-voll"],
  // Tippfehler
  ["Einfalstele", "einfallstellen"], ["einfahlstellen", "einfallstellen"], ["Enifallstellen", "einfallstellen"], ["Schliren", "schlieren"], ["schleiren", "schlieren"],
  ["Schlihren", "schlieren"], ["Brantstelle", "brandstellen"], ["schwartz", "brandstellen"], ["Grad", "grat"], ["Schwimhaut", "grat"], ["unvolständig", "nicht-voll"],
  ["Fertiefung", "einfallstellen"], ["silprige streifen", "schlieren"], ["Kurzschus", "nicht-voll"], ["Diseleffekt", "brandstellen"], ["feuchtikeit", "schlieren"],
  // halb getippt
  ["einf", "einfallstellen"], ["schl", "schlieren"], ["bran", "brandstellen"], ["stre", "schlieren"],
  // Umlaute anders geschrieben
  ["steht ueber", "grat"], ["steht über", "grat"], ["Ueberspritzung", "grat"],
  // Werkstattsprache und ganze Sätze
  ["Delle", "einfallstellen"], ["Delle in der Oberfläche", "einfallstellen"], ["schwarzer Fleck", "brandstellen"], ["verkohlt", "brandstellen"], ["Blasen", "schlieren"],
  ["Ecke fehlt", "nicht-voll"], ["da fehlt was am Teil", "nicht-voll"], ["am Rand steht was über", "grat"], ["scharfe Kante", "grat"], ["nasses Granulat", "schlieren"],
  ["das Teil hat Streifen", "schlieren"], ["halbes teil", "nicht-voll"], ["teil streifen", "schlieren"], ["eingedellt", "einfallstellen"], ["Brandflecken", "brandstellen"], ["Oberfläche ist eingesunken", "einfallstellen"], ["Kunststoff läuft über den Rand", "grat"], ["Dieseleffekt", "brandstellen"], ["diesel effekt", "brandstellen"], ["Gratbildung", "grat"], ["Silberstreifen", "schlieren"],
  // Ursachen
  ["Rückstromsperre", "nicht-voll"], ["Massepolster schwankt", "nicht-voll"], ["Schließkraft zu niedrig", "grat"], ["Entlüftung", "brandstellen"],
  // Unsinn
  ["xyzabc", null], ["Pizza", null], ["Kaffeemaschine", null], ["???", null], ["", null], ["der die das", null], ["S", null]
];

const verzeichnis = baueVerzeichnis(KNIFFE);
let fehler = 0;

// Hier darf nur diese eine Karte kommen, alles andere wäre Ballast
const NUR_EINE = ["Einfalstele", "Einfallstellen", "Grat", "Schliren", "Brantstelle", "Dieseleffekt", "Delle", "Kurzschuss", "teil streifen"];

for (const [eingabe, erwartet] of FAELLE) {
  const t = suche(verzeichnis, eingabe), oben = t[0]?.kniff.id ?? null;
  const gut = oben === erwartet && !(NUR_EINE.includes(eingabe) && t.length > 1);
  if (!gut) fehler++;
  if (!gut || process.argv[2] === "alles") console.log(gut ? "OK    " : "FEHLER", JSON.stringify(eingabe), "->", t.map(x => x.kniff.id + " " + x.punkte.toFixed(1)).join(", ") || "nichts", gut ? "" : "| erwartet: " + erwartet);
}
console.log(fehler ? `${fehler} von ${FAELLE.length} falsch` : `Alle ${FAELLE.length} Suchen richtig`);

// Reicht das Tempo auch für 1000 Karten?
const viele = baueVerzeichnis(Array.from({ length: 200 }, () => KNIFFE).flat());
const start = performance.now();
for (let i = 0; i < 10; i++) suche(viele, "Einfalstele am Rand");
console.log(`1000 Karten: ${((performance.now() - start) / 10).toFixed(0)} ms je Suche`);
process.exitCode = fehler ? 1 : 0;
