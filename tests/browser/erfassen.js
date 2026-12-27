/* Prüft Erfassen, Ändern, Löschen, Sichern und Einlesen im Browser. Aufruf: node tests/browser/erfassen.js (braucht Playwright) */
const BILDER=require('path').join(require('os').tmpdir(),'kniffkiste-bilder');require('fs').mkdirSync(BILDER,{recursive:true});
const {chromium,devices}=require('playwright');const fs=require('fs');const S=BILDER;fs.mkdirSync(S,{recursive:true});
const U=require('url').pathToFileURL(require('path').join(__dirname,'../../index.html')).href;let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log((c?'OK   ':'FEHLER ')+n,x)};
(async()=>{const b=await chromium.launch();const errs=[],req=[];
const mk=async o=>{const c=await b.newContext({acceptDownloads:true,...o});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));p.on('request',r=>!/^(file|data|blob):/.test(r.url())&&req.push(r.url()));return p};
const ip={...devices['iPhone 13'],defaultBrowserType:undefined,deviceScaleFactor:1};
const p=await mk(ip);await p.goto(U);
await p.screenshot({path:S+'/start.png'});
await p.tap('.leiste a[href="#neu"]');await p.waitForSelector('form.erfassen');await p.waitForTimeout(50);
await p.screenshot({path:S+'/neu-leer.png'});await p.evaluate(()=>document.querySelector('.leiste').style.position='static');await p.screenshot({path:S+'/neu-ganz.png',fullPage:true});await p.evaluate(()=>document.querySelector('.leiste').style.position='');
ok('0 von 4',(await p.textContent('#speichern')).includes('0 von 4'));
await p.tap('#speichern');ok('leer speichern erklärt was fehlt',(await p.textContent('.fehlt')).includes('Problem')&&await p.evaluate(()=>document.activeElement.id==='titel'));
const t0=Date.now();
await p.fill('#titel','Teile bleiben im Werkzeug hängen');await p.locator('.wahl',{hasText:'Klemmt'}).tap();await p.locator('.wahl',{hasText:'Geräusch'}).tap();
await p.fill('#mehr','Auswerfer quietscht\nTeil hat Druckstellen');
await p.fill('#tun-0','Auswerfer gereinigt und neu gefettet');await p.locator('#tun-0').press('Enter');ok('Enter legt Schritt 2 an',await p.evaluate(()=>document.activeElement.id==='tun-1'));
await p.keyboard.type('Kühlzeit etwas verlängert');
ok('3 von 4',(await p.textContent('#speichern')).includes('3 von 4'));
await p.locator('.gefahr .wahl',{hasText:'Heiß'}).tap();await p.locator('.gefahr .wahl',{hasText:'Quetschen'}).tap();
ok('Speichern bereit',(await p.textContent('#speichern')).includes('Speichern'));
await p.screenshot({path:S+'/neu-voll.png'});
// Unterbrechung
await p.reload();await p.waitForSelector('form.erfassen');ok('Entwurf überlebt Neuladen',await p.inputValue('#titel')==='Teile bleiben im Werkzeug hängen'&&await p.inputValue('#tun-1')==='Kühlzeit etwas verlängert'&&await p.locator('.wahl[aria-pressed=true]').count()===4&&await p.isVisible('#entwurfhinweis'));
await p.screenshot({path:S+'/entwurf.png'});
await p.locator('.gefahr .wahl',{hasText:'Nichts Besonderes'}).tap();ok('Nichts Besonderes schließt Gefahren aus',await p.locator('.gefahr .wahl[aria-pressed=true]').count()===1);
await p.locator('.gefahr .wahl',{hasText:'Heiß'}).tap();ok('und umgekehrt',await p.locator('.gefahr .wahl[aria-pressed=true]').count()===1);
// Regeln
await p.fill('#tun-1','Schutztür überbrückt');await p.tap('#speichern');ok('Umgehen gesperrt',(await p.textContent('#pruefung')).includes('nicht speichern')&&await p.locator('#trotzdem').count()===0);await p.waitForTimeout(50);await p.screenshot({path:S+'/stopp.png'});
await p.fill('#tun-1','Kühlzeit auf 12 s gestellt');await p.tap('#speichern');ok('Einstellwert: Hinweis',(await p.textContent('#pruefung')).includes('12 s'));await p.waitForTimeout(50);await p.screenshot({path:S+'/hinweis.png'});
ok('noch nicht gespeichert',await p.evaluate(()=>daten.eigene.length)===0);
await p.fill('#tun-1','Kühlzeit etwas verlängert');await p.tap('#speichern');await p.waitForSelector('article');
ok('Karte gezeigt',(await p.textContent('h1')).includes('hängen')&&(await p.textContent('#status')).includes('1× geholfen'));ok('Meldung',(await p.textContent('#melder')).includes('Gespeichert'),await p.textContent('#melder'));
ok('Symptome komplett',await p.locator('.symptome li').count()===4);ok('Vollständigkeit',(await p.textContent('.vollstaendig')).includes('4 von 6')&&(await p.textContent('.vollstaendig')).includes('Ursachen, Warum'));
await p.waitForTimeout(300);await p.screenshot({path:S+'/karte-neu.png'});await p.evaluate(()=>{document.querySelector('.leiste').style.position='static';document.getElementById('melder').hidden=true});await p.screenshot({path:S+'/karte-ganz.png',fullPage:true});
// Haken bleiben
await p.reload();await p.locator('.schritte label').first().tap();await p.reload();ok('Haken überlebt Neuladen',(await p.textContent('#fortschritt')).includes('1 von 2'));
await p.tap('.textknopf');ok('Haken entfernt',(await p.textContent('#fortschritt')).includes('0 von 2')&&!await p.locator('.schritte input').first().isChecked());
// Zurück zur Kiste
await p.tap('.leiste a');await p.waitForSelector('.kiste');ok('eigener Kniff vorn, 6 Karten',await p.locator('.karte').count()===6&&(await p.locator('.karte b').first().textContent()).includes('hängen'),await p.textContent('#anzahl'));await p.screenshot({path:S+'/kiste.png'});
await p.fill('#suchfeld','quitscht');ok('Suche findet eigenen Kniff mit Tippfehler',(await p.locator('.karte b').first().textContent()).includes('hängen'));await p.screenshot({path:S+'/suche.png'});
// aus der Suche heraus aufschreiben
await p.fill('#suchfeld','Hydraulikschlauch');await p.tap('#aufschreiben');await p.waitForSelector('form.erfassen');ok('Suchtext übernommen',await p.inputValue('#titel')==='Hydraulikschlauch');
await p.locator('.wahl',{hasText:'Undicht'}).tap();await p.fill('#tun-0','Dichtung <img src=x onerror=alert(1)> getauscht');await p.locator('.gefahr .wahl',{hasText:'Druck'}).tap();await p.tap('#speichern');await p.waitForSelector('article');
ok('HTML bleibt Text',await p.locator('article img').count()===0&&(await p.textContent('.schritte')).includes('<img'));
await p.goBack();await p.waitForTimeout(100);ok('Zurück-Taste führt nicht ins leere Formular',await p.locator('.kiste, .leer').count()>0,await p.evaluate(()=>location.hash));
// Ändern
const id=await p.evaluate(()=>daten.eigene.find(k=>k.titel.includes('hängen')).id);await p.goto(U+'#'+id);await p.tap('.vollstaendig a');await p.waitForSelector('form.erfassen');
ok('Ändern: Werte da',await p.inputValue('#titel')==='Teile bleiben im Werkzeug hängen'&&(await p.inputValue('#mehr')).split('\n').length===2&&await p.locator('details[open]').count()===1);
await p.tap('#ursachePlus');await p.fill('#ursache-0','Auswerfer trocken');await p.fill('#zeichen-0','Es quietscht beim Auswerfen');await p.locator('.zeilen .wahl',{hasText:'Werkzeug'}).tap();
await p.fill('#warum','Fett trennt die Metallflächen.\nSo gleitet der Auswerfer wieder.');await p.fill('#merksatz','Was gleitet, klemmt nicht.');await p.fill('#auch','Auswerfer klemmt, Teil klebt');
await p.evaluate(()=>document.querySelector('.leiste').style.position='static');await p.screenshot({path:S+'/aendern-ganz.png',fullPage:true});
await p.tap('#speichern');await p.waitForSelector('article');ok('vollständig',await p.locator('.vollstaendig').count()===0&&(await p.textContent('.ursachen')).includes('Werkzeug')&&(await p.textContent('.warum')).includes('gleitet')&&(await p.textContent('.vorstellung')).includes('Teil klebt'));
await p.evaluate(()=>{document.querySelector('.leiste').style.position='static';document.getElementById('melder').hidden=true});await p.screenshot({path:S+'/karte-fertig.png',fullPage:true});
ok('kein Duplikat',await p.evaluate(()=>daten.eigene.length)===2);
// Sichern (Handy ohne Teilen-Menü im Test => Download)
await p.goto(U+'#sichern');await p.evaluate(()=>document.querySelector('.leiste').style.position='static');await p.screenshot({path:S+'/sichern.png',fullPage:true});
const [d]=await Promise.all([p.waitForEvent('download'),p.tap('#export')]);const f=S+'/'+d.suggestedFilename();await d.saveAs(f);const j=JSON.parse(fs.readFileSync(f,'utf8'));ok('Datei',j.kniffe.length===2&&/^kniffkiste-\d{4}-\d\d-\d\d\.json$/.test(d.suggestedFilename()),d.suggestedFilename());
await p.waitForTimeout(100);ok('Sicherung vermerkt',(await p.textContent('.sichern')).includes('zuletzt gesichert am')&&!(await p.textContent('.sichern')).includes('seitdem'));
// Zweites Gerät
const q=await mk({viewport:{width:1280,height:850}});await q.goto(U+'#sichern');await q.setInputFiles('#datei',f);await q.waitForSelector('#bericht ul');ok('PC: eingelesen',(await q.textContent('#bericht')).includes('2 neue Kniffe'));await q.screenshot({path:S+'/sichern-pc.png'});
await q.setInputFiles('#datei',f);await q.waitForTimeout(100);ok('PC: zweimal einlesen verdoppelt nicht',(await q.textContent('#bericht')).includes('Nichts Neues')&&await q.evaluate(()=>daten.eigene.length)===2);
fs.writeFileSync(S+'/kaputt.json','kein json');await q.setInputFiles('#datei',S+'/kaputt.json');await q.waitForTimeout(100);ok('PC: kaputte Datei',(await q.textContent('#bericht')).includes('keine lesbare'));
await q.goto(U);await q.screenshot({path:S+'/kiste-pc.png'});await q.goto(U+'#neu');await q.screenshot({path:S+'/neu-pc.png',fullPage:true});await q.goto(U+'#'+id);await q.screenshot({path:S+'/karte-pc.png',fullPage:true});
// zweites Fenster
const q2=await q.context().newPage();await q2.goto(U+'#'+id);await q.goto(U);await q2.click('[data-plus="1"]');await q.waitForTimeout(150);ok('zweites Fenster übernimmt',(await q.locator('.karte',{hasText:'hängen'}).textContent()).includes('2× geholfen'));
// Löschen
await p.goto(U+'#'+id);await p.tap('[data-tun=fragen]');ok('Löschen fragt nach',await p.isVisible('[data-tun=ja]'));await p.tap('[data-tun=nein]');ok('Behalten',await p.evaluate(()=>daten.eigene.length)===2);
await p.tap('[data-tun=fragen]');await p.tap('[data-tun=ja]');await p.waitForSelector('.kiste');console.log('   Suchfeld:',await p.inputValue('#suchfeld'),'Karten:',await p.locator('.karte').count());await p.fill('#suchfeld','');ok('gelöscht',await p.evaluate(()=>daten.eigene.length)===1&&await p.locator('.karte').count()===6);
// Speicher gesperrt
const z=await mk(ip);await z.addInitScript(()=>{Storage.prototype.setItem=()=>{throw new Error('voll')}});await z.goto(U);ok('Speicher gesperrt: Hinweis',(await z.textContent('.meldung')).includes('nicht dauerhaft'));await z.goto(U+'#neu');await z.fill('#titel','Test');await z.locator('.wahl',{hasText:'Fleck'}).tap();await z.fill('#tun-0','Geputzt');await z.locator('.gefahr .wahl',{hasText:'Heiß'}).tap();await z.tap('#speichern');await z.waitForSelector('article');ok('trotzdem nutzbar mit Warnung',(await z.textContent('#melder')).includes('nicht dauerhaft'));
// Layout
for(const w of [320,360,390,700,1000,1280]){const l=await mk({viewport:{width:w,height:800}});await l.goto(U+'#sichern');await l.setInputFiles('#datei',f);await l.waitForSelector('#bericht ul');
 for(const h of ['kiste','neu','aendern-'+id,'sichern',id]){await l.goto(U+'#'+h);await l.evaluate(()=>{document.querySelector('details')?.setAttribute('open','');document.querySelector('#ursachePlus')?.click()});
 const r=await l.evaluate(()=>({d:document.documentElement.scrollWidth-innerWidth,o:[...document.querySelectorAll('main *')].filter(e=>!e.closest('svg')&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline'&&!e.matches('input,textarea,article,.oben,.versteckt')).map(e=>(e.className||e.tagName)+':'+e.textContent.trim().slice(0,20)),
  k:[...document.querySelectorAll('main button:not([hidden]),main .knopf,.karte,.erfassen input,.erfassen textarea,summary')].filter(e=>{const x=e.getBoundingClientRect();return x.height&&x.height<50}).map(e=>e.id||e.textContent.trim())}));
 if(r.d>0||r.o.length||r.k.length)ok(`Layout ${w} ${h}`,false,JSON.stringify(r));if(w===320&&h!=='kiste')await l.screenshot({path:`${S}/320-${h.slice(0,7)}.png`,fullPage:true})}await l.close()}console.log('Layout geprüft');
const dk=await mk({...ip,colorScheme:'dark'});await dk.goto(U+'#neu');await dk.locator('.wahl',{hasText:'Delle'}).tap();await dk.screenshot({path:S+'/neu-dunkel.png',fullPage:true});
ok('keine Programmfehler',!errs.length,errs.join('|'));ok('nichts aus dem Internet geladen',!req.length,req.join());
await b.close();console.log(bad?bad+' Fehler':'ALLES OK')})().catch(e=>{console.error(e);process.exit(1)});
