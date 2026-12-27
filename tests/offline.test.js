/* Prüft, ob sw.js alle Dateien kennt, die die App braucht. Aufruf: node tests/offline.test.js */
const fs = require("fs"), path = require("path");
const ort = path.join(__dirname, ".."), lies = f => fs.readFileSync(path.join(ort, f), "utf8");
const liste = new Function(lies("sw.js").match(/const DATEIEN = \[[\s\S]*?\];/)[0] + "return DATEIEN")();
const gebraucht = [...lies("index.html").matchAll(/(?:src|href)="([^"#:]+)"/g)].map(t => t[1]).concat(JSON.parse(lies("manifest.json")).icons.map(i => i.src));
const vergessen = [...new Set(gebraucht)].filter(f => !liste.includes(f)), gibtsNicht = liste.filter(f => !fs.existsSync(path.join(ort, f)));
for (const f of vergessen) console.log("FEHLER", f, "fehlt in der Liste von sw.js");
for (const f of gibtsNicht) console.log("FEHLER", f, "steht in sw.js, die Datei gibt es aber nicht");
console.log(vergessen.length + gibtsNicht.length ? "Offline-Liste unvollständig" : `Alle ${liste.length} Dateien in der Offline-Liste`);
process.exitCode = vergessen.length + gibtsNicht.length ? 1 : 0;
