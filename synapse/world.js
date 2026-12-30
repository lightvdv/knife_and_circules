// One calendar day per five seconds of active laboratory time.
const scales=[
 [0,'Лаборатория',1],[10,'Больница',3],[50,'Город',12],[200,'Страна',60],
 [500,'Планета',500],[2000,'Солнечная система',500],[5000,'Межзвёздная сеть',500]
]
const traitRoles=['Ищет закономерности и учится на результатах','Помогает людям принимать решения','Самостоятельно выполняет работу','Распределяет работу между людьми и машинами']
function newWorld(){
 return {seconds:0,enabled:false,sites:1,growth:0,lives:0,robotCases:0,reputation:0,review:false,recovery:0,events:[],policy:null}
}
function reach(state){
 const level=scales.filter(([xp])=>state.xp[3]>=xp).length-1
 return {level,name:scales[level][1],limit:scales[level][2],next:scales[level+1]}
}
function worldDate(w){
 return new Date(Date.UTC(2030,0,1+Math.floor(w.seconds/5))).toLocaleDateString('ru-RU',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
}
function bulletin(w,message){
 w.events.unshift([worldDate(w),message])
 w.events.length=Math.min(5,w.events.length)
}
function contract(state){
 const w=state.world
 if(!w.enabled)return surgery.price
 const {trust,fear}=labStatus(state)
 const premium=Math.round(Math.log2(w.sites)*2)
 return Math.max(9,surgery.price+premium+Math.trunc((trust-fear-25)/10)-(w.review?4:0))
}
function worldOutcome(state,f,total,success){
 const w=state.world
 w.lives+=success
 if(f.robot&&!f.doctor)w.robotCases+=success
 if(w.lives===success&&success)bulletin(w,'Первая успешная операция. Врачи следят за результатами ИИ.')
 if(!w.enabled)return
 const failures=total-success
 w.reputation=Math.max(-25,Math.min(25,w.reputation+.2*success-.8*failures))
 if(!w.review&&w.reputation<=-6){
  w.review=true;w.recovery=0
  bulletin(w,'Из-за ошибок клиники остановили подключение. Оплата снижена на $4.')
 }
 if(w.review){
  w.recovery=f.accuracy>=90?w.recovery+success:0
  if(w.recovery<10)return
  w.review=false;w.reputation=0
  bulletin(w,'Проверка пройдена. Клиники снова принимают пациентов.')
 }
 if(!w.policy&&w.robotCases>=50){
  w.policy='pending'
  bulletin(w,'Хирурги просят поддержки после внедрения роботов. Выберите решение.')
 }
 const {trust,fear}=labStatus(state),{limit}=reach(state)
 if(w.sites>=limit||f.accuracy<80)return
 w.growth+=success*Math.max(.2,1+(trust-fear-25)/80)*(f.accuracy/100)
 const cost=6+Math.sqrt(w.sites)*2
 if(w.growth>=cost){
  w.growth-=cost
  w.sites+=Math.min(limit-w.sites,Math.ceil(w.sites/12))
  if(w.sites===2||w.sites===limit)bulletin(w,'Клиник в единой очереди пациентов — '+w.sites+'.')
 }
}
function resolvePolicy(state,retrain){
 const w=state.world
 if(w.policy!=='pending'||(retrain&&state.cash<300))return
 if(retrain)state.cash-=300
 w.policy=retrain?'training':'automation'
 bulletin(w,retrain?'Клиники переобучают хирургов. Доверие +8.':'Роботы заменяют персонал. Страх +10.')
}
function earthScreen(){
 show('Земля',`<section id="earth"><div class="orbitView"><canvas id="planet" width="800" height="760" aria-label="Земля и сеть клиник"></canvas>
 <div class="epoch"><b>ЗЕМЛЯ</b><small id="date"></small></div>
 <div class="reach"><small>КООРДИНАЦИЯ</small><b id="scope"></b><small id="threshold"></small><div class="track"><i id="scopeBar"></i></div></div></div>
 <div class="earthInfo"><div class="metrics"><div>Клиники<b id="sites"></b></div><div>Спасено жизней<b id="lives"></b></div><div>Потеряно рабочих мест<b id="jobs"></b></div></div>
 <div id="opinion"></div><div id="rate"></div>
 <button id="coordinate"></button><p id="advice"></p>
 <div id="decision" hidden><strong>Хирурги теряют работу</strong><button id="train">Переобучить · $300 · доверие +8</button><button id="replace">Продолжить замену · страх +10</button></div>
 <div id="dispatch"></div>
 <details><summary>Как работает координация</summary><p>Точки на Земле обозначают регионы, линии — связи между ними. Проведите пальцем по глобусу, чтобы его повернуть.</p><p>Автономность отвечает за саму операцию. Координация направляет пациентов туда, где свободен врач или робот. На стенде опыт делится между активными навыками. Координацию также развивают склад, энергосеть и группы дронов.</p>
 <p>Каждое удвоение числа клиник добавляет около $2 за операцию. Рост доверия повышает оплату, страх её снижает. Частые ошибки вызывают проверку. Один день проходит за 5 игровых секунд.</p>
 ${scales.map(([xp,label,cap],i)=>'<small>'+xp+' · '+label+' · '+(i>4?'будущий этап':'до '+cap+' клиник')+'</small>').join('')}</details>
 <button id="toLab">← К хирургии</button><small>${$('version').textContent}</small></div></section>`)
 $('coordinate').onclick=()=>{
  s.world.enabled=!s.world.enabled
  refresh();save();updateEarth()
 }
 for(const id of ['train','replace'])$(id).onclick=()=>{resolvePolicy(s,id==='train');refresh();save();updateEarth()}
 $('toLab').onclick=()=>openTask(0)
 initPlanet($('planet'))
 updateEarth()
}
function updateEarth(){
 const w=s.world,f=simulation.flows[0],{trust,fear}=labStatus(s),{name,limit,next,level}=reach(s)
 const put=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t}
 put('date',worldDate(w))
 put('scope',name)
 put('threshold',next?Math.floor(s.xp[3])+' / '+next[0]+' · далее '+next[1]:'Высший уровень')
 $('scopeBar').style.width=(next?Math.min(100,s.xp[3]*100/next[0]):100)+'%'
 put('sites',(w.enabled?w.sites:1)+' / '+limit)
 put('lives',w.lives.toLocaleString('ru-RU'))
 put('jobs',Math.floor(w.robotCases/(w.policy==='training'?50:10)))
 put('opinion','Доверие '+trust+'%   ·   Страх '+fear+'%')
 put('rate','За операцию '+cash(contract(s))+'   ·   Хирургия '+compact(f.income)+'/мин')
 put('coordinate',w.enabled?'✓ Координация включена · Отключить':'Включить координацию клиник')
 $('coordinate').classList.toggle('current',w.enabled)
 $('coordinate').setAttribute('aria-pressed',w.enabled)
 put('advice',!f.running?'Сначала запустите сеть «Удалить опухоль».':!w.enabled?'Сейчас работает одна больница. Объедините клиники, чтобы распределять пациентов и получать надбавку.':w.review?'Проверка · '+w.recovery+'/10 успешных операций при точности от 90%.':!s.benches.includes(0)?'Для опыта назначьте хирургии стенд в «✦ ИИ».':f.accuracy<80?'Для новых клиник нужна точность от 80%.':w.sites===limit?(level>=4?'Все клиники подключены.':'Развивайте координацию на стенде, чтобы расширить сеть.'):'ИИ распределяет пациентов. Успешные операции привлекают новые клиники.')
 $('decision').hidden=w.policy!=='pending'
 $('train').disabled=s.cash<300
 const news=w.events.slice(0,3).map(([date,t])=>'<p><small>'+date+'</small>'+t+'</p>').join('')
 if($('dispatch').innerHTML!==news)$('dispatch').innerHTML=news
}
