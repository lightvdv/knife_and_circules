// Each task selects a single route for each input. Skills count in reading order.
const streaming=location.hash!=='#experiments'
const roles={
 0:['Зрение','Принимаю кадры с камеры. Отсюда начинается путь.'],
 8:['Распознавание','Читаю номера и узнаю объекты на изображении.'],
 2:['Память','Сверяю номер, лицо или голос с записями в базе.'],
 3:['Логика','Принимаю решение по правилам. Например, открывать ли шлагбаум.'],
 6:['Внимание','Выделяю нужную машину среди других машин и бликов.'],
 7:['Прогноз','Предсказываю, где окажется машина через секунду.'],
 1:['Слух','Принимаю голос водителя. Передайте его в память для сверки.'],
 4:['Ядро','Собираю результат. Здесь заканчивается каждый путь.']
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
const places={0:[180,54],8:[180,157],2:[57,225],3:[303,225],4:[180,347],6:[50,94],7:[310,94],1:[50,350]}
const counter=()=>({progress:0,done:0,hits:0,earned:0})
function area(k,id){
 const [x,y]=places[k]
 return {id,k,x,y,lv:1,xp:0}
}
function newStream(){
 return {...fresh(),areas:true,nodes:[0,8,2,3,4].map(k=>area(k,k)),stream:true,unlocked:2,points:0,stage:1,done:0,hits:0,earned:0,gpu:0,jobs:cameras.map(counter),
  edges:[{a:0,b:8,w:.1},{a:8,b:4,w:.1}]}
}
function mergeAreas(){
 // Keep the canonical IDs of the original four nodes. Refund excess levels,
 // bought duplicates, unassigned cells and lost link upgrades at purchase price.
 const byKind=new Map(),remap=new Map()
 for(const n of s.nodes){
  const k=n.k
  if(k===5){s.points+=15*n.lv;continue}
  if(k===9||k===10){s.points+=15*(n.lv-1);continue}
  let kept=byKind.get(k)
  if(!kept){
   kept=area(k,n.id);kept.lv=n.lv;byKind.set(k,kept)
  }else{
   const levels=kept.lv+n.lv
   kept.lv=Math.min(3,levels)
   s.points+=15*(levels-kept.lv)
  }
  remap.set(n.id,kept.id)
 }
 if(!byKind.has(8))byKind.set(8,area(8,s.serial++))
 const rec=byKind.get(8).id
 const original=s.edges
 s.nodes=[...byKind.values()];s.edges=[]
 for(const e of original){
  const a=remap.get(e.a),b=remap.get(e.b)
  const old=edge(a,b)
  const refund=link=>15*Math.round((link.w-.1)/.45)
  if(a==null||b==null||a===b){s.points+=refund(e);continue}
  if(old){
   s.points+=refund(old.w<e.w?old:e)
   old.w=Math.max(old.w,e.w);old.sleep=!!old.sleep&&!!e.sleep
  }else s.edges.push({...e,a,b})
 }
 if(!edge(0,rec))connect(0,rec)
 if(!edge(rec,4))connect(rec,4)
 s.reference=null;s.pinned=false;s.areas=true
}
function prepareStreams(){
 if(!s.jobs){
  s.jobs=cameras.map(counter)
  s.jobs[[0,2,3][s.stage-1]].progress=s.progress||0
  s.unlocked++;delete s.history;delete s.progress
 }
 if(!s.areas)mergeAreas()
 s.unlocked=Math.max(s.unlocked,cameras.filter(c=>s.hits>=c.need).length)
 s.stage=1
 for(const [count,k] of [[3,6],[4,7],[7,1]])if(s.unlocked>=count&&!s.nodes.some(n=>n.k===k))
  s.nodes.push(area(k,s.serial++))
}
function route(camera){
 const best=camera.skills.map(()=>null),used=new Set()
 let depth=2
 for(const source of new Set(camera.skills.map(g=>g[2]??0))){
  const start=s.nodes.find(n=>n.k===source)
  if(!start)continue
  let winner
  function walk(path,links){
   const last=path.at(-1)
   if(last.k===4){
    let cursor=0,points=0
    const matches=[]
    for(const [i,[k,value,input=0]] of camera.skills.entries()){
     if(input!==source)continue
     const at=path.findIndex((n,index)=>index>cursor&&n.k===k)
     if(at<0)continue
     matches.push(i);cursor=at;points+=value
    }
    const score=points-2*links.length+links.reduce((v,e)=>v+e.w,0)/links.length
    if(!winner||winner.score<score)winner={score,matches,links,path:path.map(n=>n.id)}
    return
   }
   for(const e of s.edges){
    if(e.sleep||e.a!==last.id)continue
    const n=node(e.b)
    if(path.includes(n)||isInput(n))continue
    walk([...path,n],[...links,e])
   }
  }
  walk([start],[])
  if(!winner){if(!source)break;continue}
  if(source&&!winner.matches.length)continue
  for(const i of winner.matches)best[i]=winner
  for(const e of winner.links)used.add(e)
  depth=Math.max(depth,winner.links.length)
 }
 const strength=[...used].reduce((v,e)=>v+e.w-.1,0)/(used.size||1)
 const raw=camera.skills.reduce((total,g,i)=>total+(best[i]?g[1]:0),camera.base)
 const accuracy=used.size?Math.min(100,Math.round(raw+strength*6)):0
 const seconds=Math.max(5,Math.round(camera.seconds*(1+.16*(depth-2))/(1+.35*strength)))
 return {best,used,accuracy,seconds}
}
const usd=n=>(n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US',{maximumFractionDigits:1})
const signed=n=>(n>0?'+':'')+usd(n)
const tenth=n=>Math.round(n*10)/10
const speedText=n=>n.toFixed(1).replace('.',',')
const gpuCost=()=>[25,100,350,1000,4000,12000][s.gpu]
function buyGPU(){
 if(!gpuCost()||s.points<gpuCost())return false
 s.points-=gpuCost();s.gpu++;return true
}
function plate(index){
 const chars='АВЕКМНОРСТУХ'
 const letter=i=>chars[(index*i+3*i)%chars.length]
 return letter(7)+' '+String((index*379+487)%1000).padStart(3,'0')+' '+letter(5)+letter(11)
}
// Requests per minute. Source and output bandwidth is shared across all feeds.
function throughput(n){
 const limits=isInput(n)||n.k===4?[125,320,750]:n.k===2?[32,105,310]:[46,135,360]
 return limits[n.lv-1]
}
function parallelFlow(){
 const traffic=new Map(s.nodes.map(n=>[n.id,{limit:throughput(n),demand:0,parts:[],ratio:0}]))
 const jobs=cameras.slice(0,s.unlocked).map((camera,i)=>{
  const f=route(camera)
  const ids=new Set([...f.used].flatMap(e=>[e.a,e.b]))
  const working=!s.jobs[i].paused&&ids.has(0)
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
 const crowded=s.nodes.filter(n=>traffic.get(n.id).ratio>1.000001)
 crowded.sort((a,b)=>traffic.get(b.id).ratio-traffic.get(a.id).ratio)
 return {...jobs[0],jobs,traffic,crowded,rate,income:tenth(total('income')),live:used,active,used,
  accuracy:rate?Math.round(jobs.reduce((v,j)=>v+j.accuracy*j.rate,0)/rate):0}
}
function queueSize(meter){
 return meter.parts.reduce((sum,{i,volume})=>sum+(s.jobs[i].queue||0)*volume/flow.jobs[i].demand,0)
}
function loadPercent(m){
 return Math.max(m.ratio>1?101:0,Math.round(100*m.ratio))+'%'
}
function snapshot(f){
 return f.jobs.map(j=>({income:j.income,rate:j.rate,accuracy:j.accuracy}))
}
function rememberChange(previous,next){
 if(!previous?.jobs||s.pinned)return
 if(previous.jobs.length!==next.jobs.length){s.reference=null;return}
 if(next.jobs.some((j,i)=>j.income!==previous.jobs[i].income||j.rate!==previous.jobs[i].rate||j.accuracy!==previous.jobs[i].accuracy))
  s.reference=snapshot(previous)
}
function tickStream(dt,f,random=Math.random){
 let changed=false
 for(const [i,j] of f.jobs.entries()){
  const job=s.jobs[i]
  // A bounded input buffer prevents an unbounded backlog on a slow network.
  if(!j.demand){job.queue=0;continue}
  const incoming=(job.queue||0)+dt*j.demand/60
  const processed=Math.min(incoming,dt*j.ceiling/60)
  job.queue=Math.min(12,incoming-processed)
  job.progress+=processed
  while(job.progress>=1){
   job.progress--
   const ok=random()*100<j.accuracy
   const paid=ok&&j.eligible?cameras[i].price:0
   job.done++;s.done++
   if(ok){job.hits++;s.hits++}
   job.earned+=paid;s.earned+=paid;s.points+=paid
   job.last=paid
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
let showingFeed=false
function setupStream(){
 const main=document.querySelector('main')
 main.classList.add('stream')
 $('balance').setAttribute('aria-label','Баланс и улучшения')
 $('mission').insertAdjacentHTML('afterend',`
 <button id="swap" aria-label="Поменять экраны местами">
  <span><span id="miniLabel"></span> <svg width="13" height="13" style="width:13px;height:13px" viewBox="0 0 16 16" fill="none" stroke="#c5d1ee" stroke-width="1.6"><path d="M2 6V2h4m4 0h4v4m0 4v4h-4M6 14H2v-4"/></svg></span><span id="miniPlate"></span><b id="miniPay"></b>
  <canvas id="miniMap" width="240" height="132"></canvas>
 </button>
 <section id="feed" hidden>
  <div id="stats"></div><div id="jobs"></div><div id="camera" hidden>
   <div class="camHead"><span id="camName"></span><span id="camCount"></span></div>
   <svg viewBox="0 0 360 184" aria-hidden="true">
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

 </section>`)
 $('swap').onclick=swapScreens
 $('add').innerHTML=icon('evolve')+'Навыки'
 $('add').onclick=areaGuide
 $('evolve').innerHTML=icon('info')+'Правила'
 $('evolve').onclick=streamHelp
 $('result').onclick=shop
 $('hint').onclick=()=>selected?inspect(selected):swapScreens()
 $('mission').onclick=()=>focusedJob()&&!showingFeed?clearFocus():streamHelp()
 $('center').onclick=()=>{if(showingFeed)swapScreens();clearSelection();center();refresh()}
}
function swapScreens(){
 cancelGesture();clearSelection()
 showingFeed=!showingFeed
 document.querySelector('main').classList.toggle('watching',showingFeed)
 $('feed').hidden=!showingFeed
 $('field').hidden=showingFeed

 if(!showingFeed)resize()
 refresh();buzz()
}
function paintMini(){
 const c=$('miniMap').getContext('2d')
 c.clearRect(0,0,240,132)
 c.globalAlpha=1
 const xy=n=>[54+n.x*.36,6+n.y*.30]
 for(const e of s.edges){
  const [x,y]=xy(node(e.a)),[u,v]=xy(node(e.b))
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=3
  c.globalAlpha=focusedJob()&&!focusedJob().used.has(e)?.14:1
  c.strokeStyle=e.sleep?'#42466a':'#65c4ba';c.stroke()
  const f=t%1
  if(flow.live.has(e)){c.fillStyle='white';c.beginPath();c.arc(x+(u-x)*f,y+(v-y)*f,4,0,7);c.fill()}
 }
 for(const n of s.nodes){
  c.globalAlpha=focusedJob()&&!focusedJob().ids.has(n.id)?.28:1
  c.fillStyle=focusedJob()?areaColor(n):colors[n.k];c.beginPath();c.arc(...xy(n),8,0,7);c.fill()
 }
}
function shop(){
 const max=!gpuCost()
 modal('Улучшения · '+usd(s.points),
 button(max?'Видеокарта · максимум':'Видеокарта · '+usd(gpuCost()),'Уровень '+s.gpu+' из 6 · +65% входного потока. Проверьте загрузку узлов.','purchaseGPU()')+
 button('Усилить узел · $15','Выберите навык, чтобы увеличить его мощность','areaGuide()')+
 button('Усилить связь · $15','Дважды коснитесь линии на поле','dlg.close()')+
 button('Сбросить соединения','Сохранить деньги и оборудование','confirmClear()'))
}
function purchaseGPU(){
 dlg.close()
 if(!buyGPU())return toast(!gpuCost()?'Достигнут максимум':'Нужно '+usd(gpuCost()))
 refresh();buzz();toast('Видеокарта · уровень '+s.gpu)
}
let expanded=-1
function difference(value){
 return '<span class="change '+(value<0?'loss':value>0?'gain':'')+'">'+(value?signed(value):'±$0')+'</span>'
}
function compareJobs(){
 s.pinned=!s.pinned
 s.reference=s.pinned?snapshot(flow):null
 save();renderStream()
}
function expandJob(i){
 expanded=expanded===i?-1:i
 $('camera').hidden=expanded<0
 renderJobs()
 if(expanded>=0)$('job'+i).scrollIntoView({block:'nearest',behavior:'smooth'})
}
function renderJobs(){
 const list=$('jobs')
 if(list.childElementCount!==cameras.length){
  list.innerHTML=cameras.map((c,i)=>`<article class="job" id="job${i}">
  <button onclick="expandJob(${i})" aria-expanded="false">
   <span class="jobHead"><span>${c.name}</span><strong></strong></span>
   <span class="jobData"></span><span class="track"><i></i></span>
  </button><div class="details" hidden></div></article>`).join('')
 }
 const overview='<div>Верно<b>'+s.hits+' / '+s.done+'</b></div><div>Заработано<b>'+usd(s.earned)+'</b></div>'+
 '<button onclick="compareJobs()">'+(s.pinned?'Снять отметку':'Запомнить')+'</button>'
 if($('stats').innerHTML!==overview)$('stats').innerHTML=overview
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
  const line=j&&job.paused?'<span>На паузе</span><span>Возобновить ↓</span>':j?'<span>'+speedText(j.rate)+' ном./мин</span><span>'+j.accuracy+'%</span>'+
   (ref?difference(tenth(j.income-ref.income)):j.eligible?'<span>'+usd(c.price)+' / шт.</span>':'<span class="loss">'+(j.rate?'Нужно '+c.min+'%':'Нет пути')+'</span>'):
   '<span>Осталось '+(c.need-s.hits)+'</span><span>'+usd(c.price)+' / шт.</span>'
  if(stats.innerHTML!==line)stats.innerHTML=line
  row.querySelector('i').style.width=(j?job.progress:s.hits/c.need)*100+'%'
  const details=row.querySelector('.details')
  details.hidden=!open
  if(!open)continue
  let info=details.querySelector('.jobInfo')
  if(!info){info=document.createElement('div');info.className='jobInfo';details.append(info)}
  const congestion=j&&j.rate+0.001<j.demand?'Поступает '+speedText(j.demand)+'/мин · очередь '+Math.floor(job.queue||0)+' из 12<br>':''
  const comparison=ref?'Было · '+speedText(ref.rate)+' ном./мин · '+ref.accuracy+'% · '+usd(ref.income)+'/мин':''
  const routeText=c.skills.map(([k,w,source],index)=>(source?'<br>'+kinds[source]+' → ':index?' → ':'')+'<b class="'+(!j?'':j.best[index]?'gain':'missing')+'">'+(j?.best[index]?'✓ ':'')+kinds[k]+'</b>').join('')
  const text=(j?'<div class="thought">'+advice(i,j)+'</div>':'')+congestion+c.hint+'<br>'+routeText+
   '<br>'+usd(c.price)+' за верный номер'+(j?'<br>Верно '+job.hits+' из '+job.done+' · '+usd(job.earned):'')+
   (comparison?'<br>'+comparison:'')
  if(info.innerHTML!==text)info.innerHTML=text
  if(!j){$('camera').hidden=true;continue}
  let control=details.querySelector('.jobToggle')
  if(!control){
   const focusButton=document.createElement('button')
   focusButton.className='focusJob'
   focusButton.textContent='Показать путь в сети →'
   focusButton.onclick=swapScreens
   details.append(focusButton)
   control=document.createElement('button')
   control.className='jobToggle'
   control.onclick=()=>toggleCamera(i)
   details.append(control)
  }
  const action=job.paused?'Возобновить задачу':'Приостановить задачу'
  if(control.textContent!==action)control.textContent=action
  if($('camera').parentElement!==details)details.append($('camera'))
  $('camera').hidden=false
  $('camPlate').textContent=plate(job.done+37*i)
  $('camName').textContent=job.paused?'Пауза':!j.rate?'Нет сигнала':job.done?(job.last?'+'+usd(job.last):'Без оплаты'):'● Сканирование'
  $('camCount').textContent='№ '+(job.done+1)
  $('laser').setAttribute('transform','translate(0 '+job.progress*42+')')
  $('lanes').setAttribute('stroke-dashoffset',job.progress*88)
 }
}
function renderStream(){
 const next=cameras[s.unlocked]
 const before=s.reference?.reduce((v,j)=>v+j.income,0)
 const gain=tenth(flow.income-(before??flow.income))
 $('balance').textContent=usd(s.points)
 $('chapter').textContent=paused?'Пауза':flow.rate?'Доход · прогноз':'Нет сигнала'
 $('title').textContent=usd(flow.income)+'/мин'
 $('goal').textContent=before==null?'':gain?signed(gain):'±$0'
 $('goal').style.color=gain<0?'#ff9f96':'var(--mint)'
 $('metrics').textContent=speedText(flow.rate)+' ном./мин · '+flow.accuracy+'%'
 $('fill').style.width=(next?s.hits/next.need*100:100)+'%'
 $('zoom').textContent=Math.round(zoom*100)+'%'
 $('result').textContent='Улучшения'
 $('hint').textContent=selected?'Свойства':showingFeed?'К сети':'Все задачи'
 $('miniLabel').textContent=showingFeed?'Сеть':'Задачи'
 $('miniPlate').textContent=s.unlocked+' из '+cameras.length
 $('miniPay').textContent=next?s.hits+' / '+next.need+' ✓':'Все открыты'
 $('swap').style.setProperty('--scan',(next?s.hits/next.need*100:100)+'%')
 if(showingFeed){paintMini();renderJobs()}
 const chosen=focusedJob()
 const focus=chosen&&!showingFeed
 $('mission').classList.toggle('focused',!!focus)
 if(focus){
  $('chapter').textContent='Показать всю сеть  ×'
  $('title').textContent=cameras[expanded].name
  $('goal').textContent=''
  $('metrics').textContent=s.jobs[expanded].paused?'Задача на паузе':chosen.accuracy+'% · '+speedText(chosen.rate)+'/мин · '+usd(chosen.income)+'/мин'
  $('fill').style.width=chosen.accuracy+'%'
 }
 let tip=chosen?'Откройте путь в сети, чтобы увидеть, как меняются точность и доход задачи.':'Коснитесь задачи, чтобы узнать, что мешает мне её выполнить.'
 const bottleneck=flow.crowded.find(n=>!focus||chosen.ids.has(n.id))
 if(!showingFeed){
  const i=focus?expanded:flow.jobs.findIndex((j,k)=>!s.jobs[k].paused&&(!j.rate||j.best.includes(null)))
  if(i>=0){
   const j=flow.jobs[i]
   const step=!s.jobs[i].paused&&(!j.rate||j.best.includes(null))?nextLink(i):''
   tip=(focus?'':cameras[i].name+' · ')+advice(i,j)+(step?' '+step:'')
  }else tip=flow.rate?'Все навыки подключены. Усильте связи для роста точности.':'Все задачи на паузе. Возобновите любую в списке.'
  if(bottleneck&&(!focus||!chosen.best.includes(null)))tip='Перегрузка · '+kinds[bottleneck.k]+' '+loadPercent(flow.traffic.get(bottleneck.id))+'. Откройте «Свойства» узла.'
 }
 if(selected)tip=nodeTip(selected)
 $('tip').classList.toggle('warning',!showingFeed&&!paused&&!!bottleneck&&(!selected||flow.crowded.includes(selected)))
 if(paused)tip='Пауза · нажмите ▶, чтобы продолжить.'
 $('tip').textContent=tip
}
function advice(i,j){
 if(s.jobs[i].paused)return 'Я жду возобновления задачи.'
 if(!j.rate)return 'Сигнал от зрения не доходит до ядра.'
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
 if(jam)return 'Я справляюсь, но узел «'+kinds[jam.k]+'» задерживает кадры.'
 return ['Я читаю номера на въезде.','Я сверяю номер и решаю, открыть ли шлагбаум.','Я различаю номера даже в свете фар.','Я предсказываю движение машины.','Я сверяю номера с базой розыска.','Я предупреждаю о риске столкновения.','Я сверяю и лицо, и голос.','Я проверяю автомобиль и решаю, разрешить ли проезд.'][i]
}
function nextLink(i){
 const skills=cameras[i].skills
 for(const source of new Set(skills.map(g=>g[2]??0))){
  const steps=[source,...skills.filter(g=>(g[2]??0)===source).map(g=>g[0]),4]
  for(let a=1;a<steps.length;a++){
   const from=s.nodes.find(n=>n.k===steps[a-1]),to=s.nodes.find(n=>n.k===steps[a])
   const line=edge(from.id,to.id)
   if(!line||line.a!==from.id||line.sleep)return kinds[from.k]+' → '+kinds[to.k]
  }
 }
 return ''
}
function areaGuide(){
 modal('Навыки сети',s.nodes.map(n=>button(kinds[n.k]+' · '+n.lv+' ур.',details[n.k],'inspect(node('+n.id+'))')).join(''))
}
function focusedJob(){return flow?.jobs?.[expanded]}
function clearFocus(){
 expanded=-1;clearSelection();refresh()
}
function streamHelp(){
 modal('Как устроена сеть','<p>Проведите пальцем от входа через навыки к ядру. Для парковки достаточно распознать номер. Чтобы открыть шлагбаум, передайте номер из распознавания в память, затем в логику и ядро. Сохраните короткий путь для парковки.</p>'+
 '<p>Каждая задача выбирает самый точный путь. Навыки дают очки в порядке, показанном в карточке. Неполный путь до ядра тоже работает. Лишние шаги занимают время.</p>'+
 '<p>Откройте задачу и нажмите «Показать путь». Зелёные узлы работают, оранжевые загружены более чем на 90%, красные перегружены. Остальные приглушены. Чтобы вернуться ко всей сети, коснитесь названия задачи вверху.</p>'+
 '<p>Каждый навык представлен одним узлом. Двойное касание усиливает его за $15. Чем выше уровень, тем больше звёзд внутри и больше кадров проходит за минуту. Видеокарта увеличивает входящий поток. При перегрузке можно приостановить одну из задач.</p>'+
 '<p>Касание линии отключает её, удержание удаляет, двойное касание усиливает за $15. Усиленная связь ускоряет обработку и повышает точность.</p>'+
 '<p>Доход за минуту зависит от скорости, точности и тарифа. Деньги поступают за верные ответы. «Запомнить» сохраняет показатели для сравнения.</p>'+button('Навыки сети','','areaGuide()'))
}
function toggleCamera(i){
 const job=s.jobs[i]
 job.paused=!job.paused
 if(job.paused)job.queue=0
 refresh();buzz()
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
  <div class="loadRow"><span>Входящих · ${incoming}</span><span>Исходящих · ${around(n.id).length-incoming}</span></div>
  ${rows}
  ${jam?'<p>Очередь замедляет обработку. '+(n.lv<3?'Усиление увеличит предел до '+throughput({...n,lv:n.lv+1})+'/мин. ':'')+'Можно приостановить задачу в списке.</p>':''}
 </section>`
}
function nodeTip(n){
 const m=flow.traffic.get(n.id)
 if(m.ratio>1)return kinds[n.k]+' · перегрузка '+loadPercent(m)+'. Откройте «Свойства», чтобы найти причину.'
 return details[n.k]
}
