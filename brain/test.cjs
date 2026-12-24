// Run with node brain/test.cjs
const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
function play(){
 s=fresh()
 const wire=(a,b)=>assert.equal(connect(a,b),'')
 const run=seconds=>{
  for(let i=0;i<seconds*10;i++)train(.1,signals())
 }
 function finish(stage){
  assert.equal(s.stage,stage)
  const before=s.points
  run(25)
  assert.ok(s.won,tasks[stage][0])
  assert.equal(s.points,before+2)
  s.won=false;s.accuracy=0;s.stage++
 }
 run(30)
 assert.equal(s.accuracy,0)
 wire(0,2);wire(2,4)
 run(2)
 const progress=s.accuracy
 disconnect(edge(0,2));run(1)
 assert.ok(s.accuracy<progress)
 wire(0,2);finish(0)
 wire(1,3);wire(3,4);finish(1)
 assert.equal(strengthen(node(3)),'')
 wire(0,3);wire(3,2);finish(2)
 wire(1,2);finish(3)
 run(30)
 assert.ok(!s.won)
 assert.ok(connect(1,5))
 disconnect(edge(0,2));disconnect(edge(1,2))
 wire(1,5);wire(5,4);finish(4)
 s.edges=[]
 wire(0,3);wire(3,2);wire(2,4);wire(1,2);wire(3,4)
 finish(5)
 s=fresh();s.stage=4
 assert.equal(fuse(node(5),node(3)),'')
 assert.ok(needsLogic())
 const white=replacement()
 wire(1,white.id);run(4)
 assert.ok(!needsLogic())
 wire(white.id,4);wire(1,3);wire(3,4)
 finish(4)
}
vm.runInNewContext(fs.readFileSync(__dirname+'/model.js','utf8')+'\n('+play+')()', {assert,s:null})
console.log('All six tasks and fusion recovery passed')
