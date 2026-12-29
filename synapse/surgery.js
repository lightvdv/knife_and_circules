// A surgical simulation. IDs stay stable as the project gains experience.
const surgery={
 surgery:true,title:'Удалить опухоль',source:'Снимок пациента',price:18,need:0,
 ops:[['Анализ снимка',6],['Диагностика',8],['Помощь врачу',10],['Планирование',7],['Контроль',1],['Робот-хирург',3],['Самообучение',5]],
 auto:['01','12','23'],good:['01','12','23','24','43','05','53','46','56','37','67'],
 thresholds:[0,0,0,0,20,50,100,200],
 roles:['Снимок → Анализ снимка','Находит подозрительный участок. Передайте его в диагностику.',
 'Уточняет границы опухоли. Дальше нужен врач или план.',
 'Показывает хирургу рекомендации. Растёт доверие.',
 'Строит маршрут по границам опухоли. Передайте план врачу или роботу.',
 'Следит за пульсом. Соедините с врачом или роботом для снижения риска.',
 'Действует самостоятельно. Быстрее врача, но повышает страх.',
 'Учится на результате врача или робота. Ускоряет сеть и развивает интеллект.']
}
function newSurgery(){
 return {...blank(),experience:0,levels:[0,1,1,1,1,1,1,1]}
}
function surgicalCount(p){
 return surgery.thresholds.filter(x=>x<=p.experience).length-1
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
 const count=surgicalCount(p)
 const active=new Set([0]),valid=[]
 const accept=e=>{
  if(+e[1]>count||!active.has(+e[0])||!edges.includes(e))return false
  valid.push(e);active.add(+e[1]);return true
 }
 const scan=accept('01'),diagnosed=accept('12'),plan=accept('24'),monitor=accept('05')
 const operators=[]
 for(const id of [3,6]){
  if(id>count)continue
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
 const speed=running?((robot&&!doctor?46:30)+4*levels)*(watched?.84:1)*(doctor&&robot?.88:1)*(learning?1.25:1)*.95**extra:0
 const reason=!precise?'Границы опухоли не уточнены':!planned?'Не удалось выбрать маршрут':!watched?'Изменение пульса осталось незамеченным':'Потребовалась повторная проверка'
 return {active,valid,running,skills,accuracy,speed,income:Math.round(speed*accuracy*surgery.price/100),
  scan,diagnosed,plan,monitor,doctor,robot,learning,precise,planned,watched,reason}
}
function surgeryPresets(p){
 const count=surgicalCount(p),base=count>=4?['01','12','24']:['01','12']
 const route=(id,watch=false)=>[...base,(count>=4?'4':'2')+id,...(watch?['05','5'+id]:[])]
 return [
  ['Помощь врачу','Взаимодействие · доверие ↑',route(3),0],
  ['Врач и монитор','Выше точность, ниже скорость',route(3,true),50],
  ['Робот-хирург','Автономность · страх ↑',route(6),100],
  ['Робот и монитор','Контроль пульса снижает риск',route(6,true),100],
  ['Обучение робота','Автономность + интеллект',[...route(6,true),'67'],200]
 ]
}
function surgeryPicker(){
 const options=surgeryPresets(project)
 show('Удалить опухоль','<p id="pathStatus"></p>'+options.map(([name,desc,edges,need],i)=>{
  const locked=project.experience<need,current=sameWires(project.edges,edges)
  const f=simulate(s,edges).flows[0]
  const score=locked?'Откроется за '+need+' опыта':f.accuracy+'% · '+Math.round(f.speed)+' оп./мин'
  return '<button id="path'+i+'" '+(locked||current?'disabled':'')+(current?' class="current"':'')+'>'+name+(current?' ✓':'')+'<small>'+desc+'</small><small>'+score+'</small></button>'
 }).join('')+'<p>Опыт хирургии сохраняется при смене схемы. На стенде каждая успешная операция даёт одно очко.</p>')
 updatePathStatus()
 options.forEach(([, ,edges],i)=>$('path'+i).onclick=()=>{dialog.close();edit(edges)})
}
function surgeryHint(){
 if(!project.edges.length)return 'Анализ снимка → Диагностика → Помощь врачу'
 if(!flow.scan)return 'Подайте снимок на «Анализ снимка».'
 if(!flow.running){
  if(!flow.diagnosed)return 'Анализ снимка → Диагностика. Нужны границы опухоли.'
  if(flow.plan)return 'Передайте план врачу или роботу.'
  return 'Диагностика → Помощь врачу. Врач получит границы опухоли.'
 }
 if(!s.benches.includes(0))return 'Опыт не растёт. Выделите стенд через «✦ ИИ».'
 if(!flow.precise)return 'Обход диагностики · '+flow.accuracy+'%. Уточните границы опухоли.'
 if(flow.plan&&!flow.planned)return 'Передайте план врачу или роботу вместо прямой связи.'
 if(flow.monitor&&!flow.watched)return 'Соедините контроль с исполнителем.'
 return skillsText(flow)+' · '+flow.accuracy+'% · '+Math.round(flow.speed)+' оп./мин'
}
function surgeryLayout(count,wide){
 if(count===3)return wide?[[.2,.38],[.5,.58],[.8,.38]]:[[.5,.17],[.5,.465],[.5,.77]]
 const horizontal=[[.12,.28],[.35,.28],[.83,.28],[.59,.28],[.39,.69],[.69,.69],[.89,.69]]
 const vertical=[[.25,.13],[.25,.365],[.25,.62],[.75,.365],[.75,.13],[.75,.62],[.5,.845]]
 return (wide?horizontal:vertical).slice(0,count)
}
