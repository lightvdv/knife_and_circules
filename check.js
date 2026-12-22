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
advance(1000)
assert.equal(s.history.length,0)
assert.equal(s.charge,8)
assert.equal(s.doubt,100)
assert(!join(-1))
assert(join(0))
assert(!join(0))
assert(budget()<s.cash)
for(let run=0;run<100;run++){
 s=fresh()
 for(let k=0;k<12;k++){
  const i=(run+k)%6
  for(let sec=0;s.charge<cost(i)&&sec<200;sec++)advance(1)
  assert(join(i))
  if(k%2===1&&k<11){
   assert.equal(s.options.length,3)
   const age=s.age
   advance(200)
   assert.equal(s.age,age)
   assert(!join((i+1)%6))
   mutate(s.options[run%3])
  }
 }
 assert(s.ended)
 assert.equal(s.stage,2)
 assert.equal(new Set(s.genes).size,5)
 assert(!join(1))
}
console.log('Созвездие · 100 партий')
`,{assert,console})
