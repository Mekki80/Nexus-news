const CACHE='nexus-v110', SHELL=['./','./index.html','./style.css?v=110','./app.js?v=110','./interests.js?v=110','./launches.js?v=110','./ukraine.js?v=110','./ai.js?v=110','./space.js?v=110','./manifest.webmanifest','./icon.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('nexus-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{
   const r=await fetch(e.request,{cache:'no-store'});
   if(r.ok)await cache.put(e.request,r.clone()).catch(()=>{});
   return r;
  }catch{
   return await cache.match(e.request)||(e.request.mode==='navigate'?await cache.match('./index.html'):undefined)||Response.error();
  }
 })());
});