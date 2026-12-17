// Keeps the app and the carol book available without internet.
const C='sheep-v1',SHELL=['./','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('sheep-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  if(r.mode==='navigate'){ // new version first, saved copy after 3 seconds
    const net=fetch(r).then(x=>{if(x.ok){const y=x.clone();e.waitUntil(caches.open(C).then(c=>c.put('./',y)))}return x});
    const saved=()=>caches.match('./');
    e.respondWith(Promise.race([net,new Promise(k=>setTimeout(k,3000))]).then(x=>x||saved().then(s=>s||net)).catch(()=>saved().then(s=>s||Response.error())));return}
  if(u.origin===location.origin||/^(cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com)$/.test(u.host))
    e.respondWith(caches.match(r).then(s=>s||fetch(r).then(x=>{if(x.ok||x.type==='opaque'){const y=x.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,y)))}return x})))});
