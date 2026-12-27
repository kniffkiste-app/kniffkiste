/* ============================================================
   BILDER: alle Zeichnungen der App
   ------------------------------------------------------------
   Die Bilder sind "SVG": Zeichnungen aus Linien und Flächen,
   beschrieben als Text. Vorteil: immer scharf, winzig klein und
   die Farben wechseln im Dunkelmodus mit.
   Farben wie var(--teil) kommen aus stil.css.
   ============================================================ */

/* Ein Zahnrad ausrechnen: abwechselnd außen (Zahn) und innen (Lücke). */
function zahnrad(mx, my, aussen, innen, zaehne) {
  let punkte = [];
  for (let i = 0; i < zaehne; i++) {
    const winkel = (i / zaehne) * Math.PI * 2, teil = (Math.PI * 2) / zaehne;
    for (const [anteil, radius] of [[0, innen], [0.18, aussen], [0.5, aussen], [0.68, innen]]) {
      const w = winkel + anteil * teil;
      punkte.push((mx + Math.cos(w) * radius).toFixed(1) + " " + (my + Math.sin(w) * radius).toFixed(1));
    }
  }
  return "M" + punkte.join("L") + "Z";
}
const RAD = zahnrad(150, 76, 64, 51, 14);

/* Beschriftung mit Zeigelinie: von der Schrift (x,y) zum Fehler (zx,zy). */
function marke(text, x, y, zx, zy) {
  const start = zy > y ? y + 5 : y - 15; // Linie beginnt unter oder über der Schrift
  return `<g class="marke"><path d="M${x} ${start}L${zx} ${zy}" stroke="var(--tinte)" stroke-width="2"/>
    <circle cx="${zx}" cy="${zy}" r="4" fill="var(--tinte)"/>
    <text x="${x}" y="${y}" text-anchor="middle">${text}</text></g>`;
}

/* Eine Schliere: ein lang gezogener Bogen, die Spitze (x,y) zeigt in Fließrichtung. */
const schliere = ([x, y, lang, hoch, dick]) =>
  `<path d="M${x - lang} ${y - hoch}Q${x} ${y - hoch * 0.7} ${x} ${y}Q${x} ${y + hoch * 0.7} ${x - lang} ${y + hoch}" stroke-width="${dick}"/>`;

