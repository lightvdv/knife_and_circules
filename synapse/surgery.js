// A surgical simulation. All nodes are visible. Optional nodes are bought once per run.
const surgery={
 surgery:true,title:'Удалить опухоль',source:'Снимок пациента',price:18,need:0,
 ops:[['Поиск опухоли',6],['Контур опухоли',8],['Помощь врачу',10],['План операции',7],['Пульс пациента',1],['Робот-хирург',3],['Разбор исхода',5]],
 costs:[0,0,0,0,150,350,900,1400],
 auto:['01','12','23'],good:['01','12','23','24','43','05','53','46','56','37','67'],
 roles:['Снимок поступит в «Поиск опухоли» автоматически.',
 'Находит опухоль на снимке. Следующий шаг — «Контур опухоли».',
 'Показывает, что удалить. Следующий шаг — «План операции».',
 'Врач принимает решение. «Разбор исхода» научит ИИ на его опыте.',
 'Кому передать план? Врач повышает доверие, робот работает быстрее.',
 'Подключите пульс к врачу или роботу. Точность вырастет без потери скорости.',
 'Робот быстрее, но повышает страх. Передайте результат в «Разбор исхода».',
 'Подключите врача или робота. ИИ учится на результатах и работает быстрее.']
}
function newSurgery(){
 return {...blank(),experience:0,purchases:[],levels:[0,1,1,1,1,1,1,1]}
}
function locked(p,i){
 return surgery.costs[i]>0&&!p.purchases.includes(i)
}
function missingNodes(p,edges){
 return [...new Set(edges.join('').split('').map(Number))].filter(i=>locked(p,i))
}
function buyNode(state,i){
 const p=state.projects[0],cost=surgery.costs[i]
 if(state.index!==0||!locked(p,i)||state.cash<cost)return false
 state.cash-=cost
 p.purchases.push(i)
 return true
}
function updateOffer(){
 const button=$('purchase')
 if(!dialog.open||!button)return
 const cost=surgery.costs[button.dataset.id]
 button.disabled=s.cash<cost
 $('balance').textContent='На счету '+cash(s.cash)+(button.disabled?' · Не хватает '+cash(cost-s.cash):'')
}
function offerNode(i){
 const details={
  4:'Уточняет ход операции и даёт до +10 п. п. точности. Соедините контур с планом, а план — с врачом или роботом.',
  5:'Прибавка к точности — до 6 процентных пунктов. Скорость сохраняется. Подключите пульс к врачу или роботу.',
  6:'Может оперировать вместо врача. Работает быстрее, развивает автономность и повышает страх. Передайте роботу контур или план.',
  7:'Ускоряет сеть на 25% и развивает интеллект. Проведите связь от врача или робота к этому нейрону.'
 }
 show(names(i),'<p>'+details[i]+'</p><p id="balance"></p><button id="purchase" data-id="'+i+'">Купить за '+cash(surgery.costs[i])+'</button>')
 updateOffer()
 $('purchase').onclick=()=>{
  if(!buyNode(s,i))return
  dialog.close();selected=null;refresh();save();chime()
  say(names(i)+' · куплено')
 }
}
function surgeryWire(edges,a,b){
 if([...surgery.good,'13','16','26'].includes(''+b+a))[a,b]=[b,a]
 if(a===1||a===5)edges=withWire(edges,0,a)
 if(b===3||b===6){
  // An operator takes one instruction stream and an optional monitor.
  if(a!==5)edges=edges.filter(e=>e[1]!=b||e[0]==='5')
 }
 return withWire(edges,a,b)
}
function surgeryFlow(p,edges){
 edges=edges.filter(e=>!locked(p,+e[0])&&!locked(p,+e[1]))
 const active=new Set([0]),valid=[]
 const accept=e=>{
  if(!active.has(+e[0])||!edges.includes(e))return false
  valid.push(e);active.add(+e[1]);return true
 }
 const scan=accept('01'),diagnosed=accept('12'),plan=accept('24'),monitor=accept('05')
 const operators=[]
 for(const id of [3,6]){
  const input=[4,2,1].find(i=>active.has(i)&&edges.includes(''+i+id))
  if(!input)continue
  active.add(id)
  if(input!==1)valid.push(''+input+id)
  operators.push({id,input,watched:accept('5'+id),learning:accept(id+'7')})
 }
 const running=operators.length>0,skills=operators.map(o=>o.id===3?1:2)
 const robot=active.has(6),doctor=active.has(3),learning=active.has(7)
 if(learning)skills.push(0)
 const precise=running&&operators.every(o=>o.input!==1)
 const planned=running&&operators.every(o=>o.input===4)
 const watched=running&&operators.every(o=>o.watched)
 const extra=edges.length-valid.length-operators.filter(o=>o.input===1).length
 const accuracy=running?Math.min(99,Math.max(25,(precise?83:51)+(planned?10:0)+(watched?6:0)+(doctor&&robot?6:0)-(robot&&!doctor?3:0)-extra*3)):0
 const levels=[...active].reduce((v,i)=>v+(i?p.levels[i]-1:0),0)
 const speed=running?((robot&&!doctor?46:30)+4*levels)*(doctor&&robot?.88:1)*(learning?1.25:1)*.95**extra:0
 const reason=!precise?'Контур опухоли не уточнён':!planned?'Не хватило плана операции':!watched?'Изменение пульса осталось незамеченным':'Потребовалась повторная проверка'
 return {active,valid,running,skills,accuracy,speed,income:Math.round(speed*accuracy*surgery.price/100),
  scan,diagnosed,plan,monitor,doctor,robot,learning,precise,planned,watched,reason}
}
function surgeryPresets(p){
 const path=locked(p,4)?['01','12']:['01','12','24']
 const route=(id,watch=false)=>[...path,path[path.length-1][1]+id,...(watch?['05','5'+id]:[])]
 return [
  ['Помощь врачу','Взаимодействие · доверие ↑',route(3)],
  ['Врач и пульс','Выше точность при той же скорости',route(3,true)],
  ['Робот-хирург','Автономность · страх ↑',route(6)],
  ['Робот и пульс','Выше точность при той же скорости',route(6,true)],
  ['Обучение робота','Автономность + интеллект',[...route(6,true),'67']]
 ]
}
function surgeryPicker(){
 const options=surgeryPresets(project)
 show('Удалить опухоль','<p id="pathStatus"></p>'+options.map(([name,desc,edges],i)=>{
  const current=sameWires(project.edges,edges)
  const missing=missingNodes(project,edges)
  if(missing.length)return '<button id="path'+i+'" disabled>'+name+'<small>Купить на поле · '+missing.map(i=>names(i)+' '+cash(surgery.costs[i])).join(', ')+'</small></button>'
  const f=simulate(s,edges).flows[0]
  const score=f.accuracy+'% · '+Math.round(f.speed)+' оп./мин'
  return '<button id="path'+i+'" '+(current?'disabled':'')+(current?' class="current"':'')+'>'+name+(current?' ✓':'')+'<small>'+desc+'</small><small>'+score+'</small></button>'
 }).join('')+'<p>Опыт хирургии сохраняется при смене схемы. На стенде каждая успешная операция даёт одно очко.</p>')
 updatePathStatus()
 options.forEach(([, ,edges],i)=>$('path'+i).onclick=()=>{dialog.close();edit(edges)})
}
function surgeryTargets(p,node,f,edges){
 const plan=!locked(p,4),operators=locked(p,6)?[3]:[3,6]

 if(node!==null){
  const next=[[1],[2],plan?[4]:operators,[7],operators,operators,[7],operators]
  return next[node].filter(i=>!locked(p,i)&&!edges.includes(''+node+i)&&!edges.includes(''+i+node))
 }
 if(!f.scan||!f.diagnosed)return [1,2]
 if(!plan)return f.precise?[]:[2,...operators]
 if(!f.plan)return [2,4]
 if(!f.running)return [4,...operators]
 if(!f.planned)return [4,...[3,6].filter(i=>f.active.has(i)&&!edges.includes('4'+i))]
 return []
}
function surgeryHint(){
 const score=flow.running?flow.accuracy+'% · ':''
 if(!flow.scan)return 'Соедините «Поиск опухоли» и «Контур опухоли».'
 if(!flow.diagnosed)return score+'Без контура можно задеть здоровую ткань. Уточните границы опухоли.'
 if(locked(project,4)&&!flow.precise)return score+(locked(project,6)?'Соедините «Контур опухоли» и «Помощь врачу».':'Передайте контур врачу или роботу.')
 if(!locked(project,4)&&!flow.plan)return score+'Соедините «Контур опухоли» и «План операции» для точности.'
 if(!flow.running&&locked(project,6))return 'Соедините «План операции» и «Помощь врачу».'
 if(!flow.running)return 'От плана к врачу для доверия или к роботу для скорости.'
 if(flow.plan&&!flow.planned)return score+'Передайте план исполнителю вместо снимка или контура.'
 if(!s.benches.includes(0))return 'Опыт не растёт. Выделите стенд через «✦ ИИ».'
 if(flow.monitor&&!flow.watched)return score+'Соедините пульс с исполнителем.'
 return skillsText(flow)+' · '+score+Math.round(flow.speed)+' оп./мин'
}
function surgeryLayout(wide){
 const horizontal=[[.12,.28],[.35,.28],[.83,.28],[.59,.28],[.39,.69],[.69,.69],[.89,.69]]
 const vertical=[[.25,.13],[.25,.365],[.25,.62],[.75,.365],[.75,.13],[.75,.62],[.5,.845]]
 return wide?horizontal:vertical
}
