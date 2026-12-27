/* Prüft Flugmodus, Aktualisierung und Installation im Browser. Aufruf: node tests/browser/offline.js (braucht Playwright) */
const BILDER=require('path').join(require('os').tmpdir(),'kniffkiste-bilder');require('fs').mkdirSync(BILDER,{recursive:true});
const {chromium,devices}=require('playwright');const fs=require('fs'),http=require('http'),path=require('path'),crypto=require('crypto'),os=require('os');
let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log((c?'OK   ':'FEHLER ')+n,x)};
const W=fs.mkdtempSync(path.join(os.tmpdir(),'kk-'));fs.cpSync(path.join(__dirname,'../..'),W,{recursive:true,filter:q=>!/[\\/]\.git([\\/]|$)/.test(q)});
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png'};
let kaputt=null,zahl=0;const bau=()=>http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);zahl++;if(!u.startsWith('/kniffkiste/')){r.writeHead(404);return r.end()}u=u.slice(12)||'index.html';const f=path.join(W,u);
 if(u===kaputt||!fs.existsSync(f)){r.writeHead(500);return r.end()}const d=fs.readFileSync(f),e='"'+crypto.createHash('md5').update(d).digest('hex')+'"';const h={'content-type':T[path.extname(f)]||'text/plain','cache-control':'max-age=600',etag:e};
 if(q.headers['if-none-match']===e){r.writeHead(304,h);return r.end()}r.writeHead(200,h);r.end(d)});
