const $=id=>document.getElementById(id),dialog=document.querySelector('dialog')
let s=fresh()
const key='synapse.v0.5.0'
try{s=JSON.parse(localStorage.getItem(key))||s}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{}}
const historyLog=cases.map(()=>[])
let project,task,flow,simulation,W,H,dust,coords,selected=null,drag=null,scale=1,paused=false,notice,prev=performance.now()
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
 $('nodes').innerHTML=[0,1,2,3,4].map(i=>{
  const color=['#6ceaff','#c798ff','#ffaf82','#65ffd0','#a5c4ff'][i]
  const content=i?'<svg viewBox="0 0 24 24"><path d="'+art[task.ops[i-1][1]]+'"/></svg>':'<canvas id="scene" width="720" height="368"></canvas>'
  return '<button id="n'+i+'" style="--c:'+color+'" aria-label="'+names(i)+'">'+(i?dendrites(i):'')+'<span class="core">'+content+'<span class="rank"></span></span><span class="name">'+names(i)+'</span></button>'
 }).join('')
 for(let i=0;i<5;i++)$('n'+i).onclick=e=>{if(e.detail===0)choose(i)}
 previewTime=0
 resize();refresh();animatePanel(performance.now(),true);save()
 $('job'+index).scrollIntoView({block:'nearest'})
}
function resize(){
 W=$('board').clientWidth;H=$('board').clientHeight
 if(!W||!H)return
 const wide=W>H*1.22
 const camera=Math.min(210,wide?W*.225:W*.54,wide?H*.78:H*.365)
 $('nodes').style.setProperty('--camera',camera+'px')
 const size=Math.max(36,Math.min(74,wide?H*.245:H*.13,W*.15))
 coords=(wide?[[.132,.46],[.387,.24],[.387,.68],[.64,.46],[.864,.46]]:[[.5,.125],[.24,.365],[.76,.365],[.5,.57],[.5,.81]]).map(([x,y])=>({x:x*W,y:y*H}))
 $('nodes').style.setProperty('--size',size+'px')
 coords.forEach(({x,y},i)=>{
  const el=$('n'+i);el.style.left=x+'px';el.style.top=y+'px'
  el.classList.toggle('source',i===0)
 })
 const bg=$('bg')
 if(bg.width!==W||bg.height!==H){bg.width=W;bg.height=H;galaxy(bg.getContext('2d'))}
 drag=null;drawLines();placeRaise()
}
function endpoint(i){return i===-1?drag.p:coords[i]}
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
    if(x<6||x>W-6||y<6||y>H-6)cost+=100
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
  return '<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="9" opacity=".12"/><path data-link="'+e+'" d="'+d+'" fill="none" stroke="'+color+'" stroke-width="2"/>'+
   (live?[0,.65].map(t=>'<circle r="3.2" fill="#fff" style="filter:drop-shadow(0 0 4px '+color+')"><animateMotion path="'+d+'" dur="1.3s" begin="-'+t+'s" repeatCount="indefinite"/></circle>').join(''):'')
 }).join('')
 $('lines').innerHTML=lines+'<path id="dragLine" stroke="#96f7ff" stroke-width="2.5" stroke-dasharray="5 5" fill="none"/>'
 if(paused)$('lines').pauseAnimations()
}
function refresh(){
 simulation=simulate(s);flow=simulation.flows[s.index]
 const {count,capacity,loss}=simulation
 $('count').textContent='ОЗУ '+count+'/'+capacity+(loss?' · −'+loss+'%':'')
 $('count').classList.toggle('overload',loss>0)
 $('count').setAttribute('aria-label','Улучшить ОЗУ. Сетей '+count+' из '+capacity+'. Потеря скорости '+loss+'%')
 coords.forEach((p,i)=>{
  const b=$('n'+i)
  b.classList.toggle('active',flow.active.has(i))
  b.classList.toggle('selected',selected===i)
  b.dataset.level=project.levels[i]
  b.querySelector('.rank').textContent=i&&project.levels[i]>1?'★'.repeat(project.levels[i]):''
 })
 $('undo').disabled=!historyLog[s.index].length;$('clear').disabled=!project.edges.length
 drawLines();stats();hint()
}
function stats(){
 updatePanels()
 $('n0').classList.toggle('failed',flow.running&&project.correct===false)
 $('n0').querySelector('.name').textContent=task.source+(!flow.running?' · пример':project.done?(project.correct?' · +'+cash(task.price):' · ошибка'):'')
 $('cash').textContent=compact(s.cash);$('income').textContent=compact(simulation.income)+'/мин'
}
function hint(){
 placeRaise()
 const el=$('tip')
 if(selected!==null){
  if(!selected){el.textContent='Теперь коснитесь нужной операции.';return}
  el.textContent=names(selected)+' · '+(project.levels[selected]===3?'максимум':'ур. '+project.levels[selected])+' · Выберите следующий узел.'
  return
 }
 const missing=task.good.find(e=>!project.edges.includes(e)&&flow.active.has(+e[0]))
 const extra=project.edges.find(e=>!task.good.includes(e))
 el.textContent=!project.edges.length?task.hint:!flow.running?'Доведите сигнал до «'+names(3)+'».':missing?'Подсказка · '+names(+missing[0])+' → '+names(+missing[1]):extra?'Проверьте лишнюю связь «'+names(+extra[0])+' → '+names(+extra[1])+'».':'Схема готова. Коснитесь нейрона, чтобы ускорить его.'
}
function edit(edges,remember=true){
 if(remember&&JSON.stringify(project.edges)===JSON.stringify(edges)){selected=null;refresh();return say('Такая схема уже собрана')}
 const old=simulation.income,log=historyLog[s.index]
 if(remember){log.push(project.edges);if(log.length>50)log.shift()}
 selected=null;project.edges=edges;refresh();save()
 const gain=simulation.income-old
 say(!edges.length?'Связи сброшены':!flow.running?'Продолжите цепочку до «'+names(3)+'»':delta(gain)+' · '+flow.accuracy+'%',gain<0)
 if(playing)tone(gain<0?52:74,ac.currentTime,.32,.05)
}
function choose(i){
 if(selected===null||selected===i){selected=selected===i?null:i;refresh();return}
 if(!i)return say('Отсюда данные поступают в сеть',true)
 edit(withWire(project.edges,selected,i))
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
 const p=point(e),i=hit(p)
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
  const forecast=simulate(s,withWire(project.edges,drag.i,i)),after=forecast.flows[s.index]
  say(after.running?after.accuracy+'% · '+delta(forecast.income-simulation.income):'Затем подключите «'+names(3)+'»',forecast.income<simulation.income)
 }else $('note').hidden=true
}
$('board').onpointerup=e=>{
 if(!drag||!e.isPrimary)return
 const {i,move}=drag;drag=null;$('dragLine').removeAttribute('d')
 const p=point(e),j=hit(p)
 if(move){
  $('note').hidden=true
  if(j>0&&j!==i)edit(withWire(project.edges,i,j))
  else if(j===0)say('Начните с источника данных',true)
 }else if(i>=0)choose(i)
 else tapLine(p)
}
$('board').onpointercancel=()=>{drag=null;drawLines();placeRaise()}
$('auto').onclick=()=>edit([...task.auto])
$('clear').onclick=()=>edit([])
$('undo').onclick=()=>{const prior=historyLog[s.index].pop();if(prior)edit(prior,false)}
$('pace').onclick=()=>{scale=({1:2,2:5,5:10,10:1})[scale];$('pace').textContent='×'+scale}
$('pause').onclick=()=>{
 paused=!paused;$('nodes').classList.toggle('paused',paused);$('pause').classList.toggle('stopped',paused);$('pause').setAttribute('aria-label',paused?'Продолжить':'Пауза')
 $('lines')[paused?'pauseAnimations':'unpauseAnimations']()
}
function show(title,body){
 $('contents').innerHTML='<h2>'+title+'</h2>'+body
 dialog.showModal()
}
function menu(){
 const count=unlocked(s)
 show('Синапс · '+count+' из '+cases.length,'<p>Соединяйте узлы пальцем или двумя касаниями. Нажмите на линию для удаления. Каждая настроенная сеть продолжает зарабатывать. Для усиления коснитесь нейрона и нажмите ↑. Бирюзовые линии помогают решению, оранжевые можно улучшить. Новые задания открываются за верные ответы всех сетей. Коснитесь значка справа, чтобы открыть сеть. Протяните связь от анимации к нейрону.</p>'+
 '<button id="tasksMenu">Задания</button><button id="partsMenu">Улучшения ПК</button>'+
 '<button id="replay">Первая мысль<small>Повторить вступление</small></button><button id="audio">Музыка · '+(s.sound?'вкл.':'выкл.')+'</button><a href="../brain/play.html">Открыть «Живой мозг»</a>')
 $('tasksMenu').onclick=()=>{dialog.close();drawer(true)}
 $('partsMenu').onclick=()=>shop()
 $('replay').onclick=playFilm
 $('audio').onclick=()=>{s.sound=!s.sound;music(s.sound);save();$('audio').textContent='Музыка · '+(s.sound?'вкл.':'выкл.')}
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
function frame(now){
 if(film){filmFrame(now);requestAnimationFrame(frame);return}
 const dt=Math.min(.2,(now-prev)/1000);prev=now
 if(!paused&&!document.hidden&&simulation.count){
  const old=unlocked(s)
  let changed=false
  simulation.flows.forEach((f,i)=>{
   if(!f.running)return
   const p=s.projects[i],done=p.done,hits=p.hits
   s.cash+=tick(p,cases[i],f,dt*scale)
   if(done!==p.done){
    changed=true
    if(p.hits===hits)flashError(i)
   }
   $('orbit'+i).style.transform='rotate('+p.progress+'turn)'
  })
  if(changed){
   stats();save()
   if(unlocked(s)>old){say('Новое задание · '+cases[old].title);chime()}
  }
 }
 animatePanel(now)
 requestAnimationFrame(frame)
}
initPanels()
openTask(s.index)
if(firstScreening())playFilm()
new ResizeObserver(resize).observe($('board'))
requestAnimationFrame(frame)
