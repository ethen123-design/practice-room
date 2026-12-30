/* Practice Room offline shell — network-first for app code so iPad PWA updates.
   Keep private study images and all IndexedDB content untouched. */
const CACHE='practice-room-v41-synced-scores';
const CORE=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./study-library.js','./metronome.js','./weekly-sync.js','./my-material.js?v=41','./weekly.json','./aerobics-reader.js','./warmup.js','./jszip.min.js','./guitar-library.js','./book-library.js','./harmony.js','./chord-wheel.js','./chord-explorer.js','./progression-explorer.js','./pentatonic-lab.js'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(CORE.map(path=>new Request(path,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(name=>name.startsWith('practice-room-')&&name!==CACHE).map(name=>caches.delete(name)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET'||new URL(request.url).origin!==self.location.origin)return;
 const url=new URL(request.url);
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  if(url.pathname.endsWith('/weekly.json')){
   try{
    const response=await fetch(request,{cache:'no-store'});
    if(!response.ok)throw Error('weekly feed unavailable');
    await cache.put('./weekly.json',response.clone());
    return response;
   }catch{
    return await cache.match('./weekly.json')||new Response('{"error":"offline"}',{status:503,headers:{'Content-Type':'application/json'}});
   }
  }
  // Pages and application scripts should not be frozen at their first cached version.
  if(request.mode==='navigate'||/\.(?:js|css|html)$/.test(url.pathname)){
   try{
    const response=await fetch(request,{cache:'no-store'});
    if(!response.ok)throw Error('App shell network unavailable');
    await cache.put(request,response.clone());
    return response;
   }catch{
    return await cache.match(request,{ignoreSearch:true})||await cache.match('./index.html')||Response.error();
   }
  }
  return await cache.match(request,{ignoreSearch:true})||fetch(request);
 })());
});
