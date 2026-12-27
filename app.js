/* ============================================================
   APP: das eigentliche Programm
   ------------------------------------------------------------
   Es liest aus der Adresse, was gezeigt werden soll:
   (nichts)         Suche und alle Karten
   #grat            eine Karte
   #neu             Formular für einen neuen Kniff
   #aendern-k-...   Formular mit einem vorhandenen Kniff
   #sichern         als Datei sichern und einlesen
   #handy           Anleitung für den Home-Bildschirm
   ============================================================ */

/* Kurze Meldung am unteren Rand, verschwindet von selbst */
function melde(text) {
  const melder = document.getElementById("melder");
  melder.textContent = text;
  melder.classList.add("da");
  clearTimeout(melde.uhr);
  melde.uhr = setTimeout(() => melder.classList.remove("da"), 5000);
}

{
  const inhalt = document.getElementById("inhalt");
  const WO = { material: "Material", maschine: "Maschine", werkzeug: "Werkzeug", einstellung: "Einstellung" };
  const mehrzahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

  let scrollstand = 0; // wo war ich in der Übersicht?

  const anzahlErledigt = k => haken(k).filter(Boolean).length;

  const status = k => geholfen(k.id)
    ? `<span class="status gut">${zeichen("haken")}Hat bei mir ${geholfen(k.id)}× geholfen</span>`
    : `<span class="status">${zeichen("offen")}Ungeprüft</span>`;

  /* klein: in der Trefferliste zeigen eigene Karten nur ein Symbol, dafür groß */
  const fehlerbild = (k, klein) => {
    const gezeichnet = FEHLERBILD[k.id], symbole = symptomzeichen(k);
    return `<svg class="fehlerbild" viewBox="${klein && !gezeichnet ? "90 0 140 156" : "0 0 320 156"}" role="img" aria-label="Zeichnung: ${sicher(k.problem || k.symptome.join(", "))}">${gezeichnet || symptombild(klein ? symbole.slice(0, 1) : symbole)}</svg>`;
  };

  /* Welche Symbole gehören zu den angetippten Symptomen? */
  const symptomzeichen = k => {
    const namen = Object.keys(SYMPTOM_KNOEPFE).filter(z => k.symptome.includes(SYMPTOM_KNOEPFE[z]));
    return namen.length ? namen : ["lupe"];
  };

  const balken = (fertig, alle, name) => `<div class="balken" role="progressbar" aria-label="${name}" aria-valuemin="0" aria-valuemax="${alle}" aria-valuenow="${fertig}">
      <i style="width:${(fertig / alle) * 100}%"></i></div>`;
  const schrittbalken = k => balken(anzahlErledigt(k), k.schritte.length, "Erledigte Schritte");

  /* ---------- Ansicht 1: Suche und alle Karten ---------- */
  let verzeichnis = []; // wird beim Öffnen der Kiste neu gebaut, damit eigene Kniffe dabei sind
  const BEISPIELWORTE = ["Streifen", "Delle", "schwarz", "steht über", "Ecke fehlt"];
  let suchtext = ""; // bleibt stehen, wenn man eine Karte öffnet und zurückkommt

  /* Markiert die gefundenen Wörter in einem Text. */
  function markiert(text, gefunden) {
    let html = "", ende = 0;
    for (const t of text.matchAll(/[\p{L}\d]+/gu)) {
      if (!gefunden || !gefunden.has(klang(t[0]))) continue;
      html += sicher(text.slice(ende, t.index)) + "<mark>" + sicher(t[0]) + "</mark>";
      ende = t.index + t[0].length;
    }
    return html + sicher(text.slice(ende));
  }

  function karte(k, treffer) {
    const zeile = treffer && treffer.stelle.feld.name
      ? `<span class="passt">${treffer.stelle.feld.name}: ${markiert(treffer.stelle.text, treffer.gefunden)}</span>` : "";
    return `
      <li><a class="karte" href="#${sicher(k.id)}">
        ${fehlerbild(k, treffer)}
        <span class="text">
          <b>${markiert(k.titel, treffer?.gefunden)}</b>
          <span>${markiert(k.problem || k.symptome.join(", "), treffer?.gefunden)}</span>
          ${zeile}
          <span class="fuss">${status(k)}${k.beispiel ? `<span class="beispiel">Beispiel</span>` : ""}</span>
          ${anzahlErledigt(k) ? `<span class="weiter">${anzahlErledigt(k)} von ${k.schritte.length} Schritten erledigt</span>${schrittbalken(k)}` : ""}
        </span>
      </a></li>`;
  }

  function zeigeKiste() {
    document.title = "Kniffkiste";
    verzeichnis = baueVerzeichnis(alleKniffe());
    inhalt.innerHTML = `
      <div class="kopfzeile">
        <h1><label for="suchfeld">Was siehst du am Teil?</label></h1>
      </div>
      <form class="suche" role="search">
        <div class="feld">
          ${zeichen("lupe")}
          <input id="suchfeld" type="text" inputmode="search" enterkeyhint="search" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Zum Beispiel: Streifen">
          <button type="button" id="leeren" aria-label="Suche löschen">${zeichen("weg")}</button>
        </div>
      </form>
      <div class="vorschlaege" id="vorschlaege" role="group" aria-label="Häufige Suchwörter">
        ${BEISPIELWORTE.map(w => `<button type="button">${w}</button>`).join("")}
      </div>
      <div id="hinweis"></div>
      <p class="anzahl" id="anzahl" role="status"></p>
      <div id="ergebnis"></div>
      ${alsApp ? "" : `<p class="fussnote"><a class="textknopf" href="#handy">Kniffkiste ohne Internet nutzen</a></p>`}
      <nav class="leiste" aria-label="Kniffkiste">
        <a class="knopf" href="#neu">${zeichen("plus")}Neuer Kniff</a>
        <a class="knopf hell" href="#sichern">${zeichen("sichern")}Sichern</a>
      </nav>`;

    const feld = document.getElementById("suchfeld");
    const setze = text => { feld.value = suchtext = text; zeichneTreffer(); };
    feld.value = suchtext;
    feld.oninput = () => { suchtext = feld.value; zeichneTreffer(); };
    inhalt.querySelector(".suche").onsubmit = e => { e.preventDefault(); feld.blur(); }; // Tastatur schließen
    document.getElementById("leeren").onclick = () => { setze(""); feld.focus(); };
    document.getElementById("vorschlaege").onclick = e => { if (e.target.matches("button")) setze(e.target.textContent); };
    document.getElementById("ergebnis").onclick = e => {
      if (e.target.closest("#alle")) setze("");
      if (e.target.closest("#aufschreiben")) { vorgabe = suchtext.trim().slice(0, 90); location.hash = "neu"; }
    };
    document.getElementById("hinweis").onclick = e => {
      if (e.target.closest("#neuladen")) location.reload();
      if (e.target.closest("#spaeter")) { try { localStorage.setItem("kniffkiste.handyhinweis", "weg"); } catch { /* dann eben nicht */ } zeichneHinweis(); }
    };
    zeichneHinweis();
    zeichneTreffer();
  }

  /* Ein Hinweis über der Liste, immer nur der wichtigste */
  const hinweis = () =>
    neueFassung ? `<div class="meldung"><p>Es gibt eine neue Fassung der Kniffkiste.</p><button class="knopf hell" type="button" id="neuladen">Jetzt laden</button></div>`
    : unlesbar ? `<div class="meldung"><p>Deine gespeicherten Kniffe ließen sich nicht lesen. Lies deine letzte Sicherung ein.</p><a class="knopf hell" href="#sichern">Zur Sicherung</a></div>`
    : !speicherOk ? `<div class="meldung"><p>Dieser Browser speichert nicht dauerhaft. Ist vielleicht ein privates Fenster offen?</p></div>`
    : sicherungFaellig() ? `<div class="meldung"><p>${mehrzahl(daten.ungesichert, "Änderung liegt", "Änderungen liegen")} nur auf diesem Gerät. Sichere sie als Datei.</p><a class="knopf hell" href="#sichern">Jetzt sichern</a></div>`
    : offlineBereit && amHandy && !alsApp && !handyhinweisWeg() ? `<div class="meldung"><p>Die Kniffkiste geht jetzt auch ohne Internet. Hol sie dir als App auf den Home-Bildschirm, dort sind deine Kniffe besser aufgehoben als im Browser.</p>
        <div class="knoepfe"><a class="knopf hell" href="#handy">So geht es</a><button class="textknopf" type="button" id="spaeter">Nicht mehr zeigen</button></div></div>`
    : "";
  const handyhinweisWeg = () => { try { return localStorage.getItem("kniffkiste.handyhinweis") === "weg"; } catch { return true; } };
  const zeichneHinweis = () => { const feld = document.getElementById("hinweis"); if (feld) feld.innerHTML = hinweis(); };

  let vorgabe = ""; // Suchtext, der ins Formular übernommen wird

  /* Zeichnet nur die Liste neu. Das Suchfeld bleibt, sonst ginge beim Tippen die Tastatur zu. */
  function zeichneTreffer() {
    const sucht = suchwoerter(suchtext).length > 0;
    const treffer = sucht ? suche(verzeichnis, suchtext) : [];
    document.getElementById("leeren").hidden = suchtext === "";
    document.getElementById("vorschlaege").hidden = sucht && treffer.length > 0;
    document.getElementById("anzahl").textContent = !sucht
      ? (daten.eigene.length ? mehrzahl(daten.eigene.length, "eigener Kniff", "eigene Kniffe") + " und fünf Beispiele zum Spritzgießen." : "Fünf Beispiele zum Spritzgießen aus allgemeinem Fachwissen. Noch hat sie niemand an der Maschine bestätigt.")
      : treffer.length === 0 ? `Nichts gefunden zu „${suchtext.trim()}“`
      : treffer.length === 1 ? "1 Karte passt" : `${treffer.length} Karten passen, die beste zuerst`;
    document.getElementById("ergebnis").innerHTML =
      !sucht ? `<ul class="kiste ${daten.eigene.length ? "" : "erste-gross"}">${alleKniffe().map(k => karte(k)).join("")}</ul>`
      : treffer.length ? `<ul class="kiste treffer">${treffer.map(t => karte(t.kniff, t)).join("")}</ul>`
      : `<div class="leer"><p>Beschreibe, was du siehst, und nicht, was du vermutest. Oft hilft ein einzelnes Wort wie oben.</p>
          <div class="knoepfe"><button class="knopf hell" type="button" id="alle">Alle Karten zeigen</button>
          <button class="knopf hell" type="button" id="aufschreiben">Als neuen Kniff aufschreiben</button></div></div>`;
  }

  /* ---------- Ansicht 2: eine Karte ---------- */
  function zeigeKarte(k) {
    document.title = k.titel + " · Kniffkiste";
    const erklaerung = ERKLAERBILD[k.id];
    const eigen = !k.beispiel, fehlt = fehlendeTeile(k);
    const sicherheit = [k.sicherheit, ...(k.gefahren || []).map(g => GEFAHREN[g].satz)].filter(Boolean);
    inhalt.innerHTML = `
      <article>
        <div class="oben">
          <div class="bildflaeche">${fehlerbild(k)}</div>
          <div class="vorstellung">
            <h1>${sicher(k.titel)}</h1>
            ${k.problem ? `<p class="problem">${sicher(k.problem)}</p>` : ""}
            ${k.auch?.length ? `<p>Auch genannt: ${sicher(k.auch.join(", "))}</p>` : ""}
            <p class="fuss" id="status">${status(k)}${k.beispiel ? `<span class="beispiel">Beispiel</span>` : ""}</p>
            <h2>Daran erkennst du es</h2>
            <ul class="symptome">${k.symptome.map(s => `<li>${sicher(s)}</li>`).join("")}</ul>
            ${eigen && fehlt.length ? `<div class="vollstaendig">
              <p>${TEILE.length - fehlt.length} von ${TEILE.length} Teilen ausgefüllt. Es fehlt noch: ${fehlt.join(", ")}.</p>
              ${balken(TEILE.length - fehlt.length, TEILE.length, "Ausgefüllte Teile")}
              <a class="knopf hell" href="#aendern-${sicher(k.id)}">${zeichen("stift")}Ergänzen</a></div>` : ""}
          </div>
        </div>

        ${k.ursachen.length ? `<section>
          <h2>Mögliche Ursachen</h2>
          <ul class="ursachen">${k.ursachen.map(u => `
            <li>
              ${WO[u.wo] ? `<span class="wo">${zeichen(u.wo)}${WO[u.wo]}</span>` : ""}
              <b>${sicher(u.text)}</b>
              <span>${sicher(u.zeichen)}</span>
            </li>`).join("")}
          </ul>
        </section>` : ""}

        <section id="loesung" tabindex="-1">
          <h2>So gehst du vor</h2>
          <div class="vorher">
          <div class="sicherheit">
            ${WARNZEICHEN}
            <div>
              <h3>Zuerst die Sicherheit</h3>
              ${sicherheit.map(s => `<p>${sicher(s)}</p>`).join("")}
              <p>Schutzeinrichtungen bleiben immer in Betrieb. Im Zweifel gilt die Betriebsanweisung.</p>
            </div>
          </div>
          <p class="regel">Ändere immer nur eine Sache und warte danach einige Zyklen ab. Sonst weißt du nicht, was geholfen hat.</p>
          </div>
          <div class="ablauf">
          <div id="fortschritt"></div>
          <ol class="schritte">${k.schritte.map((s, i) => `
            <li><label>
              <input type="checkbox" id="schritt-${i}" data-schritt="${i}" ${haken(k)[i] ? "checked" : ""}>
              <span class="kasten">${zeichen("haken")}</span>
              <span><b>${sicher(s.tun)}</b>${s.achte ? `<span>${sicher(s.achte)}</span>` : ""}</span>
            </label></li>`).join("")}
          </ol>
          </div>
        </section>

        ${k.warum || k.merksatz ? `<section class="warum">
          <div>
            <h2>Warum funktioniert das?</h2>
            ${k.warum ? `<p class="absatz">${sicher(k.warum)}</p>` : ""}
            ${k.merksatz ? `<p class="merksatz">${sicher(k.merksatz)}</p>` : ""}
          </div>
          ${erklaerung ? `<figure>
            <svg viewBox="0 0 340 150" role="img" aria-label="${sicher(erklaerung.text)}">${erklaerung.bild}</svg>
            <figcaption>${sicher(erklaerung.text)}</figcaption>
          </figure>` : ""}
        </section>` : ""}

        <section class="ergebnis">
          <h2>Hat dir die Karte geholfen?</h2>
          <div class="knoepfe" id="geholfen"></div>
          <p class="klein">Haken und Zähler bleiben auf diesem Gerät gespeichert.</p>
          ${k.kapitel ? `<p class="klein">Ursachen und Lösungen abgeglichen mit <a href="${sicher(QUELLE.link)}">${sicher(QUELLE.name)}</a>, Kapitel ${sicher(k.kapitel)}. Sicherheitshinweise und weitere Praxistipps sind allgemeines Fachwissen.</p>` : ""}
        </section>
        ${eigen ? `<section>
          <h2>Dein Kniff</h2>
          <p class="klein">Erstellt am ${datum(k.erstellt)}, zuletzt geändert am ${datum(k.geaendert)}</p>
          <div class="knoepfe" id="pflege"></div>
        </section>` : ""}
      </article>

      <nav class="leiste" aria-label="Karte">
        <a class="knopf hell" href="#kiste">${zeichen("zurueck")}Alle Karten</a>
        <button class="knopf" id="zurLoesung" type="button">${zeichen("runter")}Zur Lösung</button>
      </nav>`;

    zeichneFortschritt(k);
    zeichneGeholfen(k);
    if (eigen) zeichnePflege(k);

    inhalt.querySelector(".schritte").onchange = e => {
      const stand = haken(k);
      stand[e.target.dataset.schritt] = e.target.checked;
      daten.erledigt[k.id] = stand;
      speichere();
      zeichneFortschritt(k);
    };
    document.getElementById("fortschritt").onclick = e => {
      if (!e.target.closest("button")) return;
      delete daten.erledigt[k.id];
      speichere();
      for (const h of inhalt.querySelectorAll(".schritte input")) h.checked = false;
      zeichneFortschritt(k);
    };
    document.getElementById("zurLoesung").onclick = () => {
      const ziel = document.getElementById("loesung");
      ziel.scrollIntoView();
      ziel.focus({ preventScroll: true });
    };
  }

  const datum = t => new Date(t).toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" });

  function zeichneFortschritt(k) {
    const fertig = anzahlErledigt(k), alle = k.schritte.length;
    document.getElementById("fortschritt").innerHTML =
      `<p aria-live="polite">${fertig === alle ? "Alle Schritte erledigt" : `${fertig} von ${alle} Schritten erledigt`}</p>${schrittbalken(k)}
       ${fertig ? `<button type="button" class="textknopf">Haken entfernen und von vorn beginnen</button>` : ""}`;
  }

  function zeichneGeholfen(k) {
    const feld = document.getElementById("geholfen");
    feld.innerHTML = `<button class="knopf" type="button" data-plus="1">${zeichen("haken")}Ja, hat geholfen</button>` +
      (geholfen(k.id) ? `<button class="knopf hell" type="button" data-plus="-1">Rückgängig</button>` : "");
    feld.onclick = e => {
      const knopf = e.target.closest("[data-plus]");
      if (!knopf) return;
      zaehleGeholfen(k.id, Number(knopf.dataset.plus));
      document.querySelector("#status .status").outerHTML = status(k);
      zeichneGeholfen(k);
      feld.querySelector("button").focus({ preventScroll: true });
    };
  }

  /* Ändern und Löschen, nur bei eigenen Kniffen. Löschen fragt noch einmal nach. */
  function zeichnePflege(k, sicherLoeschen = false) {
    const feld = document.getElementById("pflege");
    feld.innerHTML = sicherLoeschen
      ? `<button class="knopf" type="button" data-tun="ja">${zeichen("eimer")}Endgültig löschen</button><button class="knopf hell" type="button" data-tun="nein">Behalten</button>`
      : `<a class="knopf hell" href="#aendern-${sicher(k.id)}">${zeichen("stift")}Ändern</a><button class="knopf hell" type="button" data-tun="fragen">${zeichen("eimer")}Löschen</button>`;
    feld.onclick = e => {
      const tun = e.target.closest("[data-tun]")?.dataset.tun;
      if (tun === "ja") { loescheKniff(k.id); melde("Kniff gelöscht"); location.replace("#kiste"); }
      else if (tun) { zeichnePflege(k, tun === "fragen"); feld.querySelector(tun === "fragen" ? "[data-tun=nein]" : "[data-tun=fragen]").focus({ preventScroll: true }); }
    };
  }

  /* ---------- Ansicht 3: Sichern und Einlesen ---------- */
  function zeigeSichern(bericht = "") {
    document.title = "Sichern · Kniffkiste";
    const n = daten.eigene.length;
    inhalt.innerHTML = `
      <div class="kopfzeile"><h1>Sichern und Einlesen</h1></div>
      <div class="sichern">
        <section>
          <h2>Als Datei sichern</h2>
          <p>Deine Kniffe liegen nur auf diesem Gerät. Löschst du die Browserdaten, sind sie weg. Eine Datei schützt dich davor.</p>
          <p><b>${mehrzahl(n, "eigener Kniff", "eigene Kniffe")}</b>, ${daten.gesichertAm ? `zuletzt gesichert am ${datum(daten.gesichertAm)}${daten.ungesichert ? `, seitdem ${mehrzahl(daten.ungesichert, "Änderung", "Änderungen")}` : ""}` : "noch nie gesichert"}</p>
          <div class="knoepfe"><button class="knopf" type="button" id="export" ${n || Object.keys(daten.geholfen).length ? "" : "disabled"}>${zeichen("sichern")}Als Datei sichern</button></div>
        </section>
        <section>
          <h2>Datei einlesen</h2>
          <p>Einlesen ergänzt deine Kiste und löscht nichts. Gibt es einen Kniff doppelt, bleibt die neuere Fassung.</p>
          <div class="knoepfe"><label class="knopf hell" for="datei">${zeichen("einlesen")}Datei auswählen</label>
          <input class="versteckt" type="file" id="datei" accept=".json,application/json"></div>
          <div id="bericht" role="status">${bericht}</div>
        </section>
        <section class="breit">
          <h2>Vom iPhone auf den PC</h2>
          <ol class="folge">
            <li>Am iPhone „Als Datei sichern“ antippen und die Datei zum Beispiel in iCloud Drive ablegen oder dir selbst mailen.</li>
            <li>Am PC die Kniffkiste öffnen und hier dieselbe Datei auswählen.</li>
            <li>Zurück geht es genauso.</li>
          </ol>
        </section>
      </div>
      <nav class="leiste" aria-label="Sichern"><a class="knopf hell" href="#kiste">${zeichen("zurueck")}Alle Karten</a></nav>`;

    document.getElementById("export").onclick = async () => {
      const ergebnis = await sichereAlsDatei();
      if (ergebnis === "fertig") { merkeSicherung(); melde("Datei übergeben. Sieh kurz nach, ob sie angekommen ist."); if (location.hash === "#sichern") zeigeSichern(); }
      else melde(ergebnis === "abgebrochen" ? "Nicht gesichert" : "Hier lässt sich keine Datei speichern. Öffne die Kniffkiste direkt im Browser.");
    };
    document.getElementById("datei").onchange = async e => {
      const datei = e.target.files[0];
      if (!datei) return;
      if (datei.size > 20e6) return zeigeSichern(`<p class="fehlt">Die Datei ist zu groß für eine Kniffkiste-Datei.</p>`);
      const b = liesEin(await datei.text().catch(() => ""));
      zeigeSichern(b.fehler ? `<p class="fehlt">${b.fehler}</p>` : `
        <p><b>${b.neu + b.aktualisiert ? "Eingelesen" : "Nichts Neues in der Datei"}</b></p>
        <ul class="symptome">
          ${b.neu ? `<li>${mehrzahl(b.neu, "neuer Kniff", "neue Kniffe")}</li>` : ""}
          ${b.aktualisiert ? `<li>${mehrzahl(b.aktualisiert, "Kniff", "Kniffe")} auf den neueren Stand gebracht</li>` : ""}
          ${b.gleich ? `<li>${mehrzahl(b.gleich, "Kniff war", "Kniffe waren")} schon da</li>` : ""}
          ${b.unvollstaendig ? `<li>${mehrzahl(b.unvollstaendig, "Eintrag", "Einträge")} ohne Titel, Symptom oder Lösung übersprungen</li>` : ""}
          ${b.gesperrt.length ? `<li>Wegen der Sicherheit nicht übernommen: ${sicher(b.gesperrt.join(", "))}</li>` : ""}
          ${b.gespeichert ? "" : "<li>Achtung: Der Browser konnte nichts dauerhaft speichern.</li>"}
        </ul>`);
    };
  }

  /* ---------- Ansicht 4: Home-Bildschirm und Offline ---------- */
  function zeigeHandy() {
    document.title = "Ohne Internet nutzen · Kniffkiste";
    const vomPc = location.protocol === "file:";
    inhalt.innerHTML = `
      <div class="kopfzeile"><h1>Ohne Internet nutzen</h1></div>
      <div class="sichern">
        <section class="breit">
          <p class="status ${offlineBereit || vomPc ? "gut" : ""}">${zeichen(offlineBereit || vomPc ? "haken" : "offen")}${
            offlineBereit ? "Bereit: Alle Dateien liegen auf diesem Gerät"
            : vomPc ? "Du hast die Kniffkiste direkt vom PC geöffnet, sie braucht kein Internet"
            : window.claude ? "In dieser Vorschau geht das nicht, erst unter der eigenen Internetadresse"
            : "Noch nicht bereit: Lass die Seite mit Internet einen Moment offen"}</p>
        </section>
        <section>
          <h2>iPhone</h2>
          <ol class="folge">
            <li>Öffne diese Seite in Safari.</li>
            <li>Tippe auf „Teilen“, das Quadrat mit dem Pfeil. Manchmal steckt es hinter den drei Punkten.</li>
            <li>Wähle „Zum Home-Bildschirm“. Gibt es den Schalter „Als Web-App öffnen“, lass ihn an.</li>
            <li>Öffne die Kniffkiste einmal über das neue Symbol, solange du noch Internet hast.</li>
          </ol>
        </section>
        <section>
          <h2>PC</h2>
          <p>Öffne die Adresse einmal, danach geht sie in diesem Browser auch ohne Internet. In Edge und Chrome kannst du sie über das Installieren-Symbol in der Adresszeile auch als App ablegen.</p>
          <h2>Schon Kniffe im Browser?</h2>
          <p>Die App auf dem Home-Bildschirm hat einen eigenen Speicher. Sichere deine Kniffe hier als Datei und lies sie dann in der App ein.</p>
          <div class="knoepfe"><a class="knopf hell" href="#sichern">${zeichen("sichern")}Sichern</a></div>
        </section>
      </div>
      <nav class="leiste" aria-label="Offline"><a class="knopf hell" href="#kiste">${zeichen("zurueck")}Alle Karten</a></nav>`;
  }

  /* ---------- Wegweiser: Adresse lesen, Ansicht zeigen ---------- */
  let vorher = null;
  function wegweiser() {
    const adresse = location.hash.slice(1);
    const k = findeKniff(adresse), zuAendern = daten.eigene.find(x => "aendern-" + x.id === adresse);
    const ansicht = k ? "karte" : zuAendern ? "aendern" : ["neu", "sichern", "handy"].includes(adresse) ? adresse : "kiste";
    if (vorher === "kiste" && ansicht !== "kiste") scrollstand = scrollY;

    if (ansicht === "karte") zeigeKarte(k);
    else if (ansicht === "aendern") zeigeFormular(inhalt, zuAendern);
    else if (ansicht === "neu") { zeigeFormular(inhalt, null, vorgabe); vorgabe = ""; }
    else if (ansicht === "sichern") zeigeSichern();
    else if (ansicht === "handy") zeigeHandy();
    else zeigeKiste();

    scrollTo(0, ansicht === "kiste" && vorher && vorher !== "kiste" ? scrollstand : 0);
    if (vorher) inhalt.focus({ preventScroll: true });
    vorher = ansicht;
  }

  lade();
  addEventListener("hashchange", wegweiser);
  /* Ist die Kiste in einem zweiten Fenster offen, übernehmen wir dessen Änderungen. */
  addEventListener("storage", e => {
    if (e.key !== FACH) return;
    lade();
    if (vorher === "kiste" || vorher === "karte") { const y = scrollY; wegweiser(); scrollTo(0, y); }
  });
  wegweiser();
  starteOffline(() => vorher === "handy" ? zeigeHandy() : zeichneHinweis());
}
