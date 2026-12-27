/* ============================================================
   FORMULAR: einen Kniff in unter 2 Minuten aufschreiben
   ------------------------------------------------------------
   Vier Fragen sind Pflicht, der Rest geht später. Was du tippst,
   landet sofort im Entwurf. Kommt ein Anruf dazwischen, ist
   nichts verloren.
   ============================================================ */

/* Symptome zum Antippen. Jedes hat ein eigenes Bild (siehe bilder.js). */
const SYMPTOM_KNOEPFE = {
  streifen: "Streifen", fleck: "Fleck", delle: "Delle", ueberstand: "Überstand", unvollstaendig: "Nicht voll", klemmt: "Klemmt",
  mass: "Maß passt nicht", geraeusch: "Geräusch", heiss: "Wird heiß", undicht: "Undicht", stoppt: "Maschine stoppt", meldung: "Meldung"
};

const LEER = () => ({ titel: "", symptome: [], mehr: "", schritte: [{ tun: "", achte: "" }], gefahren: [], sicherheit: "", ursachen: [], warum: "", merksatz: "", auch: "", problem: "" });

/* Karte -> Formular */
function ausKniff(k) {
  const knoepfe = Object.values(SYMPTOM_KNOEPFE);
  return { ...LEER(), titel: k.titel, problem: k.problem, symptome: k.symptome.filter(s => knoepfe.includes(s)), mehr: k.symptome.filter(s => !knoepfe.includes(s)).join("\n"),
    schritte: k.schritte.map(s => ({ ...s })), gefahren: [...k.gefahren], sicherheit: k.sicherheit, ursachen: k.ursachen.map(u => ({ ...u })), warum: k.warum, merksatz: k.merksatz, auch: k.auch.join(", ") };
}
/* Formular -> Karte */
const zuKniff = f => ({ ...f, symptome: [...f.symptome, ...f.mehr.split("\n")], auch: f.auch.split(",") });

