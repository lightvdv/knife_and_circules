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
tick(14*pace)
assert.equal(s.rp,2)
assert.equal(s.xp[0],0)
assert(!buy(10))
assert(buy(0))
assert(!buy(0))
s=initial()
s.money=2
allocate(5,100)
tick(49)
assert.equal(funding(),2)
tick(1)
assert.equal(funding(),1.9)
tick(55)
assert.equal(funding(),1.4)
assert.equal(power(),12)
allocate(0,60)
for(let i=0;i<50;i++)tick(1)
assert.equal(s.doubt,0)
assert.equal(funding(),2)
assert(power()>12)
s.xp[0]=24.99
s.doubt=70
tick(.1)
assert(s.doubt<=45)
assert.equal(funding(),4)
for(let route of [0,1]){
 s=initial()
 for(let stage=0;stage<3;stage++){
  const start=s.elapsed
  for(let n=0;n<20000&&!complete();n++){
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
tick(100*pace)
assert(complete())
`,{assert,console})

const cosmos=require('node:fs').readFileSync('cosmos/model.js','utf8')
require('node:vm').runInNewContext(cosmos+`
let s=fresh()
advance(180)
assert.equal(s.stars,0)
assert.equal(s.done.length,0)
assert(!start(6))
assert(eta(3)>eta(1)&&eta(1)>eta(0))
assert(start(0))
assert(!start(1))
advance(30)
assert.equal(s.points,0)
advance(5)
assert.equal(s.points,1)
assert.equal(s.stars,2)
assert(!start(0))
assert.equal(advance(10).length,0)
const original=eta(6)
assert(buy(0))
assert(eta(6)<original)
assert(!buy(0))
assert(start(6))
advance(45)
stop(6)
let saved=s.work[6]
advance(60)
assert.equal(s.work[6],saved)
assert(start(6))
assert(decide(6,'study'))
assert(!decide(6,'fast'))
advance(300)
assert.equal(s.points,8)
assert(buy(4))
assert(start(1)&&start(2)&&!start(3))
advance(50)
assert(decide(1,'fast'))
advance(100)
assert.equal(s.running.length,0)
assert(ready())
for(let route=0;route<100;route++){
 s=fresh()
 for(let k=0;k<3;k++){
  assert(!evolve())
  let n=0
  while(!ready()){
   let pool=stageIds().filter(id=>eligible(id)&&!s.done.includes(id))
   const id=pool[(route+n)%pool.length]
   assert(start(id))
   assert(!evolve())
   advance(500)
   assert(n++<jobs[k].length)
  }
  assert(evolve())
 }
 assert(s.ended)
 assert(!start(200))
}
console.log('Галактика · 100 партий')
`,{assert,console})