/* --- Fehlerbilder: so sieht es am Teil aus ------------------ */
const FEHLERBILD = {
  "grat": `
    <ellipse cx="150" cy="128" rx="116" ry="20" fill="var(--schatten)"/>
    <path d="M40 112Q34 100 48 95Q58 86 72 88L228 88Q246 84 252 95Q268 100 260 110Q264 120 244 124Q236 134 214 134Q196 142 172 138Q150 145 126 139Q104 143 88 135Q66 136 60 126Q42 123 40 112Z" fill="var(--teil-licht)" stroke="var(--teil)" stroke-width="1.5"/>
    <path d="M66 50V108Q66 130 150 130Q234 130 234 108V50Z" fill="var(--teil)"/>
    <path d="M178 50V129Q234 126 234 108V50Z" fill="var(--teil-dunkel)"/>
    <ellipse cx="150" cy="50" rx="84" ry="23" fill="var(--teil-licht)"/>
    <ellipse cx="150" cy="51" rx="66" ry="16" fill="var(--teil)"/>
    <path d="M86 47A66 16 0 0 1 214 47A66 13 0 0 0 86 47Z" fill="var(--teil-dunkel)"/>
    ${marke("Grat", 290, 70, 252, 106)}`,

  "einfallstellen": `
    <path d="M30 138H236L292 96H96Z" fill="var(--schatten)"/>
    <path d="M78 88H94V132H78ZM170 88H186V132H170Z" fill="var(--teil)"/>
    <path d="M94 88H124L124 110L94 132ZM186 88H216V110L186 132Z" fill="var(--teil-dunkel)"/>
    <path d="M34 76H226L286 32H94Z" fill="var(--teil-licht)"/>
    <path d="M34 76H226V90H34Z" fill="var(--teil)"/>
    <path d="M226 76L286 32V46L226 90Z" fill="var(--teil-dunkel)"/>
    <g stroke-linecap="round" fill="none">
      <path d="M91 70L134 38M183 70L226 38" stroke="var(--teil)" stroke-width="13"/>
      <path d="M88 68L131 36M180 68L223 36" stroke="var(--teil-dunkel)" stroke-width="4"/>
      <path d="M97 72L140 40M189 72L232 40" stroke="var(--glanz)" stroke-width="2.5"/>
    </g>
    ${marke("Mulde über der Rippe", 92, 20, 112, 54)}`,

  "schlieren": `
    <g transform="translate(18 0)">
    <path d="M66 134H282V142H66Z" fill="var(--schatten)"/>
    <path d="M-6 70H34L64 54V106L34 90H-6Z" fill="var(--teil-dunkel)"/>
    <rect x="62" y="26" width="214" height="108" rx="8" fill="var(--teil-dunkel)"/>
    <rect x="62" y="22" width="214" height="106" rx="8" fill="var(--teil)"/>
    <path d="M70 26H268" stroke="var(--teil-licht)" stroke-width="3" stroke-linecap="round"/>
    <g fill="none" stroke="var(--silber)" stroke-linecap="round">
      ${[[176, 48, 92, 9, 5], [262, 62, 74, 6, 3], [216, 80, 134, 9, 6], [264, 98, 78, 7, 3.5], [168, 110, 84, 8, 4.5]].map(schliere).join("")}
    </g></g>
    ${marke("Anguss", 38, 126, 32, 81)}`,

  "brandstellen": `
    <path d="M40 104L150 146L286 100L170 70Z" fill="var(--schatten)"/>
    <path d="M44 56L146 92V132L44 94Z" fill="var(--natur)"/>
    <path d="M146 92L268 54V92L146 132Z" fill="var(--natur-dunkel)"/>
    <path d="M44 56L168 22L268 54L146 92Z" fill="var(--natur-licht)"/>
    <path d="M78 56L167 32L234 54L147 80Z" fill="var(--natur-dunkel)"/>
    <path d="M88 58L167 37L224 55L147 78Z" fill="var(--natur)"/>
    <path d="M238 45L268 54V80Q258 84 254 76Q246 80 242 70Q232 70 236 60Q226 54 238 45Z" fill="#6b3a1c"/>
    <path d="M248 48L268 54V72Q260 74 257 68Q249 68 250 60Q243 54 248 48Z" fill="#17100c"/>
    ${marke("Brandstelle", 264, 140, 262, 70)}`,

  "nicht-voll": `
    <defs><clipPath id="voll"><path d="M70 0H166Q186 14 178 34Q170 52 188 66Q202 80 184 98Q174 112 184 130Q186 146 170 160H70Z"/></clipPath></defs>
    <ellipse cx="150" cy="146" rx="70" ry="9" fill="var(--schatten)"/>
    <path d="${RAD}" fill="none" stroke="var(--tinte)" stroke-width="1.8" stroke-dasharray="5 5" opacity=".65"/>
    <g clip-path="url(#voll)">
      <path d="${RAD}" fill="var(--teil-dunkel)" transform="translate(0 7)"/>
      <path d="${RAD}" fill="var(--teil)"/>
      <circle cx="150" cy="76" r="36" fill="var(--teil-licht)"/>
    </g>
    <circle cx="150" cy="76" r="14" fill="var(--grund)"/>
    <path d="M136 76A14 14 0 0 1 164 76A14 11 0 0 0 136 76Z" fill="var(--teil-dunkel)"/>
    ${marke("fehlt", 262, 40, 203, 66)}`
};

/* --- Erklärbilder: so funktioniert es im Werkzeug ----------- */
const pfeil = (x1, y1, x2, y2, farbe = "var(--tinte)") =>
  `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${farbe}" stroke-width="5" marker-end="url(#spitze${farbe === "#fff" ? "W" : ""})"/>`;