/* kniff: die Karte zum Ändern oder null für eine neue. vorgabe: Text für die erste Frage. */
function zeigeFormular(ziel, kniff, vorgabe = "") {
  const fuer = kniff ? kniff.id : "neu";
  const frisch = () => kniff ? ausKniff(kniff) : { ...LEER(), titel: vorgabe };
  const entwurf = holeEntwurf(fuer);
  const ausEntwurf = Array.isArray(entwurf?.schritte);
  let f = ausEntwurf ? { ...LEER(), ...entwurf } : frisch();
  let beginn = ausEntwurf ? null : Date.now(); // für die Stoppuhr, nur wenn in einem Rutsch erfasst
  let trotzdem = false;                         // Hinweise gelesen und bestätigt?

  document.title = kniff ? "Kniff ändern" : "Neuer Kniff";
  const knopf = (gruppe, wert, text, an, bild = "") => `<button type="button" class="wahl" data-gruppe="${gruppe}" data-wert="${sicher(wert)}" aria-pressed="${an}">${bild}<span>${sicher(text)}</span></button>`;

  ziel.innerHTML = `
    <form class="erfassen" novalidate autocomplete="off">
      <div class="kopfzeile"><h1>${kniff ? "Kniff ändern" : "Neuer Kniff"}</h1>
        <p class="regelzeile">Bitte keine Firmen, keine Namen und keine genauen Einstellwerte.</p></div>
      <div class="meldung" id="entwurfhinweis" ${ausEntwurf ? "" : "hidden"}><p>Dein Entwurf von vorhin ist wieder da.</p><button type="button" class="knopf hell" id="verwerfen">Verwerfen</button></div>

      <div class="spalte">
      <section data-frage="titel">
        <h2><label for="titel">Was ist das Problem?</label></h2>
        <input id="titel" data-feld="titel" maxlength="90" enterkeyhint="next" placeholder="Zum Beispiel: Teil hängt">
      </section>

      <section data-frage="symptome">
        <h2 id="f-symptome">Was siehst, hörst oder merkst du?</h2>
        <div class="wahlen" role="group" aria-labelledby="f-symptome">${Object.entries(SYMPTOM_KNOEPFE).map(([z, t]) => knopf("symptome", t, t, false, zeichen(z))).join("")}</div>
        <label for="mehr">Noch etwas? Tippe oder diktiere mit dem Mikrofon deiner Tastatur.</label>
        <textarea id="mehr" data-feld="mehr" rows="2" maxlength="2000"></textarea>
      </section>

      </div>
      <div class="spalte">
      <section data-frage="schritte">
        <h2 id="f-schritte">Was hat geholfen?</h2>
        <ol class="zeilen" id="schritte"></ol>
        <button type="button" class="knopf hell" id="schrittPlus">${zeichen("plus")}Weiterer Schritt</button>
      </section>

      <section data-frage="gefahren">
        <h2 id="f-gefahren">Welche Gefahr gibt es dabei?</h2>
        <div class="wahlen gefahr" role="group" aria-labelledby="f-gefahren">${Object.entries(GEFAHREN).map(([id, g]) => knopf("gefahren", id, g.name, false)).join("")}</div>
      </section>

      </div>

      <details ${kniff ? "open" : ""}>
        <summary>${zeichen("runter")}Mehr ergänzen, wenn du Zeit hast</summary>
        <div class="mehrfelder">
          <section>
            <h2 id="f-ursachen">Mögliche Ursachen</h2>
            <ul class="zeilen" id="ursachen"></ul>
            <button type="button" class="knopf hell" id="ursachePlus">${zeichen("plus")}Ursache</button>
          </section>
          <section>
            <h2><label for="warum">Warum hat das funktioniert?</label></h2>
            <textarea id="warum" data-feld="warum" rows="4" maxlength="2000"></textarea>
            <label for="merksatz">Merksatz in einem kurzen Satz</label>
            <input id="merksatz" data-feld="merksatz" maxlength="200">
          </section>
          <section>
            <h2>Sonstiges</h2>
            <label for="auch">Andere Namen für das Problem, mit Komma getrennt</label>
            <input id="auch" data-feld="auch" maxlength="300">
            <label for="sicherheit">Eigener Sicherheitshinweis</label>
            <textarea id="sicherheit" data-feld="sicherheit" rows="2" maxlength="600"></textarea>
          </section>
        </div>
      </details>
      <div id="pruefung" role="alert"></div>
    </form>
    <nav class="leiste" aria-label="Formular">
      <a class="knopf hell" href="#${kniff ? sicher(kniff.id) : "kiste"}">${zeichen("zurueck")}Zurück</a>
      <button class="knopf" type="button" id="speichern"></button>
    </nav>`;

  const $ = id => document.getElementById(id);

  /* ---------- Zeichnen ---------- */
  function fuelle() { // Werte in die Felder schreiben
    for (const feld of ziel.querySelectorAll("[data-feld]")) feld.value = f[feld.dataset.feld];
    zeichneWahl(); zeichneSchritte(); zeichneUrsachen(); zeichneStand();
  }
  function zeichneWahl() {
    for (const w of ziel.querySelectorAll(".wahl[data-gruppe]")) w.setAttribute("aria-pressed", f[w.dataset.gruppe].includes(w.dataset.wert));
  }
  const weg = (gruppe, i, name) => `<button type="button" class="weg" data-weg="${gruppe}" data-nr="${i}" aria-label="${name} ${i + 1} entfernen">${zeichen("weg")}</button>`;
  function zeichneSchritte() {
    $("schritte").innerHTML = f.schritte.map((s, i) => `<li>
      <textarea id="tun-${i}" data-schritt="${i}" rows="2" maxlength="600" enterkeyhint="next" aria-label="Schritt ${i + 1}" placeholder="${i ? "Und dann?" : "Zum Beispiel: Auswerfer gereinigt"}">${sicher(s.tun)}</textarea>
      ${f.schritte.length > 1 ? weg("schritte", i, "Schritt") : ""}</li>`).join("");
  }
  function zeichneUrsachen() {
    $("ursachen").innerHTML = f.ursachen.map((u, i) => `<li>
      <input id="ursache-${i}" data-ursache="${i}" data-teil="text" maxlength="600" aria-label="Ursache ${i + 1}" placeholder="Was war schuld?" value="${sicher(u.text)}">
      ${weg("ursachen", i, "Ursache")}
      <input data-ursache="${i}" data-teil="zeichen" id="zeichen-${i}" maxlength="600" aria-label="Woran erkennt man Ursache ${i + 1}?" placeholder="Woran erkennt man das?" value="${sicher(u.zeichen)}">
      <div class="wahlen" role="group" aria-label="Wo sitzt Ursache ${i + 1}?">${["material", "maschine", "werkzeug", "einstellung"].map(w =>
        `<button type="button" class="wahl" data-wo="${w}" data-nr="${i}" aria-pressed="${u.wo === w}">${zeichen(w)}<span>${w[0].toUpperCase() + w.slice(1)}</span></button>`).join("")}</div></li>`).join("");
  }
  const offen = () => [["titel", f.titel.trim()], ["symptome", f.symptome.length || f.mehr.trim()], ["schritte", f.schritte.some(s => s.tun.trim())], ["gefahren", f.gefahren.length]].filter(([, da]) => !da).map(([name]) => name);
  function zeichneStand() {
    const fertig = 4 - offen().length;
    $("speichern").innerHTML = `<span class="stand" style="width:${fertig * 25}%"></span><span class="inhalt">${fertig === 4 ? zeichen("haken") + "Speichern" : `${fertig} von 4 fertig`}</span>`;
    $("speichern").classList.toggle("bereit", fertig === 4);
  }

  /* ---------- Eingaben ---------- */
  function geaendert() {
    trotzdem = false;
    $("pruefung").innerHTML = "";
    for (const alt of ziel.querySelectorAll(".fehlt")) alt.remove();
    merkeEntwurf(fuer, JSON.stringify(f) === JSON.stringify(frisch()) ? null : f);
    zeichneStand();
  }
  function neueZeile(gruppe) {
    f[gruppe].push(gruppe === "schritte" ? { tun: "", achte: "" } : { wo: "", text: "", zeichen: "" });
    gruppe === "schritte" ? zeichneSchritte() : zeichneUrsachen();
    $((gruppe === "schritte" ? "tun-" : "ursache-") + (f[gruppe].length - 1)).focus();
    geaendert();
  }

  const formular = ziel.querySelector("form");
  formular.onsubmit = e => e.preventDefault();
  formular.oninput = e => {
    const d = e.target.dataset;
    if (d.feld) f[d.feld] = e.target.value;
    else if (d.schritt) f.schritte[d.schritt].tun = e.target.value;
    else if (d.ursache) f.ursachen[d.ursache][d.teil] = e.target.value;
    geaendert();
  };
  formular.onkeydown = e => { // Eingabetaste bei einem Schritt legt den nächsten an
    if (e.key !== "Enter" || e.isComposing) return;
    if (e.target.dataset.schritt && !e.shiftKey) {
      e.preventDefault();
      const naechster = $("tun-" + (Number(e.target.dataset.schritt) + 1));
      if (naechster) naechster.focus();
      else if (e.target.value.trim()) neueZeile("schritte");
    } else if (e.target.matches("input")) { e.preventDefault(); e.target.blur(); }
  };
  formular.onclick = e => {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if (d.gruppe) {
      const an = f[d.gruppe].includes(d.wert);
      f[d.gruppe] = an ? f[d.gruppe].filter(w => w !== d.wert) : [...f[d.gruppe], d.wert];
      // "Nichts Besonderes" und echte Gefahren schließen sich aus
      if (d.gruppe === "gefahren" && !an) f.gefahren = d.wert === "keine" ? ["keine"] : f.gefahren.filter(g => g !== "keine");
      zeichneWahl();
    } else if (d.wo) {
      f.ursachen[d.nr].wo = f.ursachen[d.nr].wo === d.wo ? "" : d.wo;
      for (const w of b.parentElement.children) w.setAttribute("aria-pressed", w.dataset.wo === f.ursachen[d.nr].wo);
    } else if (d.weg) {
      f[d.weg].splice(d.nr, 1);
      d.weg === "schritte" ? zeichneSchritte() : zeichneUrsachen();
    } else if (b.id === "schrittPlus") return neueZeile("schritte");
    else if (b.id === "ursachePlus") return neueZeile("ursachen");
    else if (b.id === "verwerfen") {
      f = frisch();
      beginn = Date.now();
      fuelle();
      $("entwurfhinweis").hidden = true;
      merkeEntwurf(fuer, null);
      return;
    } else if (b.id === "trotzdem") { trotzdem = true; return speichern(); }
    else return;
    geaendert();
  };

  /* ---------- Speichern ---------- */
  const FRAGEN = { titel: "Schreib noch kurz auf, was das Problem ist.", symptome: "Tippe noch mindestens ein Symptom an.", schritte: "Schreib noch auf, was geholfen hat.", gefahren: "Wähle noch eine Gefahr oder „Nichts Besonderes“." };
  function speichern() {
    const fehlt = offen();
    if (fehlt.length) { // zur ersten offenen Frage springen
      const frage = ziel.querySelector(`[data-frage=${fehlt[0]}]`);
      for (const alt of ziel.querySelectorAll(".fehlt")) alt.remove();
      frage.insertAdjacentHTML("beforeend", `<p class="fehlt" role="alert">${FRAGEN[fehlt[0]]}</p>`);
      frage.scrollIntoView({ block: "center" });
      frage.querySelector("input, textarea, button").focus({ preventScroll: true });
      return;
    }
    const neu = { ...zuKniff(f), id: kniff?.id, erstellt: kniff?.erstellt || new Date().toISOString() };
    const funde = pruefeKniff(neu), stopp = funde.some(x => x.stufe === "stopp");
    if (stopp || (funde.length && !trotzdem)) {
      $("pruefung").innerHTML = `<div class="sicherheit">${WARNZEICHEN}<div>
        <h3>${stopp ? "So kann ich das nicht speichern" : "Kurz prüfen"}</h3>
        ${funde.filter(x => !stopp || x.stufe === "stopp").map(x => `<p><b>„${sicher(x.fund)}“</b><br>${sicher(x.text)}</p>`).join("")}
        ${stopp ? "<p>Beschreib den Weg, bei dem die Schutzeinrichtung in Betrieb bleibt.</p>" : `<button type="button" class="knopf hell" id="trotzdem">Ist in Ordnung, speichern</button>`}
      </div></div>`;
      $("pruefung").scrollIntoView({ block: "center" });
      return;
    }
    const gespeichert = sichereKniff(neu);
    if (!gespeichert) return;
    merkeEntwurf(fuer, null);
    const dauer = !kniff && beginn ? Math.round((Date.now() - beginn) / 1000) : 0;
    melde(!speicherOk ? "Dieser Browser speichert nicht dauerhaft. Sichere den Kniff gleich als Datei."
      : dauer ? `Gespeichert, erfasst in ${Math.floor(dauer / 60)}:${String(dauer % 60).padStart(2, "0")} Minuten` : "Gespeichert");
    location.replace("#" + gespeichert.id);
  }
  $("speichern").onclick = speichern;
  fuelle();
}
