const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8')
const bundle=read('index.html')
for(const f of ['style.css','app.js','model.js','panels.js','scenes.js','intro.js'])assert.ok(bundle.includes(read(f)))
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
 const all=simulate(state)
 assert.equal(all.count,10)
 assert.equal(all.spare,8)
 assert.equal(all.income,all.flows.reduce((v,f)=>v+f.income,0))
 for(const part of Object.keys(parts))assert.ok(simulate({...state,[part]:1}).income>all.income)
 assert.equal(simulate(state,[]).count,9)
 assert.equal(simulate({...state,index:3}).income,all.income)
 assert.equal(simulate({...state,ram:parts.ram.cost.length}).spare,0)
 for(const p of state.projects.slice(3))p.edges=[]
 const crowded=simulate(state),upgraded=simulate({...state,ram:1})
 assert.equal(crowded.capacity,2)
 assert.equal(crowded.loss,11)
 assert.equal(upgraded.loss,0)
 assert.equal(upgraded.capacity,4)
 assert.equal(simulate(state,[]).loss,0)
 assert.ok(upgraded.flows[0].speed>crowded.flows[0].speed)
}
vm.runInNewContext(read('model.js')+'\n('+test+')()',{assert,console})
