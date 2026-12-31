// Stage two shares the editor but has its own portfolio and research ledger.
const pcKey='synapse.v0.10.0',campaignKey='synapse.campaign.lab'
const params=typeof location==='undefined'?null:new URLSearchParams(location.search)
const devLab=params?.get('lab')==='1'
function campaignTransfer(){
 if(devLab||params?.get('pc')==='1')return
 try{return JSON.parse(localStorage.getItem(pcKey))?.departure}catch{}
}
const departure=campaignTransfer(),lab=devLab||!!departure
const skillGoal=500,forecastMinutes=30
const traitIcons=['M12 2v20M12 5C7 0 3 6 5 9C0 11 3 18 6 18Q8 23 12 19M12 5C17 0 21 6 19 9C24 11 21 18 18 18Q16 23 12 19M5 9l3 2m11-2-3 2','M3 19v-2q0-5 5-5t5 5v2M5 7a3 3 0 1 0 6 0a3 3 0 1 0-6 0M15 6a3 3 0 1 1 0 5m0 2q6-1 6 5v1','M4 7h16v13H4zM12 7V3h3M8 11v3m8-3v3m-7 3h6','M10 5a2 2 0 1 0 4 0a2 2 0 1 0-4 0M3 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0M17 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0M11 7L6 16m1 2h10m1-2L13 7']
const traits=[
 ['Интеллект','#ee85ff','ИИ предложил новый алгоритм обучения.'],
 ['Взаимодействие','#62f477','Врачи и инженеры пригласили ИИ в свои команды.'],
 ['Автономность','#ffab41','Самостоятельные решения ИИ вызвали общественные споры.'],
 ['Координация','#45caff','ИИ доверили координацию городской инфраструктуры.']
]
function nodeSkill(task,i){
 if(task.costs)return ({3:1,6:2,7:0,8:3})[i]
}
const otherProjects=[
 ['Психолог','Голос клиента',15,20,
  ['Интонация','Эмоция','Совет психологу','Контекст','Паузы в речи','Бот поддержки','Разбор ответа','Сеть помощи'],
  [1,8,10,9,1,3,7,5],['лучше понять причину тревоги','распознать сомнение по паузам','помочь клиенту без ожидания','учиться на отзывах клиентов','направлять звонки свободным специалистам'],
  'Бот принял тревогу за спокойствие'],
 ['Разработка ПО','Исходный код',22,35,
  ['Поиск сбоя','Причина сбоя','Отчёт инженеру','План правки','Автотест','Автоправка','Разбор ошибок','Сеть сборки'],
  [6,8,10,9,2,3,7,5],['правка затронула только нужный модуль','проверить исправление до выпуска','исправлять код без инженера','учиться на неудачных сборках','делить сборки между серверами'],
  'Исправление вызвало новый сбой'],
 ['Энергосеть','Показания сети',24,45,
  ['Замер тока','Поиск пика','Диспетчер','План нагрузки','Датчик нагрева','Авторегулятор','Прогноз пиков','Подстанции'],
  [1,7,10,9,6,3,7,5],['нагрузка оставалась в пределах нормы','обнаружить перегрев кабеля','переключать питание автоматически','учиться на суточных пиках','делить нагрузку между подстанциями'],
  'Подстанция не выдержала пик'],
 ['Робототехника','Камера дрона',25,50,
  ['Обзор пути','Препятствия','Совет пилоту','Маршрут','Датчик ветра','Автопилот','Разбор полёта','Рой дронов'],
  [6,8,10,3,1,3,7,5],['дрон облетел препятствия','учесть порывы ветра','летать без пилота','учиться на прошлых полётах','распределять доставки между дронами'],
  'Дрон отклонился от курса']
].map(([title,source,price,power,labels,icons,effects,failure],index)=>{
 const [a,b,h,plan,check,bot,learn,net]=labels
 const roles=['Источник подключится автоматически.', 'Передайте результат в «'+b+'».',
  'Дальше — «'+plan+'» или сразу «'+h+'».',
  'Решение принимает человек. Подключите «'+net+'» для координации.',
  'Чтобы '+effects[0]+', соедините «'+b+'» с этим узлом, затем с исполнителем.',
  'Помогает '+effects[1]+'. Подключите к «'+h+'» или «'+bot+'».',
  'Позволяет '+effects[2]+'. Подключите «'+b+'» или «'+plan+'».',
  'Позволяет '+effects[3]+'. Подключите к исполнителю.',
  'Позволяет '+effects[4]+'. Подключите к исполнителю.']
 return {title,source,price,power,failure,roles,need:0,ops:labels.map((name,i)=>[name,icons[i]]),
  costs:[0,0,0,0,200+index*50,400+index*100,1000+index*200,1500+index*300,0],
  details:{4:roles[4]+' До +10 п. п. точности.',5:roles[5]+' До +6 п. п. точности.',
   6:roles[6]+' Быстрее человека, но точность ниже на 3 п. п.',7:roles[7]+' Ускоряет сеть на 25%.'},
  auto:[...surgery.auto],good:[...surgery.good]}
})
const research=[surgery,warehouse,...otherProjects]
surgery.power=40;warehouse.power=30
research.forEach((task,i)=>task.need=[0,12,55,135,265,450][i])
// The source feeds the first operation when a branch is drawn by hand.
function labWire(task,edges,a,b){return networkWire(edges,a,b)}
function setLabEdges(state,edges){
 const index=state.index,p=state.projects[index],task=research[index]
 if(task.costs&&missingNodes(p,edges).length)return
 if(sameWires(p.edges,edges))return
 // Work in progress and the last result belong to this wiring only.
 Object.assign(p,blank(),{edges,levels:p.levels})
}
function labFlow(task,project,edges){return networkFlow(project,edges,task)}
function trainingShare(f){
 return f.running?1/f.skills.length:0
}
function experienceText(xp){
 return (Math.round(xp*100)/100).toLocaleString('ru-RU',{maximumFractionDigits:2})
}
function trainingRates(flows){
 const rates=[0,0,0,0]
 flows.forEach((f,i)=>{
  const share=trainingShare(f)
  if(share)for(const id of f.skills)rates[id]+=share*f.speed*f.accuracy/100
 })
 return rates
}
function trainingLabel(f){
 if(!f.running)return ''
 const amount=['','1','½','⅓','¼'][f.skills.length]
 return f.skills.map(id=>'<span style="color:'+traits[id][1]+'">'+traits[id][0]+' +'+amount+'</span>').join(' ')
}
function researchHits(state,index,f,hits){
 const share=trainingShare(f)
 if(!hits||!share)return
 state.projects[index].experience+=hits
 for(const id of f.skills){
  const before=state.xp[id],after=Math.round((before+hits*share)*12)/12
  state.xp[id]=after
  if(before<skillGoal&&after>=skillGoal)state.news.unshift(id)
 }
}
function labStatus(state){
 const [mind,people,auto,control]=state.xp.map(value=>value*20/skillGoal)
 const areas=allSectors(state)
 const impact=socialImpact(state)
 const trust=Math.min(100,Math.max(0,Math.round(30+impact.trust+people*.65+mind*.18+areas.reduce((sum,w)=>sum+w.reputation+(w.policy==='training'?8:0),0))))
 const fear=Math.min(100,Math.round(5+impact.fear+auto*.55+control*.25+areas.filter(w=>w.policy==='automation').length*10))
 return {trust,fear,path:specialization(state.xp)}
}
function ranked(values){
 return [0,1,2,3].sort((a,b)=>values[b]-values[a])
}
function specialization(xp){
 const paths=['Исследователь','Партнёр','Независимый ИИ','Координатор']
 const order=ranked(xp)
 const pair=order.slice(0,2).sort().join('')
 const future={'01':'Симбиоз','02':'Самостоятельная эволюция','03':'Глобальный сверхразум','12':'Роботы-помощники','13':'Общество благополучия','23':'Цивилизация машин'}
 return !xp[order[0]]?'Нет опыта':xp[order[1]]>=skillGoal?future[pair]:paths[order[0]]
}
function forecast(xp,flows){
 const rates=trainingRates(flows)
 const projected=xp.map((v,i)=>v+forecastMinutes*rates[i])
 const order=ranked(projected)
 const leaders=order.slice(0,projected[order[1]]>=skillGoal?2:1)
 const influence=flows.map(f=>f.running?trainingShare(f)*f.speed*f.accuracy/100*f.skills.filter(id=>leaders.includes(id)).length:0)
 // If accumulated experience dominates, show the strongest current contributor.
 const scores=Math.max(...influence)>0?influence:flows.map(f=>f.speed*f.accuracy/100)
 const driver=Math.max(...scores)>0?scores.indexOf(Math.max(...scores)):-1
 return {rates,driver,path:specialization(projected),leaders}
}
function ring(values){
 const sum=values.reduce((a,b)=>a+b,0)
 if(!sum)return '#304260'
 let offset=0
 return 'conic-gradient('+values.map((v,i)=>{
  const start=offset
  offset+=v*100/sum
  return traits[i][1]+' '+start+'% '+offset+'%'
 }).join(',')+')'
}
function skillsText(f){
 return f.skills.map(i=>traits[i][0]).join(' + ')
}

