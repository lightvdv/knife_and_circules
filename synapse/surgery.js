// Shared editor for clinics and warehouses. All nodes are visible. Optional nodes are bought once per run.
const surgery={
 title:'Удалить опухоль',source:'Снимок пациента',price:18,need:0,
 ops:[['Поиск опухоли',6],['Контур опухоли',8],['Помощь врачу',10],['План операции',7],['Пульс пациента',1],['Робот-хирург',3],['Разбор исхода',5],['Сеть клиник',5]],
 costs:[0,0,0,0,150,350,900,1400,0],
 auto:['01','12','23'],good:['01','12','23','24','43','05','53','46','56','37','67','38','68'],
 roles:['Снимок поступит в «Поиск опухоли» автоматически.',
 'Находит опухоль на снимке. Следующий шаг — «Контур опухоли».',
 'Показывает, что удалить. Следующий шаг — «План операции».',
 'Врач принимает решение. Подключите «Сеть клиник», чтобы распределять пациентов.',
 'Кому передать план? Врач повышает доверие, робот работает быстрее.',
 'Подключите пульс к врачу или роботу. Точность вырастет без потери скорости.',
 'Робот быстрее, но повышает страх. Подключите «Сеть клиник» для распределения пациентов.',
 'Подключите врача или робота. ИИ учится на результатах и работает быстрее.',
 'Соедините с врачом или роботом. ИИ распределит пациентов между клиниками.']
}
const warehouse={
 title:'Умный склад',source:'Лента заказов',price:16,need:0,warehouse:true,
 ops:[['Сканер товара',8],['Сверка заказа',2],['Сборщик',10],['Маршрут',3],['Контроль веса',1],['Погрузчик',7],['Прогноз спроса',7],['Сеть складов',5]],
 costs:[0,0,0,0,160,300,800,1200,0],
 auto:[...surgery.auto],good:[...surgery.good],
 roles:['Сканер получает кадры с конвейера автоматически.',
 'Читает код коробки. Следующий шаг — «Сверка заказа».',
 'Сравнивает товар с заказом. Передайте результат сборщику или погрузчику.',
 'Помогает сотруднику собрать заказ. Соедините с «Сеть складов» для распределения заказов.',
 'Находит короткий путь к стеллажу. Включите между сверкой и сборщиком или погрузчиком.',
 'Сверяет вес посылки с заказом. Подключите к сборщику или погрузчику.',
 'Собирает заказы без человека. Соедините с «Сеть складов», чтобы делить нагрузку.',
 'Учится на отгрузках. Передайте результат сборщика или погрузчика, чтобы запасти товары заранее.',
 'Соедините со сборщиком или погрузчиком. ИИ отправит заказ на ближайший свободный склад.'],
 details:{4:'Ускоряет сборку на 25% и добавляет 4 пункта точности. Включите между сверкой и исполнителем.',
 5:'Ловит ошибки комплектации. Даёт до 9 пунктов точности. Подключите к сборщику или погрузчику.',
 6:'Автоматически забирает товар со стеллажа. Быстрее сборщика, но без проверки веса чаще ошибается.',
 7:'Ускоряет работу на 15%. В сети складов новые партнёры подключаются вдвое быстрее. Соедините с исполнителем.'}
}
function newNetwork(){
 return {...blank(),experience:0,purchases:[],levels:[0,1,1,1,1,1,1,1,1]}
}
function locked(p,i){
 return i>=4&&i<=7&&!p.purchases.includes(i)
}
function missingNodes(p,edges){
 return [...new Set(edges.join('').split('').map(Number))].filter(i=>locked(p,i))
}
function buyNode(state,i){
 const p=state.projects[state.index],cost=research[state.index].costs?.[i]
 if(!cost||!locked(p,i)||state.cash<cost)return false
 state.cash-=cost
 p.purchases.push(i)
 return true
}
function updateOffer(){
 const button=$('purchase')
 if(!dialog.open||!button)return
 const cost=task.costs[button.dataset.id]
 button.disabled=s.cash<cost
 $('balance').textContent='На счету '+cash(s.cash)+(button.disabled?' · Не хватает '+cash(cost-s.cash):'')
}
function offerNode(i){
 const details=task.details||{
  4:'Уточняет ход операции и даёт до +10 п. п. точности. Соедините контур с планом, а план — с врачом или роботом.',
  5:'Прибавка к точности — до 6 процентных пунктов. Скорость сохраняется. Подключите пульс к врачу или роботу.',
  6:'Может оперировать вместо врача. Работает быстрее, развивает автономность и повышает страх. Передайте роботу контур или план.',
  7:'Ускоряет сеть на 25% и развивает интеллект. Проведите связь от врача или робота к этому нейрону.'
 }
 const trait=traits[nodeSkill(task,i)]
 show(names(i),(trait?'<b style="color:'+trait[1]+'">'+trait[0]+'</b>':'')+'<p>'+details[i]+'</p><p id="balance"></p><button id="purchase" data-id="'+i+'">Купить за '+cash(task.costs[i])+'</button>')
 updateOffer()
 // A touch ending on the board can generate a click over the new dialog.
 let pressed=false
 $('purchase').onpointerdown=()=>pressed=true
 $('purchase').onpointercancel=()=>pressed=false
 $('purchase').onclick=e=>{
  if(e.detail&&!pressed)return
  if(!buyNode(s,i))return
  dialog.close();selected=null;refresh();save();chime()
  say(names(i)+' · куплено')
 }
}
function networkWire(edges,a,b){
 if([...surgery.good,'13','16','26'].includes(''+b+a))[a,b]=[b,a]
 if(a===1||a===5)edges=withWire(edges,0,a)
 if(b===3||b===6){
  // An operator takes one instruction stream and an optional monitor.
  if(a!==5)edges=edges.filter(e=>e[1]!=b||e[0]==='5')
 }
 return withWire(edges,a,b)
}
function networkFlow(p,edges,task=surgery){
 const stock=task.warehouse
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
  operators.push({id,input,watched:accept('5'+id),learning:accept(id+'7'),shared:accept(id+'8')})
 }
 const running=operators.length>0,skills=operators.map(o=>nodeSkill(task,o.id))
 const robot=active.has(6),doctor=active.has(3),learning=active.has(7)
 if(learning)skills.push(nodeSkill(task,7))
 const coordinated=active.has(8)
 if(coordinated)skills.push(nodeSkill(task,8))
 const precise=running&&operators.every(o=>o.input!==1)
 const planned=running&&operators.every(o=>o.input===4)
 const watched=running&&operators.every(o=>o.watched)
 const extra=edges.length-valid.length-operators.filter(o=>o.input===1).length
 const accuracy=stock&&running?Math.max(25,Math.min(99,(precise?86:48)+(planned?4:0)+(watched?9:0)+(doctor&&robot?4:0)-(robot&&!doctor?5:0)-extra*3)):running?Math.min(99,Math.max(25,(precise?83:51)+(planned?10:0)+(watched?6:0)+(doctor&&robot?6:0)-(robot&&!doctor?3:0)-extra*3)):0
 const levels=[...active].reduce((v,i)=>v+(i?p.levels[i]-1:0),0)
 const speed=stock&&running?((robot&&!doctor?50:32)+4*levels)*(planned?1.25:1)*(learning?1.15:1)*.95**extra:running?((robot&&!doctor?46:30)+4*levels)*(doctor&&robot?.88:1)*(learning?1.25:1)*.95**extra:0
 const reason=task.failure?task.failure:stock?(!precise?'Товар не сверили с заказом':!watched?'В посылке лишний товар':'Повреждена упаковка'):!precise?'Контур опухоли не уточнён':!planned?'Не хватило плана операции':!watched?'Изменение пульса осталось незамеченным':'Потребовалась повторная проверка'
 return {active,valid,running,skills,accuracy,speed,income:Math.round(speed*accuracy*task.price/100),
  coordinated,scan,diagnosed,plan,monitor,doctor,robot,learning,precise,planned,watched,reason}
}
function networkPresets(p,task=surgery){
 const path=locked(p,4)?['01','12']:['01','12','24']
 const route=(id,watch=false)=>[...path,path[path.length-1][1]+id,...(watch?['05','5'+id]:[])]
 if(task.failure){
  const name=i=>task.ops[i-1][0]
  return [
   [name(3),'Взаимодействие',route(3)],
   [name(8),'Взаимодействие + координация',[...route(3),'38']],
   [name(5),'Дополнительная проверка для человека',route(3,true)],
   [name(6),'Автономность',route(6)],
   [name(7),'Взаимодействие + интеллект',[...route(3),'37']],
   [name(6)+' и проверка','Автономность + интеллект',[...route(6,true),'67']],
   [name(6)+' и '+name(8),'Автономность + координация',[...route(6),'68']]
  ]
 }
 if(task.warehouse)return [
  ['Ручная сборка','Сотрудник сверяет заказ',route(3)],
  ['Сеть складов','Сборщики делят заказы между складами',[...route(3),'38']],
  ['Проверка веса','Меньше пересорта',route(3,true)],
  ['Робот на складе','Погрузчик собирает заказ',route(6)],
  ['Автономная сеть','Погрузчики делят заказы и сверяют вес',[...route(6,true),'68']],
  ['Запасы по спросу','Распределение заказов и прогноз отгрузок',[...route(6,true),'67','68']]
 ]
 return [
  ['Помощь врачу','Взаимодействие · доверие ↑',route(3)],
  ['Врач и пульс','Выше точность при той же скорости',route(3,true)],
  ['Робот-хирург','Автономность · страх ↑',route(6)],
  ['Робот и пульс','Выше точность при той же скорости',route(6,true)],
  ['Обучение робота','Автономность + интеллект',[...route(6,true),'67']],
  ['Сеть клиник','Врачи распределяют пациентов',[...route(3),'38']],
  ['Сеть роботов','Роботы распределяют пациентов',[...route(6),'68']]
 ]
}
function networkPicker(){
 const options=networkPresets(project,task)
 show(task.title,'<p id="pathStatus"></p>'+options.map(([name,desc,edges],i)=>{
  const current=sameWires(project.edges,edges)
  const missing=missingNodes(project,edges)
  if(missing.length)return '<button id="path'+i+'" disabled>'+name+'<small>Купить на поле · '+missing.map(i=>names(i)+' '+cash(task.costs[i])).join(', ')+'</small></button>'
  const f=simulate(s,edges).flows[s.index]
  const score=f.accuracy+'% · '+Math.round(f.speed)+ (task.warehouse?' зак./мин':' оп./мин')+' · '+cash(f.income)+'/мин'
  return '<button id="path'+i+'" '+(current?'disabled':'')+(current?' class="current"':'')+'>'+name+(current?' ✓':'')+'<small>'+desc+'</small><small>'+score+'</small></button>'
 }).join('')+'<p>Опыт и покупки сохраняются. Координация ускоряет расширение сети.</p>')
 updatePathStatus()
 options.forEach(([, ,edges],i)=>$('path'+i).onclick=()=>{dialog.close();edit(edges)})
}
function networkTargets(p,node,f,edges){
 const plan=!locked(p,4),operators=locked(p,6)?[3]:[3,6]

 if(node!==null){
  const next=[[1],[2],plan?[4]:operators,[7,8],operators,operators,[7,8],operators,operators]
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
 if(flow.monitor&&!flow.watched)return score+'Соедините пульс с исполнителем.'
 return networkStatus()
}
function networkStatus(){
 const rate=Math.round(flow.speed)+(task.warehouse?' зак./мин':' оп./мин')
 if(!flow.coordinated)return flow.accuracy+'% · '+rate+' · '+names(8)+' ускорит рост'
 const area=sector(s,s.index)
 return names(8)+' · '+area.sites+' · '+flow.accuracy+'% · '+rate
}
function warehouseHint(){
 if(!flow.scan||!flow.diagnosed)return 'Соедините «Сканер товара» и «Сверка заказа».'
 if(!flow.running||!flow.precise)return 'От «'+names(flow.plan?4:2)+'» к сборщику'+(locked(project,6)?'.':' или погрузчику.')
 if(flow.plan&&!flow.planned)return 'Передайте маршрут сборщику или погрузчику.'
 if(flow.monitor&&!flow.watched)return 'Подключите контроль веса к исполнителю.'
 return networkStatus()
}
function networkLayout(wide){
 const horizontal=[[.12,.28],[.35,.28],[.83,.28],[.59,.28],[.39,.69],[.69,.69],[.89,.69],[.13,.69]]
 const vertical=[[.25,.13],[.25,.365],[.25,.62],[.75,.365],[.75,.13],[.75,.62],[.75,.83],[.25,.83]]
 return wide?horizontal:vertical
}
