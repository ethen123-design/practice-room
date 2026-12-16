const CACHE='practice-room-v14-source-epub';
const CORE=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./theory-reader.js','./aerobics-reader.js','./study-library.js','./technique-lab.js','./extra-technique.js','./weekly-sync.js','./weekly.json','./jszip.min.js','./omt-epub-reader.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('practice-room-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
const url=new URL(e.request.url);
e.respondWith((async()=>{const c=await caches.open(CACHE);
if(url.pathname.endsWith('/weekly.json')){try{let response=await fetch(e.request,{cache:'no-store'});if(response.ok){await c.put('./weekly.json',response.clone());return response}throw Error('feed')}catch{return await c.match('./weekly.json')||new Response('{"error":"offline"}',{status:503,headers:{'Content-Type':'application/json'}})}}
if(e.request.mode==='navigate'){try{return await fetch(e.request)}catch{return await c.match('./index.html')||Response.error()}}
return await c.match(e.request)||fetch(e.request)})())});
