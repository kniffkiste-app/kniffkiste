/* ============================================================
   KNIFFE: das Wissen der App
   ------------------------------------------------------------
   Hier steht nur Text, kein Programm. Jeder Kniff hat denselben
   Aufbau. Wenn du etwas fachlich ändern willst, dann hier.

   Regeln für neue Kniffe:
   - keine genauen Drücke, Temperaturen oder Zeiten aus dem Betrieb
   - keine Firmen-, Kunden- oder Personennamen
   - nie dazu anleiten, eine Schutzeinrichtung zu umgehen

   "auch" sind andere Namen für den Fehler, sie stehen auf der Karte.
   "stichworte" sieht man nicht, sie helfen nur der Suche. Trag dort
   ein, was Kollegen zu dem Fehler sagen würden.

   "wo" sagt, an welcher Stelle die Ursache sitzt:
   material | maschine | werkzeug | einstellung
   ============================================================ */

/* Damit wurden Ursachen und Lösungen der Beispiele abgeglichen.
   "kapitel" steht bei jedem Kniff ganz unten. */
const QUELLE = {
  name: "BASF: Spritzgussfehler bei technischen Thermoplasten (2009)",
  link: "https://download.basf.com/p1/8a8082587fd4b608017fd6631d5a24b1/de/Spritzgussfehler_bei_technischen_Thermoplasten_-_Ursachen_und_L%25C3%25B6sungen"
};