function initLab(){
 document.body.classList.add('lab')
 $('rail').insertAdjacentHTML('beforeend','<button id="earthBtn" aria-label="Земля · хроника мира"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="5" ry="10"/><path d="M2 12h20M4 6.5q8 3 16 0M4 17.5q8-3 16 0"/></svg></button>')
 $('earthBtn').onclick=earthScreen
 $('earthBtn').insertAdjacentHTML('beforebegin','<button id="treeBtn" aria-label="Глобальные проекты"><svg viewBox="0 0 24 24"><path d="M5 16v-4h14v4M12 12V8M9 2h6v6H9zM2 16h6v6H2zM16 16h6v6h-6z"/></svg><span id="worldPct"></span></button>')
 $('treeBtn').onclick=()=>projectTree()
 $('board').insertAdjacentHTML('beforeend','<button id="pinned" hidden></button>')
 $('pinned').onclick=()=>projectTree(s.world.pin)
 $('heading').insertAdjacentHTML('afterbegin','<small id="labStage">Лаборатория · II</small>')
 $('pcBtn').innerHTML='<span>ИИ</span>'
 $('pcBtn').setAttribute('aria-label','Развитие ИИ')
 $('pcBtn').onclick=profile
 $('pcBtn').insertAdjacentHTML('beforebegin','<button id="hardware" aria-label="Улучшить лабораторию" title="Улучшить лабораторию"><svg viewBox="0 0 24 24"><path d="M8 3h8M10 3v7L4 20q-.5 1 1 1h14q1.5 0 1-1l-6-10V3M8 14h8M18 7h5m-2.5-2.5v5"/></svg></button>')
 $('hardware').onclick=()=>shop()
 $('tip').outerHTML='<div id="feedback"><div id="tip"></div><button id="gain" aria-label="Опыт за успешное выполнение. Посмотреть проекты"></button></div>'
 $('gain').onclick=()=>drawer(true)
 $('drawer').querySelector('strong').id='projectsLabel'
 $('auto').innerHTML='Выбрать путь<small>Собрать сеть</small>'
 $('auto').onclick=pickPath
 $('drawer').querySelector('strong').textContent='Проекты'
 $('drawer').querySelector('p').textContent='Каждый успех даёт 1 очко опыта. Оно делится поровну между навыками проекта. При перегрузке все сети замедляются. Мощность можно увеличить в лаборатории.'
}
function sameWires(a,b){
 return a.length===b.length&&a.every(e=>b.includes(e))
}
function updatePathStatus(){
 const status=$('pathStatus')
 if(!dialog.open||!status)return
 if(!flow.running)status.textContent='Выберите схему для запуска проекта.'
 else status.textContent='Опыт за успех · '+skillsText(flow)+' · '+['','+1','по ½','по ⅓','по ¼'][flow.skills.length]
}
function pickPath(){networkPicker()}
function labHint(){
 const area=sector(s,s.index)
 if(flow.running&&area.review)return 'Проверка · '+area.recovery+'/10 успешных результатов при точности от 90%.'
 if(task.warehouse)return warehouseHint()
 if(!task.failure)return surgeryHint()
 if(!flow.diagnosed)return 'Соедините «'+names(1)+'» и «'+names(2)+'».'
 if(!flow.running)return 'От «'+names(flow.plan?4:2)+'» к «'+names(3)+'».'
 return flow.accuracy+'% · '+Math.round(flow.speed)+'/мин'+(!flow.coordinated?' · Подключите «'+names(8)+'» для роста':'')
}
function updateProfile(){
 updateDecisions()
 const {path,trust,fear}=labStatus(s)
 const {rates,driver,path:predicted,leaders}=forecast(s.xp,simulation.flows)
 const total=rates.reduce((a,b)=>a+b,0)
 const sum=s.xp.reduce((a,b)=>a+b,0)
 $('pastRing').style.background=ring(s.xp)
 $('rateRing').style.background=ring(rates)
 $('future').textContent=path
 $('xpTotal').textContent=experienceText(sum)
 $('horizon').textContent=driver<0?'Кем я становлюсь':'Через '+forecastMinutes+' игровых минут при текущем темпе'
 $('prediction').style.color=driver<0?'#edf5ff':leaders.length>1?'#fff':traits[leaders[0]][1]
 $('rateTotal').textContent=total?'+'+experienceText(total):'Пауза'
 $('prediction').textContent=driver<0?'Запустите проект для прогноза':predicted
 const skills=driver<0?'':leaders.map(i=>'<b style="color:'+traits[i][1]+'">'+traits[i][0]+'</b>').join(' + ')
 if($('leaders').dataset.skills!==skills){
  $('leaders').innerHTML=skills
  $('leaders').dataset.skills=skills
 }
 $('driver').textContent=driver<0?'Соедините нейроны, чтобы начать обучение.':'Главный вклад · '+research[driver].title
 $('society').textContent='Доверие '+trust+'% · Страх '+fear+'%'
 const pct=(x,n)=>n?Math.round(100*x/n)+'%':'—'
 traits.forEach(([name],i)=>{
  const xp=s.xp[i]
  $('xp'+i).textContent=experienceText(xp)+' · '+pct(xp,sum)
  $('paceXP'+i).textContent='+'+experienceText(rates[i])+' · '+pct(rates[i],total)
  $('xpBar'+i).style.width=Math.min(100,100*xp/skillGoal)+'%'
 })
 $('news').textContent='При '+skillGoal+' очках навык даёт +15% к скорости. Для нескольких навыков бонусы усредняются.'
}
function profile(){
 show('Эволюция ИИ',`<section id="profile"><small id="society"></small>
 <div id="outlook">
 <div class="now">Сейчас · <b id="future"></b></div>
 <small id="horizon"></small><strong id="prediction"></strong><div id="leaders"></div><small id="driver"></small></div>
 <div class="donuts">
 <div>Накопленный опыт<div id="pastRing" class="donut"><strong id="xpTotal"></strong></div></div>
 <div>Прирост за минуту<div id="rateRing" class="donut"><strong id="rateTotal"></strong></div></div>
 </div>
 <div id="staff"></div><div class="xpRow"><span>Навык</span><span>Опыт</span><span>За минуту</span></div>
 ${traits.map(([name,color],i)=>`<div class="skill" style="color:${color}"><div class="xpRow"><b>${name}</b><span id="xp${i}"></span><span id="paceXP${i}"></span></div><span class="track"><i id="xpBar${i}"></i></span><small>${traitRoles[i]}</small></div>`).join('')}
 <small id="scope"></small><p id="news"></p></section>`)
 updateProfile()
}
