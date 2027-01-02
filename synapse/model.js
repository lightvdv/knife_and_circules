// IDs 0..4 are local to a single assignment. Each pair describes a useful handoff.
const cases=lab?research:[
 ['Прочитать номер авто','Снимок номера','А 487 КТ',0,5,
  [['Убрать блики',6],['Выделить знаки',8],['Прочитать знаки',9],['Проверить формат',2]],
  ['01','02','12','23','34'],['01','12','23','34'],'Проведите от снимка номера к «Прочитать знаки».'],
 ['Узнать водителя','Запись голоса','wave',0,8,
  [['Отсечь шум',1],['Снять отпечаток',10],['Сверить голос',2],['Найти подделку',6]],
  ['01','02','12','23','14','43'],['01','12','23','34'],'Соедините запись с отпечатком, затем сверьте голос.'],
 ['Посчитать сумму чека','Фото чека','₽ 921,50',90,10,
  [['Найти цены',6],['Считать скидки',9],['Сложить суммы',5],['Сверить итог',2]],
  ['01','02','13','23','34'],['02','21','13','34'],'Подайте цены и скидки на сложение отдельно.'],
 ['Заметить пешехода','Ночная камера','road',260,12,
  [['Осветлить кадр',6],['Найти силуэт',8],['Оценить риск',3],['Отследить шаг',7]],
  ['01','12','23','24','43'],['01','12','23','34'],'Свяжите силуэт с оценкой риска. Учитывайте движение.'],
 ['Распознать команду','Речь пилота','wave',580,15,
  [['Разделить слова',1],['Узнать глагол',9],['Собрать команду',3],['Найти объект',6]],
  ['01','12','14','23','43'],['01','14','42','23'],'Определите действие и объект по словам пилота.'],
 ['Проверить посылку','Этикетка','code',1050,20,
  [['Считать код',8],['Найти адрес',9],['Выбрать маршрут',3],['Сверить индекс',2]],
  ['01','02','14','24','43','13'],['01','12','24','43'],'Сверьте индекс по коду и адресу перед отправкой.'],
].map(([title,source,sample,need,price,ops,good,auto,hint])=>({title,source,sample,need,price,ops,good,auto,hint}))
const blank=()=>({edges:[],levels:[0,1,1,1,1],done:0,hits:0,progress:0,correct:null})
function fresh(){return {...(lab?{world:newWorld(),xp:[0,0,0,0],news:[],racks:[[1]]}:{gpu:0,cpu:0,ram:0}),stage:lab?2:1,index:0,cash:lab?200:0,projects:cases.map(t=>t.costs?newNetwork():blank()),sound:true}}
function evaluate(task,project,edges=project.edges){
 if(task.costs)return labFlow(task,project,edges)
 const active=new Set([0])
 for(let i=1;i<=4;i++)for(const e of edges)if(active.has(+e[0]))active.add(+e[1])
 const useful=task.good.filter(e=>edges.includes(e)&&active.has(+e[0]))
 // A secondary operation only earns credit when its signal reaches the reader
 // or is supplied by it. Dangling branches still consume processing time.
 const connected=new Set([3])
 for(let i=1;i<=4;i++)for(const e of useful){
  if(connected.has(+e[1])&&+e[0])connected.add(+e[0])
  if(connected.has(+e[0]))connected.add(+e[1])
 }
 const valid=useful.filter(e=>connected.has(+e[1])&&(!+e[0]||connected.has(+e[0])))
 const running=active.has(3)
 const excess=edges.filter(e=>!valid.includes(e)&&e[1]!=='3').length
 const quality=valid.length/task.good.length
 const accuracy=running?Math.max(20,Math.round(38+34*quality-4*excess)):0
 const levels=[...active].filter(i=>i!==0).reduce((v,i)=>v+project.levels[i]-1,0)
 const speed=running?(15+quality*14+levels*4)*.95**(edges.length-valid.length):0
 const income=Math.round(speed*accuracy*task.price/100)
 return {active,valid,running,accuracy,speed,income}
}
const parts={
 gpu:{title:'Видеокарта',color:'#62edff',cost:[130,420,1200,2600,5200,9000]},
 cpu:{title:'Процессор',color:'#c49cff',cost:[95,320,950,2100,4500]},
 ram:{title:'ОЗУ',color:'#74ffd1',cost:[65,230,750,1800]}
}
const rackLimit=3,unitLimit=4
function equipment(state){
 if(!lab)return {capacity:0,bonus:state.gpu*12+state.cpu*8+state.ram*6}
 const units=state.racks.flat()
 const upgrades=units.reduce((n,level)=>n+level-1,0)
 return {capacity:100+15*(units.length-1)+15*(state.racks.length-1),
  bonus:4*(units.length-1)+5*upgrades}
}
// A selection identifies one physical slot. Preview and payment use the same quote.
function rackOffer(state,r,u){
 const racks=state.racks.map(row=>row.slice())
 if(!Number.isInteger(r)||r<0||r>=rackLimit||r>racks.length)return
 let price,title
 if(r===racks.length){
  if(u!==0)return
  price=[0,1600,4500][r];title='Стойка '+(r+1)+' с первым юнитом'
  racks.push([1])
 }else{
  const row=racks[r]
  if(!Number.isInteger(u)||u<0||u>row.length||u>=unitLimit)return
  if(u===row.length){
   price=[0,350,850,1700][u];title='Добавить юнит в стойку '+(r+1)
   row.push(1)
  }else{
   const level=row[u]
   price=[0,550,1700][level]
   title='Стойка '+(r+1)+' · Юнит '+(u+1)+' · Ур. '+level+(price?' → '+(level+1):'')
   if(price)row[u]++
  }
 }
 return {price,title,racks}
}
function installHardware(state,r,u){
 const offer=rackOffer(state,r,u)
 if(!offer?.price||state.cash<offer.price)return false
 state.cash-=offer.price
 state.racks=offer.racks
 return true
}
function migrateHardware(state){
 if(state.racks)return
 // Convert existing bonuses into whole units and levels, rounded up.
 const {gpu=0,cpu=0,ram=0}=state
 const count=1+Math.ceil((15*gpu+10*cpu+5*ram)/15)
 const upgrades=Math.ceil((12*gpu+8*cpu+6*ram-4*(count-1))/5)
 state.racks=[]
 for(let i=0;i<count;i++){
  if(i%unitLimit===0)state.racks.push([])
  state.racks.at(-1).push(1+Math.floor(upgrades/count)+(i<upgrades%count?1:0))
 }
 delete state.gpu;delete state.cpu;delete state.ram
 state.keepOpen=Math.max(1,state.index+1,state.projects.findLastIndex(p=>p.edges.length||p.purchases.length||p.experience||p.levels.some(v=>v>1))+1)
}
const hardwareLimit=10,trialLimit=23
function hardwareAccuracy(state){
 const steps=lab?state.racks.flat().reduce((total,level)=>total+level,0)-1:state.cpu+state.ram+state.gpu
 return Math.min(hardwareLimit,steps)
}
function simulate(state,edges=state.projects[state.index].edges){
 const flows=cases.map((task,i)=>evaluate(task,state.projects[i],i===state.index?edges:state.projects[i].edges))
 const hardware=hardwareAccuracy(state)
 const count=flows.filter(f=>f.running).length
 const {bonus,capacity}=equipment(state)
 const factor=(lab ? .36 : .55)*(1+bonus/100)
 for(const [i,f] of flows.entries()){
  f.load=lab&&f.running?research[i].power:0
  f.reward=lab?contract(state,i,f.coordinated):cases[i].price
  applyTrials(f,state.projects[i],hardware)
 }
 const load=flows.reduce((sum,f)=>sum+f.load,0)
 const efficiency=load>capacity?capacity/load:1
 for(const [i,f] of flows.entries()){
  f.speed=f.speed*factor*efficiency
  if(f.skills?.length)f.speed*=1+.15*f.skills.filter(id=>state.xp[id]>=skillGoal).length/f.skills.length
  f.income=Math.round(f.speed*f.accuracy*(f.reward??cases[i].price)/100)
 }
 return {flows,count,capacity,load,efficiency,bonus,hardware,income:flows.reduce((sum,f)=>sum+f.income,0)}
}
function withWire(edges,a,b){
 if(a===b||!b)return edges
 const line=''+a+b
 if(edges.includes(line))return edges
 return [...edges.filter(e=>e!==''+b+a),line]
}
function tick(project,task,flow,dt,random=Math.random){
 project.progress+=dt*flow.speed/60
 let pay=0
 while(project.progress>=1){
  project.progress--;project.done++
  project.correct=random()*100<flow.accuracy
  if(project.correct){
   project.hits++;pay+=flow.reward??task.price
  }
 }
 return pay
}
function totalHits(state){return lab?allSectors(state).reduce((n,w)=>n+w.successes,0):state.projects.reduce((sum,p)=>sum+p.hits,0)}
function unlocked(state){const total=totalHits(state);return Math.max(state.keepOpen||0,cases.filter(c=>total>=c.need).length)}
const stageGoal=lab?100:1450,projectGoal=35
function stageProgress(state){
 if(lab)return transformation(state)
 const results=state.projects.map(p=>p.hits)
 const total=results.reduce((sum,v)=>sum+v,0)
 const ready=results.filter(v=>v>=projectGoal).length
 return {results,total,ready,complete:total>=stageGoal&&ready===cases.length}
}
function sampleText(i,n){
 if(i===0)return ['А 487 КТ','О 703 РВ','К 920 МН','Т 614 СА','В 841 ЕК'][n%5]
 if(i===2)return '₽ '+(921+n*193%3000)+',50'
 return cases[i].sample
}

