const symbols=[
 'M3 16V9l3-5h12l3 5v7M3 10h18M6 13h2m8 0h2M3 16h18M5 16v3M19 16v3',
 'M9 5a3 3 0 1 1 6 0v7a3 3 0 1 1-6 0ZM5 10v2a7 7 0 1 0 14 0v-2M12 19v3',
 'M5 3h14v18l-4-2-3 2-3-2-4 2ZM9 7h6M9 11h6M9 15h3',
 'M12 5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 1 0 0 3M5 13l3-4 5-2 3 5 4 1M13 7l-2 7-5 7M11 14l5 2 2 5',
 'M12 2l2 3v5l8 5v2l-8-2v4l2 2v1l-4-1-4 1v-1l2-2v-4l-8 2v-2l8-5V5Z',
 'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10M7 5l9 5',
 'M3 9h3l3-3h7l2 3h2v9H9l-3-3H3zM10 3h6M13 3v3M1 10v5M23 10v6M11 12h4',
 'M13 2c1 6-6 7-4 12-2-1-3-3-3-5-8 15 19 18 13 2-1 2-2 2-2 2 2-5-1-9-4-11z',
 'M7 16H5a4 4 0 0 1 0-8 7 7 0 0 1 14 1 4 4 0 0 1 0 7h-2M13 11l-4 6h5l-4 5',
 'M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M5 12C-9 24 27 10 22 7Q21 6 18 7'
]
if(lab)symbols.splice(0,6,
 'M8 3h8v5h5v8h-5v5H8v-5H3V8h5Z',symbols[5],
 'M12 21S2 15 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 7-10 13-10 13Z',
 'M7 6l-5 6 5 6m10-12 5 6-5 6M14 3l-4 18',
 'M14 2 4 14h7l-1 8 10-13h-7Z',symbols[4])
