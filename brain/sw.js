// The worker itself changes on each release, even for an older registration URL.
const BRAIN_VERSION='0.11.0'
const prefix='living-neurons-',cacheName=prefix+BRAIN_VERSION
const files=['./index.html','./play.html','./game.js','./app.webmanifest','./icon-192.png','./icon-512.png','../src/music.js']
const gameURL=new URL('./game.js',self.location).href
async function bundleVersion(response){
 if(!response.ok)throw Error('Unavailable release')
 const match=(await response.clone().text()).match(/^\/\/ Living brain v(\d+\.\d+\.\d+)\n/)
 if(!match)throw Error('Invalid game')
 return match[1]
}
async function loadGame(request){
 const cache=await caches.open(cacheName)
 const saved=await cache.match(gameURL)
 try{
  const response=await fetch(request,{cache:'no-store',signal:AbortSignal.timeout?.(10000)})
  const version=await bundleVersion(response)
  if(saved&&version.localeCompare(await bundleVersion(saved),'en',{numeric:true})<0)return saved
  // Only installation writes the offline bundle. Never replace it with a partial release.
  return response
 }catch(error){
  if(saved)return saved
  throw error
 }
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const expected=new URL(self.location).searchParams.get('v')
 if(expected&&expected.localeCompare(BRAIN_VERSION,'en',{numeric:true})>0)throw Error('Stale worker')
 const stamp=Date.now()
 const responses=await Promise.all(files.map(async path=>{
  const response=await fetch(path+'?v='+BRAIN_VERSION+'&build='+stamp,{cache:'no-store'})
  if(!response.ok)throw Error(path)
  if(path==='./game.js'&&await bundleVersion(response)!==BRAIN_VERSION)throw Error('Version mismatch')
  return response
 }))
 const cache=await caches.open(cacheName)
 await Promise.all(files.map((path,i)=>cache.put(path,responses[i])))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 // Earlier builds only show a button on controllerchange. Reload those tabs once.
 const previous=await caches.keys()
 const legacy=previous.some(name=>name.startsWith(prefix)&&['1','2','0.2.1','0.2.2','0.3.0','0.3.1'].includes(name.slice(prefix.length)))
 const windows=legacy?await self.clients.matchAll({type:'window',includeUncontrolled:true}):[]
 await self.clients.claim()
 // Do not wait for navigation here. Its fetch waits for activation.
 windows.forEach(client=>{
  const page=client.url.split(/[?#]/)[0]
  if(page===self.registration.scope||page===self.registration.scope+'index.html')
   client.navigate(client.url).catch(()=>{})
 })
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name)
})()))
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url)
 if(event.request.method!=='GET'||url.origin!==location.origin)return
 if(url.pathname===new URL(gameURL).pathname){
  event.respondWith(loadGame(event.request))
  return
 }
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
