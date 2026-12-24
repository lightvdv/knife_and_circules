const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')

function play(){
 const wire=(a,b)=>assert.equal(connect(a,b),'')
 const branch=(a,b)=>{wire(a,b);wire(b,4)}
 const run=()=>{
  const f=signals(),before=s.points
  startRun(f)
  assert.ok(s.run)
  for(let i=0;i<1500&&s.run;i++){cluster(.1,f);train(.1,f)}
  assert.equal(s.accuracy,f.accuracy)
  assert.equal(s.points,before+f.reward)
  assert.equal(s.won,f.reward>0)
  return f
 }
 const finish=()=>{
  const f=run()
  console.log(tasks[s.stage][0],f.accuracy,f.seconds,f.reward)
  assert.ok(s.won)
  advance()
 }
 s=fresh()
 assert.ok(connect(3,0));assert.ok(connect(4,2))
 wire(0,2)
 assert.equal(preview(2,4).accuracy,94)
 assert.equal(s.edges.length,1)
 wire(2,4)
 train(80,signals());assert.equal(s.points,2);assert.ok(!s.won)
 finish()
 branch(0,3);finish()
 branch(0,9);finish()
 branch(0,10);finish()
 wire(1,2);wire(1,3);finish()
 branch(0,11);finish()
 assert.ok(s.free)
 s=fresh();s.stage=1
 branch(0,2)
 assert.equal(signals().accuracy,63)
 branch(0,3)
 const parallel=signals()
 assert.equal(parallel.accuracy,86)
 disconnect(edge(0,2));disconnect(edge(3,4));wire(3,2)
 assert.equal(signals().accuracy,94)
 assert.ok(signals().seconds>parallel.seconds)
 wire(2,3);assert.ok(!signals().ready)
 wire(3,2);assert.ok(signals().ready)
 wire(0,6);wire(0,5)
 assert.ok(signals().crowded.length)
 const slow=signals()
 strengthen(node(0))
 assert.ok(signals().accuracy>slow.accuracy)
 s=fresh();wire(0,4)
 assert.equal(run().reward,0)
 branch(0,2);finish()
 s=fresh();s.version=2;s.edges=[{a:4,b:2,w:.8},{a:2,b:0,w:.8}]
 migrate();assert.ok(signals().ready)
 assert.equal(fuse(node(2),node(6)),'')
 assert.ok(signals().ready)
}
vm.runInNewContext(fs.readFileSync(__dirname+'/model.js','utf8')+'\n('+play+')()', {assert,s:null,console})