const glyph=i=>'<svg viewBox="0 0 24 24"><path d="'+symbols[i]+'"/></svg>'
let lastScene=0
const cameraTimes=cases.map(()=>0)
function drawer(open,index=s.index){
 $('drawer').hidden=$('shade').hidden=!open
 $('expand').setAttribute('aria-expanded',open)
 for(const el of document.querySelectorAll('main > :not(#drawer):not(#shade)'))el.inert=open
 if(open){
  $('fold').focus({preventScroll:true})
  updatePanels()
  $('drawer').scrollTop=index===s.index?0:$('row'+index).offsetTop-$('cards').offsetTop
 }
}
function animatePanel(now,force=false){
 if(!force&&(document.hidden||now-lastScene<33))return
 const elapsed=Math.min(100,now-lastScene)/1000
 // At high throughput one camera cycle represents a batch. Never skip a departure.
 const rate=flow.running?Math.min(.5,flow.speed*scale/60):1/3.2
 const time=cameraTimes[s.index]+=elapsed*rate
 drawSignals(elapsed)
 lastScene=now
 if(!$('drawer').hidden)simulation.flows.forEach((f,i)=>{
  $('step'+i).style.transform='scaleX('+(f.running?s.projects[i].progress:0)+')'
 })
 drawSample($('scene'),s.index,time%1,Math.floor(time))
}
function initPanels(){
 $('shortcuts').innerHTML=cases.map((c,i)=>'<button id="job'+i+'"><span>'+glyph(i)+'</span><i id="orbit'+i+'"></i></button>').join('')
 $('cards').innerHTML=cases.map((c,i)=>`<article id="row${i}"><button id="card${i}">${glyph(i)}<div>${c.title}<small></small><span class="track"><i id="step${i}"></i></span></div></button></article>`).join('')
 cases.forEach((c,i)=>{
  if(lab)$('row'+i).insertAdjacentHTML('beforeend','<section class="training" id="share'+i+'" hidden></section>')
  $('job'+i).onclick=()=>i<unlocked(s)?openTask(i):drawer(true,i)
  $('card'+i).onclick=()=>openTask(i)
 })
 $('expand').onclick=()=>drawer(true)
 $('finish').onclick=()=>{
  if(lab){drawer(false);projectTree()}
  else if(stageProgress(s).complete)enterLab()
 }
 $('heading').insertAdjacentHTML('beforeend','<button id="milestone" hidden></button>')
 $('milestone').onclick=lab?worldFinale:enterLab
 $('fold').onclick=$('shade').onclick=()=>drawer(false)
 document.addEventListener('keydown',e=>{if(e.key==='Escape')drawer(false)})
 for(const panel of [$('rail'),$('drawer')]){
  let x,y
  panel.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true})
  panel.addEventListener('touchend',e=>{
   const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y
   if(Math.abs(dx)>Math.max(35,Math.abs(dy)*1.3)){e.preventDefault();drawer(dx<0)}
  },{passive:false})
 }
 $('pcBtn').onclick=()=>shop()
 $('boost').onclick=()=>trialPanel(lab&&undiscovered(project).length?0:selected||suggestTrial())
 let pressed=null
 $('raise').onpointerdown=()=>pressed=selected
 $('raise').onclick=e=>{
  const target=pressed;pressed=null
  if(!selected||(e.detail&&selected!==target))return
  trialPanel(selected)
 }
}
function placeRaise(){
 const el=$('raise')
 el.hidden=!selected||task.costs&&locked(project,selected)
 if(el.hidden)return
 const {x,y}=coords[selected],price=trialPrice(s,selected)
 const r=$('n1').offsetWidth/2+24
 const options=[-.8,-2.34,0,Math.PI,.65,2.49].map(a=>{
  const left=Math.max(24,Math.min(W-24,x+r*Math.cos(a))),top=Math.max(band+24,Math.min(H-24,y+r*Math.sin(a)))
  const distance=Math.min(...coords.map((p,i)=>lab&&locked(project,i)?Infinity:Math.hypot(p.x-left,p.y-top)))
  return {left,top,score:distance-Math.abs(top-y+r*.7)*.04}
 })
 const best=options.sort((a,b)=>b.score-a.score)[0]
 el.style.left=best.left+'px';el.style.top=best.top+'px'
 el.innerHTML='✦<small>'+(s.pendingTrial?'Опыт':cash(price))+'</small>'
 el.setAttribute('aria-label','Эксперимент · '+names(selected))
}
function flashError(i){
 $('job'+i).animate([{color:'#ff556c'},{color:'#ff556c',offset:.4},{color:'#53e7a9'}],320)
}
function updatePanels(){
 const {results,total,ready,complete}=stageProgress(s)
 $('milestone').hidden=!complete
 $('milestone').textContent=lab?'Этап пройден ›':'В лабораторию ›'
 if(!$('drawer').hidden){
  $('goalTitle').textContent=complete?'Этап пройден':lab?'Цель лаборатории':'До лаборатории'
  $('goalDetail').textContent=lab?'Трансформация мира · '+total+'% из 100%':'Всего '+total+' / '+stageGoal+' · Минимум '+projectGoal+' в каждой сети ('+ready+'/'+cases.length+')'
  $('goalBar').max=stageGoal
  $('goalBar').value=total
  $('finish').hidden=!lab&&!complete
  $('finish').textContent=lab?'Глобальные проекты ›':s.departure?'Продолжить лабораторию':'Перенести баланс в лабораторию'
 }
 if(lab){
  updateProjects(total)
  $('pcBtn').classList.toggle('pending',[s.world,s.world.stock].some(w=>w.policy==='pending'))
  if(dialog.open&&$('earth'))updateEarth()
  $('earthBtn').classList.toggle('alert',!!s.world.unread)
  const gain=$('gain')
  gain.hidden=!flow.running||selected!==null
  if(!gain.hidden){
   const text=trainingLabel(flow)
   const html='<small>За успех</small> '+text
   if(gain.dataset.label!==html){gain.innerHTML=html;gain.dataset.label=html;gain.setAttribute('aria-label',gain.textContent+'. Посмотреть проекты')}
  }
  const load=simulation.load+' / '+simulation.capacity,over=simulation.efficiency<1
  const speed=Math.round((100+simulation.bonus)*simulation.efficiency)+'%'
  $('projectsLabel').textContent='Мощность · '+load+(over?' · скорость '+speed:'')
  $('projectsLabel').classList.toggle('overloaded',over)
  $('labStage').textContent=(over?'Нагрузка · '+load:'Мощность · '+load)
  $('labStage').classList.toggle('overloaded',over)
  $('hardware').classList.toggle('busy',over)
  $('pcBtn').style.background=ring(trainingRates(simulation.flows))
  const routes=task.costs?networkPresets(project,task):[]
  $('auto').querySelector('small').textContent=task.costs?routes.filter(([,,edges])=>!missingNodes(project,edges).length).length+' из '+routes.length:'Собрать сеть'
  updatePathStatus()
  if(selected===null)$('tip').textContent=labHint()
  if(dialog.open&&$('profile'))updateProfile()
 }
 $('boostCost').textContent=s.pendingTrial?'Продолжить':lab&&undiscovered(project).length?'Новый':'Разгон'
 if(dialog.open&&$('runTrial'))updateTrialPrice()
 simulation.flows.forEach((f,i)=>{
  const job=$('job'+i),p=s.projects[i],card=$('card'+i)
  const locked=i>=unlocked(s)
  job.classList.toggle('locked',locked)
  job.classList.toggle('live',f.running)
  job.classList.toggle('current',s.index===i)
  job.style.setProperty('--level',f.accuracy+'%')
  job.setAttribute('aria-label',cases[i].title+(locked?' · закрыто':' · '+f.accuracy+'%'))
  $('orbit'+i).style.transform='rotate('+p.progress+'turn)'
  if(!$('drawer').hidden){
   card.classList.toggle('current',s.index===i)
   card.disabled=locked
   const rate=f.speed.toFixed(1).replace('.',',')
   const remaining=cases[i].need-totalHits(s)
   card.querySelector('small').textContent=locked?'До открытия ещё '+remaining+' верных ответов':f.running?f.accuracy+'% · '+rate+' шт/мин · '+cash(f.income)+'/мин':'Сеть не настроена · '+cash(cases[i].price)+' за ответ'
   if(!lab&&!locked)card.querySelector('small').textContent+=' · '+(results[i]>=projectGoal?'✓':results[i]+'/'+projectGoal)
   if(lab&&!locked){
    const detail=$('share'+i)
    detail.hidden=!f.running
    const content='За успех · '+trainingLabel(f)
    if(detail.dataset.label!==content){detail.innerHTML=content;detail.dataset.label=content}
    card.querySelector('small').textContent+=' · '+(f.running?f.load:cases[i].power)+' ед.'
   }
  }
 })
 if(dialog.open&&$('pc'))updateShop()
}
function updateShop(){
 const pc=$('pc'),price=Number(pc.dataset.price)
 $('pcCash').textContent=cash(s.cash)
 $('buyPart').disabled=!price||s.cash<price
 $('buyPart').textContent=!price?'Максимальный уровень':(s.cash<price?'Нужно ':pc.dataset.action+' · ')+cash(price)
}
function accuracyPreview(next){
 const active=flow.running
 const value=sim=>active?sim.flows[s.index].accuracy+'%':'+'+sim.hardware+' п. п.'
 return (active?'Точность сети':'Бонус точности')+'<b>'+value(simulation)+(next&&value(next)!==value(simulation)?' → '+value(next):'')+'</b>'
}
function shop(k='gpu'){
 if(lab){
  const r=s.racks.findIndex(row=>row.length<unitLimit)
  return r>=0?rackShop(r,s.racks[r].length):s.racks.length<rackLimit?rackShop(s.racks.length,0):rackShop(0,0)
 }
 const price=parts[k].cost[s[k]],future=price&&simulate({...s,[k]:s[k]+1})
 const spec={gpu:'Ур. '+(s.gpu+1),cpu:2*(s.cpu+1)+' яд.',ram:8*(s.ram+1)+' ГБ'}
 show('Мой ПК <span class="pcCash" id="pcCash"></span>',`<section id="pc" data-part="${k}" data-price="${price||0}" data-action="Улучшить" style="--part:${parts[k].color}">
 <div class="pcVisual">${computerArt()}${Object.keys(parts).map(id=>'<button data-id="'+id+'" class="partSelect '+id+'" aria-label="'+parts[id].title+'" aria-pressed="'+(k===id)+'"></button>').join('')}</div>
 <div class="pcOptions"><div class="partTabs">${Object.keys(parts).map(id=>'<button data-id="'+id+'" aria-pressed="'+(k===id)+'">'+parts[id].title+'<b>'+spec[id]+'</b></button>').join('')}</div>
 <div class="pcDelta">Скорость сетей<b>${100+simulation.bonus}%${future?' → '+(100+future.bonus)+'%':''}</b></div>
 <div class="pcDelta">${accuracyPreview(future)}</div>
 <button id="buyPart"></button></div></section>`)
 $('pc').querySelectorAll('[data-id]').forEach(el=>el.onclick=()=>shop(el.dataset.id))
 $('buyPart').onclick=()=>{
  if(!price||s.cash<price)return
  s.cash-=price;s[k]++;refresh();save();shop(k);$('pc').classList.add('installed')
 }
 updateShop()
}
function rackShop(r,u){
 const {price,title,racks}=rackOffer(s,r,u),next=price&&simulate({...s,racks})
 const speed=sim=>Math.round((100+sim.bonus)*sim.efficiency)+'%'
 const action=r===s.racks.length?'Купить стойку':u===s.racks[r].length?'Установить':'Улучшить'
 show('Лаборатория <span class="pcCash" id="pcCash"></span>',`<section id="pc" data-price="${price||0}" data-action="${action}" style="--part:#84f6e2">
 ${rackArt(r,u)}
 <div class="pcOptions"><div id="slotTitle">${title}</div>
 <div class="pcDelta">Мощность<b>${simulation.capacity}${next&&next.capacity!==simulation.capacity?' → '+next.capacity:''}</b></div>
 <div class="pcDelta">Скорость сетей<b>${speed(simulation)}${next?' → '+speed(next):''}</b></div>
 <button id="buyPart"></button>
 <small>Бонус точности · +${simulation.hardware}${next&&next.hardware!==simulation.hardware?' → +'+next.hardware:''} из ${hardwareLimit} п. п.</small></div></section>`)
 $('racks').querySelectorAll('button').forEach(b=>b.onclick=()=>rackShop(+b.dataset.r,+b.dataset.u))
 $('buyPart').onclick=()=>{
  if(!installHardware(s,r,u))return
  refresh();save();rackShop(r,u);chime()
  $('racks').querySelector('[aria-pressed=true]').animate([{filter:'brightness(2)'},{filter:'none'}],600)
 }
 updateShop()
}
const warehouseIcons=[null,
 'M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M6 8v8m4-8v8m3-8v8m5-8v8',
 'M5 4h14v16H5zM8 12l3 3 5-6',
 'M9 3a3 3 0 1 0 .01 0M3 20v-4q0-5 6-5M12 12h9v9h-9zm4 0v3',
 'M3 6a2 2 0 1 0 4 0a2 2 0 1 0-4 0M8 6h9a3 3 0 1 1 0 6H7a3 3 0 1 0 0 6h13m-3-3 3 3-3 3',
 'M3 21h18l-3-16H6zM8 11q4-6 8 0m-4 2 2-4',
 'M3 17v-6h4V5h6v12H3m14-14v15h5M4 19a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0m7 0a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0',
 'M3 20h18M6 16v-3m5 3v-5m5 5V9M4 10l5-5 4 2 6-5']

