// Sternenkarte auch ohne Netz: zuerst das Netz, sonst die gespeicherte Fassung
const C='sternenkarte-v5';
const KERN=['./','index.html','stil.css','story.js','pos.js','schrift.js','lernen-daten.js','app.js','wimmel.js','lernen.js','zauber.js','entdecken.js','geo.js','welt.js','effekte.js','erinnern.js','tiefe.js','audio/index.json','spiel.webmanifest'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(KERN)).catch(()=>{}));});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.includes('/sternenkarte/spiel/'))return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k));}return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true})));});
