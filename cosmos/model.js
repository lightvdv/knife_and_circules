const eras=['ПК исследователя','Лаборатория','Интернет']
const goals=[12,24,44]
const branches=['Изображения','Звук','Текст','Расчёты']
const hues=['#63dcff','#ffab89','#cf9aff','#72f3cb']
const difficulty=['','Лёгкая','Средняя','Сложная','Экспертная','Предельная']
const seconds=[0,35,76,135,210,310]
const pay=[0,1,3,6,10,15]
const growth=[0,2,4,7,11,16]
// title, family, difficulty, grant ($k), fear, optional prerequisite
const jobs=[
 [
  ['Распознать автомобильный номер',0,1,2,0],
  ['Расшифровать шёпот в шумном кафе',1,2,4,0],
  ['Восстановить выцветшее письмо',2,2,5,0],
  ['Предсказать перегрев процессора',3,3,9,0],
  ['Убрать эхо из голосовой записи',1,1,2,0],
  ['Найти опечатки в рукописи',2,1,1,0],
  ['Прочитать номер в метель',0,3,12,0,0],
  ['Разделить голоса трёх собеседников',1,3,10,0,1],
  ['Восстановить дневник по обрывкам',2,3,8,0,2],
  ['Снизить расход энергии видеокарты',3,2,6,0]
 ],[
  ['Найти трещину на снимке крыла',0,2,26,-3],
  ['Распознать аритмию по записи сердца',1,3,42,-8],
  ['Сопоставить выводы 500 исследований',2,3,48,0],
  ['Предсказать путь циклона',3,3,39,-5],
  ['Воссоздать голос диктора',1,4,96,25],
  ['Заметить опухоль на ранней стадии',0,4,78,-15,0],
  ['Предсказать наводнение за трое суток',3,4,86,-10,3],
  ['Составить протокол нового эксперимента',2,4,94,14,2],
  ['Найти сбой в показаниях датчиков',3,2,30,0],
  ['Опознать человека по походке',0,3,71,18]
 ],[
  ['Показать очаги пожаров со спутника',0,3,190,-15],
  ['Перевести прямой эфир на 40 языков',1,4,290,-10],
  ['Выявить поддельные новости',2,3,220,5],
  ['Автоматизировать мировые торги',3,5,860,48],
  ['Построить карту перемещений людей',0,5,970,55],
  ['Восстановить речь после инсульта',1,5,520,-25,1],
  ['Распределить энергию между городами',3,4,360,-8],
  ['Вести переговоры от имени компании',2,4,510,27],
  ['Координировать эвакуацию с орбиты',0,5,610,-25,0],
  ['Согласовать договор между странами',2,5,680,12,7],
  ['Различить сигнал бедствия в океане',1,3,200,-10],
  ['Стабилизировать сеть при аварии',3,5,730,-20,6]
 ]
]
const upgrades=[
 ['Резкость','Быстрее обрабатывать снимки и видео.'],
 ['Фильтрация','Быстрее анализировать речь и звуки.'],
 ['Контекст','Быстрее работать с текстами.'],
 ['Моделирование','Быстрее решать вычислительные задачи.'],
 ['Параллельное мышление','Ведите два проекта сразу. Каждый работает на 70% скорости.'],
 ['Перенос опыта','Каждая пройденная задача той же категории даёт ещё 7% скорости.'],
 ['Независимая проверка','Вдвое меньше страха от рискованных проектов.'],
 ['Оптимизация ядра','Все задачи выполняются на 18% быстрее.']
]
// One of the linked specialisations unlocks a shared skill. The core needs two.
const parents=[[],[],[],[],[0,1],[1,2],[2,3],[4,5,6]]
const requirement=i=>i===7?2:parents[i].length?1:0
const learnedParents=i=>parents[i].filter(j=>s.levels[j]>0)
const unlocked=i=>s.levels[i]>0||learnedParents(i).length>=requirement(i)
const prices=[1,1,1,1,6,4,4,8]
function fresh(){
 return {boost:0,cooldown:0,double:0,heatPending:false,nextStar:4,star:null,stage:0,base:0,stars:0,points:0,cash:0,fear:0,doubt:0,age:0,waiting:0,untilEvent:45,event:null,previous:null,incidents:[],loss:null,levels:upgrades.map(()=>0),running:[],done:[],work:{},bonus:{},ended:false}
}
const job=id=>jobs[Math.floor(id/100)][id%100]
const stageIds=()=>jobs[s.stage].map((_,i)=>s.stage*100+i)
const eligible=id=>job(id)[5]==null||s.done.includes(100*s.stage+job(id)[5])
const budget=()=>Math.round(s.cash*(1-Math.max(0,s.doubt-40)*.005)*10)/10
const capacity=()=>1+s.levels[4]
const price=i=>prices[i]+s.levels[i]*3
const maxLevel=i=>i<4?3:1
const ready=()=>s.stars-s.base>=goals[s.stage]
const duration=id=>seconds[job(id)[2]]
const fearDelta=id=>job(id)[4]>0?Math.ceil(job(id)[4]/(1+s.levels[6])):job(id)[4]
const reward=id=>pay[job(id)[2]]+(s.bonus[id]||0)
const parallel=id=>s.running.includes(id)?s.running.length>1:s.running.length===1&&capacity()===2
function rate(id){
 const category=job(id)[1]
 const count=s.done.filter(j=>job(j)[1]===category).length
 const experience=1+count*(.04+s.levels[5]*.07)
 const hardware=1+Math.min(.38,Math.sqrt(budget())*.012)
 return (1+.35*s.levels[category])*experience*hardware*(1+s.stars*.004)*(1+.18*s.levels[7])*(parallel(id)?.7:1)*(s.fear>=70?.7:1)
}
const multiplier=()=> (s.boost>0?4:1)*(s.double>0?2:1)
// Account for each boost expiring before a long task ends.
function eta(id){
 let left=(duration(id)-(s.work[id]||0))/rate(id),elapsed=0
 for(const end of [s.boost,s.double].sort((a,b)=>a-b)){
  const factor=(s.boost>elapsed?4:1)*(s.double>elapsed?2:1)
  if(left<=(end-elapsed)*factor)return Math.ceil(elapsed+left/factor)
  left-=(end-elapsed)*factor
  elapsed=end
 }
 return Math.ceil(elapsed+left)
}
function overclock(){
 if(s.ended||!s.running.length||s.boost>0||s.cooldown>0||s.event?.kind==='heat')return false
 s.boost=15
 return true
}
function spawnStar(){
 const roll=Math.random()
 s.star={kind:roll<.45?'blue':roll<.7?'violet':roll<.85?'gold':'red',left:6,slot:Math.floor(Math.random()*6)}
}
function tickPower(step){
 const boosted=s.boost>0
 s.boost=Math.max(0,s.boost-step)
 s.double=Math.max(0,s.double-step)
 s.cooldown=Math.max(0,s.cooldown-step)
 if(boosted&&!s.boost){
  s.cooldown=90
  if(Math.random()<.25)s.heatPending=true
 }
 if(!s.running.length)return
 if(s.star){
  s.star.left-=step
  if(s.star.left<=0)s.star=null
 }else{
  s.nextStar-=step
  if(s.nextStar<=0){spawnStar();s.nextStar=5+Math.random()*4}
 }
}
function catchStar(){
 if(!s.star||s.ended||!s.running.length)return null
 const {kind}=s.star
 s.star=null
 if(kind==='gold')s.points++
 else if(kind==='violet')s.double+=10
 else{
  for(const id of s.running)s.work[id]+=duration(id)*(kind==='red'?.2:.05)
  if(kind==='red'&&Math.random()<.4)s.heatPending=true
 }
 const done=s.running.filter(id=>s.work[id]>=duration(id))
 finishJobs(done)
 if(s.event&&done.length)handleEvent(0,done)
 evolve()
 return {kind,done}
}