// Fail before publication if the updater, worker and game disagree.
const read=name=>fs.readFileSync(__dirname+'/'+name,'utf8')
const version=read('version.js').match(/BRAIN_VERSION = '([^']+)'/)[1]
assert.ok(read('update.html').includes("const release='"+version+"'"))
assert.ok(read('sw.js').includes("const BRAIN_VERSION='"+version+"'"))
assert.equal(JSON.parse(read('latest.json')).version,version)
assert.ok(read('update.html').includes('updater.js?v='+version))
assert.equal(read('play.html'),read('index.html'))
const bundle=read('game.js')
assert.ok(bundle.startsWith('// Living brain v'+version+'\n'))
for(const file of ['version.js','model.js','sky.js','updater.js','stream.js','app.js']){
 assert.ok(bundle.includes(read(file)),'Rebuild with python brain/build.py after editing '+file)
}
for(const file of ['style.css','layout.html']){
 assert.ok(bundle.includes(JSON.stringify(read(file))),'Rebuild with python brain/build.py after editing '+file)
}
function checkStream(){
 s=newStream()
 prepareStreams()
 const first=signals()
 assert.equal(first.jobs.length,2)
 assert.equal(first.income,63.5)
 assert.ok(!buyGPU())
 tickStream(4,first)
 assert.ok(s.jobs.slice(0,2).every(j=>j.progress>0))
 tickStream(6,first,()=>.99)
 assert.ok(s.jobs.slice(0,2).every(j=>j.done===1))
 assert.equal(s.points,0)
 connect(0,3)
 const predicted=preview(3,4)
 assert.equal(s.edges.length,3)
 connect(3,4)
 const parallel=signals()
 assert.equal(parallel.income,112.2)
 assert.equal(parallel.income,predicted.income)
 rememberChange(first,parallel)
 assert.equal(s.reference[0].income,31.5)
 s.pinned=true
 rememberChange(parallel,first)
 assert.equal(s.reference[0].income,31.5)
 for(let i=0;i<3;i++){
  for(const job of s.jobs.slice(0,2))job.progress=.999
  tickStream(.1,parallel,()=>0)
 }
 assert.equal(s.points,39)
 assert.equal(s.earned,39)
 assert.equal(s.hits,6)
 assert.equal(s.unlocked,2)
 assert.ok(buyGPU())
 assert.equal(s.points,14)
 assert.ok(signals().rate>parallel.rate)
 for(const c of cameras.slice(2)){
  s.hits=c.need-1
  s.jobs[0].progress=.999
  tickStream(.1,signals(),()=>0)
  assert.equal(s.unlocked,cameras.indexOf(c)+1)
 }
 assert.equal(signals().jobs.length,8)
 for(const k of [6,7,8])assert.ok(s.nodes.some(n=>n.k===k))
 assert.equal(signals().jobs[7].income,0)
 const cash=s.points
 s.jobs[7].progress=.999
 tickStream(.1,signals(),()=>0)
 assert.equal(s.points,cash)
 s.edges=[]
 const before=s.done
 tickStream(100,signals(),()=>0)
 assert.equal(before,s.done)
 // Upgrade an older save, retaining all previously opened cameras.
 s=newStream();delete s.jobs
 Object.assign(s,{unlocked:3,stage:3,progress:.62,hits:18,points:80})
 prepareStreams()
 assert.equal(s.unlocked,4)
 assert.equal(s.jobs[3].progress,.62)
 assert.equal(s.points,80)
}
vm.runInNewContext(read('model.js')+'\n'+read('stream.js')+'\n('+checkStream+')()', {assert,s:null,location:{hash:''}})
console.log('Parallel jobs, forecasts, rewards, unlocks and old saves passed')

function checkTraffic(){
 s=newStream();connect(0,3);connect(3,4)
 s.gpu=1;s.points=200
 let f=signals()
 assert.equal(f.crowded[0].id,2)
 assert.ok(Math.abs(f.rate-32)<1e-8)
 assert.equal(f.traffic.get(2).parts.length,2)
 tickStream(10,f,()=>.99)
 assert.ok(s.jobs[0].queue>0)
 const frozen=s.jobs[1].progress
 s.jobs[1].paused=true
 f=signals()
 assert.equal(f.crowded.length,0)
 tickStream(10,f,()=>.99)
 assert.equal(s.jobs[1].progress,frozen)
 assert.equal(s.jobs[0].queue,0)
 s.jobs[1].paused=false
 addNode(100,100)
 let n=s.nodes.at(-1);n.k=2
 connect(0,n.id);connect(n.id,4)
 f=signals()
 assert.ok(f.rate>32)
 assert.equal(f.traffic.get(n.id).demand,f.traffic.get(2).demand)
 assert.ok(Math.abs(f.traffic.get(2).demand*2-f.traffic.get(0).demand)<1e-8)
 disconnect(edge(2,4));disconnect(edge(0,n.id));connect(2,n.id)
 f=signals()
 for(const id of [2,n.id])assert.equal(f.traffic.get(id).demand,f.traffic.get(0).demand)
 s=newStream();s.hits=2800;prepareStreams()
 for(const k of [1,9,10]){
  const input=s.nodes.find(n=>n.k===k)
  assert.ok(connect(2,input.id))
  assert.equal(connect(input.id,k===9?3:k===10?s.nodes.find(n=>n.k===7).id:2),'')
 }
 assert.ok(signals().traffic.get(s.nodes.find(n=>n.k===1).id).demand>0)
}
vm.runInNewContext(read('model.js')+'\n'+read('stream.js')+'\n('+checkTraffic+')()', {assert,s:null,location:{hash:''}})
console.log('Throughput, queues, pause, parallel and serial paths and input direction passed')
