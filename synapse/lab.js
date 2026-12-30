// Stage two shares the editor but has its own portfolio and research ledger.
const lab=typeof location!=='undefined'&&new URLSearchParams(location.search).get('lab')==='1'
const skillGoal=500
const traitIcons=['M12 2v20M12 5C7 0 3 6 5 9C0 11 3 18 6 18Q8 23 12 19M12 5C17 0 21 6 19 9C24 11 21 18 18 18Q16 23 12 19M5 9l3 2m11-2-3 2','M3 19v-2q0-5 5-5t5 5v2M5 7a3 3 0 1 0 6 0a3 3 0 1 0-6 0M15 6a3 3 0 1 1 0 5m0 2q6-1 6 5v1','M4 7h16v13H4zM12 7V3h3M8 11v3m8-3v3m-7 3h6','M10 5a2 2 0 1 0 4 0a2 2 0 1 0-4 0M3 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0M17 18a2 2 0 1 0 4 0a2 2 0 1 0-4 0M11 7L6 16m1 2h10m1-2L13 7']
const traits=[
 ['Интеллект','#c8a0ff','ИИ предложил новый алгоритм обучения.'],
 ['Взаимодействие','#62edcb','Врачи и инженеры пригласили ИИ в свои команды.'],
 ['Автономность','#ffb779','Самостоятельные решения ИИ вызвали общественные споры.'],
 ['Координация','#7ec7ff','ИИ доверили координацию городской инфраструктуры.']
]
const otherProjects=[
 ['Психолог','Голос клиента','Узнать эмоцию','Поддержать','Изучить реакцию','Оценить ответ',1,0,15],
 ['Разработка ПО','Исходный код','Найти ошибку','Объяснить сбой','Исправить код','Запустить тест',1,2,22],
 ['Энергосеть','Показания сети','Найти пик','Делить нагрузку','Изучить пики','Сверить баланс',3,0,24],
 ['Робототехника','Камера дрона','Найти путь','Собрать рой','Лететь самому','Проверить цель',3,2,25]
].map(([title,source,start,a,b,end,x,y,price])=>({
 title,source,price,need:0,paths:[x,y],
 ops:[[start,6],[a,[7,8,3,5][x]],[end,2],[b,[7,8,3,5][y]]],
 good:['01','12','23','14','43'],auto:['01','12','23'],
 hint:'От «'+start+'» к «'+a+'» или «'+b+'».'
}))
const research=[surgery,warehouse,...otherProjects]
// The source feeds the first operation when a branch is drawn by hand.
function labWire(task,edges,a,b){
 if(task.costs)return networkWire(edges,a,b)
 if(task.good.includes(''+b+a))[a,b]=[b,a]
 if(a===1&&(b===2||b===4))edges=withWire(edges,0,1)
 return withWire(edges,a,b)
}
function setLabEdges(state,edges){
 const index=state.index,p=state.projects[index],task=research[index]
 if(task.costs&&missingNodes(p,edges).length)return
 if(sameWires(p.edges,edges))return
 const wasRunning=labFlow(task,p,p.edges).running
 const running=labFlow(task,p,edges).running
 // Work in progress and the last result belong to this wiring only.
 Object.assign(p,blank(),{edges,levels:p.levels})
 if(!running)state.benches=state.benches.filter(i=>i!==index)
 else if(!wasRunning&&state.benches.length<3&&!state.benches.includes(index))state.benches.push(index)
}
function labFlow(task,project,edges){
 if(task.costs)return networkFlow(project,edges,task)
 const active=new Set([0])
 for(let i=0;i<4;i++)for(const e of edges)if(active.has(+e[0]))active.add(+e[1])
 const valid=edges.filter(e=>task.good.includes(e)&&active.has(+e[0]))
 const branches=[2,4].filter(i=>['01','1'+i,i+'3'].every(e=>valid.includes(e)))
 const running=branches.length>0
 const skills=branches.map(i=>task.paths[i===2?0:1])
 const excess=edges.length-(running?1+2*branches.length:valid.length)
 const levels=[1,3,...branches].reduce((sum,i)=>sum+project.levels[i]-1,0)
 const accuracy=running?Math.max(30,(branches.length===2?99:92)-excess*6):0
 const speed=running?(30+levels*4)*(branches.length===2?.8:1)*.94**excess:0
 return {active,valid,running,skills,accuracy,speed,income:Math.round(speed*accuracy*task.price/100)}
}
function trainingShare(state,index,f){
 return f.running&&state.benches.includes(index)?1/f.skills.length:0
}
function experienceText(xp){
 return (Math.round(xp*100)/100).toLocaleString('ru-RU',{maximumFractionDigits:2})
}
function trainingRates(state,flows){
 const rates=[0,0,0,0]
 flows.forEach((f,i)=>{
  const share=trainingShare(state,i,f)
  if(share)for(const id of f.skills)rates[id]+=share*f.speed*f.accuracy/100
 })
 return rates
}
function toggleTraining(state,i){
 if(state.benches.includes(i))state.benches=state.benches.filter(id=>id!==i)
 else if(state.benches.length<3&&evaluate(research[i],state.projects[i]).running)state.benches.push(i)
}
function trainingLabel(state,index,f){
 if(!f.running)return ''
 if(!trainingShare(state,index,f))return 'Только доход · Обучение выключено'
 const amount=['','1','½','⅓','¼'][f.skills.length]
 return f.skills.map(id=>'<span style="color:'+traits[id][1]+'">'+traits[id][0]+' +'+amount+'</span>').join(' ')
}
function researchHits(state,index,f,hits){
 const share=trainingShare(state,index,f)
 if(!hits||!share)return
 if(index<2)state.projects[index].experience+=hits
 for(const id of f.skills){
  const before=state.xp[id],after=Math.round((before+hits*share)*12)/12
  state.xp[id]=after
  if(before<skillGoal&&after>=skillGoal)state.news.unshift(id)
 }
}
function labStatus(state){
 const [mind,people,auto,control]=state.xp.map(value=>value*20/skillGoal)
 const areas=[state.world,state.world.stock]
 const trust=Math.min(100,Math.max(0,Math.round(30+people*.65+mind*.18+areas.reduce((sum,w)=>sum+w.reputation+(w.policy==='training'?8:0),0))))
 const fear=Math.min(100,Math.round(5+auto*.55+control*.25+areas.filter(w=>w.policy==='automation').length*10))
 const paths=['Исследователь','Партнёр','Независимый ИИ','Координатор']
 const order=[0,1,2,3].sort((a,b)=>state.xp[b]-state.xp[a])
 const pair=order.slice(0,2).sort().join('')
 const future={'01':'Симбиоз','02':'Самостоятельная эволюция','03':'Глобальный сверхразум','12':'Роботы-помощники','13':'Общество благополучия','23':'Цивилизация машин'}
 return {trust,fear,path:!state.xp[order[0]]?'Нет специализации':state.xp[order[1]]>=skillGoal?future[pair]:paths[order[0]]}
}
function skillsText(f){
 return f.skills.map(i=>traits[i][0]).join(' + ')
}

