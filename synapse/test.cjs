const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8')
const bundle=read('index.html')
for(const f of ['projects.js','planet.js','world.js','surgery.js','lab.js','computer.js','style.css','app.js','model.js','panels.js','scenes.js','intro.js'])assert.ok(bundle.includes(read(f)))
function discoverNode(state,id){
 const p=state.projects[state.index]
 const pool=undiscovered(p)
 let first=true
 const random=()=>{
  if(!first)return .1
  first=false
  return (pool.indexOf(id)+.5)/pool.length
 }
 if(!locked(p,id)||!startTrial(state,0,random))return false
 assert.equal(state.pendingTrial.i,id)
 assert.ok(locked(p,id))
 assert.ok(!finishTrial(state,-1))
 assert.ok(finishTrial(state,0))
 assert.ok(!locked(p,id))
 assert.equal(p.results[id].kind,0)
 return true
}
function test(){
 const state=fresh()
 assert.equal(cases.length,6)
 assert.equal(unlocked(state),2)
 for(const [i,c] of cases.entries()){
  state.projects[0].hits=c.need
  assert.equal(unlocked(state),Math.max(2,i+1))
 }
 state.projects[0].hits=0
 for(const [i,c] of cases.entries()){
  const p=state.projects[i]
  assert.equal(p.edges.length,0)
  const empty=evaluate(c,p)
  assert.equal(tick(p,c,empty,120),0)
  p.edges=[...c.auto]
  const auto=evaluate(c,p)
  assert.ok(auto.running&&auto.accuracy<95)
  assert.equal(auto.active.size,5)
  for(let node=1;node<=4;node++){
   const upgraded=blank()
   upgraded.levels[node]++
   assert.ok(evaluate(c,upgraded,c.auto).speed>auto.speed)
  }
  assert.ok(tick(p,c,auto,180,()=>0)>0)
  assert.ok(p.correct)
  p.edges=[...c.good]
  const best=evaluate(c,p)
  assert.equal(best.accuracy,72)
  assert.ok(best.income>auto.income)
  tick(p,c,best,10,()=>0)
  assert.ok(p.hits>0)
  assert.equal(withWire(p.edges,2,0),p.edges)
  assert.equal(withWire(p.edges,1,1),p.edges)
  assert.deepEqual(withWire(['12'],2,1),['21'])
  console.log(c.title,auto.accuracy,best.accuracy)
 }
 assert.ok(!stageProgress(state).complete)
 for(const p of state.projects)p.hits=300
 assert.ok(stageProgress(state).complete)
 state.projects[5].hits=34
 assert.ok(!stageProgress(state).complete)
 const all=simulate(state)
 assert.equal(all.count,6)
 assert.equal(all.income,all.flows.reduce((v,f)=>v+f.income,0))
 for(const part of Object.keys(parts))assert.ok(simulate({...state,[part]:1}).income>all.income)
 assert.equal(simulate(state,[]).count,5)
 assert.equal(simulate({...state,index:3}).income,all.income)
 for(let ram=1;ram<=parts.ram.cost.length;ram++){
  const upgraded=simulate({...state,ram})
  upgraded.flows.forEach((f,i)=>assert.ok(Math.abs(f.speed/all.flows[i].speed-(1+ram*.06))<1e-8))
 }
 for(const p of state.projects.slice(1))p.edges=[]
 assert.equal(simulate(state).flows[0].speed,all.flows[0].speed)
 assert.ok(simulate({...state,ram:1}).income>simulate(state).income)
}
vm.runInNewContext(read('projects.js')+'\n'+read('world.js')+'\n'+read('surgery.js')+'\n'+read('lab.js')+'\n'+read('model.js')+'\n('+test+')()',{assert,console})
function testLab(){
 const state=fresh()
 assert.equal(state.stage,2)
 assert.equal(unlocked(state),1)
 for(const [i,c] of cases.entries()){
  const p=state.projects[i]
  assert.ok(sameWires([...c.auto].reverse(),c.auto))
  assert.ok(!sameWires(c.good,c.auto))
  assert.ok(!sameWires(c.auto,['01','14','43']))
  assert.equal(c.ops.length,8)
  assert.equal(networkPresets(p,c).filter(([,,e])=>!missingNodes(p,e).length).length,2)
  assert.ok(!evaluate(c,p,['03']).running)
 }
 const p=state.projects[0]
 p.edges=cases[0].auto
 const f=simulate(state).flows[0]
 researchHits(state,0,{running:false},40)
 assert.equal(state.xp[1],0)
 researchHits(state,0,f,20)
 assert.equal(state.xp[1],20)
 assert.equal(skillGoal,500)
 researchHits(state,0,f,skillGoal-21)
 assert.equal(simulate(state).flows[0].speed,f.speed)
 assert.equal(state.news.length,0)
 researchHits(state,0,f,1)
 assert.ok(simulate(state).flows[0].speed>f.speed)
 assert.equal(state.news.length,1)
 p.experience=100
 state.cash=900
 assert.ok(discoverNode(state,6))
 researchHits(state,0,evaluate(cases[0],p,['01','12','23','26']),8)
 assert.equal(state.xp[2],4)
 assert.equal(state.xp[1],skillGoal+4)
 assert.equal(labStatus(state).fear,5)
 researchHits(state,0,networkFlow(p,['01','16']),skillGoal)
 assert.ok(labStatus(state).fear>5)
}
vm.runInNewContext(read('projects.js')+'\n'+read('world.js')+'\n'+read('surgery.js')+'\n'+read('lab.js')+'\n'+read('model.js')+'\n'+discoverNode+'\n('+testLab+')()',{assert,location:{search:'?lab=1'},URLSearchParams})
function testLabRewire(){
 const state=fresh()
 for(const [index,task] of cases.entries()){
  state.index=index
  const p=state.projects[index]
  state.cash=20000
  for(const id of [4,5,6,7])assert.ok(discoverNode(state,id))
  assert.ok(!startTrial(state,0))
  p.levels[1]=2
  for(const [,,edges] of networkPresets(p,task)){
   setLabEdges(state,edges)
   assert.ok(simulate(state).flows[index].running)
   Object.assign(p,{hits:2,done:3,progress:.91,correct:true})
   setLabEdges(state,[...edges].reverse())
   assert.equal(p.progress,.91)
   for(const next of [task.auto,['01','12','26'],task.auto,[],task.auto,[]]){
    if(sameWires(p.edges,next))continue
    Object.assign(p,{hits:2,done:3,progress:.91,correct:true})
    setLabEdges(state,next)
    assert.equal(p.hits+p.done+p.progress,0)
    assert.equal(p.correct,null)
    assert.equal(p.levels[1],2)
   }
  }
 }
}
vm.runInNewContext(read('projects.js')+'\n'+read('world.js')+'\n'+read('surgery.js')+'\n'+read('lab.js')+'\n'+read('model.js')+'\n'+discoverNode+'\n('+testLabRewire+')()',{assert,location:{search:'?lab=1'},URLSearchParams})
function testSurgery(){
 const state=fresh(),p=state.projects[0],flow=()=>simulate(state).flows[0]
 const wire=(a,b)=>setLabEdges(state,labWire(surgery,p.edges,a,b))
 assert.deepEqual(p.purchases,[])
 assert.equal(networkFlow(p,['01','16']).running,false)
 assert.deepEqual(networkTargets(p,null,networkFlow(p,['01','12']),['01','12']),[2,3])
 assert.deepEqual(networkPresets(p)[0][2],surgery.auto)
 assert.equal(networkPresets(p).filter(([,,e])=>!missingNodes(p,e).length).length,2)
 setLabEdges(state,['01','16'])
 assert.deepEqual(p.edges,[])
 assert.ok(!startTrial(state,6))
 assert.equal(state.cash,200)
 assert.ok(discoverNode(state,4))
 assert.equal(discoverNode(state,4),false)
 assert.equal(discoverNode(state,1),false)
 assert.equal(state.cash,50)
 state.cash=2650
 for(const id of [7,6,5])assert.ok(discoverNode(state,id))
 assert.equal(state.cash,0)
 assert.deepEqual(JSON.parse(JSON.stringify(p)).purchases.join(','),'4,7,6,5')
 assert.deepEqual(networkTargets(p,null,flow(),[]),[1,2])
 assert.deepEqual(networkTargets(p,4,flow(),[]),[3,6])
 assert.deepEqual(networkTargets(p,null,networkFlow(p,['01','12']),['01','12']),[2,4])
 assert.equal(p.experience,0)
 assert.equal(surgery.ops.length,8)
 assert.ok(networkFlow(p,['01','16']).running)
 assert.equal(networkPresets(p).length,7)
 for(const [,,edges] of networkPresets(p))assert.ok(networkFlow(p,edges).running)
 assert.ok(networkFlow(p,networkPresets(p)[4][2]).learning)
 wire(1,2)
 assert.equal(flow().running,false)
 wire(2,3)
 assert.equal(flow().accuracy,56)
 assert.deepEqual(flow().skills,[1])
 const initial=labStatus(state)
 researchHits(state,0,flow(),19)
 assert.equal(labStatus(state).trust,initial.trust)
 const [doctor,guarded,robot,safe,learn]=networkPresets(p).map(([,,e])=>networkFlow(p,e))
 assert.ok(doctor.accuracy>56&&guarded.accuracy>doctor.accuracy)
 assert.ok(robot.speed>doctor.speed&&safe.speed===robot.speed&&safe.accuracy>robot.accuracy)
 assert.equal(guarded.speed,doctor.speed)
 assert.equal(doctor.income,356)
 assert.equal(guarded.income,389)
 // Compare forecasts and actual payouts over 100 attempts with the new monitor bonus.
 for(const id of [3,6]){
  for(const input of [1,2,4]){
   const route=['01',...(input>=2?['12']:[]),...(input===4?['24']:[]),''+input+id]
   const base=simulate(state,route).flows[0]
   const monitored=simulate(state,networkWire(route,5,id)).flows[0]
   assert.ok(Math.abs(monitored.speed-base.speed-networkFlow(p,route).speed*.36*.03)<1e-8)
   assert.ok(monitored.income>base.income)
   const payout=f=>{
    let n=0
    return tick(newNetwork(),surgery,f,6000/f.speed,()=> (n++ + .5)/100)
   }
   assert.equal(payout(monitored)-payout(base),7*surgery.price)
  }
 }
 assert.ok(learn.speed>safe.speed)
 assert.deepEqual(learn.skills,[2,0])
 p.levels[1]=2
 for(const i of [2,0,2,2]){
  setLabEdges(state,networkPresets(p)[i][2])
  assert.equal(p.experience,19)
  assert.equal(state.xp[2],0)
 }
 setLabEdges(state,[])
 assert.equal(flow().running,false)
 researchHits(state,0,flow(),10)
 assert.equal(p.experience,19)
 assert.equal(p.levels[1],2)
 wire(6,1)
 assert.equal(flow().accuracy,35)
 assert.match(flow().reason,/Контур/)
 researchHits(state,0,flow(),10)
 assert.equal(labStatus(state).fear,initial.fear)
 wire(1,2);wire(2,4);wire(4,6);wire(5,6)
 assert.equal(flow().accuracy,safe.accuracy+3)
 assert.ok(!p.edges.includes('16'))
}
vm.runInNewContext(read('projects.js')+'\n'+read('world.js')+'\n'+read('surgery.js')+'\n'+read('lab.js')+'\n'+read('model.js')+'\n'+discoverNode+'\n('+testSurgery+')()',{assert,location:{search:'?lab=1'},URLSearchParams})
function testWorld(){
 const state=fresh(),w=state.world
 setLabEdges(state,surgery.auto)
 const run=()=>simulate(state).flows[0]
 assert.equal(run().reward,18)
 assert.deepEqual(run().skills,[1])
 setLabEdges(state,[...surgery.auto,'38'])
 assert.deepEqual(run().skills,[1,3])
 researchHits(state,0,run(),20)
 assert.deepEqual(state.xp,[0,10,0,10])
 worldOutcome(state,run(),20,20)
 assert.equal(w.sites,1)
 state.projects[0].results={1:{kind:1,grade:4},2:{kind:1,grade:4},3:{kind:1,grade:4}}
 state.racks=[[2]]
 worldOutcome(state,run(),20,20)
 assert.equal(w.sites,2)
 assert.equal(w.successes,40)
 const linked=run()
 assert.equal(linked.reward,20)
 assert.equal(linked.income,247)
 assert.equal(tick(newNetwork(),surgery,linked,6,()=>0),20)
 setLabEdges(state,surgery.auto)
 assert.equal(run().reward,19)
 setLabEdges(state,[...surgery.auto,'38'])
 worldOutcome(state,run(),20,0)
 assert.ok(w.review&&run().reward<linked.reward)
 const sites=w.sites
 worldOutcome(state,run(),15,15)
 assert.ok(w.review&&sites===w.sites)
 state.projects[0].purchases=[4,6]
 state.racks=[[3,3,2]]
 setLabEdges(state,['01','12','24','46','68'])
 worldOutcome(state,run(),10,10)
 assert.ok(!w.review)
 worldOutcome(state,run(),40,40)
 assert.equal(w.policy,'pending')
 resolvePolicy(state,true)
 assert.equal(w.policy,'pending')
 state.cash=500
 resolvePolicy(state,true);resolvePolicy(state,true)
 assert.equal(state.cash,200)
 assert.equal(w.policy,'training')
 for(const [xp,name,limit] of scales){
  state.xp[3]=xp
  assert.equal(reach(state).name,name)
  assert.equal(reach(state).limit,limit)
 }
 assert.equal(fresh().world.sites,1)
}
vm.runInNewContext(read('projects.js')+'\n'+read('world.js')+'\n'+read('surgery.js')+'\n'+read('lab.js')+'\n'+read('model.js')+'\n('+testWorld+')()',{assert,location:{search:'?lab=1'},URLSearchParams})
function testWarehouse(){
 const state=fresh(),stock=state.world.stock,p=state.projects[1]
 const current=()=>simulate(state).flows[1]
 setLabEdges(state,[...surgery.auto,'38'])
 state.index=1
 const wire=(a,b)=>setLabEdges(state,labWire(warehouse,p.edges,a,b))
 wire(1,2);wire(2,3)
 assert.equal(current().reward,16)
 assert.equal(current().accuracy,59)
 assert.deepEqual(current().skills,[1])
 wire(8,3)
 assert.deepEqual(current().skills,[1,3])
 assert.equal(discoverNode(state,8),false)
 assert.ok(!startTrial(state,6))
 assert.ok(discoverNode(state,4))
 assert.equal(state.cash,40)
 assert.deepEqual(state.projects[0].purchases,[])
 researchHits(state,1,current(),20)
 p.results[1]={kind:1,grade:4};p.results[2]={kind:1,grade:4};p.results[3]={kind:0,grade:0}
 worldOutcome(state,current(),20,20,1)
 delete p.results[1];delete p.results[2];delete p.results[3]
 assert.equal(stock.sites,2)
 assert.equal(state.world.sites,1)
 assert.equal(stock.successes,20)
 assert.equal(state.world.successes,0)
 assert.equal(current().reward,18)
 assert.equal(tick(newNetwork(),warehouse,current(),60/current().speed,()=>0),18)
 const simple=current()
 wire(2,4);wire(4,3)
 assert.ok(current().planned&&current().speed>simple.speed)
 state.cash=5000
 for(const i of [5,6,7])assert.ok(discoverNode(state,i))
 wire(5,3)
 assert.equal(current().accuracy,74)
 for(const [,,edges] of networkPresets(p,warehouse)){
  setLabEdges(state,edges)
  assert.ok(current().running)
 }
 assert.deepEqual(current().skills,[2,0,3])
 const automated=current()
 worldOutcome(state,automated,50,50,1)
 assert.equal(stock.policy,'pending')
 resolvePolicy(state,false,1)
 assert.equal(stock.policy,'automation')
 assert.equal(state.world.policy,null)
 worldOutcome(state,automated,40,0,1)
 assert.ok(stock.review&&!state.world.review)
 setLabEdges(state,[])
 assert.ok(!current().coordinated&&simulate(state).flows[0].coordinated)
 assert.equal(p.purchases.length,4)
 const old=fresh()
 old.world={enabled:true,lives:41,sites:3}
 old.projects[0].edges=surgery.auto
 old.projects[0].levels.pop()
 old.projects[1]={...blank(),edges:['01','14','43']}
 migrateNetworks(old)
 migrateNetworks(old)
 assert.equal(old.world.successes,41)
 assert.equal(old.world.stock.sites,1)
 assert.ok(simulate(old).flows.slice(0,2).every(f=>f.coordinated))
}
vm.runInNewContext(read('projects.js')+'\n'+read('world.js')+'\n'+read('surgery.js')+'\n'+read('lab.js')+'\n'+read('model.js')+'\n'+discoverNode+'\n('+testWarehouse+')()',{assert,location:{search:'?lab=1'},URLSearchParams})
function testCivilization(){
 const state=fresh(),w=state.world
 assert.deepEqual(society(state),beforeAI)
 const human={doctor:true,coordinated:true,accuracy:98}
 const robot={robot:true,coordinated:true,accuracy:98}
 worldOutcome(state,human,50,50)
 advanceEra(state)
 assert.equal(w.era,1)
 assert.ok(society(state).life>beforeAI.life)
 const pre=society(state)
 worldOutcome(state,robot,500,500,1)
 advanceEra(state)
 assert.equal(w.era,2)
 const automated=society(state)
 assert.ok(automated.jobs>pre.jobs&&automated.dependence>pre.dependence)
 const oldPay=contract(state,1,true)
 state.cash=500
 resolvePolicy(state,true,1)
 const trained=society(state)
 assert.ok(trained.jobs<automated.jobs&&trained.welfare>automated.welfare)
 assert.ok(contract(state,1,true)>oldPay)
 worldOutcome(state,robot,5000,5000,1)
 advanceEra(state)
 advanceEra(state)
 assert.equal(w.era,4)
 advanceEra(state)
 assert.equal(w.era,4)
 state.xp[0]=skillGoal
 advanceEra(state)
 assert.equal(w.era,5)
 assert.equal(w.history.filter(e=>e.era).length,5)
 assert.ok(w.history.some(e=>e.city===0)&&w.history.some(e=>e.city===1))
 assert.ok(w.history.every(e=>!e.message.includes('$')))
 const restored=JSON.parse(JSON.stringify(state))
 migrateNetworks(restored)
 assert.deepEqual(society(restored),society(state))
 assert.equal(restored.world.history.length,w.history.length)
 assert.equal(fresh().world.history.length,0)
}
vm.runInNewContext(read('projects.js')+'\n'+read('world.js')+'\n'+read('surgery.js')+'\n'+read('lab.js')+'\n'+read('model.js')+'\n('+testCivilization+')()',{assert,location:{search:'?lab=1'},URLSearchParams})
function testTraining(){
 const state=fresh()
 state.index=1
 setLabEdges(state,[...warehouse.auto,'38'])
 const sim=simulate(state),f=sim.flows[1]
 assert.equal(trainingShare(f),.5)
 assert.deepEqual(trainingRates(sim.flows),[0,32*.36*59/200,0,32*.36*59/200])
 researchHits(state,1,f,1)
 assert.equal(state.projects[0].experience,0)
 assert.equal(state.projects[1].experience,1)
 assert.equal(experienceText(state.xp[1]),'0,5')
 researchHits(state,1,f,9)
 assert.deepEqual(state.xp,[0,5,0,5])
 for(const i of [0,2,5]){
  state.index=i;setLabEdges(state,cases[i].auto)
 }
 const crowded=simulate(state)
 assert.equal(crowded.load,140)
 assert.equal(crowded.capacity,100)
 assert.equal(crowded.efficiency,100/140)
 assert.equal(crowded.flows[1].speed,32*.36*100/140)
 for(const i of [3,4]){
  state.index=i;setLabEdges(state,cases[i].auto)
 }
 const full=simulate(state)
 assert.equal(full.count,6)
 assert.equal(full.load,220)
 const upgraded=simulate({...state,racks:[[1,1,1,1],[1,1,1,1]]})
 assert.equal(upgraded.efficiency,1)
 assert.ok(upgraded.income>full.income)
 const rates=trainingRates(full.flows)
 assert.ok(Math.abs(rates.reduce((a,b)=>a+b,0)-full.flows.reduce((v,f)=>v+f.accuracy*f.speed/100,0))<1e-9)
 for(const [i,flow] of full.flows.entries()){
  const before=state.xp.reduce((a,b)=>a+b,0)
  worldOutcome(state,flow,1,1,i)
  researchHits(state,i,flow,1)
  assert.equal(state.xp.reduce((a,b)=>a+b,0),before+1)
  assert.equal(sector(state,i).successes,1)
 }
 assert.equal(state.world.history.length,6)
 const independent=fresh()
 for(const [i,flow] of full.flows.entries()){
  worldOutcome(independent,{...flow,accuracy:99,coordinated:false},40,40,i)
  assert.equal(sector(independent,i).sites,2)
 }
 assert.equal(independent.xp[3],0)
 assert.equal(ring([0,0,0,0]),'#304260')
 assert.ok(ring([1,1,0,0]).includes('50%'))
 const quiet=forecast([0,0,0,0],simulate(fresh()).flows)
 assert.equal(quiet.driver,-1)
 const trend=forecast([0,510,0,0],[{running:true,skills:[2],speed:30,accuracy:100}])
 assert.equal(trend.path,'Роботы-помощники')
 assert.equal(trend.driver,0)
 assert.deepEqual(trend.leaders,[2,1])
 assert.equal(new Set(traits.map(t=>t[1])).size,4)
 for(const task of research){
  assert.deepEqual([3,6,7,8].map(i=>nodeSkill(task,i)),[1,2,0,3])
  for(const i of [1,2,4,5])assert.equal(nodeSkill(task,i),undefined)
  const p=newNetwork()
  p.purchases=[4,5,6,7]
  const edges=[[1,2],[2,4],[4,3],[4,6],[5,3],[5,6],[3,7],[6,8]].reduce((e,[a,b])=>labWire(task,e,a,b),[])
  assert.deepEqual(networkFlow(p,edges,task).skills,[1,2,0,3])
 }
 for(const area of allSectors(state))area.successes=350
 assert.ok(!stageProgress(state).complete)
 state.index=4
 setLabEdges(state,[])
 assert.ok(!stageProgress(state).complete)
 const legacy=fresh()
 legacy.projects[5]={...blank(),edges:['01','14','43']}
 migrateNetworks(legacy)
 assert.deepEqual(simulate(legacy).flows[5].skills,[2])
 const triple={running:true,skills:[0,1,2]}
 const base=state.xp.slice()
 for(let i=0;i<3;i++)researchHits(state,1,triple,1)
 assert.deepEqual(state.xp,base.map((x,i)=>i===3?x:x+1))
}
vm.runInNewContext(read('projects.js')+'\n'+read('world.js')+'\n'+read('surgery.js')+'\n'+read('lab.js')+'\n'+read('model.js')+'\n('+testTraining+')()',{assert,location:{search:'?lab=1'},URLSearchParams})
function testProjects(){
 assert.equal(innovations.length,24)
 const state=fresh()
 state.cash=100000
 assert.ok(!implement(state,0))
 state.xp.fill(1000)
 assert.ok(!implement(state,3))
 state.cash=0
 state.world.pin=0
 assert.ok(implement(state,0))
 assert.equal(state.cash,0)
 assert.equal(state.world.pin,null)
 assert.equal(society(state).life,74)
 assert.equal(stageProgress(state).total,3)
 state.cash=9000
 assert.ok(!implement(state,0))
 assert.equal(state.cash,9000)
 for(const pair of Object.keys(destinies)){
  const s=fresh()
  s.cash=100000
  s.xp.fill(900)
  function visit(id){
   if(s.world.built.includes(id)||s.world.ending)return
   innovations[id].parents.forEach(visit)
   if(!s.world.ending)assert.ok(implement(s,id))
  }
  for(let r=0;r<6;r++)for(const k of pair)visit(+k*6+r)
  assert.equal(s.world.ending,pair)
  assert.equal(stageProgress(s).total,100)
  assert.deepEqual(s.xp,[900,900,900,900])
  assert.ok(s.world.built.length>=12&&s.world.built.length<=16)
  assert.ok(!implement(s,innovations.find(t=>!s.world.built.includes(t.id)).id))
  const copy=JSON.parse(JSON.stringify(s))
  migrateNetworks(copy)
  assert.equal(stageProgress(copy).ending,pair)
  console.log(destinies[pair][0],copy.world.built.length,100000-copy.cash)
 }
}
vm.runInNewContext(['projects.js','world.js','surgery.js','lab.js','model.js'].map(read).join('\n')+'\n('+testProjects+')()',{assert,console,location:{search:'?lab=1'},URLSearchParams})
function testRacks(){
 const state=fresh()
 assert.deepEqual(equipment(state),{capacity:100,bonus:0})
 assert.equal(startingProject(state).id,6)
 state.xp[1]=25
 assert.equal(advanceProjects(state)[0].id,6)
 assert.equal(state.cash,200)
 assert.equal(advanceProjects(state).length,0)
 state.cash=350
 for(const [i,c] of cases.entries()){
  state.world.successes=c.need
  assert.equal(unlocked(state),i+1)
  setLabEdges(state,surgery.auto);setLabEdges(state,[])
  assert.equal(unlocked(state),i+1)
 }
 assert.ok(!installHardware(state,1,0))
 assert.ok(!installHardware(state,0,2))
 assert.ok(installHardware(state,0,1))
 assert.equal(state.cash,0)
 assert.equal(simulate(state).capacity,115)
 state.cash=100000
 assert.ok(installHardware(state,1,0))
 assert.ok(installHardware(state,2,0))
 assert.ok(!installHardware(state,3,0))
 const cap=simulate(state).capacity
 for(let n=0;n<2;n++)assert.ok(installHardware(state,1,0))
 assert.equal(simulate(state).capacity,cap)
 assert.deepEqual(state.racks,[[1,1],[3],[1]])
 assert.ok(!installHardware(state,1,0))
 assert.equal(equipment(state).bonus,22)
 for(let gpu=0;gpu<7;gpu++)for(let cpu=0;cpu<6;cpu++)for(let ram=0;ram<5;ram++){
  const old={...fresh(),gpu,cpu,ram,index:4}
  delete old.racks
  migrateHardware(old)
  assert.ok(old.racks.length<=3&&old.racks.flat().every(l=>l>=1&&l<=3))
  assert.ok(equipment(old).capacity>=100+gpu*15+cpu*10+ram*5)
  assert.ok(equipment(old).bonus>=gpu*12+cpu*8+ram*6)
  assert.equal(unlocked(old),5)
 }
}
vm.runInNewContext(['projects.js','world.js','surgery.js','lab.js','model.js'].map(read).join('\n')+'\n('+testRacks+')()',{assert,console,location:{search:'?lab=1'},URLSearchParams})
function testTrials(){
 const s=fresh(),p=s.projects[0]
 p.edges=[...cases[0].auto]
 const early=simulate(s)
 s.cash=0
 assert.ok(!startTrial(s,1))
 s.cash=100000
 assert.ok(startTrial(s,1,()=>.1))
 assert.ok(!startTrial(s,1))
 assert.equal(s.pendingTrial.result.grade,0)
 assert.ok(finishTrial(s))
 assert.ok(simulate(s).income>early.income)
 const prior=JSON.stringify(p.results)
 for(const [grade,chance] of [95,80,60,35,15].entries()){
  const price=trialPrice(s,1),before=s.cash
  assert.ok(startTrial(s,1,()=>.5))
  for(let j=0;j<grade;j++)assert.ok(pushTrial(s,()=>0))
  assert.equal(s.pendingTrial.result.grade,grade)
  const copy=JSON.parse(JSON.stringify(s))
  assert.ok(pushTrial(copy,()=>(chance-.01)/100))
  assert.equal(copy.pendingTrial.result.grade,grade+1)
  assert.equal(pushTrial(s,()=>chance/100),false)
  assert.equal(s.cash,before-price)
  assert.equal(JSON.stringify(p.results),prior)
  assert.ok(!s.pendingTrial&&!finishTrial(s))
 }
 assert.ok(startTrial(s,1,()=>.5))
 for(let j=0;j<5;j++)assert.ok(pushTrial(s,()=>0))
 assert.equal(pushTrial(s),undefined)
 assert.ok(finishTrial(s))
 assert.equal(p.results[1].grade,5)
 assert.equal(simulate(s).flows[0].reward,early.flows[0].reward+10)
 if(lab){
  assert.equal(simulate(s).load,32)
  const cash=s.cash
  assert.ok(startTrial(s,0,()=>.99))
  assert.equal(s.cash,cash-150)
  assert.ok(!startTrial(s,0))
  const resume=JSON.parse(JSON.stringify(s))
  assert.ok(finishTrial(resume))
  assert.equal(resume.projects[0].results[7].grade,0)
  assert.equal(trialPrice(resume,7),180)
  assert.ok(!finishTrial(resume))
  assert.equal(pushTrial(s,()=>.99),false)
  assert.deepEqual(p.purchases,[])
  const legacy=fresh()
  legacy.pendingTrial={i:7,index:0,creating:true,choices:[{kind:0,grade:1},{kind:2,grade:4}]}
  assert.ok(finishTrial(legacy,1))
  assert.deepEqual(legacy.projects[0].purchases,[7])
  assert.equal(legacy.cash,200)
  s.xp.fill(1000)
  const before=s.cash
  advanceProjects(s)
  assert.ok(s.world.ending)
  assert.equal(s.cash,before)
  assert.equal(advanceProjects(s).length,0)
 }
}
for(const search of ['','?lab=1'])vm.runInNewContext(['projects.js','world.js','surgery.js','lab.js','model.js'].map(read).join('\n')+'\n('+testTrials+')()',{assert,location:{search},URLSearchParams})

