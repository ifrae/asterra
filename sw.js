// Offline cache. The game files are fetched fresh whenever there is a
// connection (so updates show on the next launch) and served from the cache
// offline. Terra art is cached as it is first shown.
const V='asterra-web-175';
const FILES=['./','index.html','app.js','loading.js','loading.webp','fx.js','gifts.js','gifts.png','menus.js','menus.css','items.png','items.json','game0.wasm','game1.wasm','manifest.webmanifest','pixel.woff2','ui-pixel.woff2','cards.png','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const path=new URL(e.request.url).pathname;
 if(/\/(art|icons|portraits)[\/.]/.test(path)){
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request,{cache:'no-cache'}).then(res=>{if(res.ok){const copy=res.clone();caches.open(V).then(c=>c.put(e.request,copy))}return res})));
  return;
 }
 e.respondWith(fetch(e.request,{cache:'no-cache'}).then(res=>{if(res.ok){const copy=res.clone();caches.open(V).then(c=>c.put(e.request,copy))}return res})
  .catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
