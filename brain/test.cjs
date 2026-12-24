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
assert.equal(JSON.parse(read('app.webmanifest')).orientation,'any')
const version=read('version.js').match(/BRAIN_VERSION = '([^']+)'/)[1]
assert.ok(read('update.html').includes("const release='"+version+"'"))
assert.ok(read('sw.js').includes("const BRAIN_VERSION='"+version+"'"))
assert.equal(JSON.parse(read('latest.json')).version,version)
assert.ok(read('update.html').includes('updater.js?v='+version))
assert.equal(read('play.html'),read('index.html'))
const bundle=read('game.js')
assert.ok(bundle.startsWith('// Living brain v'+version+'\n'))
for(const file of ['version.js','model.js','sky.js','updater.js','scenes.js','stream.js','computer.js','app.js']){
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
 assert.equal(first.income,69.3)
 assert.equal(jobIssue(0,first.jobs[0]),'')
 assert.equal(jobIssue(1,first.jobs[1]),'Не хватает навыка')
 assert.equal(first.jobs[0].accuracy,96)
 assert.equal(first.jobs[1].accuracy,40)
 assert.ok(advice(1,first.jobs[1]).includes('списке'))
 assert.ok(!buyPart('gpu'))
 tickStream(4,first)
 assert.ok(s.jobs.slice(0,2).every(j=>j.progress>0))
 tickStream(6,first,()=>.99)
 assert.ok(s.jobs.slice(0,2).every(j=>j.done===1))
 assert.equal(s.points,0)
 assert.equal(jobIssue(0,first.jobs[0]),'Ошибка в последнем ответе')
 assert.equal(nextLink(1),'Зрение → Память')
 connect(8,2)
 const memory=signals()
 assert.equal(memory.jobs[1].accuracy,68)
 assert.ok(advice(1,memory.jobs[1]).includes('шлагбаум'))
 const predicted=preview(2,3)
 assert.equal(s.edges.length,2)
 connect(2,3)
 const complete=signals()
 assert.equal(complete.jobs[1].accuracy,96)
 assert.equal(complete.income,predicted.income)
 assert.equal(complete.jobs[0].ids.size,3)
 assert.equal(complete.jobs[0].income,first.jobs[0].income)
 assert.ok(!complete.jobs[0].ids.has(2))
 assert.ok(complete.jobs[1].ids.has(3))
 rememberChange(first,complete)
 assert.equal(s.reference[0].income,48)
 s.pinned=true
 prepareStreams()
 assert.equal(s.reference,null)
 rememberChange(complete,first)
 assert.equal(s.reference[1].income,complete.jobs[1].income)
 for(let i=0;i<3;i++){
  for(const job of s.jobs.slice(0,2))job.progress=.999
  tickStream(.1,complete,()=>0)
 }
 assert.equal(s.points,39)
 assert.equal(s.earned,39)
 assert.equal(s.hits,6)
 assert.equal(s.unlocked,2)
 assert.ok(buyPart('gpu'))
 assert.equal(s.points,14)
 assert.ok(signals().rate>complete.rate)
 for(const c of cameras.slice(2)){
  s.hits=c.need-1
  s.jobs[0].progress=.999
  tickStream(.1,signals(),()=>0)
  assert.equal(s.unlocked,cameras.indexOf(c)+1)
 }
 assert.equal(signals().jobs.length,8)
 assert.equal(s.nodes.length,8)
 assert.equal(new Set(s.nodes.map(n=>n.k)).size,8)
 assert.equal(signals().jobs[7].income,0)
 const cash=s.points
 s.jobs[7].progress=.999
 tickStream(.1,signals(),()=>0)
 assert.equal(s.points,cash)
 // One graph can serve all eight customers without changing or duplicating nodes.
 const id=k=>s.nodes.find(n=>n.k===k).id
 for(const [a,b] of [[0,6],[6,8],[8,7],[7,3],[1,2]])assert.equal(connect(id(a),id(b)),'')
 assert.ok(connect(2,id(1)))
 const all=signals()
 assert.ok(all.jobs.every(j=>j.accuracy>=96&&j.eligible&&j.income>0))
 assert.ok(all.jobs[6].ids.has(id(1)))
 assert.ok(!all.jobs[4].ids.has(3))
 assert.ok(all.jobs[7].ids.has(3))
 s.edges=[]
 const before=s.done
 tickStream(100,signals(),()=>0)
 assert.equal(before,s.done)
 // Each connected skill contributes, even when the order changes.
 for(const [a,b] of [[0,8],[8,3],[3,2]])connect(a,b)
 assert.equal(signals().jobs[1].accuracy,96)
 assert.equal(nextLink(1),'')
 s=newStream();delete s.jobs
 Object.assign(s,{unlocked:3,stage:3,progress:.62,hits:18,points:80})
 prepareStreams()
 assert.equal(s.unlocked,4)
 assert.equal(s.jobs[3].progress,.62)
 assert.equal(s.points,80)
}
function checkMigration(){
 s=newStream();delete s.areas
 s.nodes=s.nodes.filter(n=>n.k!==8)
 s.nodes.push(area(2,9),area(3,10),{k:5,id:11,lv:1},{k:9,id:12,lv:2},{k:10,id:13,lv:1})
 s.serial=14;s.hits=3000;s.points=50;s.gpu=4;s.jobs[3].earned=135
 node(2).lv=3;node(9).lv=2
 s.edges=[]
 connect(0,2);connect(0,9);connect(12,3)
 s.edges.push({a:2,b:4,w:.55},{a:9,b:4,w:.1})
 edge(0,9).w=1;edge(12,3).w=.55
 prepareStreams()
 assert.equal(s.points,140)
 assert.equal(s.nodes.length,8)
 assert.equal(node(2).lv,3)
 assert.equal(node(3).lv,2)
 assert.equal(s.gpu,4)
 assert.equal(s.jobs[3].earned,135)
 assert.equal(edge(0,2).w,1)
 assert.ok(s.edges.every(e=>node(e.a)&&node(e.b)))
 assert.ok(signals().rate)
 assert.ok(addNode(10,10))
 const snapshot=JSON.stringify(s)
 prepareStreams()
 assert.equal(JSON.stringify(s),snapshot)
}
function checkTraffic(){
 s=newStream();s.gpu=3;s.points=200
 let f=signals()
 assert.equal(jobIssue(0,f.jobs[0]),'Перегрузка')
 assert.equal(f.crowded[0].id,8)
 assert.ok(Math.abs(f.rate-46)<1e-8)
 assert.equal(f.traffic.get(8).parts.length,2)
 tickStream(10,f,()=>.99)
 assert.ok(s.jobs[0].queue>0)
 assert.deepEqual([...f.links.get(edge(0,8))],[0,1])
 s.jobs[1].paused=true
 prepareStreams()
 assert.ok(!s.jobs[1].paused)
 assert.ok(signals().jobs[1].rate>0)
 assert.equal(strengthen(node(8)),'')
 f=signals()
 assert.ok(f.rate>46)
 tickStream(10,f,()=>.99)
 assert.equal(s.jobs[0].queue,0)
 assert.equal(f.crowded.length,0)
 assert.equal(s.nodes.length,5)
}
function checkHardware(){
 s=newStream();s.gpu=3;delete s.cpu;delete s.ram
 prepareStreams()
 assert.equal(s.cpu,0);assert.equal(s.ram,0);assert.equal(s.gpu,3)
 assert.equal(buyPart('cpu'),false)
 assert.equal(buyPart('ram'),false)
 s.points=100000
 function install(k){
  const saved=JSON.stringify(s),forecast=partForecast(k)
  assert.equal(JSON.stringify(s),saved)
  const balance=s.points-hardwarePrice(k)
  assert.ok(buyPart(k))
  assert.equal(s.points,balance)
  assert.equal(forecast.income,signals().income)
  assert.equal(forecast.rate,signals().rate)
 }
 const initial=signals()
 assert.ok(initial.crowded.some(n=>n.k===8))
 install('cpu')
 assert.ok(signals().income>initial.income)
 assert.equal(signals().crowded.length,0)
 s=newStream();s.gpu=3;s.points=100000
 connect(8,2);connect(0,2);s.gpu=5;node(8).lv=2
 assert.equal(signals().crowded[0].k,2)
 assert.equal(queueLimit(),12)
 const before=signals().rate
 install('ram')
 assert.equal(queueLimit(),24)
 assert.equal(throughput(node(2)),48)
 assert.equal(signals().crowded.length,0)
 assert.ok(signals().rate>before)
 for(const k of Object.keys(parts)){
  while(hardwarePrice(k))install(k)
  const balance=s.points
  assert.equal(partForecast(k),null)
  assert.equal(buyPart(k),false)
  assert.equal(s.points,balance)
 }
}
function checkAutomatic(){
 s=newStream()
 s.edges.push({a:8,b:4,w:1})
 prepareStreams()
 prepareStreams()
 assert.equal(s.points,30)
 assert.ok(!s.edges.some(e=>e.b===4))
 s=newStream()
 s.edges=[]
 assert.equal(signals().rate,0)
 const first=preview(0,2)
 assert.equal(s.edges.length,0)
 connect(0,2)
 const photo=signals()
 assert.equal(photo.income,first.income)
 assert.ok(photo.rate>0&&photo.jobs[1].accuracy===44)
 assert.ok(photo.active.has(4)&&photo.outputs.includes(2))
 assert.ok(connect(2,4))
 connect(0,8)
 const both=signals()
 assert.equal(both.jobs[1].accuracy,68)
 const forecast=preview(8,2)
 connect(8,2)
 const combo=signals()
 assert.equal(combo.income,forecast.income)
 assert.ok(combo.combined.has(2))
 assert.equal(combo.jobs[1].accuracy,72)
 assert.ok(Math.abs(combo.jobs[1].rate/both.jobs[1].rate-1.15)<.001)
 assert.ok(!combo.jobs[0].synergy)
 assert.equal(combo.traffic.get(2).parts.length,1)
 edge(0,2).sleep=true
 assert.equal(signals().combined.size,0)
 disconnect(edge(0,2))
 connect(2,3);connect(3,8)
 assert.equal(signals().combined.size,0)
 connect(0,2);connect(0,3)
 assert.equal(signals().jobs[1].accuracy,100)
 assert.equal(signals().jobs[1].rate,120/18*1.16*1.15)
}
for(const test of [checkAutomatic,checkStream,checkMigration,checkTraffic,checkHardware])
 vm.runInNewContext(read('model.js')+'\n'+read('stream.js')+'\n('+test+')()', {assert,s:null,location:{hash:''}})
console.log('Automatic outputs, synergy, all jobs, payouts, saved networks, traffic and PC upgrades passed')
