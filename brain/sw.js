// The worker itself changes on each release, even for an older registration URL.
const BRAIN_VERSION='0.3.1'
const prefix='living-neurons-',cacheName=prefix+BRAIN_VERSION
const files=['./index.html','./app.webmanifest','./icon-192.png','./icon-512.png','./style.css','./version.js','./model.js','./sky.js','./app.js','../src/music.js']
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const responses=await Promise.all(files.map(async path=>{
  const response=await fetch(path+'?v='+BRAIN_VERSION,{cache:'no-store'})
  if(!response.ok)throw Error(path)
  if(path==='./version.js'&&!(await response.clone().text()).includes("'"+BRAIN_VERSION+"'"))throw Error('Version mismatch')
  return response
 }))
 const cache=await caches.open(cacheName)
 await Promise.all(files.map((path,i)=>cache.put(path,responses[i])))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim()
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name)
})()))
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url)
 if(event.request.method!=='GET'||url.origin!==location.origin)return
 if(url.href.split('?')[0]===self.registration.scope)url.pathname+='index.html'
 if(!files.some(path=>new URL(path,self.location).pathname===url.pathname))return
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  return await cache.match(url.href,{ignoreSearch:true})||fetch(event.request)
 })())
})
self.addEventListener('message',event=>{
 if(event.data==='version')event.ports[0]?.postMessage(BRAIN_VERSION)
})
