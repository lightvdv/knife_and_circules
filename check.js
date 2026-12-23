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
s.points=100
assert(!buy(7)&&!buy(6)&&!buy(5)&&!buy(4))
assert.equal(s.points,100)
assert(buy(1)&&buy(4))
assert(!buy(7))
assert(buy(5)&&buy(7))
assert(!buy(6))
assert(buy(3)&&buy(6))
assert(buy(3)&&buy(3)&&!buy(3))
assert.equal(s.levels[3],3)
assert.equal(s.points,65)
s=restore({...fresh(),levels:[0,0,0,0,1,0,0,1]})
assert(unlocked(4)&&unlocked(7)&&capacity()===2)
s=fresh()
advance(180)
assert.equal(s.stars,0)
assert.equal(s.done.length,0)
assert(s.doubt>0)
advance(60)
assert(s.loss&&s.ended&&!start(0))
s=fresh()
s.untilEvent=Infinity
assert.deepEqual(offers(),[0,1,2,3])
assert(!start(4))
assert(!start(6))
assert(eta(3)>eta(1)&&eta(1)>eta(0))
assert(start(0))
assert(!start(1))
advance(30)
assert.equal(s.points,0)
advance(5)
assert.deepEqual(offers(),[6,1,2,3])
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
assert(offers().includes(6))
advance(90)
assert.equal(s.points,6)
assert(buy(4))
assert(start(1)&&start(2)&&!start(3))
advance(50)
assert.equal(s.running.length,2)
advance(100)
assert.equal(s.stage,1)
assert.equal(s.running.length,0)
assert(!ready())
assert(!evolve())
// A save made at the threshold before automatic transitions were introduced.
s=restore({...fresh(),stars:12,points:9,cash:12})
assert(evolve())
assert.equal(s.stage,1)
assert.equal(s.base,12)
assert.equal(s.points,9)
assert.equal(s.cash,12)
assert(!evolve())
// A parallel task and its incident survive the change of stage.
s=fresh();s.levels[4]=1;s.stars=10
start(3);start(0)
s.work[3]=45;s.work[0]=34
incident('heat')
advance(2)
assert.equal(s.stage,1)
assert.equal(s.event.target,3)
assert(offers().includes(3)&&s.running.includes(3))
assert(offers().includes(100))
stop(3)
assert(start(3))
assert.equal(offers().length,4)
// Star taps can finish a stage as well, including the finale.
s=fresh();s.stage=1;s.base=12;s.stars=35
start(100);s.work[100]=duration(100)-1
s.star={kind:'blue'}
catchStar()
assert.equal(s.stage,2)
assert.equal(s.base,s.stars)
s.stars+=43
start(200);s.work[200]=duration(200)-1
advance(1)
assert(s.ended&&!s.loss&&!evolve())
const legacy={...fresh(),running:[4,1],work:{4:5,1:20},decisions:{1:'study'}}
s=restore(legacy)
s.untilEvent=Infinity
assert.equal(s.running.length,1)
assert.equal(s.work[1],20)
assert.equal(reward(1),5)
assert(offers().includes(4))
advance(100)
assert(offers().includes(1))
assert(start(1))
advance(100)
assert.equal(s.points,6)
// Recovery, missed deadlines, and shutdown during active work.
s=fresh()
start(3)
advance(45)
assert.equal(s.event.kind,'heat')
const checkpoint=JSON.parse(JSON.stringify(s))
advance(30)
assert(s.work[3]<40&&s.doubt>30)
s=restore(checkpoint)
cool()
advance(10)
assert(!s.event&&s.work[3]===45&&s.running.includes(3))
incident('data')
s.points=1
assert(repair()&&!repair())
assert.equal(s.points,0)
assert.equal(s.work[3],45)
incident('data')
assert(repair())
assert.equal(s.work[3],40.5)
incident('data')
advance(30)
assert(s.work[3]<50&&s.doubt>25)
s.cash=100
incident('audit')
advance(55)
assert.equal(s.cash,80)
assert(!s.event)
s.doubt=99
advance(4)
assert(s.ended&&s.loss)
assert(!evolve()&&!start(0)&&!buy(1))
s=fresh()
start(0)
s.cash=10
incident('audit')
advance(36)
assert(!s.event&&s.cash===12)
s=fresh()
start(3)
s.waiting=60
s.untilEvent=Infinity
advance(30)
assert(s.doubt>12&&s.doubt<13)
stop(3)
start(0)
advance(35)
assert(s.doubt>7&&s.doubt<8)
assert.equal(s.waiting,0)
// Sponsor review: 135 units of work in 55 seconds, including a violet flare.
const originalRandom=Math.random
Math.random=()=>.9
s=fresh()
assert(!overclock())
start(3)
incident('audit')
assert(overclock()&&!overclock())
assert.equal(eta(3),90)
s.star={kind:'violet'}
assert(catchStar()&&!catchStar())
assert.equal(multiplier(),8)
assert.equal(eta(3),50)
advance(10)
assert.equal(s.work[3],80)
assert.equal(multiplier(),4)
advance(5)
assert.equal(s.cooldown,90)
assert(!overclock())
s=restore(JSON.parse(JSON.stringify(s)))
advance(35)
assert.deepEqual(s.done,[3])
assert(!s.event)
assert.equal(s.cooldown,55)
advance(55)
assert.equal(s.cooldown,0)
assert(start(1)&&overclock())
Math.random=()=>0
s=fresh()
start(3);overclock();advance(15)
assert.equal(s.event.kind,'heat')
s=fresh();s.levels[4]=1
start(3);start(0)
s.star={kind:'blue'}
catchStar()
assert.equal(s.work[3],6.75)
assert.equal(s.work[0],1.75)
s.star={kind:'gold'}
catchStar()
assert.equal(s.points,1)
incident('audit')
s.work[0]=30
s.star={kind:'red'}
assert.deepEqual(catchStar().done,[0])
assert.equal(s.work[3],33.75)
assert.equal(s.points,2)
assert(!s.event&&s.heatPending)
advance(.1)
assert.equal(s.event.kind,'heat')
Math.random=originalRandom
// Replay 100 routes with deterministic event rolls and proactive cooling.
let seed=73
Math.random=()=> (seed=seed*16807%2147483647)/2147483647
let wins=0
for(let route=0;route<100;route++){
 s=fresh()
 for(let k=0;k<3&&!s.ended;k++){
  assert(!evolve())
  let n=0
  while(s.stage===k&&!s.ended){
   let pool=offers()
   assert.equal(new Set(pool.map(id=>job(id)[1])).size,pool.length)
   assert(pool.length<=4&&pool.length>0)
   const id=pool[(route+n)%pool.length]
   buy(job(id)[1]);buy(7)
   assert(start(id))
   assert(!evolve())
   for(let i=0;i<600&&!s.done.includes(id)&&!s.ended;i++){
    if(s.event?.kind==='heat'&&eta(id)>s.event.left){
     stop(id);advance(10)
     if(!s.ended)assert(start(id))
    }
    if(s.event?.kind==='data')repair()
    advance(1)
   }
   assert(s.done.includes(id)||s.loss)
   assert(n++<jobs[k].length)
  }
  if(!s.ended)assert.equal(s.stage,k+1)
 }
 assert(s.ended)
 if(!s.loss)wins++
 assert(!start(200))
}
assert(wins>=90)
console.log('Галактика · 100 партий, побед с защитой',wins)
`,{assert,console})
