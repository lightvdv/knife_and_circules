// One calendar day per five seconds of active laboratory time.
const scales=[
 [0,'Лаборатория',1],[10,'Группа площадок',3],[50,'Город',12],[200,'Страна',60],
 [500,'Планета',500],[2000,'Солнечная система',500],[5000,'Межзвёздная сеть',500]
]
const traitRoles=['Ищет закономерности и учится на результатах','Помогает людям принимать решения','Самостоятельно выполняет работу','Распределяет работу между людьми и машинами']
function newSector(){
 return {sites:1,growth:0,successes:0,robotCases:0,reputation:0,review:false,recovery:0,events:[],policy:null}
}
function newWorld(){
 return {...newSector(),seconds:0,stock:newSector()}
}
function sector(state,i){
 return i===1?state.world.stock:state.world
}
function migrateNetworks(state){
 const w=state.world??=newWorld()
 w.stock??=newSector()
 w.successes??=w.lives||0
 delete w.lives
 const [clinic,old]=state.projects
 clinic.levels[8]??=1
 if(w.enabled){
  for(const id of [3,6])if(networkFlow(clinic,clinic.edges).active.has(id))clinic.edges=withWire(clinic.edges,id,8)
 }
 delete w.enabled
 if(!old.purchases){
  const next=newNetwork()
  const linked=old.edges.includes('14')&&old.edges.includes('43')
  if(old.edges.includes('01')&&(linked||old.edges.includes('12')&&old.edges.includes('23'))){
   next.edges=[...warehouse.auto,...(linked?['38']:[])]
  }
  next.levels.splice(1,4,...old.levels.slice(1,5))
  if(next.levels[4]>1)next.purchases.push(4)
  state.projects[1]=next
 }
}
function reach(state){
 const level=scales.filter(([xp])=>state.xp[3]>=xp).length-1
 return {level,name:scales[level][1],limit:scales[level][2],next:scales[level+1]}
}
function worldDate(w){
 return new Date(Date.UTC(2030,0,1+Math.floor(w.seconds/5))).toLocaleDateString('ru-RU',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
}
function bulletin(state,i,message){
 const events=sector(state,i).events
 events.unshift([worldDate(state.world),message])
 events.length=Math.min(5,events.length)
}
function contract(state,i,coordinated){
 const base=research[i].price
 if(!coordinated)return base
 const area=sector(state,i),{trust,fear}=labStatus(state)
 const premium=Math.round(Math.log2(area.sites)*2)
 return Math.max(9,base+premium+Math.trunc((trust-fear-25)/10)-(area.review?4:0))
}
function worldOutcome(state,f,total,success,i=0){
 const w=sector(state,i),log=t=>bulletin(state,i,t)
 w.successes+=success
 if(f.robot&&!f.doctor)w.robotCases+=success
 if(w.successes===success&&success)log(i?'Первый заказ отгружен. Магазины оценивают точность поставок.':'Первая успешная операция. Врачи следят за результатами ИИ.')
 if(!w.policy&&w.robotCases>=50){
  w.policy='pending'
  log(i?'Погрузчики вытесняют сотрудников. Сборщики просят о переобучении.':'Хирурги просят поддержки после внедрения роботов. Выберите решение.')
 }
 if(!f.coordinated)return
 w.reputation=Math.max(-25,Math.min(25,w.reputation+.2*success-.8*(total-success)))
 if(!w.review&&w.reputation<=-6){
  w.review=true;w.recovery=0
  log(i?'Магазины возвращают ошибочные заказы. Оплата снижена на $4.':'Из-за ошибок клиники остановили подключение. Оплата снижена на $4.')
 }
 if(w.review){
  w.recovery=f.accuracy>=90?w.recovery+success:0
  if(w.recovery<10)return
  w.review=false;w.reputation=0
  log(i?'Проверка пройдена. Магазины возобновили контракты.':'Проверка пройдена. Клиники снова принимают пациентов.')
 }
 const {trust,fear}=labStatus(state),{limit}=reach(state)
 if(w.sites>=limit||f.accuracy<80)return
 w.growth+=success*Math.max(.2,1+(trust-fear-25)/80)*(f.accuracy/100)*(i&&f.learning?2:1)
 const cost=6+Math.sqrt(w.sites)*2
 if(w.growth>=cost){
  w.growth-=cost
  w.sites+=Math.min(limit-w.sites,Math.ceil(w.sites/12))
  if(w.sites===2||w.sites===limit)log((i?'Складов в общей сети — ':'Клиник в единой очереди пациентов — ')+w.sites+'.')
 }
}
function resolvePolicy(state,retrain,i=0){
 const w=sector(state,i)
 if(w.policy!=='pending'||(retrain&&state.cash<300))return
 if(retrain)state.cash-=300
 w.policy=retrain?'training':'automation'
 bulletin(state,i,retrain?(i?'Склад переобучает сборщиков. Доверие +8.':'Клиники переобучают хирургов. Доверие +8.'):'Роботы заменяют персонал. Страх +10.')
}
let earthIndex=0
function earthScreen(){
 earthIndex=s.index===1?1:0
 show('Земля',`<section id="earth"><div class="orbitView"><canvas id="planet" width="800" height="760" aria-label="Земля и сети клиник и складов"></canvas>
 <div class="epoch"><b>ЗЕМЛЯ</b><small id="date"></small></div>
 <div class="reach"><small>КООРДИНАЦИЯ</small><b id="scope"></b><small id="threshold"></small><div class="track"><i id="scopeBar"></i></div></div></div>
 <div class="earthInfo"><nav id="sectors"><button id="hospitals">Клиники</button><button id="depots">Склады</button></nav>
 <div class="metrics"><div><span id="siteLabel"></span><b id="sites"></b></div><div><span id="resultLabel"></span><b id="lives"></b></div><div>Потеряно рабочих мест<b id="jobs"></b></div></div>
 <div id="opinion"></div><div id="rate"></div>
 <strong id="linkState"></strong><p id="advice"></p>
 <div id="decision" hidden><strong id="jobLoss"></strong><button id="train">Переобучить · $300 · доверие +8</button><button id="replace">Продолжить замену · страх +10</button></div>
 <div id="dispatch"></div>
 <details><summary>Как работает координация</summary><p>Точки на Земле обозначают регионы, линии — связи между ними. Поворачивайте глобус пальцем в любую сторону. Касание останавливает автовращение до следующего открытия Земли.</p><p>Автономность позволяет роботу работать самостоятельно. Связь исполнителя с узлом сети направляет пациентов или заказы на свободные площадки. Без связи работает одна площадка. После повторного подключения сеть восстановится. На стенде опыт делится между активными навыками. Координацию также развивают склад, энергосеть и группы дронов.</p>
 <p>Каждое удвоение числа площадок добавляет около $2 за успешную операцию или отгрузку. Рост доверия повышает оплату, страх её снижает. Частые ошибки вызывают проверку. Один день проходит за 5 игровых секунд.</p>
 ${scales.map(([xp,label,cap],i)=>'<small>'+xp+' · '+label+' · '+(i>4?'будущий этап':'до '+cap+' площадок')+'</small>').join('')}</details>
 <button id="toLab">← К хирургии</button><small>${$('version').textContent}</small></div></section>`)
 $('hospitals').onclick=()=>{earthIndex=0;updateEarth()}
 $('depots').onclick=()=>{earthIndex=1;updateEarth()}
 for(const id of ['train','replace'])$(id).onclick=()=>{resolvePolicy(s,id==='train',earthIndex);refresh();save();updateEarth()}
 $('toLab').onclick=()=>openTask(earthIndex)
 initPlanet($('planet'))
 updateEarth()
}
function updateEarth(){
 const i=earthIndex,w=sector(s,i),f=simulation.flows[i],{trust,fear}=labStatus(s),{name,limit,next,level}=reach(s)
 const put=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t}
 put('date',worldDate(s.world))
 for(const [k,id] of ['hospitals','depots'].entries()){
  const area=sector(s,k)
  $(id).classList.toggle('current',i===k)
  $(id).setAttribute('aria-pressed',i===k)
  put(id,(k?'Склады':'Клиники')+(area.review||area.policy==='pending'?' •':''))
 }
 put('siteLabel',i?'Склады':'Клиники')
 put('resultLabel',i?'Отгружено заказов':'Спасено жизней')
 put('jobLoss',i?'Сборщики теряют работу':'Хирурги теряют работу')
 put('toLab',i?'← На склад':'← К хирургии')
 put('scope',name)
 put('threshold',next?Math.floor(s.xp[3])+' / '+next[0]+' · далее '+next[1]:'Высший уровень')
 $('scopeBar').style.width=(next?Math.min(100,s.xp[3]*100/next[0]):100)+'%'
 put('sites',(f.coordinated?w.sites:f.running?1:0)+' / '+limit)
 put('lives',w.successes.toLocaleString('ru-RU'))
 put('jobs',Math.floor(w.robotCases/(w.policy==='training'?50:10)))
 put('opinion','Доверие '+trust+'%   ·   Страх '+fear+'%')
 put('rate',(i?'За заказ ':'За операцию ')+cash(f.reward)+'   ·   '+compact(f.income)+'/мин')
 put('linkState',!f.running?'Сеть не запущена':f.coordinated?(i?'Заказы распределяются между складами':'Пациенты распределяются по клиникам'):(i?'Работает один склад':'Работает одна клиника'))
 const route=research[i].ops[f.doctor?2:5][0]+' → '+research[i].ops[7][0]
 put('advice',!f.running?'Соберите сеть в проекте «'+research[i].title+'».':!f.coordinated?'Для координации соедините узлы на поле. '+route:w.review?'Проверка · '+w.recovery+'/10 успешных результатов при точности от 90%.':!s.benches.includes(i)?'Для опыта назначьте проекту стенд в «✦ ИИ».':f.accuracy<80?'Для расширения нужна точность от 80%.':w.sites===limit?(level>=4?'Все площадки подключены.':'Развивайте координацию на стенде, чтобы расширить сеть.'):'До расширения сети · '+Math.floor(w.growth*100/(6+Math.sqrt(w.sites)*2))+'%'+(i&&f.learning?' · прогноз спроса ×2':''))
 $('decision').hidden=w.policy!=='pending'
 $('train').disabled=s.cash<300
 const news=w.events.slice(0,3).map(([date,t])=>'<p><small>'+date+'</small>'+t+'</p>').join('')
 if($('dispatch').innerHTML!==news)$('dispatch').innerHTML=news
}
