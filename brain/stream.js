// Parallel tasks combine the skills reached by each input.
const streaming=location.hash!=='#experiments'
const roles={
 0:['Изображение','Кадры с камеры. Проведите линию от изображения к навыку, чтобы отправить ему кадры.'],
 8:['Распознавание','Читаю номера и узнаю объекты на изображении.'],
 2:['Память','Сверяю номер, лицо или голос с записями в базе.'],
 3:['Логика','Принимаю решение по правилам. Например, открывать ли шлагбаум.'],
 6:['Внимание','Выделяю нужную машину среди других машин и бликов.'],
 7:['Прогноз','Предсказываю, где окажется машина через секунду.'],
 1:['Звук','Запись голоса водителя. Соедините звук с памятью, чтобы сверить голос с образцом.'],
}
if(streaming)for(const [k,[name,description]] of Object.entries(roles)){
 kinds[k]=name;details[k]=description
}
const cameras=[
 {name:'Парковка',price:5,need:0,seconds:12,base:32,skills:[[8,64]],hint:'Прочитать номер на въезде.'},
 {name:'Пропускной пункт',price:8,need:0,seconds:18,base:16,skills:[[8,24],[2,28],[3,28]],hint:'Сверить номер со списком и решить, открыть ли шлагбаум.'},
 {name:'Ночная улица',price:10,need:25,seconds:16,base:18,skills:[[6,42],[8,36]],hint:'Выделить машину в свете фар и прочитать номер.'},
 {name:'Трасса',price:15,need:130,seconds:20,base:14,skills:[[6,25],[8,23],[7,34]],hint:'Выделить автомобиль и предсказать его положение.'},
 {name:'Поиск угнанных авто',price:22,need:380,seconds:25,base:16,skills:[[8,29],[2,51]],min:80,hint:'Сверить номер с базой розыска. Оплата от 80%.'},
 {name:'Тоннель',price:25,need:900,seconds:23,base:14,skills:[[6,22],[8,18],[7,25],[3,17]],hint:'Предсказать сближение машин и решить, когда включить предупреждение.'},
 {name:'Проверка водителя',price:32,need:1650,seconds:29,base:12,skills:[[8,22],[2,27],[2,35,1]],hint:'Сверить лицо и голос водителя с образцами.'},
 {name:'Пограничный контроль',price:50,need:2800,seconds:36,base:12,skills:[[6,17],[8,22],[2,23],[3,22]],min:90,hint:'Найти автомобиль в очереди, сверить номер и разрешить проезд. Оплата от 90%.'}
]
const places={0:[180,65],8:[180,191],2:[65,305],3:[295,305],6:[59,122],7:[301,122],1:[180,355]}
const counter=()=>({progress:0,done:0,hits:0,earned:0})
function area(k,id){
 const [x,y]=places[k]
 return {id,k,x,y,lv:1,xp:0}
}
function newStream(){
 return {...fresh(),nodes:[0,8,2,3].map(k=>area(k,k)),stream:true,unlocked:2,points:0,stage:1,done:0,hits:0,earned:0,gpu:0,cpu:0,ram:0,jobs:cameras.map(counter),
  edges:[{a:0,b:8,w:.1}]}
}
function prepareStreams(){
 s.unlocked=Math.max(s.unlocked,cameras.filter(c=>s.hits>=c.need).length)
 s.stage=1
 for(const [count,k] of [[3,6],[4,7],[7,1]])if(s.unlocked>=count&&!s.nodes.some(n=>n.k===k))
  s.nodes.push(area(k,s.serial++))
}
// Trace each source once. Each reachable skill contributes directly.
// A path cannot feed its own signal back into a skill to earn a bonus.
function traceInputs(){
 const paths=[]
 function walk(start,n,links,visited){
  for(const e of s.edges){
   if(e.sleep||e.a!==n.id||visited.includes(e.b))continue
   const target=node(e.b)
   if(isInput(target))continue
   const chain=[...links,e]
   paths.push({source:start.k,k:target.k,id:e.b,input:e.a,links:chain})
   walk(start,target,chain,[...visited,e.b])
  }
 }
 for(const n of s.nodes)if(isInput(n))walk(n,n,[],[n.id])
 return paths.sort((a,b)=>a.links.length-b.links.length)
}
// Only direct, meaningful handoffs earn a bonus. Count a wire once per job.
const handoffs=new Map([['6>8',.1],['8>7',.1],['8>2',.1],['2>3',.1],['7>3',.2]])
function route(camera,paths){
 const best=camera.skills.map(([k,,source=0])=>paths.find(p=>p.source===source&&p.k===k)||null)
 const used=new Set()
 const include=p=>p.links.forEach(e=>used.add(e))
 const visual=paths.find(p=>p.source===0)
 if(!visual)return {best:best.map(()=>null),used,accuracy:0,seconds:camera.seconds,synergy:null}
 const found=best.filter(Boolean)
 if(!found.some(p=>p.source===0))include(visual)
 found.forEach(include)
 // Two complementary incoming channels are enough. Extra wires cannot stack bonuses.
 let synergy=null
 for(const main of found){
  const second=paths.find(p=>p.id===main.id&&p.input!==main.input&&
   camera.skills.some(([k,,source=0])=>k===p.k&&source===p.source)&&
   (isInput(node(p.input))||camera.skills.some(([k])=>k===node(p.input).k)))
  if(!second)continue
  include(second)
  synergy={id:main.id,inputs:[main.input,second.input]}
  break
 }
 const bonuses=new Map()
 for(const p of paths){
  const from=node(p.input).k
  const boost=handoffs.get(from+'>'+p.k)
  const line=p.links.at(-1)
  if(!boost||bonuses.has(line)||p.source!==0||!found.some(g=>g.k===p.k&&g.source===0))continue
  if(from!==7&&!found.some(g=>g.k===from&&g.source===0))continue
  include(p)
  bonuses.set(line,boost)
 }
 const raw=camera.skills.reduce((total,g,i)=>total+(best[i]?g[1]:0),camera.base)
 const accuracy=Math.min(100,Math.round(raw+(synergy?4:0)))
 const speed=1+.08*Math.max(0,found.length-1)
 return {best,used,accuracy,bonuses,seconds:camera.seconds/speed/(synergy?1.15:1),synergy}
}
const usd=n=>(n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US',{maximumFractionDigits:1})
const signed=n=>(n>0?'+':'')+usd(n)
const tenth=n=>Math.round(n*10)/10
const speedText=n=>n.toFixed(1).replace('.',',')
const parts={
 gpu:{title:'Видеокарта',cost:[25,100,350,1000,4000,12000],color:'#62edff'},
 cpu:{title:'Процессор',cost:[40,150,500,1600,5500],color:'#c49cff'},
 ram:{title:'Оперативная память',cost:[20,90,320],color:'#74ffd1'}
}
const hardwarePrice=k=>parts[k].cost[s[k]]
const queueLimit=()=>12*(1+s.ram)
function buyPart(k){
 const price=hardwarePrice(k)
 if(!price||s.points<price)return false
 s.points-=price;s[k]++;return true
}
function partForecast(k){
 if(!hardwarePrice(k))return null
 s[k]++
 try{return parallelFlow()}finally{s[k]--}
}
function plate(index){
 const chars='АВЕКМНОРСТУХ'
 const letter=i=>chars[(index*i+3*i)%chars.length]
 return letter(7)+' '+String((index*379+487)%1000).padStart(3,'0')+' '+letter(5)+letter(11)
}
// Requests per minute. Source and output bandwidth is shared across all feeds.
function throughput(n){
 if(isInput(n))return 125+125*s.cpu
 const limits=n.k===2?[32,105,310]:[46,135,360]
 return Math.round(limits[n.lv-1]*(1+s.cpu*.25)*(n.k===2?1+s.ram*.5:1))
}
function parallelFlow(){
 const paths=traceInputs()
 // Extra signal routing consumes time even when all neurons are at capacity.
 const efficiency=.98**Math.max(0,s.edges.filter(e=>!e.sleep).length-1)
 const traffic=new Map(s.nodes.map(n=>[n.id,{limit:throughput(n),demand:0,parts:[],ratio:0}]))
 const jobs=cameras.slice(0,s.unlocked).map((camera,i)=>{
  const f=route(camera,paths)
  const ids=new Set([...f.used].flatMap(e=>[e.a,e.b]))
  const working=ids.has(0)
  if(!working)ids.clear()
  const demand=working?Math.min(90,120/f.seconds*(1+s.gpu*.65)):0
  for(const id of ids){
   const meter=traffic.get(id)
   meter.parts.push({i,volume:demand})
   meter.demand+=demand
  }
  return {...f,ids,demand}
 })
 for(const m of traffic.values())m.ratio=m.demand/m.limit
 for(const [i,j] of jobs.entries()){
  const camera=cameras[i]
  const peak=Math.max(0,...[...j.ids].map(id=>traffic.get(id).ratio))
  const factor=efficiency*(1+[...(j.bonuses?.values()||[])].reduce((sum,b)=>sum+b,0))
  j.demand*=factor
  j.ceiling=peak?j.demand/peak:0
  j.rate=Math.min(j.demand,j.ceiling)
  j.accuracy=j.rate?j.accuracy:0
  j.eligible=j.accuracy>=(camera.min||1)
  j.income=j.eligible?tenth(j.rate*j.accuracy/100*camera.price):0
 }
 const total=key=>jobs.reduce((sum,j)=>sum+j[key],0)
 const rate=total('rate')
 const used=new Set(jobs.flatMap(j=>j.demand?[...j.used]:[]))
 const active=new Set(jobs.flatMap(j=>[...j.ids]))
 const links=new Map([...used].map(e=>[e,[]]))
 jobs.forEach((job,i)=>{if(job.rate)for(const e of job.used)links.get(e).push(i)})
 const crowded=s.nodes.filter(n=>traffic.get(n.id).ratio>1.000001)
 crowded.sort((a,b)=>traffic.get(b.id).ratio-traffic.get(a.id).ratio)
 const combined=new Set(jobs.flatMap(j=>j.synergy?[j.synergy.id]:[]))
 return {...jobs[0],jobs,efficiency,combined,links,traffic,crowded,rate,income:tenth(total('income')),live:used,active,used,
  accuracy:rate?Math.round(jobs.reduce((v,j)=>v+j.accuracy*j.rate,0)/rate):0}
}
function loadPercent(m){
 return Math.max(m.ratio>1?101:0,Math.round(100*m.ratio))+'%'
}
function snapshot(f){
 return f.jobs.map(j=>({income:j.income,rate:j.rate,accuracy:j.accuracy}))
}
function rememberChange(previous,next){
 if(!previous?.jobs)return
 if(previous.jobs.length!==next.jobs.length){s.reference=null;return}
 if(next.jobs.some((j,i)=>j.income!==previous.jobs[i].income||j.rate!==previous.jobs[i].rate||j.accuracy!==previous.jobs[i].accuracy))
  s.reference=snapshot(previous)
}
const missedFrames=new WeakSet()
function tickStream(dt,f,random=Math.random){
 let changed=false
 for(const [i,j] of f.jobs.entries()){
  const job=s.jobs[i]
  // A bounded input buffer prevents an unbounded backlog on a slow network.
  if(!j.demand){job.queue=0;continue}
  const incoming=(job.queue||0)+dt*j.demand/60
  const processed=Math.min(incoming,dt*j.ceiling/60)
  job.queue=Math.min(queueLimit(),incoming-processed)
  job.progress+=processed
  while(job.progress>=1){
   job.progress--
   const ok=random()*100<j.accuracy
   const paid=ok&&j.eligible?cameras[i].price:0
   job.done++;s.done++
   if(ok){job.hits++;s.hits++}
   job.earned+=paid;s.earned+=paid;s.points+=paid
   job.last=paid;job.correct=ok
   if(!ok)missedFrames.add(job)
   changed=true
  }
 }
 if(!changed)return
 if(cameras[s.unlocked]?.need<=s.hits){
  const name=cameras[s.unlocked].name
  prepareStreams()
  return 'Новая задача · '+name
 }
 return 'done'
}
const jobColors=['#5deaff','#ad97ff','#ffd484','#70ffc1','#ff96ac','#ffac68','#82b6ff','#e7a0ff']
const jobArt=[
 'M5 21V3h8a5 5 0 0 1 0 10H5',
 'M3 19V9h4v10M7 9l13-5 1 4-14 5M12 8l2 2m2-4 2 2M1 20h8',
 'M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11ZM17 3v6m-3-3h6',
 'M8 3 3 21M16 3l5 18M12 3v4m0 4v3m0 4v3',
 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6M7 10h6',
 'M2 20V12a10 10 0 0 1 20 0v8h-4v-8a6 6 0 0 0-12 0v8ZM12 14v2m0 3v2',
 'M15 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM3 21a8 7 0 0 1 13-5m-1 3 2 2 5-6',
 'M12 2 3 6v6q1 6 9 10 8-4 9-10V6ZM8 12l3 3 5-6'
]
function jobIcon(i){
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+jobArt[i]+'"/></svg>'
}
let showingFeed=false,focusIndex=-1
let timeScale=1
function setupStream(){
 const main=document.querySelector('main')
 main.classList.add('stream')
 const header=main.querySelector('header')
 header.querySelector('h1').replaceWith($('mission'))
 $('balance').outerHTML='<div id="wallet"><b id="balance"></b><span id="perMinute"></span></div><button id="upgrades">'+icon('up')+'<span>Улучшения</span></button>'
 $('upgrades').onclick=shop
 $('pause').insertAdjacentHTML('beforebegin','<button id="pace" aria-label="Скорость игры ×1">×1</button>')
 $('pace').onclick=()=>{
  timeScale=({1:2,2:5,5:10,10:1})[timeScale]
  $('pace').textContent='×'+timeScale
  $('pace').setAttribute('aria-label','Скорость игры ×'+timeScale)
  $('pace').classList.toggle('fast',timeScale>1)
 }
 $('tip').remove()
 main.insertAdjacentHTML('beforeend','<div id="advice"><button id="tip"></button><button id="hideTip" aria-label="Скрыть подсказку">✕</button></div>')
 $('hideTip').onclick=()=>{s.hideTip=true;clearSelection();refresh()}
 $('release').replaceChildren($('version'))
 $('release').setAttribute('aria-label','Проверить обновления')
 field.append($('release'),$('center'))
 $('center').setAttribute('aria-label','Вернуть сеть в центр')
 $('center').innerHTML=icon('center')
 field.insertAdjacentHTML('beforeend','<button id="boost" hidden>'+icon('up')+'<span>$15</span></button>')
 // A touch on the edge of a tile can end over the newly displayed button.
 let pressedNode=null
 $('boost').onpointerdown=()=>{pressedNode=selected}
 $('boost').onpointercancel=()=>{pressedNode=null}
 $('boost').onclick=event=>{
  const pressed=pressedNode
  pressedNode=null
  if(event.detail&&pressed!==selected)return
  if(!selected||paused||selected.lv>=3)return
  if(s.points<neuronPrice(selected))return toast('Нужно $'+neuronPrice(selected)+' для усиления')
  upgrade(selected)
 }
 header.insertAdjacentHTML('afterend',`
 <aside id="rail" aria-label="Задания">
  <button id="unfold" aria-label="Развернуть задачи" aria-controls="feed"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 6-6 6 6 6m6-12-6 6 6 6"/></svg></button>
  <div id="shortcuts">${cameras.map((c,i)=>`<button id="task${i}" style="--ink:${jobColors[i]}" aria-controls="feed" title="${c.name}"><span><i class="liquid"></i>${jobIcon(i)}</span><i class="orbit" aria-hidden="true"></i></button>`).join('')}</div>
 </aside>
 <button id="shade" aria-label="Свернуть задачи" tabindex="-1" hidden></button>
 <section id="feed" aria-label="Задачи" inert>
  <div id="drawerHead"><strong>Задачи</strong><span id="taskCount"></span><button id="fold" aria-label="Закрыть панель">✕</button></div>
  <div id="feedScroll">
  <div id="jobs"></div><div id="camera" hidden>
   <div class="camHead"><span id="camName"></span><span id="camCount"></span></div>
   <canvas id="scene" width="720" height="368" hidden></canvas>
   <svg id="parking" viewBox="0 0 360 184" aria-hidden="true">
    <defs>
     <linearGradient id="paint" x2="0" y2="1"><stop stop-color="#acdaff"/><stop offset=".43" stop-color="#466c9d"/><stop offset="1" stop-color="#14213b"/></linearGradient>
     <linearGradient id="glass" x2=".3" y2="1"><stop stop-color="#061329"/><stop offset="1" stop-color="#263952"/></linearGradient>
    </defs>
    <path d="M112 0 4 184M248 0l108 184" stroke="#6288af" stroke-width="3" opacity=".5"/>
    <path d="M95 0 -20 184M265 0l115 184" stroke="#92cffb" stroke-width="4" stroke-dasharray="20 24" id="lanes"/>
    <ellipse cx="180" cy="162" rx="123" ry="14" fill="#030816"/>
    <g fill="#060919"><rect x="76" y="118" width="32" height="50" rx="7"/><rect x="252" y="118" width="32" height="50" rx="7"/></g>
    <path d="M74 145V90Q74 81 94 70L113 35Q119 23 137 23H223Q241 23 247 35L266 70Q286 81 286 90V145Q286 155 270 155H90Q74 155 74 145" fill="url(#paint)" stroke="#9cbfe5"/>
    <path d="M105 68L122 36Q125 31 140 31H220Q235 31 238 36L255 68Z" fill="url(#glass)"/>
    <path d="M113 63H247M118 54H242M123 45H237" stroke="#93b6cd" opacity=".19"/>
    <path d="M78 87Q180 96 282 87L278 113H82Z" fill="#132438"/>
    <path d="M83 95l47 4 9 8H90ZM277 95l-47 4-9 8h49Z" fill="#ff526d" stroke="#ffabac" stroke-width="2"/>
    <path d="M87 144H273" stroke="#0a1121" stroke-width="8" stroke-linecap="round"/>
    <rect x="131" y="111" width="98" height="26" rx="4" fill="#edf6ff"/>
    <text id="camPlate" x="180" y="130" font-size="17" font-weight="800" text-anchor="middle" fill="#0b1321"></text>
    <path d="M122 115v-12h14m88 0h14v12m0 18v12h-14m-88 0h-14v-12" stroke="#76ffe1" stroke-width="2" fill="none"/>
    <path id="laser" d="M113 103H247" stroke="#76ffe1" stroke-width="2"/>
   </svg>
  </div>

  </div>
 </section>`)
 $('unfold').onclick=()=>openDrawer()
 $('shade').onclick=$('fold').onclick=closeDrawer
 cameras.forEach((_,i)=>$('task'+i).onclick=()=>openDrawer(i))
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&showingFeed&&!dlg.open)closeDrawer()
 })
 for(const region of [$('rail'),$('feed')]){
  let start
  region.addEventListener('pointerdown',e=>{start={x:e.clientX,y:e.clientY}})
  region.addEventListener('pointercancel',()=>{start=null})
  region.addEventListener('pointerup',e=>{
   if(!start||Math.abs(start.y-e.clientY)>45)return
   const dx=e.clientX-start.x
   if(!showingFeed&&dx< -32)openDrawer()
   else if(showingFeed&&dx>55)closeDrawer()
   start=null
  })
 }
 $('tip').onclick=()=>selected?inspect(selected):openDrawer(Number($('tip').dataset.job))
 $('mission').onclick=()=>openDrawer()
 $('center').onclick=()=>{clearSelection();center();refresh()}
}
function positionBoost(){
 const el=$('boost')
 el.hidden=!selected||isInput(selected)||selected.lv>=3||paused||!!radialNode||!!drag||!!pinch
 if(el.hidden)return
 const {x,y}=project(selected)
 if(x<0||x>W||y<0||y>H){el.hidden=true;return}
 // Keep the touch target clear of neighbouring nodes and the centre of the selected one.
 const radius=(isInput(selected)?28:20)*clamp(base*zoom,.74,2.4)+(selected.lv-1)*1.3
 let best=-Infinity,point
 const badge=isInput(selected)||flow.crowded.includes(selected)
 const angles=badge?[0,Math.PI,-.35,-2.8,.8,2.34]:[-.8,-2.34,0,Math.PI,.8,2.34,-1.57,1.57]
 for(const angle of angles){
  const u=clamp(x+Math.cos(angle)*(radius+20),25,W-25)
  const v=clamp(y+Math.sin(angle)*(radius+20),24,H-24)
  const space=Math.min(...s.nodes.filter(n=>n!==selected).map(n=>dist({x:u,y:v},project(n))))
  const score=Math.min(62,space)-Math.max(0,radius+13-Math.hypot(u-x,v-y))*4
  if(score>best){best=score;point={x:u,y:v}}
 }
 el.style.left=Math.round(point.x)+'px'
 el.style.top=Math.round(point.y)+'px'
}
function setDrawer(open){
 showingFeed=open
 focusIndex=open?expanded:-1
 document.querySelector('main').classList.toggle('watching',open)
 $('shade').hidden=!open
 $('feed').inert=!open
 for(const el of document.querySelectorAll('main > :not(#feed):not(#shade)'))el.inert=open
 $('unfold').setAttribute('aria-expanded',open)

 refresh();buzz()
}
function openDrawer(i=-1){
 cancelGesture();clearSelection()
 expanded=i
 setDrawer(true)
 $('fold').focus({preventScroll:true})
 scrollJob()
}
function closeDrawer(){
 setDrawer(false)
 $('unfold').focus({preventScroll:true})
}
function scrollJob(){
 const list=$('feedScroll')
 if(expanded<0){list.scrollTop=0;return}
 const y=$('job'+expanded).getBoundingClientRect().top-list.getBoundingClientRect().top
 list.scrollTop+=y-5
}
function updateRail(){
 const next=cameras[s.unlocked]
 $('taskCount').textContent=s.unlocked+' / '+cameras.length+(next?' · '+s.hits+' из '+next.need+' ✓':'')
 for(const [i,c] of cameras.entries()){
  const el=$('task'+i),j=flow.jobs[i]
  el.classList.toggle('locked',!j)
  const issue=j?jobIssue(i,j):''
  el.classList.toggle('stopped',!j?.rate)
  el.classList.toggle('dry',!j?.accuracy)
  if(j&&missedFrames.delete(s.jobs[i])){
   el.animate([{color:'#ff5068'},{color:'#ff5068',offset:.48},{color:'#45efaa'}],320)
  }
  el.setAttribute('aria-label',c.name+(j?', точность '+j.accuracy+'%'+(issue?', '+issue:''):', откроется после '+c.need+' верных ответов'))
  el.title=c.name+(issue?' · '+issue:'')
  el.style.setProperty('--level',(j?j.accuracy:0)+'%')
 }
}
function jobIssue(i,j){
 if(!j.rate)return 'Нет сигнала от камеры'
 if(!j.eligible)return 'Для оплаты нужно '+cameras[i].min+'%'
 if(s.jobs[i].correct===false)return 'Ошибка в последнем ответе'
 if(j.rate+.001<j.demand)return 'Перегрузка'
 return j.best.includes(null)?'Не хватает навыка':''
}
function moveCursors(){
 for(let i=0;i<s.unlocked;i++){
  const marker=$('task'+i).lastElementChild
  marker.style.transform='rotate('+s.jobs[i].progress+'turn)'
 }
}
let expanded=-1
function difference(value){
 return '<span class="change '+(value<0?'loss':value>0?'gain':'')+'">'+(value?signed(value):'±$0')+'</span>'
}
function expandJob(i){
 expanded=expanded===i?-1:i
 focusIndex=expanded
 $('camera').hidden=expanded<0
 renderJobs()
 if(expanded>=0)scrollJob()
}
function renderJobs(){
 const list=$('jobs')
 if(list.childElementCount!==cameras.length){
  list.innerHTML=cameras.map((c,i)=>`<article class="job" id="job${i}">
  <button onclick="expandJob(${i})" aria-expanded="false">
   <span class="jobHead"><span><i class="taskArt" style="color:${jobColors[i]}">${jobIcon(i)}</i>${c.name}</span><strong></strong></span>
   <span class="jobData"></span><span class="track"><i></i></span>
  </button><div class="details" hidden></div></article>`).join('')
 }
 for(const [i,c] of cameras.entries()){
  const row=$('job'+i),btn=row.querySelector('button'),j=flow.jobs[i],job=s.jobs[i]
  const ref=s.reference?.[i],open=expanded===i
  row.classList.toggle('locked',!j)
  row.classList.toggle('open',open)
  btn.setAttribute('aria-expanded',open)
  const amount=row.querySelector('strong')
  const revenue=j?usd(j.income)+'/мин':c.need+' верных'
  if(amount.textContent!==revenue)amount.textContent=revenue
  const stats=row.querySelector('.jobData')
  const line=j?'<span>'+speedText(j.rate)+' ном./мин</span><span>'+j.accuracy+'%</span>'+
   (ref?difference(tenth(j.income-ref.income)):j.eligible?'<span>'+usd(c.price)+' / шт.</span>':'<span class="loss">'+(j.rate?'Нужно '+c.min+'%':'Нет пути')+'</span>'):
   '<span>Осталось '+(c.need-s.hits)+'</span><span>'+usd(c.price)+' / шт.</span>'
  if(stats.innerHTML!==line)stats.innerHTML=line
  row.querySelector('.track i').style.width=(j?job.progress:s.hits/c.need)*100+'%'
  const details=row.querySelector('.details')
  details.hidden=!open
  if(!open)continue
  let info=details.querySelector('.jobInfo')
  if(!info){info=document.createElement('div');info.className='jobInfo';details.append(info)}
  const congestion=j&&j.rate+0.001<j.demand?'Поступает '+speedText(j.demand)+'/мин · очередь '+Math.floor(job.queue||0)+' из '+queueLimit()+'<br>':''
  const comparison=ref?'Было · '+speedText(ref.rate)+' ном./мин · '+ref.accuracy+'% · '+usd(ref.income)+'/мин':''
  const routeText=c.skills.map(([k,w,source],index)=>(source?'<br>'+kinds[source]+' → ':index?' · ':'')+'<b class="'+(!j?'':j.best[index]?'gain':'missing')+'">'+(j?.best[index]?'✓ ':'')+kinds[k]+'</b>').join('')
  const step=j&&(!j.rate||j.best.includes(null))?nextLink(i,j):''
  const combo=j?.synergy
  const bonus=combo?'<div class="combo">✦ '+combo.inputs.map(id=>kinds[node(id).k]).join(' + ')+' → '+kinds[node(combo.id).k]+'<br>Синергия · +4 п. п. точности и +15% к скорости обработки</div>':''
  const text=bonus+(j?'<div class="thought">'+advice(i,j)+(step?'<b>Можно добавить · '+step+'</b>':'')+'</div>':'')+congestion+c.hint+'<br>'+routeText+
   '<br>'+usd(c.price)+' за верный ответ'+
   (comparison?'<br>'+comparison:'')
  if(info.innerHTML!==text)info.innerHTML=text
  if(!j){$('camera').hidden=true;continue}
  if($('camera').parentElement!==details)details.prepend($('camera'))
  $('camera').hidden=false
  $('parking').style.display=i?'none':'block'
  $('scene').hidden=i===0
  const issue=jobIssue(i,j)
  $('camName').textContent=issue||'● Обработка'
  $('camName').className=issue?(j.eligible&&job.correct!==false?'caution':'loss'):''
  $('camCount').textContent=job.last?'+'+usd(job.last):'№ '+(job.done+1)
 }
}
function animateJob(){
 if(!showingFeed||expanded<0||!flow.jobs[expanded])return
 const job=s.jobs[expanded]
 if(expanded)return drawScene($('scene'),expanded,job)
 $('camPlate').textContent=plate(job.done)
 $('laser').setAttribute('transform','translate(0 '+job.progress*42+')')
 $('lanes').setAttribute('stroke-dashoffset',job.progress*88)
}
function linkImpact(e){
 const sleep=e.sleep
 try{
  e.sleep=!sleep
  const next=signals()
  const gain=tenth(next.income-flow.income)
  const bonus=Math.max(0,...(sleep?next:flow).jobs.map(j=>j.bonuses?.get(e)||0))
  const effect=gain?signed(gain)+'/мин':zeroImpact(flow,next)
  return (bonus?'Бонус к скорости задач +'+Math.round(bonus*100)+'%<br>':'')+(sleep?'Включить':'Отключить')+' · '+effect
 }finally{e.sleep=sleep}
}
function zeroImpact(before,after){
 const change=tenth(100*(after.efficiency/before.efficiency-1))
 if(change)return 'Скорость '+(change>0?'+':'')+change+'%'
 return after.rate?'Доход прежний':'Нужен источник данных'
}
function incomeFloat(e,gain,combo,next){
 const p=e===true?{x:W/2,y:H/2}:trace(e)[10]
 const el=document.createElement('div')
 el.className='incomeFloat '+(gain>0?'gain':gain<0?'loss':'')
 el.textContent=(combo?'✦ Синергия · ':'')+(gain?signed(gain)+'/мин':zeroImpact(flow,next))
 const margin=Math.min(W/2,combo?120:69)
 el.style.left=clamp(p.x,margin,W-margin)+'px'
 el.style.top=clamp(p.y,85,H-28)+'px'
 field.append(el)
 el.onanimationend=()=>el.remove()
 setTimeout(()=>el.remove(),1900)
}
function renderStream(){
 $('balance').textContent=s.points>=1000000?'$'+tenth(s.points/1000000)+' млн':usd(s.points)
 $('perMinute').textContent=usd(flow.income)+'/мин'
 $('advice').hidden=!!s.hideTip
 $('center').hidden=zoom===1&&!pan.x&&!pan.y
 $('zoom').hidden=true
 $('tip').classList.toggle('inspectable',!!selected)
 if(selected&&!isInput(selected)){
  const price=neuronPrice(selected)
  $('boost').querySelector('span').textContent='$'+price
  $('boost').setAttribute('aria-label','Усилить · '+kinds[selected.k]+' за $'+price)
  $('boost').classList.toggle('poor',s.points<price)
 }
 positionBoost()
 updateRail()
 if(showingFeed)renderJobs()
 let tip='',step=''
 const bottleneck=flow.crowded[0]
 {
  const i=flow.jobs.findIndex(j=>!j.rate||j.best.includes(null))
  $('tip').dataset.job=i
  if(i>=0){
   const j=flow.jobs[i]
   step=(!j.rate||j.best.includes(null))?nextLink(i,j):''
   tip=cameras[i].name+' · '+advice(i,j)
  }else tip=flow.rate?'Все навыки подключены. Проверьте, какие линии замедляют сеть.':'Соедините изображение с любым навыком.'
  const feeds=(a,b)=>s.edges.some(e=>!e.sleep&&e.a===a&&e.b===b)
  if(!flow.jobs[1]?.synergy&&feeds(0,8)&&feeds(0,2)!==feeds(8,2)&&!edge(2,8)?.sleep){
   $('tip').dataset.job=1
   tip='Объедините кадр и номер в памяти для ускорения на 15%.'
   step=(feeds(0,2)?'Распознавание':'Изображение')+' → Память'
  }
  if(bottleneck&&!step)tip='Перегрузка · '+kinds[bottleneck.k]+' '+loadPercent(flow.traffic.get(bottleneck.id))+'. Откройте «Свойства» узла.'
 }
 if(selected)tip=isInput(selected)?kinds[selected.k]+' · '+throughput(selected)+'/мин · Свойства ›':kinds[selected.k]+' · '+(selected.lv===3?'максимум':'ур. '+selected.lv)+' · '+loadPercent(flow.traffic.get(selected.id))+' · Свойства ›'
 if(selected||paused)step=''
 $('tip').classList.toggle('warning',!step&&!paused&&!!bottleneck&&(!selected||flow.crowded.includes(selected)))
 if(paused)tip='Пауза · нажмите ▶, чтобы продолжить.'
 const message=tip+(step?' <b>'+step+'</b>':'')
 if($('tip').innerHTML!==message)$('tip').innerHTML=message
}
function advice(i,j){
 if(!j.rate)return 'Проведите линию от изображения к любому навыку.'
 const missing=cameras[i].skills.find((g,index)=>!j.best[index])
 if(missing){
  if(missing[2]===1)return 'Я вижу лицо, но не могу сверить голос с образцом.'
  return ({
   8:i===6?'Я вижу кадр, но не различаю лицо.':'Я вижу кадр, но не могу прочитать номер.',
   2:i===4?'Я читаю номер, но не могу сверить его с базой розыска.':i===6?'Я не могу сравнить лицо с фото из базы.':'Я читаю номер, но не знаю, есть ли он в списке.',
   3:i===5?'Я вижу опасность, но не знаю, когда включить предупреждение.':'Я сверил номер, но не знаю, открыть ли шлагбаум.',
   6:i===2?'Блики фар мешают мне выделить машину.':'Я теряю нужную машину среди других.',
   7:'Я вижу машину, но не знаю, где она окажется через секунду.'
  })[missing[0]]
 }
 const jam=flow.crowded.find(n=>j.ids.has(n.id))
 if(jam&&isInput(jam))return 'Улучшите процессор, чтобы ускорить передачу данных.'
 if(jam)return 'Я справляюсь, но узел «'+kinds[jam.k]+'» задерживает кадры.'
 return ['Я читаю номера на въезде.','Я сверяю номер и решаю, открыть ли шлагбаум.','Я различаю номера даже в свете фар.','Я предсказываю движение машины.','Я сверяю номера с базой розыска.','Я предупреждаю о риске столкновения.','Я сверяю и лицо, и голос.','Я проверяю автомобиль и решаю, разрешить ли проезд.'][i]
}
function nextLink(i,j=signals().jobs[i]){
 const goal=cameras[i].skills.find((g,index)=>!j.best[index])
 if(!goal)return ''
 return kinds[goal[2]??0]+' → '+kinds[goal[0]]
}
function areaGuide(){
 const group=source=>s.nodes.filter(n=>isInput(n)===source).map(n=>button(kinds[n.k]+' · '+(source?throughput(n)+'/мин':n.lv+' ур.'),details[n.k],'inspect(node('+n.id+'))')).join('')
 modal('Источники данных',group(true)+'<h3>Навыки сети</h3>'+group(false))
}
function focusedJob(){return flow?.jobs?.[focusIndex]}
function streamHelp(){
 modal('Как устроена сеть','<p>На прямоугольных экранах видны данные с камеры и микрофона. Проведите линию от экрана к круглому навыку. Деления показывают загрузку канала. Его мощность растёт с улучшением процессора. Подключайте навыки в любом порядке. Они могут работать параллельно.</p>'+
 '<p>Подведите палец к узлу для прогноза. В нём показаны точность самой изменившейся задачи и доход всей сети.</p>'+
 '<p>Синергия возникает, когда два разных полезных сигнала встречаются в одном узле. Передайте в память кадр с камеры и номер от распознавания. Задача получит до 4 дополнительных пунктов точности и 15% к скорости до учёта перегрузки. Бонус действует один раз на задачу.</p>'+
 '<p>Уровень жидкости в значке показывает точность. За один кадр точка делает полный оборот. При ошибке зелёный значок на мгновение вспыхивает красным. Коснитесь значка, чтобы увидеть обработку и причину предупреждения.</p>'+
 '<p>Каждый навык представлен одним узлом. Коснитесь нейрона и нажмите ↑. Второй уровень стоит $15, третий $100. Для просмотра нагрузки коснитесь строки «Свойства» внизу или удерживайте узел и выберите ⓘ. Усиление повышает пропускную способность. На втором уровне появляется серебряная рамка с двумя звёздами, на третьем — золотая с тремя. Видеокарта увеличивает поток кадров. Процессор повышает пропускную способность всех узлов. Оперативная память расширяет очередь и ускоряет сверку с базой. При перегрузке усильте узел или проведите для части задач более короткий путь.</p>'+
 '<p>Цвет искр соответствует значку в раскрытом списке задач. Чем больше кадров проходит по связи за минуту, тем плотнее и быстрее поток. Красные сигналы скапливаются в очереди.</p>'+
 '<p>Коснитесь линии, затем выберите действие. Линию можно отключить, включить или удалить. Каждая активная линия после первой снижает скорость сети на 2%. Прогноз → Логика ускоряет принятие решений на 20%. Внимание → Распознавание, Распознавание → Прогноз, Распознавание → Память и Память → Логика дают по 10% задачам, где нужны оба навыка.</p><p>Кнопка ×1 рядом с паузой переключает скорость игры. Доход указан за игровую минуту. В меню и при выборе улучшений сеть продолжает работать. Чтобы остановить её, нажмите паузу.</p>'+
 '<p>Доход за минуту зависит от скорости, точности и тарифа. Деньги поступают за верные ответы. Изменение дохода считается относительно последней правки.</p>'+button('Навыки сети','','areaGuide()'))
}
function loadPanel(n){
 const m=flow.traffic.get(n.id)
 const jam=m.ratio>1
 const incoming=around(n.id).filter(id=>edge(id,n.id).b===n.id).length
 const rows=m.parts.map(({i,volume})=>'<div class="loadRow"><span>'+cameras[i].name+'</span><b>'+speedText(volume)+'/мин</b></div>').join('')
 return `<section class="loadPanel ${jam?'jam':''}">
  <div class="loadRow"><b>${jam?'Перегрузка':'Загрузка'}</b><strong>${loadPercent(m)}</strong></div>
  <div class="meter"><i style="width:${Math.min(100,100*m.ratio)}%"></i></div>
  <div class="loadRow"><span>Поток / предел</span><b>${speedText(m.demand)} / ${m.limit} в мин</b></div>
  <div class="loadRow">${isInput(n)?'<span>Подключено навыков · '+around(n.id).length+'</span>':'<span>Источников · '+incoming+'</span><span>Получателей · '+(around(n.id).length-incoming)+'</span>'}</div>
  ${flow.combined.has(n.id)?'<div class="combo">✦ Синергия · два сигнала дополняют друг друга</div>':''}
  ${rows}
  ${jam&&isInput(n)?'<p>Канал перегружен. Улучшите процессор в разделе «Мой ПК».</p>':jam?'<p>Очередь замедляет обработку. '+(n.lv<3?'Усиление увеличит предел до '+throughput({...n,lv:n.lv+1})+'/мин. ':'')+'Попробуйте провести часть сигналов в обход этого узла.</p>':''}
 </section>`
}