const SPITZEN = `<defs>
  <marker id="spitze" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto"><path d="M0 0L10 5L0 10Z" fill="var(--tinte)"/></marker>
  <marker id="spitzeW" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3" markerHeight="3" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#fff"/></marker></defs>`;

const ERKLAERBILD = {
  "grat": {
    text: "Schnitt durch das Werkzeug: Die Schmelze drückt nach außen und läuft in den Spalt.",
    bild: `${SPITZEN}
      <path d="M52 10H164V120H52ZM176 10H288V120H176Z" fill="var(--stahl)"/>
      <path d="M166 22H174V108H166Z" fill="var(--schmelze)"/>
      <rect x="112" y="40" width="116" height="50" rx="6" fill="var(--schmelze)"/>
      ${pfeil(160, 65, 128, 65, "#fff")}${pfeil(180, 65, 212, 65, "#fff")}
      ${pfeil(8, 65, 40, 65)}${pfeil(332, 65, 300, 65)}
      <text x="4" y="142">Schließkraft</text><text x="336" y="142" text-anchor="end">Schließkraft</text>
      <text x="170" y="142" text-anchor="middle">Grat im Spalt</text>`
  },
  "einfallstellen": {
    text: "Schnitt durch das Teil: Der heiße Kern über der Rippe schrumpft zuletzt und zieht die Haut nach unten.",
    bild: `${SPITZEN}
      <path d="M20 34H140Q170 50 200 34H320V74H196V126H144V74H20Z" fill="var(--teil)"/>
      <path d="M20 34H140Q170 50 200 34H320" fill="none" stroke="var(--tinte)" stroke-width="3"/>
      <ellipse cx="170" cy="72" rx="25" ry="19" fill="var(--schmelze)"/>
      ${pfeil(170, 6, 170, 30)}
      ${pfeil(28, 54, 112, 54, "#fff")}
      <text x="184" y="20">Haut sinkt ein</text>
      <text x="24" y="98">Nachdruck</text>
      <text x="206" y="102">heißer Kern</text>`
  },
  "schlieren": {
    text: "Vom Wasser zum Streifen: Es verdampft im Zylinder, die Blasen reißen an der Oberfläche auf.",
    bild: `${SPITZEN}
      <g fill="var(--teil)"><rect x="18" y="38" width="32" height="24" rx="9"/><rect x="52" y="58" width="32" height="24" rx="9"/><rect x="14" y="74" width="32" height="24" rx="9"/></g>
      <path d="M58 20Q70 36 58 42Q46 36 58 20ZM86 38Q96 52 86 57Q76 52 86 38Z" fill="var(--wasser)"/>
      ${pfeil(100, 66, 116, 66)}
      <rect x="130" y="32" width="84" height="70" rx="8" fill="var(--schmelze)"/>
      <g fill="#fff"><circle cx="150" cy="54" r="8"/><circle cx="180" cy="46" r="5"/><circle cx="192" cy="72" r="10"/><circle cx="162" cy="84" r="6"/></g>
      ${pfeil(224, 66, 240, 66)}
      <rect x="254" y="32" width="78" height="70" rx="8" fill="var(--teil)"/>
      <path d="M262 50Q290 42 322 46M262 66Q294 62 324 70M262 86Q288 84 316 90" fill="none" stroke="var(--silber)" stroke-width="5" stroke-linecap="round"/>
      <text x="50" y="128" text-anchor="middle">Feuchte</text><text x="172" y="128" text-anchor="middle">Dampfblasen</text><text x="293" y="128" text-anchor="middle">Schlieren</text>`
  },
  "brandstellen": {
    text: "Oben hat die Luft noch Platz. Unten ist sie zusammengepresst, sehr heiß und verbrennt den Kunststoff.",
    bild: `${SPITZEN}
      <path d="M10 6H330V66H10ZM10 82H330V142H10Z" fill="var(--stahl)"/>
      <path d="M10 18H312V54H10ZM10 94H312V130H10Z" fill="var(--luft)"/>
      <path d="M10 18H150Q174 36 150 54H10Z" fill="var(--schmelze)"/>
      <path d="M10 94H262Q286 112 262 130H10Z" fill="var(--schmelze)"/>
      ${pfeil(60, 36, 126, 36, "#fff")}${pfeil(60, 112, 126, 112, "#fff")}
      <text x="240" y="41" text-anchor="middle" class="auf-luft">Luft</text>
      <path d="M296 90L301 104L313 100L307 112L314 125L301 121L295 134L290 121L278 125L285 112L279 101L291 104Z" fill="#17100c"/>
      <path d="M296 101L299 108L305 107L302 112L305 119L299 117L295 123L293 117L287 118L290 112L288 107L293 108Z" fill="#ff8a3d"/>
      <text x="268" y="117" text-anchor="end" class="auf-schmelze">Luft wird heiß</text>`
  },
  "nicht-voll": {
    text: "Schnitt durch den Fließweg: Die feste Schicht wächst von der Wand nach innen, bis nichts mehr fließt.",
    bild: `${SPITZEN}
      <path d="M10 6H330V120H10Z" fill="var(--stahl)"/>
      <path d="M10 28H318V98H10Z" fill="var(--luft)"/>
      <path d="M10 28H206Q236 63 206 98H10Z" fill="var(--teil)"/>
      <path d="M10 36Q120 40 204 60Q212 63 204 66Q120 86 10 90Z" fill="var(--schmelze)"/>
      ${pfeil(34, 63, 104, 63, "#fff")}
      <text x="272" y="68" text-anchor="middle" class="auf-luft">bleibt leer</text>
      <path d="M150 92V126" stroke="var(--tinte)" stroke-width="2"/><circle cx="150" cy="90" r="4" fill="var(--tinte)"/>
      <text x="150" y="142" text-anchor="middle">erstarrte Schicht</text>`
  }
};