let s=bau();const start=()=>new Promise(r=>{s=bau();s.listen(8123,r)}),stopp=()=>new Promise(r=>{s.closeAllConnections();s.close(r)});
const U='http://localhost:8123/kniffkiste/';const ip={...devices['iPhone 13'],defaultBrowserType:undefined,deviceScaleFactor:1};
(async()=>{await start();const b=await chromium.launch();const c=await b.newContext(ip);const errs=[];const neu=async(k=c)=>{const p=await k.newPage();p.on('pageerror',e=>errs.push(e.message));return p};
let p=await neu();await p.goto(U);await p.evaluate(()=>caches.open('fremde-app').then(l=>l.put('/x',new Response('y'))));
await p.waitForFunction(()=>offlineBereit);ok('Handy: keine doppelte Meldung',!(await p.textContent('#melder')));ok('Hinweis Home-Bildschirm am Handy',(await p.textContent('#hinweis')).includes('Home-Bildschirm'));await p.screenshot({path:BILDER+'/start.png'});
await p.tap('#hinweis a');await p.waitForTimeout(50);ok('Anleitung: bereit',(await p.textContent('.status')).startsWith('Bereit'));await p.evaluate(()=>{document.querySelector('.leiste').style.position='static';document.getElementById('melder').hidden=true});await p.screenshot({path:BILDER+'/handy.png',fullPage:true});
await p.tap('.leiste a');await p.tap('#spaeter');ok('Hinweis abgeschaltet',!(await p.textContent('#hinweis')).trim());
// Flugmodus: Server weg UND Netz aus
await stopp();await c.setOffline(true);await p.close();p=await neu();await p.goto(U);ok('OHNE NETZ: startet mit 5 Karten',await p.locator('.karte').count()===5);
ok('Schrift und Stil da',await p.evaluate(async()=>{await document.fonts.ready;return document.fonts.check('700 20px Barlow')&&getComputedStyle(document.querySelector('.deckel')).backgroundColor==='rgb(194, 42, 28)'}));
ok('Hinweis bleibt weg',!(await p.textContent('#hinweis')).trim());
await p.fill('#suchfeld','Schliren');ok('OHNE NETZ: Suche',(await p.textContent('.karte b')).includes('Schlieren'));await p.locator('.karte').first().tap();await p.waitForSelector('article');
await p.goto(U+'#neu');await p.fill('#titel','Offline erfasst');await p.locator('.wahl',{hasText:'Fleck'}).tap();await p.fill('#tun-0','Geputzt');await p.locator('.gefahr .wahl',{hasText:'Heiß'}).tap();await p.tap('#speichern');await p.waitForSelector('article');
await p.close();p=await neu();await p.goto(U+'?von=home#kiste');ok('OHNE NETZ: eigener Kniff nach Neustart da',(await p.locator('.karte b').first().textContent()).includes('Offline erfasst'));await p.screenshot({path:BILDER+'/offline.png'});
// Aktualisierung bricht ab: nichts darf sich ändern
const k=fs.readFileSync(W+'/kniffe.js','utf8');fs.writeFileSync(W+'/kniffe.js',k.replace('titel: "Grat am Rand"','titel: "Grat NEU"'));fs.appendFileSync(W+'/stil.css','\n.probe{}');
kaputt='app.js';await start();await c.setOffline(false);await p.close();p=await neu();await p.goto(U);await p.waitForTimeout(500);ok('abgebrochene Aktualisierung: kein Hinweis',!(await p.textContent('#hinweis')).includes('neue Fassung'));
await p.reload();ok('abgebrochene Aktualisierung: alte Fassung ganz',await p.locator('.karte',{hasText:'Grat am Rand'}).count()===1&&!await p.evaluate(()=>caches.match('stil.css').then(a=>a.text()).then(t=>t.includes('.probe'))));
// Aktualisierung klappt
kaputt=null;await p.close();p=await neu();await p.goto(U);await p.waitForSelector('#neuladen',{timeout:5000});ok('neue Fassung gemeldet',true);await p.screenshot({path:BILDER+'/neu.png'});
await p.tap('#neuladen');await p.waitForTimeout(400);ok('neue Fassung geladen, eigener Kniff bleibt',await p.locator('.karte',{hasText:'Grat NEU'}).count()===1&&await p.locator('.karte',{hasText:'Offline erfasst'}).count()===1);
await p.waitForTimeout(400);ok('danach kein Hinweis mehr',!(await p.textContent('#hinweis')).includes('neue Fassung'));
ok('fremder Speicher unberührt',await p.evaluate(()=>caches.has('fremde-app')));
await stopp();await c.setOffline(true);await p.reload();ok('OHNE NETZ: neue Fassung',await p.locator('.karte',{hasText:'Grat NEU'}).count()===1);
// PC und Layout
await start();const cp=await b.newContext({viewport:{width:1280,height:850}});const q=await neu(cp);await q.goto(U);await q.waitForFunction(()=>offlineBereit);ok('PC: Meldung',(await q.textContent('#melder')).includes('ohne Internet'));ok('PC: kein Handyhinweis',!(await q.textContent('#hinweis')).trim());await q.goto(U+'#handy');await q.screenshot({path:BILDER+'/handy-pc.png'});
for(const w of [320,390,700,1000,1280]){await q.setViewportSize({width:w,height:800});for(const h of ['handy','kiste']){await q.goto(U+'#'+h);const r=await q.evaluate(()=>({d:document.documentElement.scrollWidth-innerWidth,o:[...document.querySelectorAll('main *')].filter(e=>!e.closest('svg')&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline'&&!e.matches('input')).map(e=>e.className||e.tagName)}));if(r.d>0||r.o.length)ok('Layout '+w+' '+h,false,JSON.stringify(r))}}
const m=await (await b.newContext()).newPage();const cdp=await m.context().newCDPSession(m);await m.goto(U);await m.waitForFunction(()=>offlineBereit);const im=await cdp.send('Page.getInstallabilityErrors');ok('als App installierbar',!im.installabilityErrors.filter(e=>e.errorId!=='in-incognito').length,JSON.stringify(im.installabilityErrors));
ok('keine Programmfehler',!errs.length,errs.join('|'));await b.close();await stopp();fs.rmSync(W,{recursive:true});console.log(bad?bad+' Fehler':'ALLES OK')})().catch(e=>{console.error(e);process.exit(1)});
