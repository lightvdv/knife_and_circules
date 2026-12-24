importScripts('./version.js')
const prefix='living-neurons-',cacheName=prefix+BRAIN_VERSION
const files=['./','./index.html','./app.webmanifest','./icon-192.png','./icon-512.png','./style.css','./version.js','./model.js','./sky.js','./app.js','../src/music.js']
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(files.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return
 e.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  return await cache.match(e.request,{ignoreSearch:true})||fetch(e.request)
 })())
})
self.addEventListener('message',event=>{
 if(event.data==='version')event.ports[0]?.postMessage(BRAIN_VERSION)
})
