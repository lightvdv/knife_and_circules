// The continuous demo has a separate save. The original six experiments remain playable.
const streaming=location.hash!=='#experiments'
const cameras=[
 {name:'Парковка',price:5,need:0},
 {name:'Ночная улица',price:10,need:5},
 {name:'Трасса',price:15,need:15}
]
function newStream(){
 const data=fresh()
 data.nodes=data.nodes.filter(n=>n.id<=4&&n.id!==1)
 Object.assign(data.nodes[0],{x:180,y:59})
 Object.assign(data.nodes[1],{x:77,y:187})
 Object.assign(data.nodes[2],{x:283,y:187})
 Object.assign(data.nodes[3],{x:180,y:331})
 return {...data,stream:true,unlocked:1,points:0,stage:1,done:0,hits:0,earned:0,gpu:0,progress:0,history:[],
  edges:[{a:0,b:2,w:.1},{a:2,b:4,w:.1}]}
}
const rub=n=>n.toLocaleString('ru-RU')+' ₽'
const gpuCost=()=>20*2**s.gpu
function buyGPU(){
 if(s.gpu>=4||s.points<gpuCost())return false
 s.points-=gpuCost();s.gpu++;return true
}
function plate(index){
 const chars='АВЕКМНОРСТУХ'
 const letter=i=>chars[(index*i+3*i)%chars.length]
 return letter(7)+' '+String((index*379+487)%1000).padStart(3,'0')+' '+letter(5)+letter(11)
}
function streamStats(f){
 const active=[...new Set([...f.used].flatMap(e=>[e.a,e.b]))]
 const levels=active.reduce((v,id)=>v+node(id).lv-1,0)
 const rate=f.used.size?Math.min(90,120/f.seconds*(1+s.gpu*.65+levels*.09)):0
 const camera=cameras[s.stage-1]
 return {rate,camera,income:Math.round(rate*f.accuracy/100*camera.price)}
}
function tickStream(dt,f,random=Math.random){
 const {rate,camera}=streamStats(f)
 if(!rate)return
 s.progress+=rate*dt/60
 if(s.progress<1)return
 s.progress-=1
 const ok=random()*100<f.accuracy
 const paid=ok?camera.price:0
 s.history.unshift({plate:plate(s.done),paid,name:camera.name})
 s.history.length=Math.min(6,s.history.length)
 s.done++;s.points+=paid;s.earned+=paid
 if(ok)s.hits++
 for(const n of s.nodes)if(n.k===5){
  const input=s.edges.find(e=>e.b===n.id&&!e.sleep&&node(e.a).k<4)
  if(input)n.k=node(input.a).k===3?3:2
 }
 for(const e of f.used){e.w=Math.min(1,e.w+.035);e.trained=true}
 const count=cameras.filter(c=>s.hits>=c.need).length
 const unlocked=count>s.unlocked
 s.unlocked=count
 s.stage=unlocked?count:s.stage%count+1
 if(unlocked)unlock()
 return unlocked?'Новая камера · '+cameras[count-1].name:'done'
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
  <div id="camera">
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
  <div id="stats"></div>
  <div id="history"></div>
 </section>`)
 $('swap').onclick=swapScreens
 $('add').innerHTML=icon('add')+'Нейрон'
 $('evolve').innerHTML=icon('evolve')+'Поток'
 $('evolve').onclick=swapScreens
 $('result').onclick=shop
 $('hint').onclick=()=>selected?inspect(selected):streamHelp()
 $('mission').onclick=streamHelp
 $('center').onclick=()=>{if(showingFeed)swapScreens();clearSelection();center();refresh()}
}
function swapScreens(){
 cancelGesture();clearSelection()
 showingFeed=!showingFeed
 document.querySelector('main').classList.toggle('watching',showingFeed)
 $('feed').hidden=!showingFeed
 $('field').hidden=showingFeed
 $('evolve').innerHTML=icon('evolve')+(showingFeed?'Сеть':'Поток')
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
function renderStream(){
 const {rate,camera,income}=streamStats(flow),last=s.history[0]
 $('balance').textContent=rub(s.points)
 $('chapter').textContent=paused?'Пауза':rate?'● В работе':'Нет сигнала'
 $('title').textContent=camera.name
 $('goal').textContent=''
 $('links').textContent=''
 $('metrics').textContent=(rate?flow.accuracy:0)+'% · '+rate.toFixed(1).replace('.',',')+' ном./мин'
 $('fill').style.width=s.progress*100+'%'
 $('zoom').textContent=Math.round(zoom*100)+'%'
 $('result').textContent='Улучшения · ≈ '+rub(income)+'/мин'
 $('hint').textContent=selected?'Свойства':'Задачи'
 $('miniLabel').textContent=showingFeed?'Сеть':'Камера'
 $('miniPlate').textContent=last?last.plate:plate(s.done)
 $('miniPay').textContent=last?(last.paid?'+'+rub(last.paid):'Ошибка'):'Сканирование'
 $('miniPay').style.color=last&&!last.paid?'#ff9f96':'var(--mint)'
 $('swap').style.setProperty('--scan',s.progress*100+'%')
 if(showingFeed){
  paintMini()
  $('camPlate').textContent=plate(s.done)
  $('camName').textContent='●  '+camera.name
  $('camCount').textContent='№ '+(s.done+1)
  $('laser').setAttribute('transform','translate(0 '+s.progress*42+')')
  $('lanes').setAttribute('stroke-dashoffset',s.progress*88)
  const summary='<div>Верно<b>'+s.hits+' / '+s.done+'</b></div><div>Заработано<b>'+rub(s.earned)+'</b></div><div>Прогноз<b>'+rub(income)+'/мин</b></div>'
  if($('stats').innerHTML!==summary)$('stats').innerHTML=summary
  if($('history').dataset.total!==String(s.done)){
   $('history').dataset.total=s.done
   $('history').innerHTML=s.history.map(h=>'<div><strong>'+h.plate+'</strong><span>'+h.name+'</span><b class="'+(h.paid?'':'miss')+'">'+(h.paid?'+'+rub(h.paid):'Ошибка')+'</b></div>').join('')||'<p>Здесь появятся результаты распознавания</p>'
  }
 }
 let tip=showingFeed?'Коснитесь миниатюры сети, чтобы изменить связи.':'Коснитесь камеры справа вверху, чтобы развернуть результаты.'
 if(!showingFeed&&s.done>0){
  const missing=tasks[s.stage][3].filter((g,i)=>!flow.best[i]).sort((a,b)=>b[2]-a[2])[0]
  tip=missing?'Добавьте ветку · Зрение → '+kinds[missing[1]]+' → Ядро.':'Верный ответ приносит '+rub(camera.price)+'. Прогноз · '+rub(income)+'/мин.'
 }
 if(flow.crowded.length)tip='Перегрузка · '+kinds[flow.crowded[0].k]+'. Увеличьте уровень двойным касанием.'
 if(!rate)tip='Нет пути. Соедините зрение с памятью, затем память с ядром.'
 if(selected)tip=kinds[selected.k]+' · '+(flow.counts.get(selected.id)||0)+'/'+bandwidth(selected)+' связей. Двойное касание · 15 ₽.'
 if(paused)tip='Пауза · нажмите ▶, чтобы продолжить.'
 $('tip').textContent=tip
}
function streamHelp(){
 modal('Камеры · '+s.hits+' верно','<p>Сеть обрабатывает машины автоматически. Оплачиваются только верные номера. Камеры работают по очереди.</p>'+
 cameras.map((c,i)=>'<p><b>'+c.name+' · '+rub(c.price)+'</b><br>'+(s.hits>=c.need?'Доступна':'После '+c.need+' верных ответов')+' · '+tasks[i+1][3].map(g=>kinds[g[1]]).join(', ')+'</p>').join('')+
 '<p>Ведите сигнал от зрения через навыки к ядру. Параллельные ветви ускоряют работу. Логика перед памятью повышает точность. Вторая ветвь того же навыка повышает скорость. Прогноз дохода — среднее для текущей камеры. В меню и в фоне работа приостанавливается.</p>'+
 '<p>Касание линии отключает её, удержание удаляет. Двойное касание улучшает узел или связь за 15 ₽.</p>')
}
function shop(){
 const max=s.gpu>=4
 modal('Улучшения · '+rub(s.points),
 button(max?'Видеокарта · максимум':'Видеокарта · '+rub(gpuCost()),'Уровень '+s.gpu+' из 4 · +65% базовой скорости','purchaseGPU()')+
 button('Новый нейрон · 15 ₽','Добавьте память или логику','newNode()')+
 button('Усиление · 15 ₽','Дважды коснитесь нейрона или связи на поле','dlg.close()')+
 button('Сбросить соединения','Сохранить деньги и оборудование','confirmClear()'))
}
function purchaseGPU(){
 dlg.close()
 if(!buyGPU())return toast(s.gpu>=4?'Достигнут максимум':'Нужно '+rub(gpuCost()))
 refresh();buzz();toast('Видеокарта · уровень '+s.gpu)
}
