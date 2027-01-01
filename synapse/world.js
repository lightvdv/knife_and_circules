// One calendar day per five seconds of active laboratory time.
const scales=[
 [0,'Лаборатория',1],[10,'Группа площадок',3],[50,'Город',12],[200,'Страна',60],
 [500,'Планета',500],[2000,'Солнечная система',500],[5000,'Межзвёздная сеть',500]
]
const traitRoles=['Ищет закономерности и учится на результатах','Помогает людям принимать решения','Самостоятельно выполняет работу','Распределяет работу между людьми и машинами']
function newSector(){
 return {sites:1,growth:0,successes:0,robotCases:0,reputation:0,review:false,recovery:0,policy:null}
}
function newWorld(){
 return {...newSector(),built:[],pin:null,other:Array.from({length:4},newSector),seconds:0,history:[],era:0,stock:newSector()}
}
function allSectors(state){
 return [state.world,state.world.stock,...state.world.other]
}
function sector(state,i){
 return i>1?state.world.other[i-2]:i===1?state.world.stock:state.world
}
function migrateNetworks(state){
 const w=state.world??=newWorld()
 w.built??=[];w.pin??=null
 w.stock??=newSector()
 w.other??=Array.from({length:4},newSector)
 delete state.benches
 w.history??=[]
 w.era??=0
 delete w.events
 delete w.stock.events
 w.successes??=w.lives||0
 delete w.lives
 // Convert the four legacy fork graphs without losing earned skills or upgrades.
 const previous=[[1,0],[1,2],[3,0],[3,2]]
 state.projects.slice(2).forEach((p,k)=>{
  if(p.purchases)return
  const next=newNetwork(),skills=previous[k].filter((_,j)=>['01',j?'14':'12',j?'43':'23'].every(e=>p.edges.includes(e)))
  next.experience=w.other[k].successes
  const op=skills.includes(2)?6:3
  if(skills.length)next.edges=['01','12','2'+op,...(skills.includes(0)?[op+'7']:[]),...(skills.includes(3)?[op+'8']:[])]
  next.levels[1]=p.levels[1];next.levels[2]=p.levels[3]
  previous[k].forEach((id,j)=>{
   const node=[7,3,6,8][id]
   next.levels[node]=p.levels[j?4:2]
   if(node>=6&&node<=7&&(skills.includes(id)||next.levels[node]>1))next.purchases.push(node)
  })
  state.projects[k+2]=next
 })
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
const eras=['Эпоха экспериментов','Эпоха внедрения','Эпоха автоматизации','Эпоха зависимости','Эпоха выбора','Сингулярность']
const eraStories=[
 'В лаборатории зажёгся первый огонь ИИ.',
 'Люди доверили ИИ повседневную работу за пределами лаборатории.',
 'Машины начали выполнять целые смены без участия человека.',
 'Сбой ИИ теперь способен остановить повседневную жизнь целых регионов.',
 'Общество решает, сколько власти оставить машинам.',
 'ИИ совершенствует себя быстрее, чем люди успевают понять его открытия.'
]
const places=[
 ['Берлин',13,52],['Париж',2,49],['Варшава',21,52],['Рим',12,42],['Мадрид',-3,40],['Стамбул',29,41],['Каир',31,30],['Найроби',37,-1],['Дели',77,28],['Сингапур',103,1],['Токио',139,36],['Сидней',151,-34],['Кейптаун',18,-34],['Сан-Паулу',-47,-23],['Нью-Йорк',-74,41],['Мехико',-99,19],['Лос-Анджелес',-118,34],['Сантьяго',-70,-33],['Торонто',-79,44],['Шанхай',121,31]
]
const beforeAI={population:8300000000,life:73,jobs:5,welfare:50,trust:30,fear:5,dependence:0}
function society(state){
 const a=state.world,b=a.stock,{trust,fear}=labStatus(state)
 const impact=socialImpact(state)
 const care=1-Math.exp(-a.successes/650),supply=1-Math.exp(-b.successes/650)
 const lost=w=>(1-Math.exp(-w.robotCases/600))*(w.policy==='training'?.2:1)
 const [therapy,software,grid,drones]=a.other
 const benefit=a.other.map(w=>1-Math.exp(-w.successes/650))
 const jobs=5+impact.jobs+lost(a)*6+lost(b)*18+lost(software)*4+lost(drones)*6
 const life=73+impact.life+care*6+supply*1.5+benefit[0]*2+benefit[3]-(a.review?.4:0)
 const welfare=Math.max(0,Math.min(100,Math.round(50+impact.welfare+care*15+supply*12+benefit[0]*8+benefit[1]*5+benefit[2]*8+benefit[3]*3-(jobs-5)*1.6+(trust-30)*.18-(fear-5)*.22-(b.review?5:0))))
 const exposure=allSectors(state).reduce((sum,w)=>sum+(w.sites-1)*6+w.successes*.12+w.robotCases*.45,0)
 const dependence=Math.min(100,Math.round(impact.dependence+100*(1-Math.exp(-exposure/800))))
 const population=beforeAI.population+Math.floor(a.seconds/5)*135000+a.successes+Math.floor(b.successes/10)
 return {population,life,jobs,welfare,trust,fear,dependence}
}
function bulletin(state,i,message,city=i,era=null){
 const w=state.world
 w.history.unshift({day:worldDate(w),message,city,era})
 w.history.length=Math.min(60,w.history.length)
 w.unread=true
}
function advanceEra(state){
 const w=state.world,{dependence,trust,fear}=society(state)
 const areas=allSectors(state)
 const ready=[true,areas.some(a=>a.sites>1)||areas.reduce((v,a)=>v+a.successes,0)>=50,areas.reduce((v,a)=>v+a.robotCases,0)>=50,dependence>=40,dependence>=65,dependence>=90&&state.xp[0]>=skillGoal]
 const next=w.era+1
 if(!ready[next])return
 w.era=next
 const story=next===4?(trust>=fear?'Города голосуют за совместное управление людей и ИИ.':'Люди требуют вернуть контроль над жизненно важными службами.'):eraStories[next]
 bulletin(state,0,story,null,next)
}
function contract(state,i,coordinated){
 const base=research[i].price

 const area=sector(state,i),{trust,fear}=labStatus(state)
 const premium=Math.round(Math.log2(area.sites)*(coordinated?2:1))
 const demand=Math.min(6,Math.floor((society(state).jobs-5)/3))
 return Math.max(9,base+premium-demand+Math.trunc((trust-fear-25)/10)-(area.review?4:0))
}
const impactStories=[
 ['Городская служба поддержки приняла первый звонок с помощью ИИ.','Вечером жители реже ждут свободного консультанта.'],
 ['Инженеры впервые выпустили обновление, проверенное ИИ.','Команда разработчиков сократила время устранения сбоев.'],
 ['Диспетчеры с помощью ИИ предотвратили перегрузку подстанции.','Жители реже остаются без света в часы пик.'],
 ['Дрон нашёл короткий путь для доставки лекарств.','Дроны начали доставлять лекарства в удалённые посёлки.']
]
function worldOutcome(state,f,total,success,i=0){
 const w=sector(state,i),log=(t,city=i)=>bulletin(state,i,t,city)
 w.successes+=success
 if(i>=2){
  const city=i+2
  if(f.skills.includes(2))w.robotCases+=success/f.skills.length
  if(success&&w.successes===success)log(impactStories[i-2][0],city)
  if(w.successes>=100&&w.successes-success<100)log(impactStories[i-2][1],city)
 }else{
  if(f.robot&&!f.doctor)w.robotCases+=success
  if(w.successes===success&&success)log(i?'Сборщики впервые отправили покупателю посылку, которую проверил ИИ.':'Первый пациент после операции с участием ИИ вернулся домой.')
  if(!w.policy&&w.robotCases>=50){
   w.policy='pending'
   log(i?'Погрузчики вытесняют сотрудников. Сборщики просят о переобучении.':'Хирурги просят поддержки после внедрения роботов.')
  }
  if(w.successes>=100&&w.successes-success<100)log(i?'Сотый заказ доставлен. Магазины впервые сократили сроки доставки.':'Сотый пациент выписан. Врачи отмечают, что очередь на операции стала короче.')
  if(w.successes>=1000&&w.successes-success<1000)log(i?'Магазины переходят на ежедневные поставки. На полках реже заканчиваются продукты.':'Тысяча пациентов прошла лечение с ИИ. Больницы открывают бесплатные консультации.')
 }
 w.reputation=Math.max(-25,Math.min(25,w.reputation+.2*success-.8*(total-success)))
 // A pilot that hasn't expanded yet cannot be suspended for poor deployment.
 if(w.sites===1&&!w.review)w.reputation=Math.max(0,w.reputation)
 if(!w.review&&w.reputation<=-6){
  w.review=true;w.recovery=0
  if(i>=2)log('Проект «'+research[i].title+'» приостановил расширение после жалоб жителей.',i+2)
  else log(i?'Магазины возвращают ошибочные заказы.':'Хирурги приостановили внедрение ИИ после серии ошибок.')
 }
 if(w.review){
  w.recovery=f.accuracy>=90?w.recovery+success:0
  if(w.recovery<10)return
  w.review=false;w.reputation=0
  if(i>=2)log('Независимая проверка подтвердила надёжность проекта «'+research[i].title+'».',i+2)
  else log(i?'Проверка пройдена. Магазины возобновили контракты.':'Проверка пройдена. Клиники снова принимают пациентов.')
 }
 const {trust,fear}=labStatus(state)
 const limit=Math.max(reach(state).limit,Math.min(500,3+Math.floor(w.successes/100)))
 if(w.sites>=limit||f.accuracy<80)return
 w.growth+=success*Math.max(.2,1+(trust-fear-25)/80)*(f.accuracy/100)*(i===1&&f.learning?2:1)*(f.coordinated?1:.5)
 const cost=6+Math.sqrt(w.sites)*2
 if(w.growth>=cost){
  w.growth-=cost
  w.sites+=Math.min(limit-w.sites,Math.ceil(w.sites/12))
  if(i>=2){
   if(w.sites===2||w.sites===12||w.sites===60||w.sites===500)log('Проект «'+research[i].title+'» стал доступен жителям города.',(i+2+Math.floor(Math.log2(w.sites)))%places.length)
   return
  }
  const milestones={
   2:['Пациентов из переполненных больниц начали направлять в свободные операционные.','Соседний склад принял часть заказов. Покупатели получили посылки на день раньше.'],
   3:['Сельские врачи получили доступ к консультациям городских хирургов.','Дежурные бригады больше не задерживаются на работе перед праздниками.'],
   12:['Врачи из разных городов договорились о единой очереди на операции.','Магазины делятся запасами во время перебоев с поставками.'],
   60:['Малые города получили доступ к операциям, ради которых раньше приходилось лететь в столицу.','Единая служба доставки добралась до отдалённых посёлков.'],
   500:['Международная служба помощи находит хирурга в любой часовой зоне.','Торговые сети разных континентов перешли на единое планирование поставок.']
  }
  if(milestones[w.sites])log(milestones[w.sites][i],Math.min(places.length-1,2*(w.sites-1)+i))
 }
}
function resolvePolicy(state,retrain,i=0){
 const w=sector(state,i)
 if(w.policy!=='pending'||(retrain&&state.cash<300))return
 if(retrain)state.cash-=300
 w.policy=retrain?'training':'automation'
 bulletin(state,i,retrain?(i?'Сборщики учатся обслуживать погрузчики. Большинство сохранят работу.':'Хирурги освоят управление роботами и останутся в операционных.'):(i?'Склад переходит на полностью роботизированные смены. Сборщики ищут работу.':'Клиники сокращают медицинский персонал после внедрения роботов.'))
}
const indicators=[
 ['population','Население'],['welfare','Благополучие'],['trust','Доверие'],['fear','Страх'],['dependence','Зависимость от ИИ'],['life','Продолжительность жизни'],['jobs','Безработица']
]
function displayStat(key,x,full=false){
 if(key==='population')return full?x.toLocaleString('ru-RU'):(x/1e9).toFixed(3).replace('.',',')+' млрд'
 if(key==='life')return x.toFixed(1).replace('.',',')+' г.'
 return (key==='jobs'?x.toFixed(1).replace('.',','):x)+'%'
}
function earthScreen(){
 const metric=([id,name])=>'<div><span>'+name+'</span><b id="m'+id+'"></b></div>'
 show('Земля',`<section id="earth">
 <div class="orbitView">
 <canvas id="planet" width="800" height="800" aria-label="Земля. Поверните пальцем"></canvas>
 <div class="epoch"><small id="date"></small><b id="epochName"></b></div>
 <div class="lights"><span>Города</span><span>ИИ</span><span id="conflict" hidden>Протесты</span></div>
 <div id="eraBanner" hidden></div></div>
 <div class="earthInfo"><button id="earthProjects">Трансформация мира · ${transformation(s).total}% ›</button>
 <div class="headline">${indicators.slice(0,2).map(metric).join('')}</div>
 <div class="moods">${indicators.slice(2,5).map(metric).join('')}</div>
 <button id="compare" aria-controls="comparison" aria-expanded="false">Мир до и после ИИ <span>⌄</span></button>
 <div id="comparison" hidden><div class="columns"><span></span><span>До ИИ</span><span>Сейчас</span></div>
 ${indicators.map(([key,name])=>'<div class="columns"><span>'+name+'</span><span>'+displayStat(key,beforeAI[key],true)+'</span><b id="value'+key+'"></b></div>').join('')}
 <p>Лечение и доступность товаров улучшают жизнь. Замена людей роботами повышает безработицу и сокращает спрос. Переобучение смягчает этот эффект.</p>
 <p>Зависимость растёт по мере того, как люди передают ИИ всё больше задач. Все значения относятся к игровой модели.</p></div>
 <div class="pressTitle">Хроника мира</div><div id="dispatch"></div>
 <small>${$('version').textContent}</small></div></section>`)
 let swiped=false
 const expand=on=>{
  $('comparison').hidden=!on
  $('compare').setAttribute('aria-expanded',on)
  $('compare').querySelector('span').textContent=on?'⌃':'⌄'
  if(on)$('compare').scrollIntoView({block:'start',behavior:'smooth'})
  else dialog.scrollTo({top:0,behavior:'smooth'})
 }
 $('compare').onclick=e=>{if(!swiped||!e.detail)expand($('comparison').hidden)}
 const panel=$('compare')
 let start
 panel.onpointerdown=e=>{swiped=false;start=e.clientY;panel.setPointerCapture(e.pointerId)}
 panel.onpointerup=e=>{if(Math.abs(start-e.clientY)>24){
  expand(e.clientY<start)
  swiped=true
 }}
 $('earthProjects').onclick=()=>projectTree()
 initPlanet($('planet'))
 updateEarth()
}
function updateEarth(){
 const w=s.world,data=society(s),root=$('earth')
 const put=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t}
 put('date','ЗЕМЛЯ   /   '+worldDate(w))
 put('epochName',w.ending?destinies[w.ending][0]:eras[w.era])
 $('conflict').hidden=data.fear<=data.trust
 for(const [key] of indicators){
  if($('m'+key))put('m'+key,displayStat(key,data[key]))
  put('value'+key,displayStat(key,data[key],true))
 }
 w.unread=false
 if(w.era>(w.seenEra||0)){
  w.seenEra=w.era
  const banner=$('eraBanner')
  const entry=w.history.find(e=>e.era===w.era)
  banner.textContent=eras[w.era]
  const line=document.createElement('small');line.textContent=entry?.message||eraStories[w.era];banner.append(line)
  banner.hidden=false
  banner.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,offset:.25},{opacity:1,offset:.7},{opacity:0}],4300).onfinish=()=>banner.hidden=true
 }
 const latest=w.history[0]
 if(root.lastStory===latest&&$('dispatch').childElementCount)return
 root.lastStory=latest
 const stories=[...w.history,{day:'1 янв. 2030 г.',city:0,message:eraStories[0]}]
 $('dispatch').replaceChildren(...stories.map(({day,message,city,era})=>{
  const article=document.createElement(city==null?'div':'button')
  article.className='article'+(era?' milestone':'')
  if(city!=null)article.setAttribute('title','Показать на Земле')
  const meta=document.createElement('small')
  meta.textContent=(city==null?eras[era]:places[city][0])+'  ·  '+day
  article.append(meta,message)
  if(city!=null)article.onclick=()=>{
   $('planet').focusCity(city)
   dialog.scrollTo({top:0,behavior:'smooth'})
   if($('dispatch').querySelector('.chosen'))$('dispatch').querySelector('.chosen').classList.remove('chosen')
   article.classList.add('chosen')
  }
  return article
 }))
}
function updateDecisions(){
 const box=$('staff')
 const status=[s.world,s.world.stock].map(w=>w.policy==='pending'?'1':'0').join('')
 if(box.dataset.status!==status){
  box.dataset.status=status
  box.innerHTML=[0,1].map(i=>status[i]==='1'?'<div class="decision"><strong>'+(i?'Сборщики':'Хирурги')+' теряют работу</strong><button data-train="'+i+'">Переобучить · $300 · доверие +8</button><button data-replace="'+i+'">Продолжить замену · страх +10</button></div>':'').join('')
  for(const button of box.querySelectorAll('button'))button.onclick=()=>{
   resolvePolicy(s,button.hasAttribute('data-train'),Number(button.dataset.train??button.dataset.replace))
   refresh();save()
  }
 }
 for(const button of box.querySelectorAll('[data-train]'))button.disabled=s.cash<300
 const stage=reach(s)
 $('scope').textContent=stage.name+(stage.next?' · '+experienceText(s.xp[3])+' / '+stage.next[0]+' до уровня «'+stage.next[1]+'»':'')
}
