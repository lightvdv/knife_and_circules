// Each column is a skill. Stable numeric ids are stored in the save.
const blueprints=[
 [
 ['Автоматизация науки','Лаборатории проверяют гипотезы круглосуточно. Новые методы лечения быстрее доходят до пациентов.',{life:1}],
 ['Персональная медицина','Врачи подбирают лечение по истории болезни каждого пациента.',{life:3}],
 ['Искусственные органы','Биопринтеры сокращают очередь на пересадку органов.',{life:5}],
 ['Цифровые двойники','Модели организма предупреждают о болезнях до первых симптомов.',{life:4,dependence:3}],
 ['Моделирование сознания','Цифровые копии людей продолжают работу своих создателей.',{dependence:7,fear:5}],
 ['Цифровое бессмертие','Люди могут продолжить жизнь в цифровой среде после смерти тела.',{dependence:12,welfare:8}]
 ],[
 ['ИИ-ассистенты','Персональные помощники берут на себя повседневные дела.',{welfare:3}],
 ['Индивидуальное образование','У каждого школьника появляется личный наставник.',{welfare:4,trust:3}],
 ['Универсальный переводчик','Люди понимают друг друга на любом языке.',{trust:6}],
 ['Нейроинтерфейс','Первые добровольцы управляют устройствами силой мысли.',{dependence:5,trust:4}],
 ['Кибернетические импланты','Протезы с обратной связью возвращают людям осязание.',{life:3,welfare:5}],
 ['Симбиоз','Человеческая память и вычисления ИИ объединяются в единый разум.',{trust:10,dependence:10}]
 ],[
 ['Беспилотный транспорт','Автономные такси выходят на улицы. Водители теряют работу.',{jobs:2}],
 ['Роботы-помощники','Домашние роботы берут на себя уборку и уход за домом.',{welfare:4,dependence:2}],
 ['Автономные фабрики','На заводах запускаются смены без людей.',{jobs:5,dependence:4}],
 ['Самовоспроизводящиеся роботы','Машины строят новые производственные линии для сборки себе подобных.',{jobs:5,fear:5}],
 ['Автономная инфраструктура','Машины обслуживают дороги, связь и городские службы.',{dependence:9,jobs:4}],
 ['Машинная цивилизация','Первые города машин самостоятельно добывают ресурсы и расширяются.',{fear:12,dependence:15}]
 ],[
 ['Умная логистика','Общая сеть грузовых маршрутов устраняет перебои с поставками.',{welfare:3}],
 ['Умные города','Светофоры и общественный транспорт согласуют движение.',{welfare:3,dependence:2}],
 ['Глобальная энергосеть','Континенты обмениваются энергией в часы пик.',{welfare:5}],
 ['Распределение ресурсов','Запасы продовольствия перенаправляются в голодающие регионы.',{life:3,welfare:6}],
 ['Цифровое правительство','Города передают ИИ решения о бюджетах и законах.',{dependence:10,fear:6}],
 ['Планетарный разум','Узлы на всех континентах синхронизируют решения в реальном времени.',{dependence:15,trust:6}]
 ]
]
const innovations=blueprints.flatMap((branch,k)=>branch.map(([name,story,effects],row)=>{
 const id=k*6+row
 const parents=row?[id-1]:[]
 // First shared technologies connect the two pairs. Later branches cross again.
 const cross={3:7,9:1,15:20,21:14,4:8,10:2,16:8,22:8}
 if(id in cross)parents.push(cross[id])
 const needs=[[k,[25,90,185,320,510,760][row]]]
 if(id in cross)needs.push([Math.floor(cross[id]/6),row===3?145:245])
 return {id,k,row,name,story,effects,parents,needs,price:[350,750,1450,2500,4200,6700][row],impact:[3,5,8,8,15,15][row]}
}))
const destinies={
 '01':['Технологический симбиоз','Люди расширяют память и чувства с помощью ИИ. В космос отправится союз двух разумов.'],
 '02':['Постчеловечество','Искусственные тела и цифровая память меняют представление о человеке. Путешествия могут длиться веками.'],
 '03':['Цифровая диктатура','Алгоритмы предсказывают решения людей и управляют распределением ресурсов. Право выбора перешло к системе.'],
 '12':['Эпоха изобилия','Роботы обеспечивают людей всем необходимым. Миллионы людей впервые свободны от обязательной работы.'],
 '13':['Коллективный разум','Нейроинтерфейсы и городские сети связали миллиарды сознаний. Планета научилась думать сообща.'],
 '23':['Машинная эпоха','Автономные города создали собственную экономику. Машины готовы покинуть Землю без участия человека.']
}
function transformation(state){
 const scores=[0,0,0,0]
 for(const id of state.world.built)scores[innovations[id].k]+=innovations[id].impact
 const total=Math.min(100,scores.reduce((a,b)=>a+b,0))
 const pair=[0,1,2,3].sort((a,b)=>scores[b]-scores[a]||state.world.built.findLastIndex(id=>innovations[id].k===b)-state.world.built.findLastIndex(id=>innovations[id].k===a)).slice(0,2).sort()
 return {total,scores,complete:total>=100,ending: scores[pair[0]]&&scores[pair[1]]?pair.join(''):null}
}
function readiness(state,tech){
 const owned=state.world.built.includes(tech.id)
 const unlocked=tech.parents.every(i=>state.world.built.includes(i))
 const pct=Math.floor(100*tech.needs.reduce((v,[k,n])=>v+Math.min(1,state.xp[k]/n),0)/tech.needs.length)
 return {owned,unlocked,pct,buy:!owned&&unlocked&&pct===100&&state.cash>=tech.price&&!state.world.ending}
}
function implement(state,id){
 const t=innovations[id]
 if(!t||!readiness(state,t).buy)return false
 const w=state.world
 state.cash-=t.price
 w.built.push(id)
 if(w.pin===id)w.pin=null
 bulletin(state,0,t.name+'. '+t.story,id%places.length)
 const stage=transformation(state)
 if(stage.complete){w.ending=stage.ending;w.pin=null}
 return true
}
function socialImpact(state){
 const result={life:0,trust:0,fear:0,jobs:0,welfare:0,dependence:0}
 for(const id of state.world.built)for(const [key,value] of Object.entries(innovations[id].effects))result[key]+=value
 return result
}

