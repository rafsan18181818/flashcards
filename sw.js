// Keeps the app itself available with no signal. Updates arrive on the next open.
const C='flashcards-v2', FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('flashcards-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin) return;
  const fresh=fetch(e.request).then(async r=>{ if(r.ok) await (await caches.open(C)).put(e.request,r.clone()); return r; });
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||fresh));
  e.waitUntil(fresh.catch(()=>{}));
});
