const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8')
const bundle=read('index.html')
for(const f of ['style.css','app.js','model.js'])assert.ok(bundle.includes(read(f)))
function test(){
 const state=fresh()
 for(const [i,c] of cases.entries()){
  const p=state.projects[i]
  assert.equal(p.edges.length,0)
  const empty=evaluate(c,p)
  assert.equal(tick(p,c,empty,120),0)
  p.edges=[...c.auto]
  const auto=evaluate(c,p)
  assert.ok(auto.running&&auto.stars===1)
  assert.ok(tick(p,c,auto,180,()=>0)>0)
  assert.equal(p.best,1)
  p.edges=[...c.good]
  const best=evaluate(c,p)
  assert.equal(best.accuracy,99)
  assert.ok(best.income>auto.income)
  tick(p,c,best,10,()=>0)
  assert.equal(p.best,3)
  assert.equal(withWire(p.edges,2,0),p.edges)
  assert.equal(withWire(p.edges,1,1),p.edges)
  assert.deepEqual(withWire(['12'],2,1),['21'])
  console.log(c.title,auto.accuracy,best.accuracy)
 }
}
vm.runInNewContext(read('model.js')+'\n('+test+')()',{assert,console})