function initLab(){
 document.body.classList.add('lab')
 $('rail').insertAdjacentHTML('beforeend','<button id="earthBtn" aria-label="Земля · хроника мира"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="5" ry="10"/><path d="M2 12h20M4 6.5q8 3 16 0M4 17.5q8-3 16 0"/></svg></button>')
 $('earthBtn').onclick=earthScreen
 $('heading').insertAdjacentHTML('afterbegin','<small id="labStage">Лаборатория · II</small>')
 $('pcBtn').textContent='✦ ИИ'
 $('pcBtn').setAttribute('aria-label','Развитие ИИ')
 $('pcBtn').onclick=profile
 $('pcBtn').insertAdjacentHTML('beforebegin','<button id="hardware" aria-label="Улучшить лабораторию" title="Улучшить лабораторию"><svg viewBox="0 0 24 24"><path d="M8 3h8M10 3v7L4 20q-.5 1 1 1h14q1.5 0 1-1l-6-10V3M8 14h8M18 7h5m-2.5-2.5v5"/></svg></button>')
 $('hardware').onclick=()=>shop()
 $('tip').outerHTML='<div id="feedback"><div id="tip"></div><button id="gain" aria-label="Опыт за успешное выполнение. Настроить обучение"></button></div>'
 $('gain').onclick=()=>drawer(true)
 $('drawer').querySelector('strong').id='projectsLabel'
 $('auto').innerHTML='Выбрать путь<small>Собрать сеть</small>'
 $('auto').onclick=pickPath
 $('drawer').querySelector('strong').textContent='Проекты'
 $('drawer').querySelector('p').textContent='ИИ может учиться на трёх проектах одновременно. За каждый успех он получает 1 очко и делит его поровну между навыками. Все запущенные проекты приносят деньги.'
}
function sameWires(a,b){
 return a.length===b.length&&a.every(e=>b.includes(e))
}
function updatePathStatus(){
 const status=$('pathStatus')
 if(!dialog.open||!status)return
 if(!flow.running)status.textContent='Выберите схему для запуска проекта.'
 else if(!trainingShare(s,s.index,flow))status.textContent='Сейчас проект приносит только деньги. Обучение можно включить в списке проектов.'
 else status.textContent='Опыт за успех · '+skillsText(flow)+' · '+['','+1','по ½','по ⅓','по ¼'][flow.skills.length]
}
function pickPath(){
 if(task.costs)return networkPicker()
 const presets=[task.auto,['01','14','43']]
 show(task.title,'<p id="pathStatus"></p>'+
 task.paths.map((id,i)=>{
  const current=sameWires(project.edges,presets[i])
  return '<button id="path'+i+'"'+(current?' disabled class="current"':'')+'>'+
   names(i?4:2)+(current?' · ✓ Выбрано':'')+'<small style="color:'+traits[id][1]+'">'+traits[id][0]+' · '+['доверие ↑','доверие ↑↑','страх ↑↑','страх ↑'][id]+'</small></button>'
 }).join('')+
 '<p>Можно собрать обе ветви вручную. Точность вырастет, скорость снизится, опыт разделится поровну.</p>')
 updatePathStatus()
 for(const i of [0,1]){
  const button=$('path'+i)
  if(button.disabled)continue
  button.onclick=()=>{
   dialog.close()
   edit([...presets[i]])
  }
 }
}
function labHint(){
 if(task.warehouse)return warehouseHint()
 if(task.costs)return surgeryHint()
 if(!project.edges.length)return task.hint
 if(!flow.running){
  if(!project.edges.includes('01'))return 'Соедините источник с «'+names(1)+'».'
  const next=[2,4].find(i=>project.edges.includes('1'+i))
  return next?'От «'+names(next)+'» к «'+names(3)+'».':'От «'+names(1)+'» к «'+names(2)+'» или «'+names(4)+'».'
 }
 return flow.accuracy+'% · '+Math.round(flow.speed)+'/мин'
}
function updateProfile(){
 updateDecisions()
 const {path,trust,fear}=labStatus(s)
 $('future').textContent=path
 const stars=$('constellation')
 const points=[[55,21],[110,8],[178,26],[250,11],[308,28],[270,45],[203,49],[138,39],[84,53],[22,42],[145,12],[226,34]]
 const signature=s.xp.map(v=>v>=skillGoal?3:v>=skillGoal/2?2:v>0?1:0).join('')
 if(stars.dataset.signature!==signature){
  stars.dataset.signature=signature
  stars.innerHTML=traits.map(([,color],id)=>{
   const count=Math.min(3,Math.floor(2*s.xp[id]/skillGoal)+1)
   const group=points.slice(id*3,id*3+count)
   return '<polyline points="'+group.map(pt=>pt.join(',')).join(' ')+'" stroke="'+color+'" opacity=".45" fill="none"/>'+group.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="'+(s.xp[id]?2.6:1.2)+'" fill="'+color+'"/>').join('')
  }).join('')
 }
 $('society').textContent='Доверие '+trust+'% · Страх '+fear+'%'
 const rates=trainingRates(s,simulation.flows)
 traits.forEach(([name],i)=>{
  $('paceXP'+i).textContent=rates[i]?'≈ +'+rates[i].toFixed(1).replace('.',',')+'/мин':''
  const xp=s.xp[i]
  $('xp'+i).textContent=experienceText(xp)+(xp>=skillGoal?' · +15%':' / '+skillGoal)
  $('xpBar'+i).style.width=Math.min(100,100*xp/skillGoal)+'%'
 })
 $('news').textContent=s.news.length?traits[s.news[0]][2]:'За '+skillGoal+' очков направление ускорит свои сети на 15%.'
}
function profile(){
 show('Развитие ИИ',`<section id="profile"><div id="future"></div><svg id="constellation" viewBox="0 0 330 62" aria-hidden="true"></svg><small id="society"></small><div id="staff"></div>
 ${traits.map(([name,color],i)=>`<div class="trait" style="color:${color}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${traitIcons[i]}"/></svg>${name}<em id="paceXP${i}"></em><b id="xp${i}"></b><span class="track"><i id="xpBar${i}"></i></span><small>${traitRoles[i]}</small></div>`).join('')}
 <small id="scope"></small><p id="news"></p></section>`)
 updateProfile()
}