// One installed result per neuron. Previously purchased levels remain in base speed.
const grades=['Обычный','Улучшенный','Редкий','Эпический','Легендарный','Прорыв']
const spectra=['#d4deef','#70f7ae','#64caff','#dd92ff','#ffda69','#ff94cd']
const riskChances=[95,80,60,35,15]
// Index zero is the data source and cannot be upgraded. Use it for discovery.
function undiscovered(p){
 return [4,5,6,7].filter(i=>locked(p,i))
}
function trialPrice(state,i){
 const index=state.index,p=state.projects[index]
 if(i===0)return lab?cases[index].costs[4-undiscovered(p).length]:0
 if(lab&&locked(p,i))return 0
 const n=(p.trials?.[i]||0)+p.levels[i]-1
 return (lab?[180,390,650,950]:[45,95,180,310])[Math.min(n,3)]
}
function trialBonus(result){
 const {kind,grade:g}=result
 if(g===5)return {speed:50,accuracy:12,reward:10,trait:lab?kind:-1}
 const speed=[3,7,12,20,35][g]
 return {speed:kind===0?speed:Math.ceil(speed/3),accuracy:kind===1?[2,4,6,8,10][g]:g+1,
  reward:kind===2?[1,2,3,5,8][g]:0,trait:lab&&g>=2?kind:-1}
}
function applyTrials(f,p,hardware){
 if(!f.running)return
 let speed=0,saving=0,reward=0,accuracy=0
 for(const i of f.active){
  const result=p.results?.[i]
  if(!result)continue
  const b=trialBonus(result)
  speed+=b.speed
  accuracy+=b.accuracy
  reward+=b.reward
  if(b.trait===0)speed+=5*f.valid.filter(e=>e.includes(String(i))&&!e.startsWith('0')).length
  if(b.trait===1)saving+=20
  if(b.trait===2)speed+=Math.min(20,Math.floor((p.experience-result.since)/10))
 }
 f.speed*=1+speed/100
 // Only connected neurons contribute. Keep wiring, trials and hardware distinct in previews.
 f.wiring=f.accuracy
 f.training=Math.min(trialLimit,accuracy)
 f.accuracy=Math.min(100,f.wiring+f.training+hardware)
 f.reward+=reward
 if(lab)f.load=Math.ceil(f.load*Math.max(.2,1-saving/100))
}
function startTrial(state,i,random=Math.random){
 const p=state.projects[state.index],price=trialPrice(state,i)
 if(!Number.isInteger(i)||(i!==0&&!p.levels[i])||!price||state.pendingTrial||state.cash<price)return false
 const creating=i===0
 const pool=creating?undiscovered(p):[]
 const id=creating?pool[Math.floor(random()*pool.length)]:i
 const result={kind:Math.floor(random()*3),grade:0}
 state.cash-=price
 if(!creating){
  p.trials??={}
  p.trials[i]=(p.trials[i]||0)+1
 }
 state.pendingTrial={index:state.index,i:id,creating,result}
 return true
}
// A failed push consumes only the pending experiment. Never touch installed results here.
function pushTrial(state,random=Math.random){
 const result=state.pendingTrial?.result
 if(!result||result.grade>=riskChances.length)return
 if(random()*100>=riskChances[result.grade]){
  delete state.pendingTrial
  return false
 }
 result.grade++
 return true
}
function finishTrial(state,choice=0){
 const pending=state.pendingTrial
 if(!pending||!Number.isInteger(choice))return false
 // Preserve already paid three-way choices from earlier releases.
 const result=pending.result?(choice===0?pending.result:null):pending.choices[choice]
 if(choice!==-1&&!result)return false
 const p=state.projects[pending.index]
 // Existing paid trials from v0.27 still target a specific neuron.
 const i=pending.nodes?.[choice]??pending.i
 if(pending.creating){
  if(choice===-1||!locked(p,i))return false
  p.purchases.push(i)
 }
 if(choice!==-1){
  p.results??={}
  p.results[i]={...result,since:p.experience||0}
 }
 delete state.pendingTrial
 return true
}
