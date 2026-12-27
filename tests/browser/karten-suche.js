/* Prüft Karten, Suche und Layout im Browser. Aufruf: node tests/browser/karten-suche.js (braucht Playwright) */
const BILDER=require('path').join(require('os').tmpdir(),'kniffkiste-bilder');require('fs').mkdirSync(BILDER,{recursive:true});
const {chromium,devices}=require('playwright');const S=BILDER;require('fs').mkdirSync(S,{recursive:true});
const U=require('url').pathToFileURL(require('path').join(__dirname,'../../index.html')).href;let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log((c?'OK   ':'FEHLER ')+n,x)};
(async()=>{const b=await chromium.launch();
const errs=[],req=[];
const mk=async o=>{const c=await b.newContext(o);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));p.on('request',r=>!/^(file|data):/.test(r.url())&&req.push(r.url()));return p};
const ip={...devices['iPhone 13'],defaultBrowserType:undefined,deviceScaleFactor:1};
let p=await mk(ip);await p.goto(U);
ok('5 Karten',await p.locator('.karte').count()===5);
await p.screenshot({path:S+'/liste-iphone.png',fullPage:true});
const ids=await p.evaluate(()=>KNIFFE.map(k=>k.id));
const pr=await p.evaluate(()=>KNIFFE.flatMap(k=>['titel','problem','symptome','ursachen','sicherheit','schritte','warum','merksatz'].filter(f=>!k[f]?.length).map(f=>k.id+'.'+f).concat(FEHLERBILD[k.id]?[]:[k.id+' Bild'],ERKLAERBILD[k.id]?[]:[k.id+' Erklärbild'])));
ok('alle Felder und Bilder vorhanden',!pr.length,pr.join());
for(const w of [320,360,390,700,1000,1280]){const q=await mk({viewport:{width:w,height:800}});for(const h of ['kiste',...ids]){await q.goto(U+'#'+h);await q.evaluate(()=>document.fonts.ready);
 const r=await q.evaluate(()=>({d:document.documentElement.scrollWidth-innerWidth,o:[...document.querySelectorAll('main *')].filter(e=>!e.closest('svg')&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline'&&!e.matches('input,article,.oben')).map(e=>e.className||e.tagName),
  t:[...document.querySelectorAll('svg text')].filter(t=>{const a=t.getBoundingClientRect(),s=t.ownerSVGElement.getBoundingClientRect();return a.left<s.left-1||a.right>s.right+1||a.top<s.top-1||a.bottom>s.bottom+2}).map(t=>t.textContent),
  k:[...document.querySelectorAll('.knopf,.karte,.schritte label')].filter(e=>e.getBoundingClientRect().height<56).map(e=>e.textContent.trim())}));
 if(r.d>0||r.o.length||r.t.length||r.k.length)ok(`Layout ${w} ${h}`,false,JSON.stringify(r));}await q.close()}
console.log('Layout bei 6 Breiten geprüft');
// ---- Suche ----
await p.goto(U);await p.locator('#suchfeld').tap();const tipp=async(s)=>{await p.fill('#suchfeld','');await p.locator('#suchfeld').pressSequentially(s,{delay:5})};
await tipp('Einfalstele');ok('Suche: 1 Treffer Einfallstellen',await p.locator('.karte').count()===1&&(await p.textContent('.karte b')).includes('Einfallstellen'),await p.textContent('#anzahl'));
ok('Fokus bleibt beim Tippen',await p.evaluate(()=>document.activeElement.id==='suchfeld'));ok('Wort markiert',await p.locator('.karte mark').count()>0);
await p.screenshot({path:S+'/suche-iphone.png'});
await tipp('fehlt teil');await p.screenshot({path:S+'/suche2-iphone.png',fullPage:true});
await tipp('Rückstromsperre');ok('Fundstelle gezeigt',(await p.locator('.passt').first().textContent()).startsWith('Ursache:'));await p.screenshot({path:S+'/suche3-iphone.png'});
await p.locator('.karte').first().tap();await p.waitForSelector('article');await p.tap('.leiste a');await p.waitForSelector('#suchfeld');ok('Suche bleibt nach Rückkehr',await p.inputValue('#suchfeld')==='Rückstromsperre'&&await p.locator('.treffer .karte').count()===2);
await tipp('S');ok('1 Buchstabe zeigt alle',await p.locator('.karte').count()===5);
await tipp('Pizza <b>x</b>');ok('nichts gefunden, HTML bleibt Text',(await p.textContent('#anzahl')).includes('<b>')&&await p.locator('#anzahl b').count()===0&&await p.locator('.karte').count()===0);await p.screenshot({path:S+'/leer-iphone.png'});
await p.tap('#alle');ok('Alle Karten zeigen',await p.locator('.karte').count()===5&&await p.inputValue('#suchfeld')==='');
const worte=await p.locator('.vorschlaege button').allTextContents();for(const w of worte){await p.locator('.vorschlaege button',{hasText:w}).tap();ok('Vorschlag '+w,await p.locator('.karte').count()>=1,(await p.locator('.karte b').allTextContents()).join(', '));await p.tap('#leeren')}
await tipp('Streifen');await p.keyboard.press('Enter');ok('Enter schließt Tastatur, lädt nicht neu',await p.evaluate(()=>document.activeElement.id!=='suchfeld')&&await p.inputValue('#suchfeld')==='Streifen');
for(const w of [320,360,390,700,1000,1280]){const q=await mk({viewport:{width:w,height:800}});await q.goto(U);for(const s of ['teil','Rückstromsperre','Pizza']){await q.fill('#suchfeld',s);const r=await q.evaluate(()=>({d:document.documentElement.scrollWidth-innerWidth,o:[...document.querySelectorAll('main *')].filter(e=>!e.closest('svg')&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline').map(e=>e.className||e.tagName),k:[...document.querySelectorAll('main button:not([hidden]),.karte')].filter(e=>{const b=e.getBoundingClientRect();return b.height&&b.height<50}).map(e=>e.textContent)}));if(r.d>0||r.o.length||r.k.length)ok(`Layout Suche ${w} ${s}`,false,JSON.stringify(r))}if(w===1280){await q.fill('#suchfeld','teil streifen');await q.screenshot({path:S+'/suche-pc.png'})}await q.close()}
await p.goto('about:blank');await p.goto(U);
await p.locator('.karte').nth(3).scrollIntoViewIfNeeded();const y=await p.evaluate(()=>scrollY);await p.locator('.karte').nth(3).tap();await p.waitForSelector('article');
ok('Karte öffnet oben',await p.evaluate(()=>scrollY)===0);
await p.tap('#zurLoesung');await p.waitForTimeout(100);ok('Zur Lösung springt',await p.evaluate(()=>Math.abs(document.getElementById('loesung').getBoundingClientRect().top)<40));
await p.screenshot({path:S+'/loesung-iphone.png'});
await p.locator('.schritte label').nth(0).tap();await p.locator('.schritte label').nth(1).tap();
ok('Fortschritt',(await p.textContent('#fortschritt')).includes('2 von 5'));
await p.tap('[data-plus="1"]');ok('geholfen',(await p.textContent('#status')).includes('1× geholfen'));
await p.tap('[data-plus="-1"]');ok('rückgängig',(await p.textContent('#status')).includes('Ungeprüft'));
await p.tap('.leiste a');await p.waitForSelector('.kiste');await p.waitForTimeout(100);const y2=await p.evaluate(()=>scrollY);ok('Scrollstand zurück',Math.abs(y-y2)<60,y+' -> '+y2);
ok('Fortschritt in Übersicht',(await p.locator('.karte').nth(3).textContent()).includes('2 von 5'));
await p.goto(U+'#gibtsnicht');ok('unbekannte Adresse zeigt Kiste',await p.locator('.karte').count()===5);
await p.goto('about:blank');
for(const h of ids){await p.goto(U+'#'+h);await p.evaluate(()=>document.querySelector('.leiste').style.position='static');await p.screenshot({path:`${S}/${h}-iphone.png`,fullPage:true});await p.goto('about:blank')}
const pc=await mk({viewport:{width:1280,height:850}});await pc.goto(U);await pc.screenshot({path:S+'/liste-pc.png',fullPage:true});await pc.goto(U+'#grat');await pc.screenshot({path:S+'/grat-pc.png',fullPage:true});
const d=await mk({...ip,colorScheme:'dark'});await d.goto(U);await d.screenshot({path:S+'/liste-dunkel.png',fullPage:true});await d.goto(U+'#brandstellen');await d.screenshot({path:S+'/brand-dunkel.png',fullPage:true});
const dq=await mk({viewport:{width:1280,height:850},colorScheme:'dark'});await dq.goto(U+'#einfallstellen');await dq.screenshot({path:S+'/einfall-pc-dunkel.png',fullPage:true});
ok('keine Programmfehler',!errs.length,errs.join('|'));ok('nichts aus dem Internet geladen',!req.length,req.join());
await b.close();console.log(bad?bad+' Fehler':'ALLES OK')})();
