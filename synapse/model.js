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
function fresh(){return {...(lab?{world:newWorld(),xp:[0,0,0,0],news:[]}:{}),stage:lab?2:1,gpu:0,cpu:0,ram:0,index:0,cash:lab?200:0,projects:cases.map(t=>t.costs?newNetwork():blank()),sound:true}}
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
 const accuracy=running?Math.max(20,Math.round(56+43*quality-4*excess)):0
 const levels=[...active].filter(i=>i!==0).reduce((v,i)=>v+project.levels[i]-1,0)
 const speed=running?(15+quality*14+levels*4)*.95**(edges.length-valid.length):0
 const income=Math.round(speed*accuracy*task.price/100)
 return {active,valid,running,accuracy,speed,income}
}
const parts={
 gpu:{title:'Видеокарта',color:'#62edff',cost:lab?[850,1800,3600,6500,11000,18000]:[130,420,1200,2600,5200,9000]},
 cpu:{title:'Процессор',color:'#c49cff',cost:lab?[550,1300,2800,5600,10000]:[95,320,950,2100,4500]},
 ram:{title:'ОЗУ',color:'#74ffd1',cost:lab?[350,950,2300,5000]:[65,230,750,1800]}
}
function simulate(state,edges=state.projects[state.index].edges){
 const flows=cases.map((task,i)=>evaluate(task,state.projects[i],i===state.index?edges:state.projects[i].edges))
 const count=flows.filter(f=>f.running).length
 const factor=(lab ? .36 : .55)*(1+state.gpu*.12+state.cpu*.08+state.ram*.06)
 const capacity=lab?100+state.gpu*15+state.cpu*10+state.ram*5:0
 const load=lab?flows.reduce((sum,f,i)=>sum+(f.running?research[i].power:0),0):0
 const efficiency=load>capacity?capacity/load:1
 for(const [i,f] of flows.entries()){
  if(lab)f.reward=contract(state,i,f.coordinated)
  f.speed=f.speed*factor*efficiency
  if(f.skills?.length)f.speed*=1+.15*f.skills.filter(id=>state.xp[id]>=skillGoal).length/f.skills.length
  f.income=Math.round(f.speed*f.accuracy*(f.reward??cases[i].price)/100)
 }
 return {flows,count,capacity,load,efficiency,income:flows.reduce((sum,f)=>sum+f.income,0)}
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
function totalHits(state){return state.projects.reduce((sum,p)=>sum+p.hits,0)}
function unlocked(state){const total=totalHits(state);return cases.filter(c=>total>=c.need).length}
const stageGoal=lab?2000:1450,projectGoal=lab?100:35
function stageProgress(state){
 const results=lab?allSectors(state).map(a=>a.successes):state.projects.map(p=>p.hits)
 const total=results.reduce((sum,v)=>sum+v,0)
 const ready=results.filter(v=>v>=projectGoal).length
 return {results,total,ready,complete:total>=stageGoal&&ready===cases.length}
}
function sampleText(i,n){
 if(i===0)return ['А 487 КТ','О 703 РВ','К 920 МН','Т 614 СА','В 841 ЕК'][n%5]
 if(i===2)return '₽ '+(921+n*193%3000)+',50'
 return cases[i].sample
}

const neuronPrice=level=>(lab?[0,180,950]:[0,45,310])[level]
function upgradePlan(project,flow,budget){
 const targets=[],levels=project.levels
 let cost=0,next=0
 if(flow.running){
  const active=[...flow.active].filter(i=>i&&levels[i]<3)
  active.sort((a,b)=>levels[a]-levels[b]||a-b)
  for(const i of active){
   const price=neuronPrice(levels[i])
   if(cost+price>budget){next=price;break}
   targets.push(i)
   cost+=price
  }
 }
 return {targets,cost,next}
}
