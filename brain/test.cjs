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
 const initial=streamStats(signals())
 assert.equal(initial.rate,10)
 assert.ok(!buyGPU())
 assert.equal(connect(0,3),'')
 assert.equal(connect(3,4),'')
 assert.ok(streamStats(signals()).income>initial.income)
 function car(value){
  s.progress=.9999
  tickStream(.1,signals(),()=>value)
 }
 car(.99)
 assert.equal(s.points,0)
 for(let i=0;i<5;i++)car(0)
 assert.equal(s.points,25)
 assert.equal(s.stage,2)
 assert.ok(s.nodes.some(n=>n.k===6))
 const rate=streamStats(signals()).rate
 assert.ok(buyGPU())
 assert.equal(s.points,5)
 assert.ok(streamStats(signals()).rate>rate)
 for(let i=0;i<10;i++)car(0)
 assert.equal(s.hits,15)
 assert.equal(s.stage,3)
 assert.ok(s.nodes.some(n=>n.k===7))
 assert.equal(s.earned,s.points+20)
 assert.equal(s.history.length,6)
 s.edges=[]
 const before=s.done
 tickStream(100,signals(),()=>0)
 assert.equal(before,s.done)
}
vm.runInNewContext(read('model.js')+'\n'+read('stream.js')+'\n('+checkStream+')()', {assert,s:null,location:{hash:''}})
console.log('Stream economy and unlocks passed')
