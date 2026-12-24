const $=id=>document.getElementById(id),dlg=document.querySelector('dialog')
const key='living.network.1'
let s=fresh(),sound=true,vibration=true,paused=false,flow,drag=null,selected=null,cut=false,holdTimer,lastTap,toastTimer,radialNode,installPrompt
try{
 const data=JSON.parse(localStorage.getItem(key))
 if(data)({s,sound,vibration}=data)
}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify({s,sound,vibration}))}catch{}}
function buzz(ms=18){if(vibration&&navigator.vibrate)navigator.vibrate(ms)}
function toast(text){
 $('toast').textContent=text;clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>$('toast').textContent='',2300)
}
const glyph={
 menu:'M4 6h16M4 12h16M4 18h16',play:'M6 3l14 9-14 9z',pause:'M8 5v14M16 5v14',
 add:'M9 3a6 6 0 1 0 .01 0M18 12v10m-5-5h10',
 cut:'M9 6a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M9 18a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M8 8l13 12M8 16 21 4',
 evolve:'M12 2l5 5-5 5-5-5zM12 12v4M5 19v-3h14v3M3 19h4v3H3zM17 19h4v3h-4z',
 center:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v6m0 10v6M1 12h6m10 0h6',
 up:'M12 20V4M5 11l7-7 7 7',info:'M12 11v6m0-11v1M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
 clear:'M4 4l16 16M4 20 20 4'
}
const icon=name=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${name==='pause'?3.5:1.9}" stroke-linecap="round" stroke-linejoin="round"><path d="${glyph[name]}"/></svg>`
for(const [i,text] of Object.entries({add:'Нейрон',cut:'Разрез',evolve:'Эволюция',center:'В центр'}))$(i).innerHTML=icon(i)+text
$('menu').innerHTML=icon('menu')
function modal(title,html){
 closeRadial()
 $('toast').textContent=''
 document.querySelector('article').innerHTML=`<div class="row"><h2>${title}</h2><button class="close" aria-label="Закрыть" onclick="dlg.close()">✕</button></div>`+html
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
}
function button(title,desc,action){return `<button class="choice" onclick="${action}">${title}${desc?'<span>'+desc+'</span>':''}</button>`}
function update(){
 const task=tasks[s.stage]
 $('goal').textContent=s.free?'∞':Math.floor(s.accuracy)+' / '+task[2]+'%'
 $('fill').style.width=(s.free?100:100*s.accuracy/task[2])+'%'
 const visible=Math.floor(task[1].length*s.accuracy/task[2]+.0001)
 $('result').textContent=s.free?'Свободная сеть':s.won?'✓ '+task[1]:'Ответ · '+[...task[1]].map((v,i)=>i<visible||v===' '?v:'?').join('')
 $('zoom').textContent=Math.round(zoom*100)+'%'
}
function refresh(){
 flow=signals()
 $('pause').innerHTML=icon(paused?'play':'pause')
 $('balance').textContent=s.points+' ✦'
 $('chapter').textContent=s.free?'Песочница':'Опыт 0'+(s.stage+1)+' / 0'+tasks.length
 $('links').textContent=s.edges.length+' / '+capacity()+' связей'
 $('title').textContent=s.free?'Свободное обучение':tasks[s.stage][0]
 $('cut').classList.toggle('active',cut)
 $('hint').classList.toggle('active',s.won||!!selected)
 $('hint').textContent=s.won?'Дальше →':selected?'Свойства':s.free?'Правила':'Подсказка'
 $('targets').innerHTML=s.nodes.map(n=>`<button id="node${n.id}" aria-label="${kinds[n.k]}, уровень ${n.lv}" onclick="if(event.detail===0)tap(node(${n.id}))"></button>`).join('')
 const task=tasks[s.stage]
 let tip='Соедините нужные нейроны. Сеть прошлого опыта сохранена.'
 if(!s.stage)tip=s.edges.some(e=>[e.a,e.b].includes(0)&&[e.a,e.b].some(i=>node(i).k===2))?'От этой же памяти проведите линию к золотому ядру.':'Проведите от голубого глаза к зелёной памяти.'
 if(flow.paths.length)tip=flow.paths.length===task[3].length?'Сигнал дошёл до ядра. Связи крепнут, точность растёт.':'Первый сигнал получен. Нужна ещё одна цепочка.'
 if(needsLogic())tip='Нужен второй нейрон логики. Откройте подсказку, чтобы его получить.'
 if(s.stage===5&&!flow.paths.length)tip='Оба пути требуют логики уровня 2. Дважды коснитесь узла, чтобы усилить его.'
 if(s.free)tip='Экспериментируйте со связями. Удерживайте нейрон для перемещения.'
 if(selected)tip=kinds[selected.k]+' · ур. '+selected.lv+' · '+around(selected.id).length+'/'+limit(selected)+' связей. '+details[selected.k]
 if(cut)tip='Проведите поперёк связи или коснитесь её. Повторное нажатие выключит разрез.'
 if(s.won)tip='Результат подтверждён. Получено 2 искры на развитие сети.'
 if(paused)tip='Пауза · нажмите ▶, чтобы продолжить.'
 $('tip').textContent=tip
 update();save()
}
function help(){
 const [name,,,routes,hint]=tasks[s.stage]
 const row=routes.map(r=>'<p>'+r.map(i=>`<b style="color:${colors[i]}">${kinds[i]}</b>`).join(' → ')+'</p>').join('')
 let recovery=''
 if(needsLogic()){
  const n=replacement()
  recovery=n?button('Сделать логикой · бесплатно',n.k===5?'Белый нейрон получит специализацию':'Один из нейронов памяти сменит специализацию','specialize('+n.id+',3)'):button('Вырастить нейрон бесплатно','Выберите «Сделать логикой»','newNode(true)')
 }
 modal(name,row+'<p>'+hint+'</p>'+recovery+'<p>Порядок соединения узлов не важен. Нужен непрерывный путь от источника к ядру. При разрыве точность падает.</p>'+button('Все жесты','','instructions()'))
}
function instructions(){
 modal('Управление',`<p>Проведите пальцем от одного нейрона к другому. Можно также коснуться двух узлов по очереди.</p>
 <p>Двойное касание усиливает узел за 1 ✦. Удержание открывает меню. Не отпуская палец, переместите нейрон на новое место или на другой того же цвета для слияния.</p>
 <p>Чтобы убрать связь, выберите «Разрез» и перечеркните её. Двигайте фон одним пальцем, двумя меняйте масштаб. «В центр» возвращает общий вид.</p>
 <p>Используемые нейроны растут сами. Белый узел рядом со зрением или памятью становится памятью, рядом со слухом или логикой — логикой.</p>
 <p>Это игровая модель обучения. Результат зависит от собранной сети.</p><button class="cta" onclick="dlg.close()">К сети</button>`)
}
function evolution(){
 modal('Эволюция · '+s.points+' ✦','<p>Нейрон растёт, когда через него проходит сигнал. На новом уровне он передаёт сигнал быстрее и поддерживает ещё одну связь.</p>'+
 button('Добавить связь к лимиту · 2 ✦','Сейчас '+capacity()+' из 11','expand()')+
 button('Создать нейрон · 1 ✦','В сети '+s.nodes.length+' из 12','newNode()')+
 button('Сбросить соединения','Уровни и положение нейронов сохранятся','confirmClear()'))
}
function confirmClear(){
 modal('Убрать все связи?','<p>Обучение текущего опыта начнётся заново. Искры и нейроны сохранятся.</p><button class="cta" onclick="clearEdges()">Сбросить связи</button>')
}
function clearEdges(){s.edges=[];if(!s.won)s.accuracy=0;dlg.close();clearSelection();refresh()}
function expand(){
 if(s.extra>=4||s.points<2){dlg.close();toast(s.extra>=4?'Лимит уже максимальный':'Нужно 2 искры');return}
 s.extra++;s.points-=2;dlg.close();refresh();buzz()
}
function newNode(free=false){
 dlg.close()
 let best=0,x,y
 for(let u=42;u<=320;u+=16)for(let v=40;v<=370;v+=16){
  const score=Math.min(...s.nodes.map(n=>dist(n,{x:u,y:v})))
  if(score>best){best=score;x=u;y=v}
 }
 if(free===true&&needsLogic()&&!replacement())s.points++
 const error=addNode(x,y)
 if(error)return toast(error)
 clearSelection();center();refresh();pop(s.nodes.at(-1));inspect(s.nodes.at(-1))
}
function inspect(n,linksOnly=false){
 const specialize=n.k===5?button('Сделать памятью','','specialize('+n.id+',2)')+button('Сделать логикой','','specialize('+n.id+',3)'):''
 const links=around(n.id).map(id=>button('Разорвать · '+kinds[node(id).k],'Сила связи '+Math.round(edge(n.id,id).w*100)+'%','removeLink('+n.id+','+id+')')).join('')
 if(linksOnly)return modal('Разорвать связь',links||'<p>У этого нейрона пока нет связей.</p>')
 modal(kinds[n.k]+' · уровень '+n.lv,'<p>'+details[n.k]+'</p><p>'+around(n.id).length+' из '+limit(n)+' связей'+(n.lv<3&&n.k!==5?' · До роста '+Math.ceil(14*n.lv-n.xp)+' с активной работы':'')+'</p>'+specialize+(n.lv<3?button('Усилить · 1 ✦','','upgrade(node('+n.id+'))'):'')+links)
}
function specialize(id,k){const n=node(id);n.k=k;n.xp=0;dlg.close();clearSelection();pop(n);refresh()}
function removeLink(a,b){disconnect(edge(a,b));dlg.close();clearSelection();refresh();buzz()}
function upgrade(n){
 const error=strengthen(n)
 dlg.close();clearSelection()
 if(error){toast(error);refresh();return}
 pop(n);buzz();refresh();toast(kinds[n.k]+' · уровень '+n.lv)
}
function next(){
 if(!s.won)return
 if(s.stage===tasks.length-1){s.free=true;s.points+=5}
 else s.stage++
 s.won=false;s.accuracy=0;clearSelection();dlg.close();center();refresh()
}
function victory(){
 clearSelection();refresh();chime();buzz([30,50,30])
 const end=s.stage===tasks.length-1
 modal(end?'Разум пробудился':'Опыт завершён',`<p>${tasks[s.stage][0]} · ${tasks[s.stage][2]}%</p><h2 style="color:var(--mint)">${tasks[s.stage][1]}</h2>
 <p>+2 ✦ · ${s.nodes.length} нейронов · ${s.edges.length} связей</p>
 <button class="cta" onclick="next()">${end?'Свободный режим':'Дальше · '+tasks[s.stage+1][0]}</button>`)
}
function menu(){
 modal('Живой мозг',button('Как играть','Жесты и обучение','instructions()')+
 button('Музыка · '+(sound?'вкл.':'выкл.'),'','toggleSound()')+
 (navigator.vibrate?button('Вибрация · '+(vibration?'вкл.':'выкл.'),'','vibration=!vibration;save();buzz();menu()'):'')+
 button('Установить на Android',navigator.serviceWorker?.controller?'Офлайн-режим готов':'Откройте в Chrome','installApp()')+
 button('Начать заново','','restart()')+'<a href="../cosmos.html">К «Созвездию» ↗</a>')
}
function toggleSound(){sound=!sound;music(sound);save();menu()}
function restart(){modal('Начать заново?','<p>Текущая сеть будет сброшена. Другие прототипы сохранятся.</p><button class="cta" onclick="reset()">Новая сеть</button>')}
function reset(){s=fresh();paused=false;dlg.close();clearSelection();center();refresh()}
async function installApp(){
 if(installPrompt){
  const event=installPrompt;installPrompt=null;dlg.close();await event.prompt();return
 }
 modal('Установка',matchMedia('(display-mode: standalone)').matches?'<p>Вы уже в приложении.</p>':'<p>Откройте игру в Chrome на Android. Нажмите ⋮ → «Добавить на главный экран» → «Установить». Названия пунктов зависят от версии Chrome.</p><p>Для игры без сети дождитесь первого запуска с интернетом. Прогресс хранится в этом браузере.</p>')
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e})
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>toast('Офлайн-режим пока недоступен'))
$('menu').onclick=menu
$('hint').onclick=()=>s.won?next():selected?inspect(selected):s.free?instructions():help()
$('mission').onclick=()=>s.free?instructions():help()
$('pause').onclick=()=>{paused=!paused;cancelGesture();refresh()}
$('add').onclick=()=>{if(!paused&&!s.won)newNode()}
$('evolve').onclick=$('balance').onclick=evolution
$('center').onclick=()=>{clearSelection();center();refresh()}
$('cut').onclick=()=>{const on=!cut;clearSelection();cut=on;refresh()}
const fingers=new Map()
let pinch=null
function local(e){const box=field.getBoundingClientRect();return {x:e.clientX-box.left,y:e.clientY-box.top}}
function hit(p,skip,magnet=0){
 const candidates=s.nodes.filter(n=>n!==skip&&dist(position(n),p)<=Math.max(23,base*zoom*(n.k===4?30:24))+magnet)
 return candidates.sort((a,b)=>dist(p,position(a))-dist(p,position(b)))[0]
}
function closeRadial(){radialNode=null;$('radial').hidden=true}
function clearSelection(){
 closeRadial();selected=null;cut=false;lastTap=null
}
function wheel(n){
 radialNode=n;selected=n
 const p=position(n),el=$('radial')
 el.hidden=false
 el.innerHTML=[['info','Свойства'],['up','Усилить'],['cut','Разорвать связи'],['clear','Закрыть']].map(([name,title],i)=>{
  const angle=i*Math.PI*.5-Math.PI/2
  const x=clamp(p.x,82,W-82)+Math.cos(angle)*57,y=clamp(p.y,82,H-82)+Math.sin(angle)*57
  return `<button aria-label="${title}" style="left:${x}px;top:${y}px" onclick="radialAction(${i})">${icon(name)}</button>`
 }).join('')
 buzz(28);refresh()
}
function radialAction(i){
 const n=radialNode
 if(!n)return
 closeRadial()
 if(i===0)inspect(n)
 if(i===1)upgrade(n)
 if(i===2)inspect(n,true)
 if(i===3){clearSelection();refresh()}
}
function cancelGesture(){clearTimeout(holdTimer);fingers.clear();pinch=drag=null;closeRadial()}
function link(a,b){
 const err=connect(a.id,b.id)
 clearSelection()
 if(err)toast(err)
 else{buzz();pop(b);if(playing)tone(68+b.k*2,ac.currentTime,.4,.055)}
 refresh()
}
function tap(n){
 if(paused||s.won)return
 if(lastTap?.id===n.id&&performance.now()-lastTap.time<330){upgrade(n);return}
 if(selected&&selected!==n){link(selected,n);return}
 selected=n;lastTap={id:n.id,time:performance.now()};refresh()
}
function mid(a,b){return {x:(a.x+b.x)/2,y:(a.y+b.y)/2}}
function distanceToLine(p,a,b){
 const u=b.x-a.x,v=b.y-a.y
 const k=clamp(((p.x-a.x)*u+(p.y-a.y)*v)/(u*u+v*v||1),0,1)
 return dist(p,{x:a.x+k*u,y:a.y+k*v})
}
function slice(a,b){
 const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)
 let closest=15,chosen
 for(const e of s.edges){
  const p=position(node(e.a)),q=position(node(e.b))
  if(cross(p,q,a)*cross(p,q,b)<0&&cross(a,b,p)*cross(a,b,q)<0){chosen=e;break}
  const d=distanceToLine(b,p,q)
  if(dist(a,b)<10&&d<closest){closest=d;chosen=e}
 }
 if(chosen){disconnect(chosen);buzz();cut=false}
 else toast('Пересеките светящуюся линию')
 refresh()
}
field.addEventListener('contextmenu',e=>e.preventDefault())
field.addEventListener('pointerdown',e=>{
 if(e.target.closest('#radial')||paused||s.won||e.button!==0)return
 e.preventDefault();field.setPointerCapture(e.pointerId)
 const p=local(e);fingers.set(e.pointerId,p)
 clearTimeout(holdTimer)
 if(fingers.size>=2){
  const [a,b]=[...fingers.values()]
  pinch={origin:world(mid(a,b)),distance:Math.max(1,dist(a,b)),zoom}
  drag=null;clearSelection();refresh();return
 }
 if(radialNode){clearSelection();refresh();return}
 const n=hit(p)
 drag={n,start:p,p,mode:cut?'cut':n?'press':'pan',origin:{...pan}}
 if(n&&!cut)holdTimer=setTimeout(()=>{
  if(drag?.mode==='press'){drag.mode='held';wheel(n)}
 },420)
})
field.addEventListener('pointermove',e=>{
 if(!fingers.has(e.pointerId))return
 const p=local(e);fingers.set(e.pointerId,p)
 if(pinch&&fingers.size>=2){
  const [a,b]=[...fingers.values()]
  focusAt(mid(a,b),pinch.origin,pinch.zoom*dist(a,b)/pinch.distance);return
 }
 if(!drag)return
 drag.p=p
 if(dist(drag.start,p)>8){
  clearTimeout(holdTimer)
  if(drag.mode==='press')drag.mode='wire'
  if(drag.mode==='held'){closeRadial();drag.mode='move'}
 }
 if(drag.mode==='pan'){
  pan={x:drag.origin.x+p.x-drag.start.x,y:drag.origin.y+p.y-drag.start.y};panLimit()
 }
 if(drag.mode==='wire'||drag.mode==='move')drag.target=hit(p,drag.n,drag.mode==='wire'?10:2)
})
field.addEventListener('pointerup',e=>{
 if(!fingers.delete(e.pointerId))return
 clearTimeout(holdTimer)
 if(pinch){if(!fingers.size)pinch=null;return}
 if(!drag)return
 const {mode,n,start}=drag,p=local(e)
 drag=null
 if(mode==='cut')slice(start,p)
 if(mode==='press')tap(n)
 if(mode==='pan'&&dist(p,start)<8){clearSelection();refresh()}
 if(mode==='wire'){
  const end=hit(p,n,10)
  if(end)link(n,end)
  else toast('Доведите линию до другого нейрона')
 }
 if(mode==='move'){
  const end=hit(p,n,2)
  if(end){
   const error=fuse(n,end)
   if(error)toast(error)
   else {pop(end);toast('Слияние · уровень '+end.lv);buzz()}
  }else{
   const loc=world(p),dest={x:clamp(loc.x,34,326),y:clamp(loc.y,38,378)}
   if(s.nodes.some(m=>m!==n&&dist(m,dest)<68))toast('Нужно больше места')
   else Object.assign(n,dest)
  }
  clearSelection();refresh()
 }
})
field.addEventListener('pointercancel',cancelGesture)
field.addEventListener('wheel',e=>{e.preventDefault();const p=local(e);focusAt(p,world(p),zoom*Math.exp(-e.deltaY*.001))},{passive:false})
let audioStarted=false
document.addEventListener('pointerdown',()=>{
 if(!audioStarted&&sound){audioStarted=true;music(true)}
})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){save();cancelGesture();ac?.suspend()}else if(playing)ac.resume()
 last=performance.now()
})
window.addEventListener('pagehide',save)
let last=performance.now(),painted=0,updated=0,saved=0
function frame(now){
 const dt=Math.min(.12,(now-last)/1000);last=now
 if(!paused&&!document.hidden&&!dlg.open){
  t+=dt
  if(!s.won){
   const changes=train(dt,flow)
   if(changes.length){refresh();toast(changes.join(' · '))}
   if(s.won){cancelGesture();victory()}
  }
 }
 if(now-painted>30||drag||pinch){draw(flow);painted=now}
 if(now-updated>150){update();updated=now}
 if(now-saved>2000){save();saved=now}
 requestAnimationFrame(frame)
}
refresh();resize()
new ResizeObserver(resize).observe(field)
requestAnimationFrame(frame)
