const $=id=>document.getElementById(id),dialog=document.querySelector('dialog')
let s=fresh()
const key=devLab?'synapse.lab.1':lab?campaignKey:pcKey
try{
 const saved=JSON.parse(localStorage.getItem(key))
 if(departure&&saved?.trip!==departure.id){
  s.cash=departure.cash
  s.trip=departure.id
  s.arriving=true
 }else if(saved)s=saved
 if(lab)s.news=s.news.filter(id=>s.xp[id]>=skillGoal)
 const sound=localStorage.getItem('synapse.sound')
 if(sound!==null)s.sound=sound==='true'
}catch{}
// The former four-node surgery graph used different operations.
if(lab&&s.projects[0].experience===undefined){
 const old=s.projects[0]
 s.projects[0]=newNetwork()
 s.projects[0].levels.splice(1,4,old.levels[1],old.levels[3],old.levels[2],old.levels[4])
 if(old.edges.includes("01")&&["2","4"].some(i=>old.edges.includes("1"+i)&&old.edges.includes(i+"3")))s.projects[0].edges=[...surgery.auto]
}
// Keep previously used and upgraded nodes in existing laboratory saves.
if(lab&&!s.projects[0].purchases){
 const p=s.projects[0]
 p.purchases=[4,5,6,7].filter(i=>p.levels[i]>1||p.edges.some(e=>e.includes(String(i))))
}
if(lab){migrateNetworks(s);migrateHardware(s);advanceProjects(s)}
else{
 if(s.projects.length>cases.length){
  try{localStorage.setItem(key+'.beforeSix',JSON.stringify(s))}catch{}
  s.projects=s.projects.slice(0,cases.length)
 }
 s.index=Math.min(s.index,unlocked(s)-1)
}
function save(){try{localStorage.setItem(key,JSON.stringify(s));localStorage.setItem('synapse.sound',String(s.sound))}catch{}}
const historyLog=cases.map(()=>[])
let project,task,flow,simulation,W,H,band,dust,coords,selected=null,drag=null,scale=1,notice,prev=performance.now()
const names=i=>i?task.ops[i-1][0]:task.source
const cash=n=>'$'+n.toLocaleString('en-US')
const compact=n=>n>=1000000?'$'+(n/1000000).toFixed(1)+'M':n>=10000?'$'+(n/1000).toFixed(1)+'K':cash(n)
const delta=n=>n?(n>0?'+':'−')+cash(Math.abs(n))+'/мин':'Доход прежний'
function say(text,loss=false){
 clearTimeout(notice)
 $('note').textContent=text;$('note').hidden=false
 $('note').style.color=loss?'#ffa593':'#8effdf'
 notice=setTimeout(()=>$('note').hidden=true,2000)
}
// Curved, forked dendrites in local coordinates, behind the lit membrane.
function dendrites(i){
 let branches=''
 for(let j=0;j<15;j++){
  const angle=j*24+6*Math.sin(7*j+i),r=72+18*Math.cos(j*2.4+i)
  branches+='<g transform="rotate('+angle+')"><path d="M40 0 Q59 -9 '+r+' 5 M'+(r*.83)+' 0 l9 -10"/><circle cx="'+r+'" cy="5" r="2.1"/></g>'
 }
 return '<svg class="branches" viewBox="-50 -50 100 100" aria-hidden="true">'+branches+'</svg>'
}
function openTask(index){
 if(index>=unlocked(s))return
 drawer(false);dialog.close();s.index=index;task=cases[index];project=s.projects[index]
 selected=drag=null;$('note').hidden=true
 $('title').textContent=task.title
 renderNodes()
 save()
 $('job'+index).scrollIntoView({block:'nearest'})
}
function renderNodes(){
 const count=task.costs?task.ops.length:4
 $('board').classList.toggle('surgery',!!task.costs)
 $('nodes').innerHTML=Array.from({length:count+1},(_,i)=>{
  const color=lab?(traits[nodeSkill(task,i)]?.[1]??'#c1ccdf'):['#6ceaff','#c798ff','#ffaf82','#65ffd0','#a5c4ff'][i]
  const content=i?'<svg viewBox="0 0 24 24"><path d="'+(i===8?traitIcons[3]:task.warehouse?warehouseIcons[i]:art[task.ops[i-1][1]])+'"/></svg>':'<canvas id="scene" width="720" height="368"></canvas>'
  if(!i)return '<button id="n0" class="source" aria-label="'+task.source+'">'+content+'</button>'
  return '<button id="n' +i+'" style="--c:'+color+';--offset:-'+(i*.71)+'s" aria-label="'+names(i)+'">'+dendrites(i)+'<span class="core">'+content+'<span class="rank"></span></span><span class="name">'+names(i)+'</span></button>'
 }).join('')
 for(let i=0;i<=count;i++)$('n'+i).onclick=e=>{if(e.detail===0)choose(i)}
 resize();refresh();animatePanel(performance.now(),true)
}
function resize(){
 W=$('board').clientWidth;H=$('board').clientHeight
 if(!W||!H)return
 const wide=W>H*1.1
 band=Math.round(Math.min(158,W*.435,H*(wide?.245:.205)))
 $('stage').style.setProperty('--band',band+'px')
 const h=H-band
 const dense=task.costs
 const size=dense?Math.max(36,Math.min(62,h*(wide?.26:.14),W*.15)):Math.max(38,Math.min(74,wide?h*.34:h*.18,W*.16))
 const layout=task.costs?networkLayout(wide):lab?(wide?[[.17,.46],[.59,.23],[.86,.46],[.425,.68]]:[[.5,.155],[.24,.445],[.5,.77],[.76,.445]]):wide?[[.14,.34],[.375,.59],[.625,.34],[.86,.59]]:[[.24,.18],[.76,.18],[.5,.47],[.5,.78]]
 coords=[{x:W/2,y:band/2},...layout.map(([x,y])=>({x:x*W,y:band+y*h}))]
 $('nodes').style.setProperty('--size',size+'px')
 coords.forEach(({x,y},i)=>{
  const el=$('n'+i);el.style.left=x+'px';el.style.top=y+'px'
 })
 const bg=$('bg')
 if(bg.width!==W||bg.height!==H){bg.width=W;bg.height=H;galaxy(bg.getContext('2d'))}
 const scene=$('scene'),density=2
 scene.width=Math.round(W*density)
 scene.height=band*density
 $('signals').width=W*density
 $('signals').height=H*density
 if(flow)animatePanel(performance.now(),true)
 drag=null;drawLines();placeRaise()
}
function endpoint(i){return i===-1?drag.p:i===0?{x:W/2,y:band}:coords[i]}
function curve(a,b){
 const A=endpoint(a),B=endpoint(b)
 const dx=B.x-A.x,dy=B.y-A.y,len=Math.hypot(dx,dy)||1
 let bend=0
 if(b!==-1){
  // Route around neighbouring buttons, including on short landscape screens.
  const radius=$('n1').offsetWidth/2
  let best=Infinity
  for(const curve of [0,45,-45,90,-90,140,-140,210,-210]){
   let cost=Math.abs(curve)*.05
   for(let j=1;j<20;j++){
    const f=j/20,offset=2*f*(1-f)*curve/len
    const x=A.x+dx*f-dy*offset,y=A.y+dy*f+dx*offset
    if(x<6||x>W-6||y<band||y>H-6)cost+=100
    coords.forEach((p,i)=>{
     if(i!==a&&i!==b)cost+=Math.max(0,radius+12-Math.hypot(p.x-x,p.y-y))
    })
   }
   if(cost<best){best=cost;bend=curve}
   if(!best)break
  }
 }
 return 'M'+A.x+' '+A.y+' Q'+((A.x+B.x)/2-dy*bend/len)+' '+((A.y+B.y)/2+dx*bend/len)+' '+B.x+' '+B.y
}
function drawLines(){
 const lines=project.edges.map(e=>{
  const d=curve(+e[0],+e[1]),ok=flow?.valid.includes(e),live=flow?.active.has(+e[0])
  const color=!live?'#8992ac':ok?'#5bfbe0':'#ffc88e'
  return '<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="7" opacity=".1"/><path data-link="'+e+'" d="'+d+'" fill="none" stroke="'+color+'" opacity=".8" stroke-width="1.5"/>'
 }).join('')
 $('lines').innerHTML=lines+'<path id="dragLine" stroke="#96f7ff" stroke-width="2.5" stroke-dasharray="5 5" fill="none"/>'
 cacheSignals()
}
function refresh(){
 simulation=simulate(s);flow=simulation.flows[s.index]
 const suggested=task.costs?networkTargets(project,selected,flow,project.edges):[]
 coords.forEach((p,i)=>{
  const b=$('n'+i)
  b.classList.toggle('active',flow.active.has(i))
  b.classList.toggle('selected',selected===i)
  b.classList.toggle('suggested',suggested.includes(i))
  if(!i)return
  const unpaid=task.costs&&locked(project,i)
  b.classList.toggle('unpaid',!!unpaid)
  const trait=lab&&traits[nodeSkill(task,i)]
  b.setAttribute('aria-label',names(i)+(trait?' · '+trait[0]:'')+(unpaid?' · Эксперимент за '+cash(task.costs[i]):''))
  const result=project.results?.[i]
  if(result){
   b.dataset.quality=result.grade
   b.style.setProperty('--q',spectra[result.grade])
   b.setAttribute('aria-label',b.getAttribute('aria-label')+' · '+grades[result.grade])
  }else delete b.dataset.quality
  b.dataset.level=project.levels[i]
  b.querySelector('.rank').textContent=unpaid?(s.pendingTrial?.index===s.index&&s.pendingTrial.i===i?'Выбор':'✦ '+cash(task.costs[i])):result?'✦'.repeat(result.grade+1):project.levels[i]>1?'★'.repeat(project.levels[i]):''
 })
 $('undo').disabled=!historyLog[s.index].length;$('clear').disabled=!project.edges.length
 drawLines();stats();hint()
}
function stats(){
 updatePanels()
 $('cash').textContent=compact(s.cash);$('income').textContent=compact(simulation.income)+'/мин'
}
function hint(){
 placeRaise()
 const el=$('tip')
 if(selected!==null){
  if(task.costs){
   const trait=traits[nodeSkill(task,selected)]
   el.textContent=task===surgery&&selected===2&&locked(project,4)?'Контур показывает, что удалить. Передайте его врачу'+(locked(project,6)?'.':' или роботу.'):(trait?trait[0]+' · ':'')+task.roles[selected]
   return
  }
  if(!selected){el.textContent='Теперь коснитесь нужной операции.';return}
  el.textContent=names(selected)+' · '+(project.results?.[selected]?grades[project.results[selected].grade]:'✦ Эксперимент')+' · Выберите следующий узел.'
  return
 }
 if(lab){el.textContent=labHint();return}
 const missing=task.good.find(e=>!project.edges.includes(e)&&flow.active.has(+e[0]))
 const extra=project.edges.find(e=>!task.good.includes(e))
 el.textContent=!project.edges.length?task.hint:!flow.running?'Доведите сигнал до «'+names(3)+'».':missing?'Подсказка · '+names(+missing[0])+' → '+names(+missing[1]):extra?'Проверьте лишнюю связь «'+names(+extra[0])+' → '+names(+extra[1])+'».':'Схема готова. Коснитесь нейрона, затем ✦ для эксперимента.'
}
function edit(edges,remember=true){
 if(remember&&sameWires(project.edges,edges)){selected=null;refresh();return say('Такая схема уже собрана')}
 const old=simulation.income,log=historyLog[s.index]
 if(remember){log.push(project.edges);if(log.length>50)log.shift()}
 selected=null
 if(lab)setLabEdges(s,edges)
 else project.edges=edges
 refresh();save()
 const gain=simulation.income-old
 say(!edges.length?'Связи сброшены':!flow.running?(lab?'Связь создана':'Продолжите цепочку до «'+names(3)+'»'):delta(gain)+' · '+flow.accuracy+'%',gain<0)
 if(lab&&flow.running&&simulation.efficiency<1)say(delta(gain)+' · Перегрузка · скорость '+Math.round(simulation.efficiency*(100+simulation.bonus))+'%',true)
 if(playing)tone(gain<0?52:74,ac.currentTime,.32,.05)
}
function connect(a,b){
 return lab?labWire(task,project.edges,a,b):withWire(project.edges,a,b)
}
function choose(i){
 if(task.costs&&locked(project,i))return trialPanel(i)
 if(selected===null||selected===i){selected=selected===i?null:i;refresh();return}
 if(!i)return say('Отсюда данные поступают в сеть',true)
 edit(connect(selected,i))
}
function point(e){
 const box=$('board').getBoundingClientRect()
 return {x:e.clientX-box.left,y:e.clientY-box.top}
}
function hit(p){
 return coords.findIndex(({x,y},i)=>{
  const el=$('n'+i)
  if(!i)return Math.abs(x-p.x)<=el.offsetWidth/2+4&&Math.abs(y-p.y)<=Math.max(23,el.offsetHeight/2+4)
  return Math.hypot(x-p.x,y-p.y)<=Math.max(27,el.offsetWidth/2+5)
 })
}
function tapLine(p){
 for(const path of $('lines').querySelectorAll('[data-link]')){
  const len=path.getTotalLength()
  for(let n=0;n<len;n+=6){
   const q=path.getPointAtLength(n)
   if(Math.hypot(q.x-p.x,q.y-p.y)>14)continue
   const e=path.dataset.link,without=project.edges.filter(l=>l!==e)
   const gain=simulate(s,without).income-simulation.income
   show(names(+e[0])+' → '+names(+e[1]),'<p>При удалении · '+delta(gain)+'</p><button id="remove">Удалить связь</button>')
   $('remove').onclick=()=>{dialog.close();edit(without)}
   return
  }
 }
 selected=null;refresh()
}
$('board').onpointerdown=e=>{
 if(!e.isPrimary||e.target.closest('#raise'))return
 const p=point(e),i=e.target.closest('.unpaid')?Number(e.target.closest('.unpaid').id.slice(1)):hit(p)
 drag={start:p,p,i,move:false}
 $('board').setPointerCapture(e.pointerId)
}
$('board').onpointermove=e=>{
 if(!drag||!e.isPrimary||drag.i<0)return
 const p=point(e)
 if(!drag.move&&Math.hypot(drag.start.x-p.x,drag.start.y-p.y)<7)return
 drag.p=p;drag.move=true
 $('dragLine').setAttribute('d',curve(drag.i,-1))
 const i=hit(p)
 if(i>0&&i!==drag.i){
  if(task.costs){
   const unavailable=[drag.i,i].find(n=>locked(project,n))
   if(unavailable)return say(names(unavailable)+' · '+cash(task.costs[unavailable]))
  }
  const forecast=simulate(s,connect(drag.i,i)),after=forecast.flows[s.index]
  if(task.costs){
   say(after.running?after.accuracy+'% · '+delta(forecast.income-simulation.income):names(i))
   return
  }
  say(after.running?after.accuracy+'% · '+delta(forecast.income-simulation.income):'Затем подключите «'+names(3)+'»',forecast.income<simulation.income)
 }else $('note').hidden=true
}
$('board').onpointerup=e=>{
 if(!drag||!e.isPrimary)return
 const {i,move}=drag;drag=null;$('dragLine').removeAttribute('d')
 const p=point(e),j=hit(p)
 if(move||(i>=0&&j>=0&&i!==j)){
  $('note').hidden=true
  if(task.costs){
   const unavailable=[i,j].find(n=>locked(project,n))
   if(unavailable)return trialPanel(unavailable)
  }
  if(j>0&&j!==i)edit(connect(i,j))
  else if(j===0)say('Начните с источника данных',true)
 }else if(i>=0)choose(i)
 else tapLine(p)
}
$('board').onpointercancel=()=>{drag=null;drawLines();placeRaise()}
$('auto').onclick=()=>edit([...task.auto])
$('clear').onclick=()=>edit([])
$('undo').onclick=()=>{const prior=historyLog[s.index].pop();if(prior)edit(prior,false)}
$('pace').onclick=()=>{scale=({1:2,2:5,5:10,10:1})[scale];$('pace').textContent='×'+scale}
function show(title,body){
 $('contents').innerHTML='<h2>'+title+'</h2>'+body
 dialog.showModal()
 dialog.scrollTop=0
}
function enterLab(){
 if(lab||!stageProgress(s).complete)return
 if(!s.departure){
  s.departure={cash:s.cash,id:Date.now()}
  try{localStorage.setItem(pcKey,JSON.stringify(s))}
  catch{
   delete s.departure
   dialog.close();drawer(false)
   return say('Не удалось сохранить баланс. Проверьте хранилище браузера.',true)
  }
 }
 const url=new URL(location.href)
 url.searchParams.delete('pc')
 location.replace(url)
}
function menu(){
 const musicLabel=()=>s.sound?'Выключить музыку':'Включить музыку'
 show('Меню','<button id="restart">Начать заново</button>'+
  '<button id="audio">'+musicLabel()+'</button>'+
  '<button id="replay">Повторить вступление</button>'+
  '<button id="dev" class="current">'+(lab?'← Вернуться на ПК':'Лаборатория · уровень 2')+'<small>Режим разработчика</small></button>')
 $('dev').onclick=()=>{
  save()
  const url=new URL(location.href)
  if(lab){url.searchParams.delete('lab');url.searchParams.set('pc','1')}
  else url.searchParams.set('lab','1')
  location.replace(url)
 }
 $('restart').onclick=confirmRestart
 $('audio').onclick=()=>{
  s.sound=!s.sound
  music(s.sound);save()
  $('audio').textContent=musicLabel()
 }
 $('replay').onclick=playFilm
}
function confirmRestart(){
 show('Начать заново?',(s.departure?'<p>Вы начнёте новую партию на ПК и потеряете доступ к лаборатории этой партии.</p>':'<p>Только этот уровень. Все сети, улучшения и деньги этой партии будут потеряны.</p>')+
  '<button id="cancelRestart">Отмена</button><button id="confirmRestart">Начать заново</button>')
 $('cancelRestart').onclick=menu
 $('cancelRestart').focus()
 $('confirmRestart').onclick=()=>{
  s={...fresh(),sound:s.sound,trip:departure?.id}
  historyLog.forEach(log=>log.length=0)
  cameraTimes.fill(0)
  scale=1;$('pace').textContent='×1'
  openTask(0)
 }
}
$('menu').onclick=menu;$('title').onclick=()=>drawer(true);$('close').onclick=()=>dialog.close()
function ensureMusic(e){
 if(!s.sound||document.hidden||e?.target?.closest?.('#filmSound,#audio'))return
 if(!playing||ac?.state!=='running')music(true)
}
document.addEventListener('pointerup',ensureMusic,true)
document.addEventListener('keydown',ensureMusic,true)
ensureMusic()
document.addEventListener('visibilitychange',()=>{
 if(film)film.previous=null
 prev=performance.now();save()
 if(document.hidden)ac?.suspend();else ensureMusic()
})
window.addEventListener('pagehide',save)
let nextWarning=0
function frame(now){
 if(film){filmFrame(now);requestAnimationFrame(frame);return}
 const dt=Math.min(.2,(now-prev)/1000);prev=now
 if(!document.hidden&&simulation.count){
  if(lab)s.world.seconds+=dt*scale
  const old=unlocked(s),discoveries=s.news?.length,finished=lab||stageProgress(s).complete
  let changed=false
  simulation.flows.forEach((f,i)=>{
   if(!f.running)return
   const p=s.projects[i],done=p.done,hits=p.hits
   s.cash+=tick(p,cases[i],f,dt*scale)
   if(done!==p.done){
    changed=true
    if(lab)worldOutcome(s,f,p.done-done,p.hits-hits,i)
    if(p.hits===hits){
     flashError(i)
     if(task.costs&&i===s.index&&!dialog.open&&!drag&&now>nextWarning){
      say(f.reason,true);nextWarning=now+5200
     }
    }
    else if(lab)researchHits(s,i,f,p.hits-hits)
   }
   $('orbit'+i).style.transform='rotate('+p.progress+'turn)'
  })
  if(changed){
   const discoveriesNow=lab?advanceProjects(s):[]
   if(lab)advanceEra(s)
   if(lab&&s.news.length>discoveries){
    refresh();say(traits[s.news[0]][0]+' · скорость +15%');chime()
   }else{
    if(lab){simulation=simulate(s);flow=simulation.flows[s.index]}
    stats()
   }
   save()
   if(discoveriesNow.length){
    $('techMap')?.onDiscovery?.()
    say('✦ '+discoveriesNow.map(t=>t.name).join(' · '))
    chime()
    if(s.world.ending){
     if(dialog.open)dialog.addEventListener('close',()=>{if(s.world.ending&&!dialog.open)worldFinale()},{once:true})
     else worldFinale()
    }
   }
   if(!finished&&stageProgress(s).complete){
    chime()
    say('Лаборатория открыта!')
   }
   if(unlocked(s)>old){say('Новое задание · '+cases[old].title);chime()}
  }
 }
 animatePanel(now)
 requestAnimationFrame(frame)
}
initPanels()
if(lab)initLab()
openTask(s.index)
if(departure&&s.arriving)playFilm(true)
else if(!lab&&firstScreening())playFilm()
new ResizeObserver(resize).observe($('board'))
requestAnimationFrame(frame)