function buy(i){
 if(!upgrades[i]||s.ended||!unlocked(i)||s.levels[i]>=maxLevel(i)||price(i)>s.points)return false
 s.points-=price(i);s.levels[i]++;return true
}
// Keep a single slot for each category, including work in progress.
function offers(){
 // Retain started work from the previous stage in its original category.
 const previous=Object.keys(s.work).map(Number).filter(id=>id<s.stage*100&&!s.done.includes(id)&&(s.work[id]>0||s.running.includes(id)))
 const available=[...previous,...stageIds().filter(id=>eligible(id)&&!s.done.includes(id))]
 return branches.flatMap((_,type)=>{
  const ids=available.filter(id=>job(id)[1]===type)
  if(!ids.length)return []
  return [ids.find(id=>s.running.includes(id))??ids.find(id=>s.work[id]>0)??ids[0]]
 })
}
function restore(saved){
 const state={...fresh(),...saved}
 // Honour the research reward already selected in older saves.
 for(const [id,path] of Object.entries(state.decisions||{})){
  if(path==='study')state.bonus[id]=2
 }
 delete state.decisions
 if(saved.waiting===undefined&&!state.ended)state.doubt=Math.min(75,state.doubt)
 const seen=new Set()
 state.running=state.running.filter(id=>{
  const type=job(id)[1]
  if(seen.has(type))return false
  seen.add(type)
  return true
 })
 return state
}
function start(id){
 if(!offers().includes(id)||s.running.includes(id)||s.running.length>=capacity()||s.ended)return false
 s.running.push(id);s.work[id]??=0;return true
}
function stop(id){s.running=s.running.filter(j=>j!==id)}
const incidentNames={heat:'Перегрев',data:'Ошибка в данных',audit:'Проверка спонсора'}
function incident(kind){
 const target=s.running.reduce((a,b)=>s.work[a]>=s.work[b]?a:b)
 if(!kind){
  const pool=Object.keys(incidentNames).filter(k=>k!==s.previous&&
   (k!=='audit'||s.cash>0)&&(k!=='data'||s.points>0||s.previous==='heat'))
  kind=pool[Math.floor(Math.random()*pool.length)]
 }
 s.event={kind,target,left:kind==='audit'?55:30,cooling:0}
 s.previous=kind
}
function resolveEvent(result){
 s.incidents.unshift({age:Math.floor(s.age),name:incidentNames[s.event.kind],result})
 s.event=null
 s.untilEvent=34-8*s.stage+Math.floor(Math.random()*15)
}
function cool(){
 if(s.event?.kind!=='heat'||s.event.left<10||!s.running.includes(s.event.target))return
 s.event.resume=true
 stop(s.event.target)
}
function repair(){
 if(s.ended||s.event?.kind!=='data')return false
 if(s.points){
  s.points--
  resolveEvent('Данные проверены · −1 ✦')
 }else{
  s.work[s.event.target]*=.9
  resolveEvent('Данные очищены · потеряно 10% работы')
 }
 return true
}
function handleEvent(dt,finished){
 const e=s.event
 if(!e)return
 if(finished.includes(e.target)||(e.kind==='audit'&&finished.length)){
  resolveEvent('Результат получен в срок')
  return
 }
 if(e.kind==='heat'){
  e.cooling=s.running.includes(e.target)?0:e.cooling+dt
  if(e.cooling>=10){
   const resumed=e.resume&&start(e.target)
   resolveEvent(resumed?'Оборудование остыло · работа продолжена':'Оборудование остыло')
   return
  }
 }
 e.left-=dt
 if(e.left>0)return
 if(e.kind==='audit'){
  s.cash=Math.round(s.cash*8)/10
  s.doubt+=30
  resolveEvent('Гранты −20% · разочарование +30')
 }else{
  const hot=e.kind==='heat',penalty=hot?30:25
  s.work[e.target]*=hot?.5:.7
  s.doubt+=penalty
  resolveEvent('Потеряно '+(hot?50:30)+'% работы · разочарование +'+penalty)
 }
}
function finishJobs(done){
  for(const id of done){
   stop(id);s.done.push(id);s.work[id]=duration(id)
   s.stars+=growth[job(id)[2]];s.points+=reward(id);s.cash+=job(id)[3]
   s.fear=Math.min(100,Math.max(0,s.fear+fearDelta(id)))
   s.doubt=Math.max(0,s.doubt-20);s.waiting=0
  }
  if(!s.running.length)s.star=null
}
function advance(dt){
 const finished=[]
 // Bound each step so deadlines and completions resolve in the same order at all speeds.
 while(dt>0&&!s.ended){
  const step=Math.min(.25,dt,s.boost||Infinity,s.double||Infinity)
  dt-=step
  const active=s.running.length>0
  s.age+=step
  if(active||!ready()){
   const late=Math.min(step,Math.max(0,s.waiting+step-60))
   s.waiting+=step
   s.doubt+=late*(active?.42:.6)
  }
  const done=[]
  for(const id of s.running){
   s.work[id]+=step*rate(id)*multiplier()
   if(s.work[id]>=duration(id))done.push(id)
  }
  finishJobs(done)
  finished.push(...done)
  tickPower(step)
  const cause=s.event?.kind,previousDoubt=s.doubt
  if(s.event)handleEvent(step,done)
  else if(s.running.length&&s.heatPending){
   s.heatPending=false
   incident('heat')
  }else if(s.running.length){
   s.untilEvent-=step
   if(s.untilEvent<=0)incident()
  }
  if(evolve())break
  if(s.doubt>=100){
   s.loss=cause&&s.doubt>previousDoubt?incidentNames[cause]:'Долго не было результатов'
   s.doubt=100;s.ended=true;s.event=null;s.running=[]
  }
 }
 return finished
}
function evolve(){
 if(s.ended||!ready())return false
 if(s.stage===eras.length-1){
  s.ended=true;s.running=[];s.event=null;s.star=null
 }else{
  s.waiting=0;s.untilEvent=27-5*s.stage
  s.stage++;s.base=s.stars
 }
 return true
}