function suggestTrial(){
 const active=[...flow.active].filter(i=>i)
 return active.sort((a,b)=>trialPrice(s,a)-trialPrice(s,b))[0]||1
}
function trialText(r){
 const b=trialBonus(r)
 const extra=['Резонанс · +5% скорости за каждую полезную связь с другим нейроном','Экономия · −20% нагрузки сети (до −80%)','Самообучение · +1% скорости за 10 успехов (до +20%)']
 return '+'+b.speed+'% скорости'+(b.accuracy?' · +'+b.accuracy+' п. п. точности':'')+(b.reward?' · +'+cash(b.reward)+' за успех':'')+(b.trait>=0?'<small>✦ '+extra[b.trait]+'</small>':'')
}
function updateTrialPrice(){
 const btn=$('runTrial'),price=trialPrice(s,+btn.dataset.node)
 btn.disabled=s.cash<price
 btn.textContent=btn.disabled?'Не хватает '+cash(price-s.cash):'Начать эксперимент · '+cash(price)
}
function legacyOptions(pending,i){
 const creating=pending.creating,randomDraw=creating&&i===0
 return pending.choices.map((r,n)=>{
  if(randomDraw){
   const id=pending.nodes[n]
   const role=['Планирование','Проверка','Автономность','Интеллект'][id-4]
   return `<button data-pick="${n}" style="--q:${spectra[r.grade]};--delay:${n*.13}s"><b>${names(id)}</b><em>${grades[r.grade]}</em><small>${role} · ${trialText(r)}</small></button>`
  }
  let forecast=''
  if(!creating){
   const copy=structuredClone(s)
   finishTrial(copy,n)
   const after=simulate(copy)
   forecast=flow.running&&flow.active.has(i)?flow.accuracy+'% → '+after.flows[s.index].accuracy+'% · '+delta(after.income-simulation.income):'Вне сети'
  }
  return '<button data-pick="'+n+'" style="--q:'+spectra[r.grade]+';--delay:'+n*.13+'s"><b>'+grades[r.grade]+'</b><em>'+forecast+'</em><span>'+trialText(r)+'</span></button>'
 }).join('')
}
function riskOptions(pending){
 const {i,result,creating}=pending,g=result.grade,chance=riskChances[g]
 const next={...result,grade:g+1}
 let forecast=''
 if(!creating&&flow.running&&flow.active.has(i)){
  const copy=structuredClone(s)
  finishTrial(copy)
  const after=simulate(copy)
  forecast='<div class="riskForecast">'+flow.accuracy+'% → '+after.flows[s.index].accuracy+'% · '+delta(after.income-simulation.income)+'</div>'
 }
 return `<div class="riskCard"><strong>${grades[g]} · ${g+1} / 6</strong>
 <div class="riskSteps">${spectra.map((c,k)=>'<i style="background:'+(k<=g?c:'#34405c')+'"></i>').join('')}</div>
 ${trialText(result)}${forecast}</div>
 <button id="bankTrial">${creating?'Забрать нейрон':'Закрепить результат'}</button>
 ${chance?`<button id="riskTrial">Разогнать · ${chance}% успеха<small>${grades[g+1]} · ${trialText(next)}</small></button>
 <small class="riskWarning">${100-chance}% риска потерять ${creating?'новый нейрон':'результат этого опыта'}. ${creating?'Сеть останется прежней.':'Старый нейрон сохранится.'}</small>`:'<small>Максимальный разгон. Все три бонуса действуют вместе.</small>'}`
}
function trialPanel(i){
 const pending=s.pendingTrial
 if(pending){
  if(pending.index!==s.index)openTask(pending.index)
  i=pending.i
 }
 const creating=pending?pending.creating:i===0
 const current=project.results?.[i],result=pending?.result
 const grade=result?.grade??current?.grade
 const color=spectra[grade]||'#87eefa'
 const title=creating&&!i?task.title:names(i)
 const details=creating?i?nodeDescription(i):'Возможные открытия · '+undiscovered(project).map(names).join(' · '):
  'Сейчас · '+(current?grades[current.grade]+' · '+trialText(current):'Базовая версия')
 const breakdown=flow.running&&!creating?`<small>Точность ${flow.accuracy}% · Связи ${flow.wiring} · Опыты +${flow.training}/${trialLimit} · Техника +${simulation.hardware}/${hardwareLimit}</small>`:''
 const intro=`<p>${creating?'Выпадет один случайный нейрон.':'Первый результат гарантирован.'} Можно сразу закрепить его или рискнуть ради более сильного бонуса.</p>
 <small>Оплата один раз. Шанс успеха при разгоне</small>
 <div class="odds">${riskChances.map((v,k)=>'<b style="color:'+spectra[k+1]+'">'+v+'%</b>').join(' → ')}</div>
 <button id="runTrial" data-node="${i}"></button>`
 show(result?'Разгон нейрона':pending?'Завершите опыт':creating?'Новый нейрон':'Эксперимент',`<section id="trial" class="${result?'charging':''}" style="--q:${color};--pulse:${1.8-(result?.grade||0)*.26}s">
 <div class="specimen"><i>✦</i><div><strong>${title}</strong><small>${i?task.title:'Открыто нейронов · '+(8-undiscovered(project).length)+' / 8'}</small></div></div>
 <div class="installed">${details}${breakdown}</div><div class="options">
 ${!pending?intro:result?riskOptions(pending):legacyOptions(pending,i)}
 ${pending&&!creating?'<button id="keepTrial">Оставить прежний нейрон</button>':''}</div></section>`)
 function reveal(){
  save();refresh();trialPanel(i)
  const buttons=$('trial').querySelector('.options')
  buttons.inert=true
  setTimeout(()=>buttons.inert=false,450)
  if(playing)tone(68+4*s.pendingTrial.result.grade,ac.currentTime,.55,.07)
 }
 if(!pending){
  updateTrialPrice()
  $('runTrial').onclick=()=>{if(startTrial(s,i))reveal()}
  return
 }
 function pick(n){
  if(s.pendingTrial!==pending||!finishTrial(s,n))return
  const old=simulation.income,before=flow.accuracy
  if(creating)i=pending.nodes?.[n]??pending.i
  dialog.close();selected=null
  if(creating)resize()
  refresh();save()
  if(n<0)return say('Нейрон сохранён без изменений')
  chime()
  $('n'+i).animate([{filter:'brightness(3)'},{filter:'none'}],850)
  if(creating){
   $('n'+i).querySelector('.core').animate([{transform:'scale(.25)'},{transform:'scale(1.2)',offset:.65},{transform:'scale(1)'}],620)
   return say('Открыт · '+names(i)+' · '+grades[project.results[i].grade])
  }
  say((flow.running?before+'% → '+flow.accuracy+'%':grades[project.results[i].grade])+' · '+delta(simulation.income-old))
 }
 if(!creating)$('keepTrial').onclick=()=>pick(-1)
 for(const btn of $('trial').querySelectorAll('[data-pick]'))btn.onclick=()=>pick(+btn.dataset.pick)
 if(!result)return
 $('bankTrial').onclick=()=>pick(0)
 if($('riskTrial'))$('riskTrial').onclick=()=>{
  if(s.pendingTrial!==pending)return
  if(pushTrial(s))return reveal()
  save();refresh()
  if(playing)tone(46,ac.currentTime,.6,.07)
  show('Разгон сорвался',`<p>«${title}» · ступень ${result.grade+1} из 6</p><p>${creating?'Новый нейрон потерян. Сеть осталась прежней.':'Бонус этого опыта потерян. Прежний нейрон продолжает работать.'}</p><button id="doneTrial">Вернуться к сети</button>`)
  $('doneTrial').onclick=()=>dialog.close()
 }
}