const KNIFFE = [
  {
    id: "grat",
    titel: "Grat am Rand",
    problem: "Am Rand des Teils steht eine dünne Haut aus Kunststoff über.",
    auch: ["Schwimmhaut", "Überspritzung"],
    stichworte: ["Überstand", "Fahne", "Häutchen", "scharfkantig", "scharfe Kante", "messerscharf", "überspritzt", "Spalt"],
    beispiel: true,
    symptome: [
      "Dünne, oft scharfe Haut an der Trennebene",
      "Grat auch an Auswerfern, Schiebern oder Einsätzen möglich",
      "Teil passt nicht mehr oder muss nachgearbeitet werden"
    ],
    ursachen: [
      { wo: "werkzeug", text: "Trennebene verschmutzt oder beschädigt", zeichen: "Der Grat sitzt immer an derselben Stelle." },
      { wo: "einstellung", text: "Am Ende zu schnell eingespritzt oder zu spät umgeschaltet", zeichen: "Kurz vor dem Umschalten gibt es eine Druckspitze." },
      { wo: "einstellung", text: "Nachdruck zu hoch", zeichen: "Der Grat wird kleiner, sobald du den Nachdruck senkst." },
      { wo: "einstellung", text: "Schließkraft zu niedrig", zeichen: "Der Grat verteilt sich über große Teile der Trennebene." },
      { wo: "material", text: "Schmelze ist zu dünnflüssig", zeichen: "Sie ist zu heiß, war zu lange im Zylinder oder wurde zu feucht verarbeitet." }
    ],
    sicherheit: "Grat kann scharf wie eine Klinge sein: Trage Schnittschutzhandschuhe. Greife nur ins Werkzeug, wenn die Maschine abgeschaltet und gegen Wiedereinschalten gesichert ist.",
    schritte: [
      { tun: "Merke dir die Stelle.", achte: "Sitzt der Grat immer gleich, prüfe zuerst das Werkzeug." },
      { tun: "Sieh dir die Trennebene an und reinige sie.", achte: "Schon ein festgeklebter Rest hält das Werkzeug einen Spalt offen. Schäden meldest du dem Werkzeugbau." },
      { tun: "Spritze das letzte Stück langsamer ein.", achte: "Hilft das nicht, schalte etwas früher auf Nachdruck um. Das Teil muss trotzdem voll werden." },
      { tun: "Senke den Nachdruck in kleinen Schritten.", achte: "Wenn Einfallstellen auftauchen, bist du zu weit gegangen." },
      { tun: "Vergleiche die Schließkraft mit dem Einrichteblatt.", achte: "Ändere sie nur im freigegebenen Bereich. Zu viel presst die Entlüftung zu." }
    ],
    warum: "Die Schmelze drückt das Werkzeug von innen auseinander, die Schließkraft hält von außen dagegen. Gewinnt der Druck innen, öffnet sich ein Spalt. Schon wenige hundertstel Millimeter reichen, damit dünnflüssige Schmelze hineinläuft.",
    merksatz: "Druck mal Fläche drückt auf, Schließkraft hält zu.",
    kapitel: "Grat (Schwimmhaut)"
  },

  {
    id: "einfallstellen",
    titel: "Einfallstellen",
    problem: "An dicken Stellen hat die Oberfläche flache Mulden.",
    auch: ["Sinkstellen"],
    stichworte: ["Delle", "Dellen", "Vertiefung", "eingefallen", "eingedellt", "Kuhle", "Loch in der Oberfläche", "Schwindung", "uneben"],
    beispiel: true,
    symptome: [
      "Flache Mulde, meist gegenüber von Rippen oder Schraubdomen",
      "Im Streiflicht gut zu sehen und mit dem Finger zu fühlen",
      "Manchmal nur am anderen Glanz zu erkennen",
      "Kann auch erst nach dem Entformen entstehen"
    ],
    ursachen: [
      { wo: "einstellung", text: "Nachdruck zu niedrig", zeichen: "Die Mulde wird flacher, sobald du den Nachdruck erhöhst." },
      { wo: "einstellung", text: "Nachdruckzeit zu kurz", zeichen: "Das Teilegewicht steigt noch, wenn du die Nachdruckzeit verlängerst." },
      { wo: "maschine", text: "Kein Massepolster vor der Schnecke", zeichen: "Die Schnecke fährt im Nachdruck bis ganz nach vorn." },
      { wo: "einstellung", text: "Schmelze oder Werkzeug zu warm", zeichen: "Das Teil ist beim Entformen noch ungewöhnlich heiß." },
      { wo: "werkzeug", text: "Rippe oder Dom ist zu dick ausgelegt", zeichen: "Die Mulde bleibt, egal was du einstellst." }
    ],
    sicherheit: "Frisch entformte Teile und Angüsse sind heiß: Trage Handschuhe, wenn du Teile entnimmst und wiegst. Entnimm sie nur an der vorgesehenen Stelle.",
    schritte: [
      { tun: "Prüfe das Massepolster.", achte: "In jedem Zyklus muss ein Rest übrig bleiben. Fehlt er, prüfe Dosierweg und Rückstromsperre." },
      { tun: "Erhöhe den Nachdruck in kleinen Schritten.", achte: "Wenn Grat auftaucht, bist du zu weit gegangen." },
      { tun: "Verlängere die Nachdruckzeit und wiege die Teile.", achte: "Wird das Teil nicht mehr schwerer, ist der Anschnitt zugefroren. Viel länger bringt dann nichts." },
      { tun: "Prüfe Schmelze- und Werkzeugtemperatur.", achte: "Sind sie höher als im Einrichteblatt? Ist die Kühlung an der dicken Stelle frei?" },
      { tun: "Bleibt die Mulde, sprich mit dem Werkzeugbau.", achte: "Dann liegt es wahrscheinlich an der Wanddicke und nicht an deiner Einstellung." }
    ],
    warum: "Kunststoff schrumpft beim Abkühlen. Dünne Bereiche sind schnell fest, dicke bleiben innen länger flüssig. Schrumpft dieser heiße Kern später, zieht er die Haut nach innen. Der Nachdruck schiebt Schmelze nach, aber nur, solange der Anschnitt noch offen ist.",
    merksatz: "Was schrumpft, muss nachgefüllt werden, solange die Tür offen ist.",
    kapitel: "Einfallstellen"
  },

  {
    id: "schlieren",
    titel: "Silbrige Schlieren",
    problem: "Über die Oberfläche ziehen silbrige Streifen in Fließrichtung.",
    auch: ["Feuchtigkeitsschlieren", "Silberschlieren"],
    stichworte: ["Wasserschlieren", "Luftschlieren", "Verbrennungsschlieren", "Blasen", "feuchtes Material", "nasses Granulat", "Schleier", "glänzende Linien"],
    beispiel: true,
    symptome: [
      "Lang gezogene Streifen, oft wie ein Bogen mit der Spitze in Fließrichtung",
      "Ausgespritzte Schmelze ist blasig oder schäumt",
      "Tritt oft nach Materialwechsel oder Stillstand auf"
    ],
    ursachen: [
      { wo: "material", text: "Granulat ist zu feucht", zeichen: "Schlieren über das ganze Teil, die Schmelze ist blasig." },
      { wo: "maschine", text: "Trockner arbeitet nicht richtig oder Kondenswasser am Trichter", zeichen: "Trockenwerte passen nicht, oder der Einzug ist zu kalt eingestellt." },
      { wo: "werkzeug", text: "Wasser im Werkzeug", zeichen: "Schlieren immer an derselben Stelle, dort ist die Kühlung undicht." },
      { wo: "einstellung", text: "Luft beim Schneckenrückzug eingezogen", zeichen: "Schlieren vor allem in der Nähe des Anschnitts." },
      { wo: "einstellung", text: "Schmelze durch Hitze oder Reibung geschädigt", zeichen: "Streifen oft bräunlich, bei zu viel Reibung am Anschnitt auch silbrig." }
    ],
    sicherheit: "Beim Ausspritzen kann heiße Schmelze spritzen: Trage Gesichtsschutz und Handschuhe, und lass die Schutzabdeckung geschlossen. Atme die Dämpfe nicht ein und sorge für Absaugung.",
    schritte: [
      { tun: "Sieh dir Farbe und Lage der Streifen an.", achte: "Silbrig mit blasiger Schmelze spricht für Feuchte, bräunlich für Hitze, nur am Anschnitt eher für Luft oder Reibung." },
      { tun: "Prüfe den Trockner.", achte: "Vergleiche Temperatur und Trockenzeit mit dem Datenblatt des Materials. Ist der Filter sauber?" },
      { tun: "Halte das Granulat trocken.", achte: "Deckel zu, angebrochene Säcke verschließen, kaltes Material erst im geschlossenen Sack warm werden lassen." },
      { tun: "Prüfe das Werkzeug auf Wasser.", achte: "Suche nach Kondenswasser und undichten Kühlanschlüssen." },
      { tun: "Verkleinere den Schneckenrückzug etwas.", achte: "Ein zu großer oder zu schneller Rückzug saugt Luft an der Düse ein." }
    ],
    warum: "Im heißen Zylinder wird Wasser im Granulat zu Dampf. Beim Einspritzen reißen die Dampfblasen an der Oberfläche auf und werden zu silbrigen Streifen verschmiert. Bei Kunststoffen wie PC, PET oder PBT zerstört das Wasser außerdem die langen Molekülketten: Das Teil kann spröde werden.",
    merksatz: "Silbrige Streifen und blasige Schmelze: zuerst an Wasser denken.",
    kapitel: "Feuchtigkeitsschlieren, Verbrennungsschlieren und Lufteinschluss"
  },

  {
    id: "brandstellen",
    titel: "Schwarze Brandstelle",
    problem: "Am Ende des Fließwegs ist das Teil schwarz oder braun verbrannt.",
    auch: ["Dieseleffekt", "Brenner"],
    stichworte: ["verkohlt", "angebrannt", "schwarzer Punkt", "dunkler Fleck", "Brandfleck", "Verbrennung", "verschmort", "eingeschlossene Luft"],
    beispiel: true,
    symptome: [
      "Kleine schwarze oder braune Stelle, immer am selben Ort",
      "Meist am Ende des Fließwegs, in Ecken oder an Bindenähten",
      "Das Teil ist dort manchmal nicht ganz gefüllt"
    ],
    ursachen: [
      { wo: "werkzeug", text: "Entlüftung ist zugesetzt", zeichen: "Der Fehler kam schleichend und ist nach dem Reinigen besser." },
      { wo: "einstellung", text: "Am Ende zu schnell eingespritzt", zeichen: "Langsameres Einspritzen am Schluss hilft sofort." },
      { wo: "einstellung", text: "Schließkraft zu hoch", zeichen: "Die Stelle liegt nah an der Trennebene, deren Spalte zugepresst werden." },
      { wo: "einstellung", text: "Schmelze zu heiß", zeichen: "Die Massetemperatur liegt über dem Wert im Einrichteblatt." },
      { wo: "werkzeug", text: "Schmelze schließt die Luft ein", zeichen: "Die Stelle liegt mitten in der Fläche statt am Rand." }
    ],
    sicherheit: "Werkzeugflächen können heiß sein. Reinige nur bei abgeschalteter, gesicherter Maschine und halte dich beim Reinigungsmittel an das Sicherheitsdatenblatt. Sorge für frische Luft.",
    schritte: [
      { tun: "Merke dir, wo die Stelle sitzt.", achte: "Immer am selben Ort heißt: Dort kommt die Luft nicht heraus." },
      { tun: "Reinige Entlüftungsspalte und Trennebene.", achte: "Nimm nichts Hartes, das die Spalte beschädigt." },
      { tun: "Spritze das letzte Stück langsamer ein.", achte: "Achte darauf, dass das Teil trotzdem voll wird." },
      { tun: "Vergleiche die Schließkraft mit dem Einrichteblatt.", achte: "Ist sie zu hoch, senke sie im freigegebenen Bereich und achte auf Grat." },
      { tun: "Bleibt die Stelle, sprich mit dem Werkzeugbau.", achte: "Vielleicht fehlt dort eine Entlüftung. Weiterfahren kann das Werkzeug beschädigen." }
    ],
    warum: "Die Schmelze schiebt die Luft vor sich her. Kann die Luft nicht entweichen, wird sie blitzschnell zusammengepresst und dabei sehr heiß. Eine Fahrradpumpe wird aus demselben Grund warm, ein Dieselmotor zündet so. Deshalb heißt der Fehler auch Dieseleffekt.",
    merksatz: "Erst muss die Luft raus, dann kann die Schmelze rein.",
    kapitel: "Diesel-Effekt"
  },

  {
    id: "nicht-voll",
    titel: "Teil wird nicht voll",
    problem: "Am Teil fehlt ein Stück, die Kante dort ist rund und glatt.",
    auch: ["Unvollständige Füllung", "Kurzschuss"],
    stichworte: ["unvollständig", "unterspritzt", "halbes Teil", "Ecke fehlt", "Loch im Teil", "nicht ausgespritzt", "nicht gefüllt", "abgebrochen"],
    beispiel: true,
    symptome: [
      "Es fehlt eine Ecke, eine Rippe oder ein Rand",
      "Die Kante ist rund und glatt, nicht gebrochen",
      "Meist weit weg vom Anschnitt oder an dünnen Wänden"
    ],
    ursachen: [
      { wo: "material", text: "Es kommt zu wenig Granulat nach", zeichen: "Der Trichter ist leer oder das Granulat klemmt im Einzug." },
      { wo: "einstellung", text: "Zu wenig Schmelze dosiert", zeichen: "Es bleibt kein Massepolster übrig." },
      { wo: "maschine", text: "Rückstromsperre schließt nicht richtig", zeichen: "Das Massepolster schwankt von Zyklus zu Zyklus." },
      { wo: "werkzeug", text: "Düse oder Anschnitt ist verstopft", zeichen: "Bei mehreren Kavitäten ist nur eine betroffen." },
      { wo: "einstellung", text: "Zu langsam eingespritzt", zeichen: "Dünne Stellen frieren ein, bevor sie voll sind." },
      { wo: "einstellung", text: "Schmelze oder Werkzeug zu kalt", zeichen: "Ist-Temperaturen liegen unter dem Sollwert." },
      { wo: "werkzeug", text: "Luft kann nicht entweichen", zeichen: "An der fehlenden Stelle gibt es auch Brandspuren." }
    ],
    sicherheit: "Hinter einer verstopften Düse kann Druck stehen, heiße Schmelze kann plötzlich herausschießen. Stell dich nie davor und stochere nicht darin. Das ist Arbeit für unterwiesene Fachleute mit Gesichtsschutz.",
    schritte: [
      { tun: "Prüfe, ob Granulat nachkommt.", achte: "Trichter voll, Schieber offen, Einzug frei?" },
      { tun: "Sieh dir das Massepolster an.", achte: "Keines da: Dosierweg prüfen. Schwankt es: Rückstromsperre prüfen lassen." },
      { tun: "Prüfe, ob alle Kavitäten betroffen sind.", achte: "Ist es nur eine, suche dort am Anschnitt oder an der Heißkanaldüse." },
      { tun: "Vergleiche alle Temperaturen: Soll und Ist.", achte: "Eine kalte Zone kann ein defektes Heizband sein." },
      { tun: "Spritze in kleinen Schritten schneller ein.", achte: "Läuft der Druck dabei an seine Grenze, suche zuerst nach dem Widerstand. Achte auf Brandstellen." }
    ],
    warum: "An der kalten Werkzeugwand erstarrt die Schmelze sofort. Diese feste Schicht wächst nach innen und macht den Weg immer enger. Fehlt es an Menge, Druck, Tempo oder Wärme, friert die Schmelze ein, bevor sie das Ende erreicht.",
    merksatz: "Füllen ist ein Wettlauf gegen das Einfrieren.",
    kapitel: "Unvollständig gefülltes Formteil"
  }
];