/* --- Kleine Zeichen (Icons) --------------------------------- */
const ZEICHEN = {
  material: `<circle cx="7" cy="8" r="4"/><circle cx="17" cy="7" r="4"/><circle cx="12" cy="16" r="4"/>`,
  maschine: `<path d="M2 7H14V17H2ZM14 9L22 12L14 15ZM5 3H11V7H5Z"/>`,
  werkzeug: `<path d="M2 4H10V9H8V15H10V20H2ZM22 4H14V9H16V15H14V20H22Z"/>`,
  einstellung: `<path d="M3 6H21M3 12H21M3 18H21" stroke="currentColor" stroke-width="2.4"/><circle cx="8" cy="6" r="3.2"/><circle cx="16" cy="12" r="3.2"/><circle cx="10" cy="18" r="3.2"/>`,
  haken: `<path d="M4 13L10 19L21 6" fill="none" stroke="currentColor" stroke-width="3.6"/>`,
  zurueck: `<path d="M14 4L6 12L14 20" fill="none" stroke="currentColor" stroke-width="3.6"/>`,
  runter: `<path d="M4 9L12 17L20 9" fill="none" stroke="currentColor" stroke-width="3.6"/>`,
  lupe: `<path d="M16 16L22 22" stroke="currentColor" stroke-width="3.6"/><circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="3"/>`,
  weg: `<path d="M5 5L19 19M19 5L5 19" stroke="currentColor" stroke-width="3.4"/>`,
  offen: `<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="4.5 4"/>`,
  plus: `<path d="M12 3V21M3 12H21" stroke="currentColor" stroke-width="3.6"/>`,
  stift: `<path d="M3 21L4.5 15.5L16 4L20 8L8.5 19.500Z"/>`,
  eimer: `<path d="M3 5H21V8H3ZM9 2H15V5H9ZM5 10H19L18 22H6Z"/>`,
  sichern: `<path d="M12 2V14M6 9L12 15L18 9M3 16V21H21V16" fill="none" stroke="currentColor" stroke-width="3.2"/>`,
  einlesen: `<path d="M12 15V3M6 8L12 2L18 8M3 16V21H21V16" fill="none" stroke="currentColor" stroke-width="3.2"/>`,

  /* Symptome zum Antippen */
  streifen: `<rect x="2" y="2" width="20" height="20" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 7Q10 5 13 7T19 7M5 12Q9 10 12 12T17 12M8 17Q11 15 14 17T19 17" fill="none" stroke="currentColor" stroke-width="2"/>`,
  fleck: `<rect x="2" y="2" width="20" height="20" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 9Q11 5 15 8Q19 10 17 14Q15 18 11 17Q6 17 7 13Q5 11 8 9Z"/>`,
  delle: `<path d="M1 7H7Q8.5 7 9 9Q12 15 15 9Q15.5 7 17 7H23V21H1Z"/>`,
  ueberstand: `<path d="M2 4H14V20H2Z"/><path d="M15 11H23V13.500H15Z"/><path d="M18 5V8M18 16V19" stroke="currentColor" stroke-width="2"/>`,
  unvollstaendig: `<path d="M2 3H11Q10 8 14 10T20 14V21H2Z"/><path d="M14 3H22V11" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 2.5"/>`,
  klemmt: `<path d="M1 3H7V21H1ZM17 3H23V21H17Z"/><path d="M8.5 8H15.500V16H8.500Z" fill="none" stroke="currentColor" stroke-width="2"/>`,
  mass: `<path d="M2 4V20M22 4V20M4 12H20M8 8L4 12L8 16M16 8L20 12L16 16" fill="none" stroke="currentColor" stroke-width="2.4"/>`,
  geraeusch: `<path d="M2 8H6L12 3V21L6 16H2Z"/><path d="M15 8Q18 12 15 16M18 4.500Q24 12 18 19.5" fill="none" stroke="currentColor" stroke-width="2.2"/>`,
  heiss: `<path d="M9 13V4.500Q9 2 11.5 2T14 4.500V13Q17 15 16.5 18T11.5 22T6.5 18T9 13Z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="11.5" cy="17.5" r="2.8"/><path d="M11.5 7V17" stroke="currentColor" stroke-width="2"/><path d="M18 4H22M18 8H21" stroke="currentColor" stroke-width="2"/>`,
  undicht: `<path d="M12 1Q20 11 19 16Q18 23 12 23T5 16Q4 11 12 1Z"/>`,
  stoppt: `<path d="M7.5 1H16.500L23 7.500V16.500L16.5 23H7.500L1 16.500V7.500Z" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M6 10H18V14H6Z"/>`,
  meldung: `<path d="M2 3H22V17H2Z" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M8 21H16M12 6V11" stroke="currentColor" stroke-width="2.6"/><circle cx="12" cy="14" r="1.5"/>`
};
const zeichen = name => `<svg class="zeichen" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ZEICHEN[name]}</svg>`;

/* Warnzeichen: gelbes Dreieck mit Ausrufezeichen. Gelb steht in der App nur für Sicherheit. */
const WARNZEICHEN = `<svg class="warnzeichen" viewBox="0 0 60 54" aria-hidden="true"><path d="M30 4L56 50H4Z" fill="#ffc400" stroke="#17130a" stroke-width="5" stroke-linejoin="round"/><path d="M27 20H33L32 36H28Z" fill="#17130a"/><circle cx="30" cy="42" r="3" fill="#17130a"/></svg>`;

/* Bild für eigene Karten: die angetippten Symptome groß nebeneinander, höchstens drei.
   Ab Etappe 6 kann hier ein Foto stehen. */
function symptombild(namen) {
  const bilder = namen.slice(0, 3), breite = [0, 104, 88, 72][bilder.length] || 0, luecke = 26;
  const start = (320 - bilder.length * breite - (bilder.length - 1) * luecke) / 2;
  return bilder.map((name, i) => `<svg x="${start + i * (breite + luecke)}" y="${(156 - breite) / 2}" width="${breite}" height="${breite}" viewBox="0 0 24 24" fill="currentColor" color="var(--teil)">${ZEICHEN[name]}</svg>`).join("");
}
