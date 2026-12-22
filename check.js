const assert=require('node:assert/strict')
const model=require('node:fs').readFileSync('src/model.js','utf8')
require('node:vm').runInNewContext(model+`
let s=initial()
for(let i of active())for(let n of [0,1,99,100,37]){
 allocate(i,n)
 assert.equal(s.p[i],n)
 assert.equal(s.p.reduce((a,b)=>a+b),100)
 assert(s.p.every(x=>x>=0))
}
s=initial()
allocate(5,100)
tick(14)
assert.equal(s.rp,2)
assert.equal(s.xp[0],0)
assert(!buy(10))
assert(buy(0))
assert(!buy(0))
for(let route of [0,1]){
 s=initial()
 for(let stage=0;stage<3;stage++){
  const start=s.elapsed
  for(let n=0;n<10000&&!complete();n++){
   tick(.1)
   if(pending())linkNode(route)
   for(let i of active().slice(0,-1))if(!has(i))buy(i)
  }
  assert(complete())
  assert(s.links[stage])
  console.log(stages[stage],Math.round(s.elapsed-start),'s')
  nextStage()
 }
 assert(s.ended)
}
s.fear=90
assert(!complete())
allocate(5,100)
tick(100)
assert(complete())
`,{assert,console})