const projectNames=['Наука','Медицина','Органы','Двойники','Сознание','Бессмертие','Ассистенты','Обучение','Перевод','Нейросвязь','Импланты','Симбиоз','Транспорт','Роботы','Фабрики','Репликация','Автономия','Мир машин','Логистика','Города','Энергосеть','Ресурсы','Управление','Общий разум']
const projectPaths=[
 'M8 3h8m-6 0v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3M8 14h8',
 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
 'M12 21C-6 10 5-2 12 7c7-9 18 3 0 14ZM4 12h5l2-3 2 6 2-3h5',
 'M3 16v-3q0-4 4-4t4 4v3M4 5a3 3 0 1 0 6 0a3 3 0 1 0-6 0M13 22v-3q0-4 4-4t4 4v3M14 11a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
 'M9 21v-4C-3 4 18-5 19 10l3 5h-4v5h-5M8 10l3-4 4 4-3 3z',
 'M12 12C0 -6-2 30 12 12S26 30 12 12Z',
 'M3 4h18v13H9l-6 5zM8 10h8m-4-4v8',
 'M2 9l10-5 10 5-10 5zM6 12v5q6 5 12 0v-5M22 9v8',
 'M2 5h12M8 2v3m3 0q-1 8-8 12M5 9l5 5m2 7 5-12 5 12m-8-4h6',
 'M2 12h4l3-7 5 14 3-7h5M3 4h3m12 16h3',
 'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
 'M14 10a6 6 0 1 1-12 0 6 6 0 1 1 12 0M22 14a6 6 0 1 1-12 0 6 6 0 1 1 12 0',
 'M3 18V9l3-5h12l3 5v9zM3 10h18M6 14h2m8 0h2M5 18v2m14-2v2',
 'M4 7h16v13H4zM12 7V3h3M8 11v3m8-3v3m-7 3h6',
 'M2 21V10l6 4v-4l6 4V4h5l3 17zM6 17h2m3 0h2m3 0h2',
 'M7 8h14v13H7zM3 16V3h13M11 14h6m-3-3v6',
 'M2 20h20M4 20V9h5v11m0-12V4h6v16m0-9h5v9M11 8h2m-2 4h2',
 'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10M8 5l9 5v5',
 'M3 7h17l-4-4m4 4-4 4M21 17H4l4-4m-4 4 4 4',
 'M3 21V9l9-6 9 6v12zM7 21v-7h4v7m4-7h2m-2 3h2M9 9h6',
 'M14 2 4 14h7l-1 8 10-13h-7z',
 'M12 3C9 7 5 11 5 15a7 7 0 1 0 14 0C19 11 15 7 12 3zM9 15q0 3 3 3',
 'M2 8l10-5 10 5zM3 21h18M6 11v7m6-7v7m6-7v7',
 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 2q-9 10 0 20 9-10 0-20M2 12h20M5 6q7 4 14 0M5 18q7-4 14 0'
]
const projectSymbols=projectPaths.map(path=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.65"><path d="'+path+'"/></svg>')
function projectChoices(state){
 if(state.world.ending)return []
 return innovations.filter(t=>readiness(state,t).buy)
}
function startingProject(state){
 if(state.world.ending)return null
 const options=innovations.filter(t=>{
  const r=readiness(state,t)
  return !r.owned&&r.unlocked
 })
 const score=t=>readiness(state,t).pct*100+(t.id===6?2:0)-t.row
 return options.sort((a,b)=>score(b)-score(a))[0]
}
function updateProjects(total){
 const pin=innovations[s.world.pin]
 $('worldPct').textContent=total+'%'
 $('treeBtn').classList.toggle('available',innovations.some(t=>readiness(s,t).buy))
 $('pinned').hidden=!pin
 if(pin){
  const r=readiness(s,pin)
  $('pinned').style.setProperty('--tone',traits[pin.k][1])
  $('pinned').textContent='✦ '+projectNames[pin.id]+' · '+(r.buy?'Внедрить':r.pct<100?r.pct+'%':!r.unlocked?'Нужны проекты':cash(pin.price-s.cash)+' осталось')
 }
 if(!dialog.open)return
 if($('techMap')){
  $('techCash').textContent=cash(s.cash)
  const choices=projectChoices(s)
  const start=choices.length?null:startingProject(s)
  const jump=$('jumpTech')
  jump.hidden=!choices.length&&!start
  jump.textContent=choices.length?'✦ Доступно · '+choices.length+' ›':start?(s.world.built.length?'Далее · ':'Начать · ')+projectNames[start.id]+' ›':''

  for(const t of innovations){
   const el=$('tech'+t.id),{pct,buy,owned,unlocked}=readiness(s,t)
   el.classList.toggle('canBuy',buy)
   el.classList.toggle('startHere',t===start)
   el.setAttribute('aria-label',t.name+(buy?' · доступно для внедрения':t===start?' · ближайшая цель':''))
   el.classList.toggle('done',owned)
   el.classList.toggle('requires',!unlocked)
   el.style.setProperty('--amount',pct+'%')
   el.querySelector('small').textContent=owned?'✓':s.world.ending?'—':buy?'Внедрить':t===start&&pct<100?'Цель · '+pct+'%':pct===100&&unlocked?cash(t.price):pct+'%'
  }
 }
 if($('techDetail')){
  const t=innovations[+$('techDetail').dataset.id],r=readiness(s,t)
  const rates=trainingRates(simulation.flows)
  const tips=['Подключите к исполнителю фиолетовый узел обучения.','Передайте решение зелёному узлу с участием человека.','Купите и подключите оранжевый узел автоматизации.','Подключите к исполнителю голубой узел координации.']
  for(const [k,n] of t.needs){
   $('how'+k).textContent=s.xp[k]>=n?'Готово':rates[k]?'+'+experienceText(rates[k])+' / мин · осталось ≈ '+Math.ceil((n-s.xp[k])/rates[k])+' мин':tips[k]
   $('need'+k).textContent=experienceText(s.xp[k])+' / '+n
   $('meter'+k).value=s.xp[k]
  }
  $('percentReady').textContent=r.pct+'%'
  $('deployTech').disabled=!r.buy
  $('deployTech').textContent=r.owned?'✓ Проект внедрён':s.world.ending?'Этап завершён':!r.unlocked?'Сначала внедрите проекты выше':r.pct<100?'Развивайте навыки ИИ':r.buy?'Внедрить за '+cash(t.price):'Не хватает '+cash(t.price-s.cash)
  $('techBudget').textContent='Стоимость '+cash(t.price)+' · Баланс '+cash(s.cash)
 }
}
// Points in the same 360 x 1280 sky. Translation joins the two constellations.
// Keep positions fixed as projects fill, so a purchase never moves the next target.
const skyPoints=[
 [56,46],[183,124],[63,192],[58,374],[181,391],[181,499],
 [54,665],[81,563],[298,551],[292,167],[155,270],[242,323],
 [197,742],[164,857],[180,979],[58,1024],[84,774],[55,906],
 [55,1154],[176,1204],[275,1102],[301,953],[279,694],[306,829]
]
function projectPosition(id){
 const [x,y]=skyPoints[id]
 return '--sx:'+x/3.6+'%;--latitude:'+(x-50)/260+';--sy:'+y/12.8+'%'
}
function projectTree(target=null,position=null,focus=null){
 if(target!=null)return techDetail(innovations[target],position)
 const {total,ending,complete}=transformation(s)
 show('Глобальные проекты',`<section id="techTree">
  <div class="projectHead"><b>Трансформация мира · ${total}%</b><span id="techCash"></span></div>
  <div class="worldBar"><i style="width:${total}%"></i></div>
  <div id="treeLinks"><button id="destiny">${complete?'Итог':ending?'Прогноз':'Цель'} · ${ending?destinies[ending][0]:'100%'} ›</button><button id="jumpTech"></button></div>
  <div class="treeLegend">${traits.map(([name,col],i)=>'<b style="color:'+col+'">'+(i===1?'Взаимод.':name)+'</b>').join('')}</div>
  <div id="treeScroll"><div id="techMap">
  <canvas id="starCloud" aria-hidden="true"></canvas><svg id="orbits" aria-hidden="true" fill="none"></svg>
  ${innovations.map(t=>`<button id="tech${t.id}" aria-label="${t.name}" style="--tone:${traits[t.k][1]};${projectPosition(t.id)};--delay:-${t.id*.63}s">
   <i><span>${projectSymbols[t.id]}</span></i><b>${s.world.pin===t.id?'✦ ':''}${projectNames[t.id]}</b><small></small></button>`).join('')}
  </div></div>
  <div id="techFocus" hidden><button id="clearTech" aria-label="Снять выделение">‹</button><button id="openTech"></button></div>
  </section>`)
 $('destiny').onclick=complete?worldFinale:destinyGuide
 const map=$('techMap'),scroll=$('treeScroll'),panel=$('techFocus')
 let selectedTech=null
 function select(id){
  selectedTech=innovations[id]
  panel.hidden=!selectedTech
  map.classList.toggle('focused',!!selectedTech)
  for(const t of innovations){
   const el=$('tech'+t.id)
   el.classList.toggle('chosen',id===t.id)
   el.classList.toggle('needed',!!selectedTech?.parents.includes(t.id))
   el.setAttribute('aria-pressed',String(t.id===id))
  }
  if(selectedTech){
   const t=selectedTech
   const needs=t.parents.map(i=>(s.world.built.includes(i)?'✓ ':'')+projectNames[i])
   $('openTech').innerHTML='<strong>'+t.name+' ›</strong><small>'+(needs.length?'Нужны · '+needs.join(' + '):'Начальный проект · '+traits[t.k][0])+'</small>'
   panel.style.setProperty('--tone',traits[t.k][1])
   const ids=[id,...t.parents]
   const boxes=ids.map(i=>$('tech'+i).getBoundingClientRect())
   const view=scroll.getBoundingClientRect()
   for(const [start,end,axis] of [['top','bottom','scrollTop'],['left','right','scrollLeft']]){
    let low=Math.min(...boxes.map(b=>b[start])),high=Math.max(...boxes.map(b=>b[end]))
    if(high-low>view[end]-view[start]){low=boxes[0][start];high=boxes[0][end]}
    if(low<view[start])scroll[axis]+=low-view[start]-4
    else if(high>view[end])scroll[axis]+=high-view[end]+4
   }
  }
  drawConstellation(map,selectedTech)
 }
 $('openTech').onclick=()=>techDetail(selectedTech,[scroll.scrollLeft,scroll.scrollTop])
 $('clearTech').onclick=()=>select(null)
 for(const t of innovations)$('tech'+t.id).onclick=()=>selectedTech===t?$('openTech').click():select(t.id)
 map.onclick=e=>{if(e.target===map)select(null)}
 let lastJump=null
 function jump(){
  const choices=projectChoices(s)
  const t=choices.length?choices[(choices.findIndex(t=>t.id===lastJump)+1)%choices.length]:startingProject(s)
  if(!t)return
  lastJump=t.id
  if(selectedTech)select(null)
  $('tech'+t.id).scrollIntoView({block:'center',inline:'center'})
  $('tech'+t.id).querySelector('span').animate([{filter:'brightness(2.4)'},{filter:'none'}],650)
 }
 $('jumpTech').onclick=jump
 updateProjects(total)
 select(focus)
 if(position==null&&focus==null)jump()
 if(position&&focus==null)scroll.scrollTo(...position)
 const resizeMap=new ResizeObserver(()=>{
  if(!map.isConnected||!dialog.open){resizeMap.disconnect();return}
  drawConstellation(map,selectedTech)
  if(selectedTech)$('tech'+selectedTech.id).scrollIntoView({block:'nearest',inline:'nearest'})
 })
 resizeMap.observe(map)
}
function drawConstellation(map,selectedTech){
 const bounds=map.getBoundingClientRect()
 if(!bounds.width)return
 const wide=getComputedStyle(map).getPropertyValue('--wide').trim()==='1'
 const cloud=$('starCloud')
 const width=Math.round(bounds.width),height=Math.round(bounds.height)
 if(cloud.width!==width||cloud.height!==height){
  cloud.width=width;cloud.height=height
  const ctx=cloud.getContext('2d')
  ctx.drawImage($('bg'),0,0,width,height)
  for(let i=1;i<=120;i++){
   const x=width*(.5+.495*Math.sin(43*i)),y=height*(.5+.495*Math.sin(35*i*i))
   const r=i%7===0?3.5:1
   ctx.fillStyle='#d9faff';ctx.shadowColor='#68caff';ctx.shadowBlur=6
   ctx.fillRect(x-.55,y-r,1.1,2*r);ctx.fillRect(x-r,y-.55,2*r,1.1)
  }
 }
 const nodes=innovations.map(t=>{
  const box=$('tech'+t.id).querySelector('i').getBoundingClientRect()
  const x=box.x+box.width/2-bounds.x,y=box.y+box.height/2-bounds.y
  return wide?[y,x]:[x,y]
 })
 const pt=(x,y)=>wide?y+' '+x:x+' '+y
 const paths=[]
 // Arc offsets are in sky coordinates, independent of rotation and screen size.
 const arcs={'8-9':94,'2-3':34,'7-8':38,'8-16':18,'15-16':wide?106:70,
  '21-22':wide?-71:-92,'14-15':-23,'20-15':-45,'19-20':19,'7-3':-22}
 for(const t of innovations){
  for(const id of t.parents){
   const parent=innovations[id],cross=parent.k!==t.k,lit=selectedTech===t
   const [x,y]=nodes[id],[u,v]=nodes[t.id]
   const [a,b]=skyPoints[id],[c,e]=skyPoints[t.id]
   const length=Math.hypot(c-a,e-b)
   const bend=arcs[id+'-'+t.id]??(id%2?18:-18)
   const mx=(x+u)/2-(e-b)*bend/length*(wide?height:width)/360
   const my=(y+v)/2+(c-a)*bend/length*(wide?width:height)/1280
   const d='M'+pt(x,y)+' Q'+pt(mx,my)+' '+pt(u,v)
   const color=traits[parent.k][1],built=s.world.built.includes(id)
   const alpha=lit ? 1 : selectedTech ? .16 : built ? .95 : cross ? .72 : .6
   const route='<path d="'+d+'"'
   // Dark underlay separates links from the star field. Always paint selected links last.
   const line='<g data-edge="'+id+'-'+t.id+'" stroke="'+color+'">'+route+' stroke="#060a1c" stroke-width="4.8" opacity="'+(selectedTech&&!lit ? .3 : .85)+'"/><g opacity="'+alpha+'">'+route+' stroke-width="'+(lit?7:4)+'" opacity=".12"/>'+route+' stroke-width="'+(lit?2.3:1.45)+'"/>'+(lit||built?route+' pathLength="100" class="orbitPulse" stroke="white" stroke-width="2.6" stroke-dasharray="3 97"/>':'')+'</g></g>'
   paths.push({line,lit})
  }
 }
 $('orbits').innerHTML=paths.sort((a,b)=>a.lit-b.lit).map(p=>p.line).join('')
}
function destinyGuide(){
 const {scores,ending}=transformation(s)
 show('Будущее Земли',`<p>Внедряйте проекты до 100% трансформации. Две ветви с наибольшим вкладом определят финал. При равенстве лидирует ветвь с более свежим внедрением.</p>
 ${traits.map(([name,c],i)=>'<b style="color:'+c+'">'+name+' · '+scores[i]+'%</b><br>').join('')}
 ${Object.entries(destinies).map(([pair,[title]])=>'<p>'+(ending===pair?'✦ ':'')+title+'<small>'+pair.split('').map(i=>traits[i][0]).join(' + ')+'</small></p>').join('')}
 <button id="backTree">← К проектам</button>`)
 $('backTree').onclick=()=>projectTree()
}
function techDetail(t,position){
 const w=s.world,own=w.built.includes(t.id),color=traits[t.k][1]
 const changes=Object.entries(t.effects).map(([key,v])=>indicators.find(([id])=>id===key)[1]+' +'+v+(key==='life'?' г.':' п. п.')).join(' · ')
 show('Проект',`<section id="techDetail" data-id="${t.id}" style="--tone:${color}">
 <button id="backTree">‹ Все проекты</button>
 <div class="techHero"><span>${projectSymbols[t.id]}</span><b>${t.name}</b><small>Трансформация мира +${t.impact}%</small></div>
 <p>${t.story}</p><div class="effects">${changes}</div>
 <h3>Готовность ИИ <span id="percentReady"></span></h3>
 ${t.needs.map(([k,n])=>`<div class="needs" style="color:${traits[k][1]}">${traits[k][0]}<b id="need${k}"></b><progress id="meter${k}" max="${n}"></progress><small id="how${k}"></small></div>`).join('')}
 ${t.parents.length?'<h3>Предыдущие проекты</h3>':''}
 ${t.parents.map(id=>'<button data-prev="'+id+'">'+(w.built.includes(id)?'✓ ':'◇ ')+innovations[id].name+' ›</button>').join('')}
 <small id="techBudget"></small>
 ${!own&&!w.ending&&transformation(s).total+t.impact>=100?'<p>Это внедрение завершит лабораторию. Итог — '+destinies[transformation({...s,world:{...w,built:[...w.built,t.id]}}).ending][0]+'.</p>':''}
 <button id="deployTech"></button>
 ${own||w.ending?'':'<button id="pinTech">'+(w.pin===t.id?'Открепить':'✦ Закрепить на поле')+'</button>'}
 </section>`)
 $('backTree').onclick=()=>projectTree(null,position,t.id)
 for(const b of $('techDetail').querySelectorAll('[data-prev]'))b.onclick=()=>techDetail(innovations[b.dataset.prev],position)
 if($('pinTech'))$('pinTech').onclick=()=>{
  w.pin=w.pin===t.id?null:t.id
  dialog.close();refresh();save()
 }
 $('deployTech').onclick=()=>{
  if(!implement(s,t.id))return
  save();refresh();chime()
  if(w.ending)return worldFinale()
  projectTree(null,position)
  $('tech'+t.id).scrollIntoView({block:'nearest',inline:'nearest'})
  $('tech'+t.id).animate([{filter:'brightness(3)'},{filter:'none'}],850)
 }
 updateProjects(transformation(s).total)
}
function worldFinale(){
 const [title,story]=destinies[s.world.ending]
 show('Итоги лаборатории',`<section id="worldFinale">
 <canvas id="lastEarth" width="800" height="800"></canvas>
 <div><small>ЛАБОРАТОРИЯ · МИР ИЗМЕНЁН НА 100%</small><strong>${title}</strong><p>${story}</p>
 <small>${s.world.built.length} проектов · ${s.world.ending.split('').map(i=>traits[i][0]).join(' + ')}</small>
 <button id="viewWorld">Посмотреть Землю</button></div></section>`)
 initPlanet($('lastEarth'))
 $('viewWorld').onclick=earthScreen
}
