const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8')
const bundle=read('index.html')
for(const f of ['surgery.js','lab.js','computer.js','style.css','app.js','model.js','panels.js','scenes.js','intro.js'])assert.ok(bundle.includes(read(f)))
function test(){
 const state=fresh()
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
  assert.equal(best.accuracy,99)
  assert.ok(best.income>auto.income)
  tick(p,c,best,10,()=>0)
  assert.ok(p.hits>0)
  assert.equal(withWire(p.edges,2,0),p.edges)
  assert.equal(withWire(p.edges,1,1),p.edges)
  assert.deepEqual(withWire(['12'],2,1),['21'])
  console.log(c.title,auto.accuracy,best.accuracy)
 }
 const network=state.projects[0],flow=evaluate(cases[0],network)
 assert.equal(upgradePlan(network,flow,14).cost,0)
 assert.equal(upgradePlan(network,flow,30).targets.length,2)
 assert.equal(upgradePlan(network,flow,460).cost,60)
 const mixed={...network,levels:[0,2,3,1,2]}
 assert.deepEqual(upgradePlan(mixed,flow,100).targets,[3])
 assert.equal(upgradePlan(mixed,flow,215).cost,215)
 assert.equal(upgradePlan(mixed,evaluate(cases[0],mixed,['03']),215).cost,15)
 assert.equal(upgradePlan(mixed,evaluate(cases[0],mixed,[]),215).cost,0)
 assert.equal(upgradePlan({...network,levels:[0,3,3,3,3]},flow,500).cost,0)
 const all=simulate(state)
 assert.equal(all.count,10)
 assert.equal(all.income,all.flows.reduce((v,f)=>v+f.income,0))
 for(const part of Object.keys(parts))assert.ok(simulate({...state,[part]:1}).income>all.income)
 assert.equal(simulate(state,[]).count,9)
 assert.equal(simulate({...state,index:3}).income,all.income)
 for(let ram=1;ram<=parts.ram.cost.length;ram++){
  const upgraded=simulate({...state,ram})
  upgraded.flows.forEach((f,i)=>assert.ok(Math.abs(f.speed/all.flows[i].speed-(1+ram*.12))<1e-8))
 }
 for(const p of state.projects.slice(1))p.edges=[]
 assert.equal(simulate(state).flows[0].speed,all.flows[0].speed)
 assert.ok(simulate({...state,ram:1}).income>simulate(state).income)
}
vm.runInNewContext(read('surgery.js')+'\n'+read('lab.js')+'\n'+read('model.js')+'\n('+test+')()',{assert,console})
function testLab(){
 const state=fresh()
 assert.equal(state.stage,2)
 assert.equal(unlocked(state),6)
 for(const [i,c] of cases.entries()){
  const p=state.projects[i]
  assert.ok(sameWires([...c.auto].reverse(),c.auto))
  assert.ok(!sameWires(c.good,c.auto))
  assert.ok(!sameWires(c.auto,['01','14','43']))
  if(c.surgery)continue
  const l=evaluate(c,p,c.auto),r=evaluate(c,p,['01','14','43']),both=evaluate(c,p,c.good)
  assert.ok(l.running&&r.running&&both.running)
  assert.notEqual(l.skills[0],r.skills[0])
  assert.ok(l.speed>both.speed&&both.accuracy>l.accuracy)
  assert.ok(!evaluate(c,p,['03']).running)
 }
 const p=state.projects[0]
 p.edges=cases[0].auto
 const f=simulate(state).flows[0]
 researchHits(state,0,f,40)
 assert.equal(state.xp[1],0)
 state.benches=[0,1,2]
 researchHits(state,0,f,20)
 assert.equal(state.xp[1],20)
 assert.ok(simulate(state).flows[0].speed>f.speed)
 assert.equal(state.news.length,1)
 p.experience=100
 researchHits(state,0,evaluate(cases[0],p,['01','12','23','26']),8)
 assert.equal(state.xp[2],4)
 assert.equal(state.xp[1],24)
 assert.ok(labStatus(state).fear>5)
}
vm.runInNewContext(read('surgery.js')+'\n'+read('lab.js')+'\n'+read('model.js')+'\n('+testLab+')()',{assert,location:{search:'?lab=1'},URLSearchParams})
function testLabRewire(){
 const state=fresh()
 for(const [index,task] of cases.entries()){
  if(task.surgery)continue
  state.index=index
  const p=state.projects[index]
  p.levels[1]=2
  for(const branch of [2,4]){
   const edges=labWire(task,labWire(task,[],3,branch),branch,1)
   setLabEdges(state,edges)
   assert.ok(simulate(state).flows[index].running)
   assert.deepEqual(state.benches,[index])
   Object.assign(p,{hits:2,done:3,progress:.91,correct:true})
   setLabEdges(state,[...edges].reverse())
   assert.equal(p.progress,.91)
   for(const next of [task.auto,['01','14','43'],task.auto,[],task.auto,[]]){
    if(sameWires(p.edges,next))continue
    Object.assign(p,{hits:2,done:3,progress:.91,correct:true})
    setLabEdges(state,next)
    assert.equal(p.hits+p.done+p.progress,0)
    assert.equal(p.correct,null)
    assert.equal(p.levels[1],2)
    assert.equal(state.benches.length,next.length?1:0)
   }
  }
 }
}
vm.runInNewContext(read('surgery.js')+'\n'+read('lab.js')+'\n'+read('model.js')+'\n('+testLabRewire+')()',{assert,location:{search:'?lab=1'},URLSearchParams})
function testSurgery(){
 const state=fresh(),p=state.projects[0],flow=()=>simulate(state).flows[0]
 const wire=(a,b)=>setLabEdges(state,labWire(surgery,p.edges,a,b))
 assert.equal(surgicalCount(p),3)
 assert.equal(surgeryFlow(p,['01','16']).running,false)
 wire(1,2)
 assert.equal(flow().running,false)
 wire(2,3)
 assert.deepEqual(state.benches,[0])
 assert.equal(flow().accuracy,83)
 assert.deepEqual(flow().skills,[1])
 const initial=labStatus(state)
 researchHits(state,0,flow(),19)
 assert.ok(labStatus(state).trust>initial.trust)
 for(const [xp,count] of [[20,4],[50,5],[100,6],[200,7]]){
  researchHits(state,0,flow(),xp-1-p.experience)
  assert.equal(surgicalCount(p),count-1)
  researchHits(state,0,flow(),1)
  assert.equal(surgicalCount(p),count)
  for(const [,,edges,need] of surgeryPresets(p)){
   if(need<=xp)assert.ok(surgeryFlow(p,edges).running)
  }
 }
 const [doctor,guarded,robot,safe,learn]=surgeryPresets(p).map(([,,e])=>surgeryFlow(p,e))
 assert.ok(doctor.accuracy>83&&guarded.accuracy>doctor.accuracy)
 assert.ok(robot.speed>doctor.speed&&safe.speed<robot.speed&&safe.accuracy>robot.accuracy)
 assert.ok(learn.speed>safe.speed)
 assert.deepEqual(learn.skills,[2,0])
 p.levels[1]=2
 for(const i of [2,0,2,2]){
  setLabEdges(state,surgeryPresets(p)[i][2])
  assert.equal(p.experience,200)
  assert.equal(state.xp[2],0)
 }
 setLabEdges(state,[])
 assert.equal(flow().running,false)
 assert.deepEqual(state.benches,[])
 researchHits(state,0,robot,10)
 assert.equal(p.experience,200)
 assert.equal(p.levels[1],2)
 wire(6,1)
 assert.equal(flow().accuracy,48)
 assert.match(flow().reason,/Границы/)
 researchHits(state,0,flow(),10)
 assert.ok(labStatus(state).fear>initial.fear)
 wire(1,2);wire(2,4);wire(4,6);wire(5,6)
 assert.equal(flow().accuracy,safe.accuracy)
 assert.ok(!p.edges.includes('16'))
}
vm.runInNewContext(read('surgery.js')+'\n'+read('lab.js')+'\n'+read('model.js')+'\n('+testSurgery+')()',{assert,location:{search:'?lab=1'},URLSearchParams})
