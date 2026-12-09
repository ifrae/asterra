// Offline cache: the game itself up front, Terra art as it is first shown.
const V='asterra-web-2';
const FILES=['./','index.html','app.js','game.wasm','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(res=>{
  if(res.ok&&/\/(art|icons)\//.test(new URL(e.request.url).pathname)){const copy=res.clone();caches.open(V).then(c=>c.put(e.request,copy))}
  return res})));
});
