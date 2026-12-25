const $=id=>document.getElementById(id),dlg=document.querySelector('dialog')
$('version').textContent='v'+BRAIN_VERSION
const key=streaming?'living.stream.1':'living.network.1'
let s=streaming?newStream():fresh(),sound=true,vibration=true,paused=false,flow,drag=null,selected=null,holdTimer,lastTap,toastTimer,radialNode,installPrompt
try{
 const data=JSON.parse(localStorage.getItem(key))
 if(data){
  sound=data.sound;vibration=data.vibration
  if(!streaming||data.release===BRAIN_VERSION)s=data.s
 }
}catch{}
if(!s.version){
 if(s.won)advance()
 s.accuracy=0
 for(const e of s.edges)e.trained=e.w>.2
 s.version=2
}
migrate()
if(streaming)prepareStreams()
else unlock()
function save(){try{localStorage.setItem(key,JSON.stringify({s,sound,vibration,release:BRAIN_VERSION}))}catch{}}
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
for(const [i,text] of Object.entries({add:'Нейрон',evolve:'Эволюция',center:'В центр'}))$(i).innerHTML=icon(i)+text
$('menu').innerHTML=icon('menu')
let updateOpenPanel=null
function modal(title,html){
 updateOpenPanel=null
 closeRadial()
 $('toast').textContent=''
 document.querySelector('dialog article').innerHTML=`<div class="row"><h2>${title}</h2><button class="close" aria-label="Закрыть" onclick="dlg.close()">✕</button></div>`+html
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
}
function button(title,desc,action){return `<button class="choice" onclick="${action}">${title}${desc?'<span>'+desc+'</span>':''}</button>`}
function update(){
 if(streaming)return renderStream()
 const task=tasks[s.stage],run=s.run
 const view=run||flow,accuracy=s.won?s.accuracy:view.accuracy
 const stars=s.won?s.reward:view.reward
 $('links').textContent='⚡ '+view.load+' / '+capacity()
 $('links').style.color=view.load>capacity()?'#ffa58a':''
 $('goal').textContent=s.free?'∞':'★'.repeat(stars)+'☆'.repeat(3-stars)
 $('metrics').textContent=s.free?'Свободная сеть':(s.won?'Итог':run?'Обучение':'Точность')+' · '+accuracy+'%'+(s.won?'':run?' · осталось '+Math.ceil(run.seconds-run.elapsed)+' с':flow.ready?' · '+flow.seconds+' с':'')
 $('fill').style.width=(s.free?100:run?run.elapsed/run.seconds*100:accuracy)+'%'
 $('result').textContent=s.free?'Свободный режим':s.won?'✓ '+task[1]:run?'Остановить':paused?'Продолжить':'Запустить обучение'
 $('result').disabled=s.free||(!paused&&!run&&!s.won&&!flow.ready)
 $('result').classList.toggle('stop',!!run)
 $('zoom').textContent=Math.round(zoom*100)+'%'
 tips()
}
function refresh(changedLink){
 const nextFlow=signals()
 if(streaming&&changedLink&&flow){
  const combined=[...nextFlow.combined].find(id=>!flow.combined.has(id))
  if(combined!==undefined)pop(node(combined))
  incomeFloat(changedLink,tenth(nextFlow.income-flow.income),combined!==undefined,nextFlow)
 }
 if(streaming)rememberChange(flow,nextFlow)
 flow=nextFlow
 $('pause').innerHTML=icon(paused?'play':'pause')
 $('balance').textContent=s.points+' ✦'
 $('chapter').textContent=s.free?'Песочница':'Опыт 0'+(s.stage+1)+' / 0'+tasks.length
 $('title').textContent=tasks[s.stage][0]
 $('hint').classList.toggle('active',s.won||!!selected)
 $('hint').textContent=s.won?'Дальше →':selected?'Свойства':s.free?'Правила':'Задача'
 for(const id of ['evolve','add','balance'])$(id).disabled=!!s.run||s.won
 $('targets').innerHTML=s.nodes.map(n=>`<button id="node${n.id}" aria-label="${streaming&&isInput(n)?'Источник данных, '+kinds[n.k]:(isInput(n)?'Вход, ':n.k===4?'Выход, ':'')+kinds[n.k]+', уровень '+n.lv}${flow.crowded.includes(n)?', перегрузка':''}" onclick="if(event.detail===0)tap(node(${n.id}))"></button>`).join('')
 update();save()
}
function tips(){
 const goals=tasks[s.stage][3]
 const missing=goals.filter((g,i)=>!flow.best[i]).sort((a,b)=>b[2]-a[2])[0]
 let tip=flow.reward===3?'Отличный прогноз. Запустите обучение, чтобы получить 3 искры.':'Навыки подключены. Попробуйте поставить логику перед памятью.'
 if(missing)tip=kinds[missing[0]]+' → '+kinds[missing[1]]+' → Ядро · навык даёт +'+missing[2]+' п. п. Можно добавить другие узлы.'
 if(!s.stage&&!flow.best[0])tip=s.edges.some(e=>!e.sleep&&e.a===0&&node(e.b).k===2)?'Теперь проведите от этой памяти к золотому ядру.':'Проведите от голубого глаза к зелёной памяти.'
 if(s.stage===5&&!flow.complete)tip='В ядро должны прийти и изображение, и звук.'
 if(flow.crowded.length)tip='Перегрузка · '+kinds[flow.crowded[0].k]+'. Усильте узел или усыпите лишнюю связь.'
 if(flow.load>capacity())tip='Не хватает мощности. Усыпите лишние связи или купите мощность.'
 if(flow.ready&&!flow.reward)tip='Провал ниже 50%. '+tip
 if(selected)tip=kinds[selected.k]+' · связи '+(flow.counts.get(selected.id)||0)+'/'+bandwidth(selected)+'. '+details[selected.k]
 if(s.free)tip='Экспериментируйте со связями. Направление задаёт ваш жест.'
 if(s.run)tip='Обучение запущено. Чтобы изменить сеть, остановите запуск.'
 if(s.won)tip='Результат подтверждён. Награда · '+s.reward+' ✦'
 if(paused)tip='Пауза · нажмите ▶, чтобы продолжить.'
 if($('tip').textContent!==tip)$('tip').textContent=tip
}
function help(){
 const [name,,,goals,hint]=tasks[s.stage]
 const rows=goals.map(([a,b,w],i)=>'<p>'+(flow.best[i]?'✓ ':'○ ')+kinds[a]+' · <b style="color:'+colors[b]+'">'+kinds[b]+'</b> · +'+w+' п. п.</p>').join('')
 modal(name,'<p>'+hint+'</p><b>Вклад в точность</b>'+rows+'<p>Начните со зрения или слуха и доведите сигнал до ядра. Учитывается лучший путь для каждого навыка. Повторы не дают очков.</p><p>Логика, свет или лица перед памятью дают +8 п. п. Параллельные ветви ускоряют обработку. Допустимо до четырёх промежуточных узлов.</p><p>От 50% — 1 ✦ · от 70% — 2 ✦ · от 90% — 3 ✦. Ниже 50% можно повторить опыт без награды.</p>'+button('Жесты и мощность','','instructions()'))
}
function delta(before,after){
 if(after.error)return after.error
 if(streaming){
  const gain=tenth(after.income-before.income)
  const i=after.jobs.reduce((best,j,k)=>{
   const change=x=>Math.abs(after.jobs[x].accuracy-before.jobs[x].accuracy)
   return change(k)>change(best)?k:best
  },0)
  const j=after.jobs[i],old=before.jobs[i]
  const bonus=after.jobs.some((job,k)=>job.synergy&&!before.jobs[k].synergy)
  const result=old.accuracy!==j.accuracy?cameras[i].name+' · '+old.accuracy+'% → '+j.accuracy+'%':'Скорость · '+speedText(before.rate)+' → '+speedText(after.rate)+'/мин'
  return result+'\n'+(bonus?'✦ Синергия · ':'')+usd(after.income)+'/мин ('+(gain?signed(gain):zeroImpact(before,after))+')'
 }
 const diff=after.accuracy-before.accuracy
 const time=after.seconds-before.seconds
 const sign=n=>(n>0?'+':'')+n
 if(!after.ready)return before.ready?'Путь к ядру потерян':'Продолжите путь к ядру'
 if(!before.ready)return 'Точность '+after.accuracy+'% · '+after.seconds+' с'
 if(!diff&&!time)return 'Прогноз без изменений'
 return sign(diff)+' п. п. · '+after.accuracy+'% · '+(before.ready?sign(time):after.seconds)+' с'
}
function showPreview(){
 const el=$('preview')
 const target=drag?.mode==='wire'&&drag.target
 el.hidden=!target
 if(!target)return
 const next=preview(drag.n.id,target.id)
 if(streaming){
  el.classList.toggle('below',position(target).y<H/2)
  el.textContent=next.error||(sideways?'':actionLabel(drag.n,target)+'\n')+delta(flow,next)
 }else el.textContent=delta(flow,next)
 const metric=streaming?'income':'accuracy'
 el.style.color=next.error||next[metric]<flow[metric]?'#ffa39d':next[metric]>flow[metric]?'var(--mint)':'var(--gold)'
}
function instructions(){
 if(streaming)return streamHelp()
 modal('Управление',`<p>Искры движутся от первого узла ко второму. Проведите в обратную сторону между навыками, чтобы развернуть связь. Зрение и слух только отправляют сигнал, ядро только принимает. Можно также коснуться двух узлов по очереди.</p><p>У узла первого уровня два активных соединения. За каждое лишнее сеть теряет 3 п. п. точности и работает медленнее. Каждый уровень добавляет одно соединение.</p>
 <p>Коснитесь линии, затем выберите действие. Можно усилить связь за 1 ✦, отключить, включить или удалить её.</p>
 <p style="color:#76ffe1">Зелёная · активна, 10 ⚡</p><p style="color:#82abff">Синяя · обучена, 1 ⚡</p><p>Пунктир · спит, 0 ⚡. Ненужные линии со временем исчезают. Обученные сохраняются дольше и возвращаются в работу сами. Отключённые вручную связи можно включить в меню линии.</p>
 <p>Сильные связи ускоряют обучение. При перегрузке обучение замедляется. За каждый опыт спонсор даёт ещё 10 ⚡.</p>
 <p>Дважды коснитесь нейрона для усиления. Удерживайте для меню или перетащите на узел того же цвета для слияния. Белые нейроны перенимают память или логику от соседей.</p>
 <p>Двигайте фон одним пальцем, двумя меняйте масштаб.</p><button class="cta" onclick="dlg.close()">К сети</button>`)
}
function evolution(){
 if(streaming)return shop()
 modal('Эволюция · '+s.points+' ✦','<p>Загрузка '+flow.load+' из '+capacity()+' ⚡. Активных связей — '+flow.live.size+'. Мощность растёт после каждого успешного опыта.</p>'+
 button('Добавить 20 ⚡ · 2 ✦','Улучшений '+s.extra+' из 4','expand()')+
 button('Создать нейрон · 1 ✦','Обычных нейронов '+s.nodes.filter(n=>n.k<6).length+' из 12','newNode()')+
 button('Жесты и мощность','','instructions()')+
 button('Сбросить соединения','Уровни и положение нейронов сохранятся','confirmClear()'))
}
function confirmClear(){
 modal('Убрать все связи?','<p>Понадобится заново соединить узлы. Баланс и нейроны сохранятся.</p><button class="cta" onclick="clearEdges()">Сбросить связи</button>')
}
function clearEdges(){const hadLinks=s.edges.length>0;s.edges=[];if(!s.won)s.accuracy=0;if(showingFeed)closeDrawer();dlg.close();clearSelection();refresh(hadLinks)}
function expand(){
 if(s.extra>=4||s.points<2){dlg.close();toast(s.extra>=4?'Лимит уже максимальный':'Нужно 2 искры');return}
 s.extra++;s.points-=2;dlg.close();refresh();buzz()
}
function newNode(){
 dlg.close()
 if(showingFeed)closeDrawer()
 const {x,y}=vacant()
 const error=addNode(x,y)
 if(error)return toast(error)
 clearSelection();center();refresh();pop(s.nodes.at(-1));inspect(s.nodes.at(-1))
}
function inspect(n,linksOnly=false){
 const specialize=n.k===5?button('Сделать памятью','','specialize('+n.id+',2)')+button('Сделать логикой','','specialize('+n.id+',3)'):''
 const links=around(n.id).map(id=>button('Разорвать · '+kinds[node(edge(n.id,id).a).k]+' → '+kinds[node(edge(n.id,id).b).k],streaming?'':'Сила связи '+Math.round(edge(n.id,id).w*100)+'%','removeLink('+n.id+','+id+')')).join('')
 if(linksOnly)return modal('Разорвать связь',links||'<p>У этого нейрона пока нет связей.</p>')
 const source=streaming&&isInput(n)
 modal(source?kinds[n.k]+' · источник данных':kinds[n.k]+' · уровень '+n.lv,'<p>'+details[n.k]+'</p>'+(streaming?loadPanel(n):'<p>Активные связи · '+(flow.counts.get(n.id)||0)+' из '+bandwidth(n)+(!streaming&&n.lv<3&&n.k!==5?' · До роста '+Math.ceil(14*n.lv-n.xp)+' с активной работы':'')+'</p>')+specialize+(!source&&n.lv<3?button(streaming?'Усилить · $'+neuronPrice(n):'Усилить · 1 ✦','','upgrade(node('+n.id+'))'):'')+links)
 if(streaming)updateOpenPanel=unlocked=>{
  if(unlocked)dlg.querySelector('.loadPanel').outerHTML=loadPanel(n)
 }
}
function specialize(id,k){const n=node(id);n.k=k;n.xp=0;dlg.close();clearSelection();pop(n);refresh()}
function removeLink(a,b){const e=edge(a,b);disconnect(e);dlg.close();clearSelection();refresh(e);buzz()}
function upgrade(n){
 const error=strengthen(n)
 dlg.close();clearSelection()
 if(error){toast(error);refresh();return}
 pop(n);buzz();refresh();toast(kinds[n.k]+(streaming&&isInput(n)?' · '+throughput(n)+'/мин':' · уровень '+n.lv))
}
function next(){
 if(!s.won)return
 advance()
 clearSelection();dlg.close();center();refresh()
}
function victory(){
 clearSelection();refresh();chime();buzz([30,50,30])
 const end=s.stage===tasks.length-1
 modal(end?'Разум пробудился':'Опыт завершён',`<p>${tasks[s.stage][0]} · ${s.accuracy}%</p><h2 style="color:var(--mint)">${tasks[s.stage][1]}</h2>
 <p>+${s.reward} ✦ ${end?'':'· +10 ⚡'} · ${s.nodes.length} нейронов · ${s.edges.length} связей</p>
 <button class="cta" onclick="next()">${end?'Свободный режим':'Дальше · '+tasks[s.stage+1][0]}</button>`)
}
$('result').onclick=()=>{
 if(s.won)return next()
 if(paused){paused=false;refresh();return}
 cancelGesture();clearSelection()
 if(s.run){s.run=null;toast('Запуск остановлен')}
 else startRun(signals())
 refresh()
}
function menu(){
 modal('Живой мозг · v'+BRAIN_VERSION,button('Как играть','Жесты и обучение','instructions()')+
 (streaming?button(s.hideTip?'Вернуть подсказку':'Скрыть подсказку','','s.hideTip=!s.hideTip;dlg.close();clearSelection();refresh()')+button('Навыки сети','Назначение и нагрузка узлов','areaGuide()')+button('Мой ПК · '+usd(s.points),'Видеокарта, процессор и память','shop()')+button('Сбросить соединения','Сохранить деньги и оборудование','confirmClear()')+button('В центр','','dlg.close();clearSelection();center();refresh()'):'')+
 button(streaming?'Шесть опытов':'Поток номеров','Перейти в другой режим','switchMode()')+
 (streaming?button('Первая мысль','Повторить вступление','playFilm()'):'')+
 button('Музыка · '+(sound?'вкл.':'выкл.'),'','toggleSound()')+
 (navigator.vibrate?button('Вибрация · '+(vibration?'вкл.':'выкл.'),'','vibration=!vibration;save();buzz();menu()'):'')+
 button('Установить на Android',navigator.serviceWorker?.controller?'Офлайн-режим готов':'Откройте в Chrome','installApp()')+
 button('Начать заново','','restart()')+'<a href="../cosmos.html">К «Созвездию» ↗</a>')
}
function switchMode(){
 save()
 location.hash=streaming?'experiments':''
 location.reload()
}
function toggleSound(){sound=!sound;music(sound);save();menu()}
function restart(){modal('Начать заново?','<p>Текущая сеть будет сброшена. Другие прототипы сохранятся.</p><button class="cta" onclick="reset()">Новая сеть</button>')}
function reset(){focusIndex=expanded=-1;if(showingFeed)closeDrawer();flow=null;s=streaming?newStream():fresh();paused=false;dlg.close();clearSelection();center();refresh()}
async function installApp(){
 if(installPrompt){
  const event=installPrompt;installPrompt=null;dlg.close();await event.prompt();return
 }
 modal('Установка',matchMedia('(display-mode: standalone)').matches?'<p>Вы уже в приложении.</p>':'<p>Откройте игру в Chrome на Android. Нажмите ⋮ → «Добавить на главный экран» → «Установить». Названия пунктов зависят от версии Chrome.</p><p>Для игры без сети дождитесь первого запуска с интернетом. Прогресс хранится в этом браузере.</p>')
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e})
$('release').onclick=()=>{
 modal('Живой мозг · v'+BRAIN_VERSION,
  '<p>При подключении к интернету игра обновляется автоматически. '+(streaming?'Каждая новая версия демо начинает партию заново. В пределах версии прогресс сохраняется.':'Прогресс хранится на этом устройстве.')+'</p>'+
  button('Проверить обновления','Требуется интернет', "save();location.href='./update.html?check='+Date.now()"))
}
if('serviceWorker' in navigator){
 const sw=navigator.serviceWorker
 let checking=false,reloading=false,pendingCheck=false
 function openRelease(version){
  if(!version||!newer(version,BRAIN_VERSION)||reloading||document.hidden)return
  if(drag||pinch){setTimeout(()=>openRelease(version),500);return}
  reloading=true
  save()
  location.reload()
 }
 async function checkUpdates(){
  if(document.hidden||reloading)return
  if(checking){pendingCheck=true;return}
  checking=true
  try{
   const installed=await workerVersion(sw.controller)
   openRelease(installed)
   if(reloading||!navigator.onLine)return
   const latest=await latestVersion().catch(()=>BRAIN_VERSION)
   const target=newer(latest,BRAIN_VERSION)?latest:BRAIN_VERSION
   if(!installed||newer(target,installed))openRelease(await installRelease(target))
  }catch{
   if(!sw.controller)toast('Офлайн-режим пока недоступен')
  }finally{
   checking=false
   if(pendingCheck){pendingCheck=false;checkUpdates()}
  }
 }
 sw.addEventListener('controllerchange',async()=>openRelease(await workerVersion(sw.controller)))
 document.addEventListener('visibilitychange',checkUpdates)
 window.addEventListener('online',checkUpdates)
 window.addEventListener('pageshow',event=>{if(event.persisted)checkUpdates()})
 setInterval(checkUpdates,300000)
 checkUpdates()
}
$('menu').onclick=menu
$('hint').onclick=()=>s.won?next():selected?inspect(selected):s.free?instructions():help()
$('mission').onclick=()=>s.free?instructions():help()
$('pause').onclick=()=>{paused=!paused;cancelGesture();refresh()}
$('add').onclick=()=>{if(!paused&&!s.won)newNode()}
$('evolve').onclick=$('balance').onclick=evolution
$('center').onclick=()=>{clearSelection();center();refresh()}
const fingers=new Map()
let pinch=null
function local(e){const box=field.getBoundingClientRect();return {x:e.clientX-box.left,y:e.clientY-box.top}}
function hit(p,skip,magnet=0){
 const candidates=s.nodes.filter(n=>{
  if(n===skip)return false
  const q=position(n)
  if(streaming&&isInput(n)){
   const scale=clamp(base*zoom,.74,2.4)
   return Math.abs(q.x-p.x)<=Math.max(23,29*scale)+magnet&&Math.abs(q.y-p.y)<=Math.max(23,20*scale)+magnet
  }
  return dist(q,p)<=Math.max(23,base*zoom*(n.k===4?30:24))+magnet
 })
 return candidates.sort((a,b)=>dist(p,position(a))-dist(p,position(b)))[0]
}
function closeRadial(){radialNode=null;$('radial').hidden=true}
function clearSelection(){
 closeRadial();selected=null;lastTap=null
}
function wheel(n){
 radialNode=n;selected=n
 const p=position(n),el=$('radial')
 el.hidden=false
 el.innerHTML=[['info','Свойства'],['up','Усилить'],['cut','Разорвать связи'],['clear','Закрыть']].map(([name,title],i)=>{
  if(i===1&&streaming&&isInput(n))return ''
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
 else{buzz();pop(b);if(!streaming)toast(delta(flow,signals()));if(playing)tone(68+b.k*2,ac.currentTime,.4,.055)}
 refresh(!err&&edge(a.id,b.id))
}
function tap(n){
 if(paused||s.won||s.run)return
 if(streaming&&selected===n){clearSelection();refresh();return}
 if(!streaming&&lastTap?.id===n.id&&performance.now()-lastTap.time<330){upgrade(n);return}
 if(selected&&selected!==n){link(selected,n);return}
 selected=n;lastTap={id:n.id,time:performance.now()};refresh()
}
function mid(a,b){return {x:(a.x+b.x)/2,y:(a.y+b.y)/2}}
function distanceToLine(p,a,b){
 const u=b.x-a.x,v=b.y-a.y
 const k=clamp(((p.x-a.x)*u+(p.y-a.y)*v)/(u*u+v*v||1),0,1)
 return dist(p,{x:a.x+k*u,y:a.y+k*v})
}
function lineAt(p){
 let nearest=15,result
 for(const e of s.edges){
  const points=trace(e)
  for(let i=1;i<points.length;i++){
   const d=distanceToLine(p,points[i-1],points[i])
   if(d<nearest){nearest=d;result=e}
  }
 }
 return result
}
function toggleLink(e){
 if(!s.edges.includes(e)||s.won)return
 e.sleep=streaming?!e.sleep:flow.live.has(e);e.manual=!e.sleep;e.idle=0
 buzz();refresh(e);toast(e.sleep?'Связь отключена':'Связь включена')
}
function tapLink(e,p){
 linkPress=false
 clearSelection()
 const full=e.w>=.999,price=1
 const cost='1 ✦'
 const enabled=streaming?!e.sleep:flow.live.has(e)
 const label=kinds[node(e.a).k]+' → '+kinds[node(e.b).k]
 const strength=Math.round(e.w*100)+'%'
 const after=Math.min(100,Math.round((e.w+.45)*100))+'%'
 modal(label,`<div id="linkActions">
  ${streaming?'<div class="linkStats">'+linkImpact(e)+'</div>':`<div class="linkStats">Сила связи · ${strength}${full?' · максимум':' → '+after}</div>
  <button id="linkUp" ${full||s.points<price?'disabled':''}>${icon('up')}${full?'Максимум':'Усилить'}<small>${full?'100%':(s.points<price?'Нужно ':'')+cost}</small></button>`}
  <button id="linkToggle">${icon(enabled?'pause':'play')}${enabled?'Отключить':'Включить'}</button>
  <button id="linkDelete">${icon('cut')}Удалить</button>
 </div>`)
 const bounds=field.getBoundingClientRect()
 const x=bounds.left+p.x,y=bounds.top+p.y
 const top=y+dlg.offsetHeight+30<innerHeight?y+20:y-dlg.offsetHeight-20
 dlg.style.setProperty('--menu-x',clamp(x-dlg.offsetWidth/2,6,innerWidth-dlg.offsetWidth-6)+'px')
 dlg.style.setProperty('--menu-y',clamp(top,6,innerHeight-dlg.offsetHeight-6)+'px')
 if(streaming)updateOpenPanel=unlocked=>{
  if(unlocked)dlg.querySelector('.linkStats').innerHTML=linkImpact(e)
 }
 else $('linkUp').onclick=()=>{
  dlg.close()
  const error=reinforce(e)
  if(!error)buzz(28)
  refresh(!error&&e);toast(error||'Сила связи · '+Math.round(e.w*100)+'%')
 }
 $('linkToggle').onclick=()=>{dlg.close();toggleLink(e)}
 $('linkDelete').onclick=()=>{removeLink(e.a,e.b);toast('Связь удалена')}
}
// A touch ending on the canvas can send a synthetic click to the new dialog.
// Accept an action only when the next touch starts inside the menu.
let linkPress=false
dlg.addEventListener('pointerdown',()=>{linkPress=true})
dlg.addEventListener('click',event=>{
 if(!$('linkActions'))return
 if(!linkPress&&event.detail){event.stopImmediatePropagation();return}
 linkPress=false
 if(event.target!==dlg)return
 const box=dlg.getBoundingClientRect()
 if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)dlg.close()
},true)
field.addEventListener('contextmenu',e=>e.preventDefault())
field.addEventListener('pointerdown',e=>{
 if(e.target.closest('#radial,#boost,#center,#release')||paused||s.won||s.run||e.button!==0)return
 e.preventDefault();field.setPointerCapture(e.pointerId)
 const p=local(e);fingers.set(e.pointerId,p)
 clearTimeout(holdTimer)
 if(fingers.size>=2){
  const [a,b]=[...fingers.values()]
  pinch={origin:world(mid(a,b)),distance:Math.max(1,dist(a,b)),zoom}
  drag=null;clearSelection();refresh();return
 }
 if(radialNode){clearSelection();refresh();return}
 const n=hit(p),connection=!n&&lineAt(p)
 drag={n,connection,start:p,p,mode:connection?'line':n?'press':'pan',origin:{...pan}}
 if(n)holdTimer=setTimeout(()=>{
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
  if(drag.mode==='line')drag.mode='pan'
  if(drag.mode==='press'){drag.mode='wire';$('toast').textContent=''}
  if(drag.mode==='held'){closeRadial();drag.mode='move'}
 }
 if(drag.mode==='pan'){
  pan={x:drag.origin.x+p.x-drag.start.x,y:drag.origin.y+p.y-drag.start.y};panLimit()
 }
 if(drag.mode==='wire'||drag.mode==='move'){
  const target=hit(p,drag.n,drag.mode==='wire'?10:2)
  if(target!==drag.target){drag.target=target;showPreview()}
 }
})
field.addEventListener('pointerup',e=>{
 if(!fingers.delete(e.pointerId))return
 clearTimeout(holdTimer)
 if(pinch){if(!fingers.size)pinch=null;return}
 if(!drag)return
 const {mode,n,start,connection}=drag,p=local(e)
 drag=null
 if(mode==='line'&&s.edges.includes(connection))tapLink(connection,p)
 if(mode==='press')tap(n)
 if(mode==='pan'&&dist(p,start)<8){clearSelection();refresh()}
 if(mode==='wire'){
  showPreview()
  const end=hit(p,n,10)
  if(end)link(n,end)
  else toast('Доведите линию до другого нейрона')
 }
 if(mode==='move'){
  const end=hit(p,n,2)
  if(end){
   const error=streaming?"Каждый навык занимает своё место":fuse(n,end)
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
 if(!film&&!audioStarted&&sound){audioStarted=true;music(true)}
})
document.addEventListener('visibilitychange',()=>{
 if(film)film.previous=null
 if(document.hidden){save();cancelGesture();ac?.suspend()}else if(playing)ac.resume()
 last=performance.now()
})
window.addEventListener('pagehide',save)
let last=performance.now(),painted=0,updated=0,saved=0
function frame(now){
 const dt=clamp((now-last)/1000,0,.12);last=now
 if(film){if(film.elapsed>=16)draw(flow);filmFrame(now);requestAnimationFrame(frame);return}
 if(!paused&&!document.hidden&&(streaming||!dlg.open)){
  t+=dt
  if(streaming){
   const event=tickStream(dt*timeScale,flow)
   if(event){
    refresh()
    if(dlg.open)updateOpenPanel?.(event!=='done')
    if(event!=='done')toast(event)
   }
  }else if(s.run||s.free){
   if(!drag&&!pinch&&!selected)cluster(dt,flow)
   const changes=train(dt,flow)
   if(changes.length){refresh();toast(changes.join(' · '))}
   if(s.won){cancelGesture();victory()}
   else if(!s.free&&!s.run){
    refresh()
    modal('Точность · '+s.accuracy+'%', '<p>Нужно хотя бы 50%. Измените путь сигнала и повторите опыт. Искры не списаны.</p>'+button('Разобрать задачу','','help()'))
   }
  }
 }
 if(now-painted>30||drag||pinch){draw(flow);if(streaming){positionBoost();moveCursors();animateJob()}painted=now}
 if(now-updated>100){if(drag?.mode!=='wire')$('preview').hidden=true;if(s.free)flow=signals();update();updated=now}
 if(now-saved>2000){save();saved=now}
 requestAnimationFrame(frame)
}
if(streaming)setupStream()
refresh();resize()
 if(streaming&&firstScreening())playFilm()
new ResizeObserver(resize).observe(field)
requestAnimationFrame(frame)
