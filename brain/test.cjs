const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')

function play(){
 const wire=(a,b)=>assert.equal(connect(a,b),'')
 const run=seconds=>{
  for(let i=0;i<seconds*10&&!s.won;i++){
   const flow=signals()
   cluster(.1,flow);train(.1,flow)
  }
 }
 const branch=(a,b)=>{wire(a,b);wire(b,4)}
 const finish=stage=>{
  const before=s.points
  assert.equal(s.stage,stage)
  run(35)
  assert.ok(s.won,tasks[stage][0])
  assert.equal(s.points,before+2)
  advance()
 }
 s=fresh()
 run(30)
 assert.equal(s.accuracy,0)
 branch(0,2)
 const start=node(0).y
 finish(0)
 assert.ok(node(0).y>start)
 assert.equal(capacity(),110)
 run(10)
 assert.ok(!s.won)
 branch(0,3)
 finish(1)
 branch(0,9);finish(2)
 branch(0,10);finish(3)
 assert.equal(signals().load,8)
 wire(1,2);wire(1,3)
 finish(4)
 assert.ok(signals().used.has(edge(0,2)))
 branch(0,11)
 finish(5)
 assert.ok(s.free)
 assert.equal(s.edges.length,12)

 // Same objectives via a chain rather than parallel branches.
 s=fresh();s.stage=1
 wire(0,3);wire(3,2);wire(2,4)
 assert.equal(signals().load,30)
 const e=edge(3,2)
 assert.equal(reinforce(e),'')
 e.sleep=true
 assert.equal(signals().paths.length,0)
 run(2);assert.equal(s.accuracy,0)
 e.sleep=false
 finish(1)

 s=fresh()
 for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)wire(i,j)
 const overloaded=signals()
 assert.equal(overloaded.load,150)
 const slow=speed(overloaded)
 s.extra=3
 assert.ok(speed(overloaded)>slow)
 s=fresh();wire(1,3)
 run(11);assert.equal(signals().load,0)
 run(25);assert.equal(s.edges.length,0)
}
vm.runInNewContext(fs.readFileSync(__dirname+'/model.js','utf8')+'\n('+play+')()', {assert,s:null})
console.log('Six tasks, reuse, alternative paths, clustering, power and decay passed')