function testAccuracy(){
 const state=fresh()
 const readFlow=()=>simulate(state).flows[state.index]
 for(const [i,c] of cases.entries()){
  const p=state.projects[i]
  state.index=i
  if(lab)p.purchases=[4,5,6,7]
  p.edges=lab?['01','12','24','43','05','53']:c.good
  assert.equal(readFlow().accuracy,72)
  p.results={1:{grade:4,kind:1}}
  assert.equal(readFlow().accuracy,82)
  p.results[2]={grade:4,kind:1}
  p.results[3]={grade:3,kind:1}
  assert.equal(readFlow().accuracy,95)
 }
 if(lab)state.racks=[[3,3]]
 else state.gpu=5
 for(const [i,c] of cases.entries()){
  state.index=i
  assert.equal(readFlow().accuracy,100)
  const p=state.projects[i]
  p.results={}
  assert.equal(readFlow().accuracy,77)
  p.edges=[]
  assert.equal(readFlow().accuracy,0)
 }
 if(lab)state.racks=[[3,3,3,3]]
 else Object.assign(state,{gpu:6,cpu:5,ram:4})
 assert.equal(simulate(state).hardware,10)
}
for(const search of ['','?lab=1'])vm.runInNewContext(['projects.js','world.js','surgery.js','lab.js','model.js'].map(read).join('\n')+'\n('+testAccuracy+')()',{assert,location:{search},URLSearchParams})
