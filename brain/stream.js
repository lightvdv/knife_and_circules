// Streams share the graph but have independent clocks and accuracy models.
const streaming=location.hash!=='#experiments'
const cameras=[
 {name:'Парковка',price:5,need:0,seconds:12,base:40,skills:[[2,23],[3,23]],hint:'Прочитать номер на въезде. Здесь важна скорость.'},
 {name:'Пропускной пункт',price:8,need:0,seconds:18,base:32,skills:[[3,20],[2,28]],bonus:18,hint:'Сверить пропуск. Логика перед памятью даёт +18 п. п.'},
 {name:'Ночная улица',price:10,need:25,seconds:16,base:30,skills:[[6,32],[2,15],[3,10]],hint:'Убрать блики фар и прочитать номер.'},
 {name:'Трасса',price:15,need:130,seconds:20,base:30,skills:[[7,32],[2,15],[3,10]],hint:'Удержать в кадре быстро движущийся автомобиль.'},
 {name:'Поиск угнанных авто',price:22,need:380,seconds:25,base:26,skills:[[2,30],[3,18],[7,12]],bonus:12,min:80,hint:'Сверить номер с базой угона. Оплата при точности от 80%.'},
 {name:'Тоннель',price:25,need:900,seconds:23,base:23,skills:[[6,25],[7,27],[3,12]],hint:'Отследить машину при перепадах освещения.'},
 {name:'Проверка водителя',price:32,need:1650,seconds:29,base:22,skills:[[8,35],[2,22],[6,12]],hint:'Сравнить лицо водителя с фото из пропуска.'},
 {name:'Пограничный контроль',price:50,need:2800,seconds:36,base:20,skills:[[8,22],[2,23],[3,18],[6,7]],bonus:10,min:90,hint:'Сверить документы и личность. Оплата при точности от 90%.'}
]
const counter=()=>({progress:0,done:0,hits:0,earned:0})
function newStream(){
 const data=fresh()
 data.nodes=data.nodes.filter(n=>n.id<=4&&n.id!==1)
 Object.assign(data.nodes[0],{x:180,y:59})
 Object.assign(data.nodes[1],{x:77,y:187})
 Object.assign(data.nodes[2],{x:283,y:187})
 Object.assign(data.nodes[3],{x:180,y:331})
 return {...data,stream:true,unlocked:2,points:0,stage:1,done:0,hits:0,earned:0,gpu:0,jobs:cameras.map(counter),
  edges:[{a:0,b:2,w:.1},{a:2,b:4,w:.1}]}
}
function prepareStreams(){
 if(!s.jobs){
  // The single-queue save kept only six receipts. Preserve lifetime totals separately.
  s.jobs=cameras.map(counter)
  s.jobs[[0,2,3][s.stage-1]].progress=s.progress||0
  s.unlocked=s.unlocked+1
  delete s.history;delete s.progress
 }
 s.unlocked=Math.max(s.unlocked,cameras.filter(c=>s.hits>=c.need).length)
 s.stage=1
 for(const [count,k] of [[3,6],[4,7],[7,8]])if(s.unlocked>=count&&!s.nodes.some(n=>n.k===k))
  s.nodes.push({id:s.serial++,k,...vacant(),lv:1,xp:0})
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
function parallelFlow(){
 const jobs=cameras.slice(0,s.unlocked).map(c=>{
  const f=signals(c)
  const ids=new Set([...f.used].flatMap(e=>[e.a,e.b]))
  const levels=[...ids].reduce((v,id)=>v+node(id).lv-1,0)
  const rate=ids.size?Math.min(90,120/f.seconds*(1+s.gpu*.65+levels*.09)):0
  const accuracy=rate?f.accuracy:0
  const eligible=accuracy>=(c.min||1)
  return {...f,accuracy,rate,eligible,income:eligible?tenth(rate*accuracy/100*c.price):0}
 })
 const total=key=>jobs.reduce((sum,j)=>sum+j[key],0)
 const union=key=>new Set(jobs.flatMap(j=>[...j[key]]))
 const rate=total('rate')
 return {...jobs[0],jobs,rate,income:tenth(total('income')),live:union('live'),active:union('active'),used:union('used'),
  accuracy:rate?Math.round(jobs.reduce((v,j)=>v+j.accuracy*j.rate,0)/rate):0}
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
  job.progress+=dt*j.rate/60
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
 for(const n of s.nodes)if(n.k===5){
  const input=s.edges.find(e=>e.b===n.id&&!e.sleep&&node(e.a).k<4)
  if(input)n.k=node(input.a).k===3?3:2
 }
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
 $('add').innerHTML=icon('add')+'Нейрон'
 $('evolve').innerHTML=icon('info')+'Правила'
 $('evolve').onclick=streamHelp
 $('result').onclick=shop
 $('hint').onclick=()=>selected?inspect(selected):swapScreens()
 $('mission').onclick=streamHelp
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
 const xy=n=>[54+n.x*.36,6+n.y*.30]
 for(const e of s.edges){
  const [x,y]=xy(node(e.a)),[u,v]=xy(node(e.b))
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=3
  c.strokeStyle=e.sleep?'#42466a':'#65c4ba';c.stroke()
  const f=t%1
  if(flow.live.has(e)){c.fillStyle='white';c.beginPath();c.arc(x+(u-x)*f,y+(v-y)*f,4,0,7);c.fill()}
 }
 for(const n of s.nodes){
  c.fillStyle=colors[n.k];c.beginPath();c.arc(...xy(n),8,0,7);c.fill()
 }
}
function shop(){
 const max=!gpuCost()
 modal('Улучшения · '+usd(s.points),
 button(max?'Видеокарта · максимум':'Видеокарта · '+usd(gpuCost()),'Уровень '+s.gpu+' из 6 · +65% базовой скорости','purchaseGPU()')+
 button('Новый нейрон · $15','Добавьте память или логику','newNode()')+
 button('Усиление · $15','Дважды коснитесь нейрона или связи на поле','dlg.close()')+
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
  const line=j?'<span>'+speedText(j.rate)+' ном./мин</span><span>'+j.accuracy+'%</span>'+
   (ref?difference(tenth(j.income-ref.income)):j.eligible?'<span>'+usd(c.price)+' / шт.</span>':'<span class="loss">'+(j.rate?'Нужно '+c.min+'%':'Нет пути')+'</span>'):
   '<span>Осталось '+(c.need-s.hits)+'</span><span>'+usd(c.price)+' / шт.</span>'
  if(stats.innerHTML!==line)stats.innerHTML=line
  row.querySelector('i').style.width=(j?job.progress:s.hits/c.need)*100+'%'
  const details=row.querySelector('.details')
  details.hidden=!open
  if(!open)continue
  let info=details.querySelector('.jobInfo')
  if(!info){info=document.createElement('div');info.className='jobInfo';details.append(info)}
  const comparison=ref?'Было · '+speedText(ref.rate)+' ном./мин · '+ref.accuracy+'% · '+usd(ref.income)+'/мин':''
  const text=c.hint+'<br>'+c.skills.map(([k])=>'<b style="color:'+colors[k]+'">'+kinds[k]+'</b>').join(' · ')+
   '<br>'+usd(c.price)+' за верный номер'+(j?'<br>Верно '+job.hits+' из '+job.done+' · '+usd(job.earned):'')+
   (comparison?'<br>'+comparison:'')
  if(info.innerHTML!==text)info.innerHTML=text
  if(!j){$('camera').hidden=true;continue}
  if($('camera').parentElement!==details)details.append($('camera'))
  $('camera').hidden=false
  $('camPlate').textContent=plate(job.done+37*i)
  $('camName').textContent=job.done?(job.last?'+'+usd(job.last):'Без оплаты'):'● Сканирование'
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
 let tip=showingFeed?'Нажмите строку, чтобы увидеть камеру и условия оплаты.':'Попробуйте вторую ветку · Зрение → Логика → Ядро.'
 if(!showingFeed){
  const missing=flow.jobs.flatMap((j,i)=>cameras[i].skills.filter((g,k)=>!j.best[k])).sort((a,b)=>b[1]-a[1])[0]
  if(missing)tip='Попробуйте ветку · Зрение → '+kinds[missing[0]]+' → Ядро.'
  else tip='Все навыки подключены. Сравните схему со второй веткой памяти.'
  if(flow.crowded.length)tip='Перегрузка · '+kinds[flow.crowded[0].k]+'. Усильте узел двойным касанием.'
  if(!flow.rate)tip='Соедините зрение с памятью, затем память с ядром.'
 }
 if(before!=null&&!selected&&flow.rate)tip=(s.pinned?'От отметки':'Последняя правка')+' · '+usd(tenth(before))+' → '+usd(flow.income)+'/мин'
 if(selected)tip=kinds[selected.k]+' · '+(flow.counts.get(selected.id)||0)+'/'+bandwidth(selected)+' связей. Двойное касание · $15.'
 if(paused)tip='Пауза · нажмите ▶, чтобы продолжить.'
 $('tip').textContent=tip
}
function streamHelp(){
 modal('Параллельная обработка','<p>Все открытые задачи работают одновременно. В строке видны скорость, точность и ожидаемый доход за минуту. Нажмите на неё, чтобы посмотреть камеру и тариф.</p>'+
 '<p>Прогноз равен скорости × точности × тарифу. Некоторые заказчики требуют минимальную точность. Фактические выплаты зачисляются на баланс после каждого верного ответа.</p>'+
 '<p>Изменения показаны относительно последней правки. «Запомнить» фиксирует показатели всех задач для сравнения после нескольких правок. Новые задачи добавляются к общему доходу.</p>'+
 '<p>Путь идёт от зрения через навыки к ядру. Логика перед памятью повышает точность. Разветвления ускоряют работу. Касание линии отключает её, удержание удаляет. Двойное касание усиливает узел или связь за $15.</p>')
}
