# Kniffkiste

Freie Web-App für praktisches Erfahrungswissen. Stand: Etappe 5 (Karten, Suche, Erfassen, Sichern, offline nutzbar). Der Lernmodus fehlt noch.

**Starten:** `index.html` am PC doppelt anklicken oder die Internetadresse öffnen.

| Datei | Aufgabe |
|---|---|
| `index.html` | Gerüst: Deckel und leere Fläche für den Inhalt |
| `kniffe.js` | Das Wissen: alle Texte der Beispielkarten |
| `bilder.js` | Alle Zeichnungen und Symbole |
| `regeln.js` | Prüft Texte auf Umgehen von Schutzeinrichtungen und auf mögliche Firmengeheimnisse |
| `daten.js` | Speichern im Browser, Sichern als Datei, Einlesen |
| `suche.js` | Suche: vergleicht nach Klang und verzeiht Tippfehler |
| `formular.js` | Formular zum Erfassen und Ändern |
| `stil.css` | Aussehen: Farben, Schrift, Abstände |
| `sw.js` | Helfer im Hintergrund: hält alle Dateien auf dem Gerät bereit |
| `offline.js` | Meldet den Helfer an |
| `manifest.json`, `apple-touch-icon.png`, `symbole/` | Name und Symbol für den Home-Bildschirm |
| `app.js` | Programm: Ansichten zeigen, auf Tippen reagieren |
| `tests/` | Prüflisten: `node tests/suche.test.js`, `node tests/regeln.test.js`, `node tests/offline.test.js` |
| `tests/browser/` | Tests im echten Browser, brauchen zusätzlich Playwright |
| `schriften.css` | Eingebettete Schrift Barlow (Lizenz: `LIZENZ-Schrift.txt`) |

**Wo liegen eigene Kniffe?** Im Speicher des Browsers auf diesem Gerät, nicht in
diesen Dateien. Sichere sie in der App unter „Sichern“ als Datei.

**Etwas geändert?** Lade die Datei in das Repository hoch. Geräte mit Internet holen
sich die neue Fassung beim nächsten Start selbst. Eine ganz neue Datei muss zusätzlich
in die Liste in `sw.js`.

**Regeln:** keine Firmengeheimnisse, Kundendaten oder Namen, keine genauen
Einstellwerte, nie zum Umgehen von Schutzeinrichtungen anleiten.
