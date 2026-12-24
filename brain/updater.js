// Never read the release pointer from the offline game cache.
async function latestVersion(){
 const response=await fetch('./latest.json?check='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout?.(8000)})
 if(!response.ok)throw Error('Release unavailable')
 const {version}=await response.json()
 if(!/^\d+\.\d+\.\d+$/.test(version))throw Error('Invalid release')
 return version
}
function newer(a,b){
 return a.localeCompare(b,'en',{numeric:true})>0
}
function workerVersion(worker){
 return new Promise(resolve=>{
  if(!worker)return resolve(null)
  const channel=new MessageChannel()
  function done(value){clearTimeout(timer);channel.port1.close();resolve(value)}
  const timer=setTimeout(()=>done(null),1500)
  channel.port1.onmessage=({data})=>done(data)
  worker.postMessage('version',[channel.port2])
 })
}
async function installRelease(version,force=false){
 const sw=navigator.serviceWorker
 const current=await workerVersion(sw.controller)
 if(current&&(newer(current,version)||current===version&&!force))return current
 const url='./sw.js?v='+version+(force?'&check='+Date.now():'')
 const reg=await sw.register(url,{updateViaCache:'none'})
 for(let i=0;i<150;i++){
  if(sw.controller&&sw.controller===reg.active&&reg.active.state==='activated'){
   const active=await workerVersion(reg.active)
   if(active&&(active===version||newer(active,version)))return active
  }
  await new Promise(resolve=>setTimeout(resolve,120))
 }
 throw Error('Activation timed out')
}
