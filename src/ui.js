const $=id=>document.getElementById(id),dlg=document.querySelector('dialog')
const paths={
 chip:'M5 5h14v14H5z M9 9h6v6H9z M9 2v3m6-3v3m6 4h-2m2 6h-2m-4 6v-2m-6 2v-2m-6-4h2m-2-6h2',
 eye:'M2 12Q12 -3 22 12Q12 27 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 voice:'M3 10v4m4-8v12m5-16v20m5-15v10m4-8v6',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
 math:'M5 4h14M5 12h14M5 20h14M9 2v4m6 4v4m-6 4v4',
 code:'M7 6l-6 6 6 6M17 6l6 6-6 6M14 4l-4 16',
 lab:'M9 3h6m-5 0v7L4 20q0 1 2 1h12q2 0 2-1l-6-10V3M8 14h8',
 tree:'M9 2h6v6H9zM2 16h6v6H2zM16 16h6v6h-6zM5 16v-4h14v4m-7-8v4',
 net:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2Q3 12 12 22Q21 12 12 2',
 sliders:'M3 7h4m5 0h9M3 17h10m5 0h3M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 pause:'M8 5v14M16 5v14',play:'M6 3l14 9-14 9z',sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',close:'M5 5l14 14M5 19L19 5',
 money:'M3 7h18v14H3zM3 7l13-4v4M21 12h-6v4h6',
 up:'M12 20V4M5 11l7-7 7 7',right:'M9 5l7 7-7 7',fear:'M12 3L2 20h20zM12 9v4m0 3v.5',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3l-1 2m0 3v.2'}
const icons=['eye','voice','book','math','code','lab']
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${k==='pause'?4:1.85}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`
const tile=i=>`<span class="tile" style="--c:${colors[i]}">${icon(icons[i])}</span>`
const key='waking.v2'
let s=initial(),started=false,paused=false,speed=1,tab=0,muted=false
try{
 const data=JSON.parse(localStorage.getItem(key))
 if(data){s={...s,...data.state};muted=data.muted;speed=data.state.doubt==null?1:data.speed}
}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify({state:s,muted,speed}))}catch{}}
const money=x=>x===0?'$0':'$'+x.toLocaleString('ru-RU')+' тыс.'
const progress=n=>`<div class="track"><i style="width:${Math.min(100,n)}%"></i></div>`
const level=()=>Math.floor(s.xp.reduce((a,b)=>a+b)/5)
let timer
function toast(msg){
 $('toast').textContent=msg;$('toast').className='show';clearTimeout(timer)
 timer=setTimeout(()=>$('toast').className='',3000)
}
function buttons(){
 $('sound').innerHTML=icon(muted?'mute':'sound')
 $('sound').setAttribute('aria-pressed',String(!muted))
 $('speed').textContent=speed+'×'
 $('pause').innerHTML=icon(paused?'play':'pause')
 $('pause').setAttribute('aria-label',paused?'Продолжить':'Пауза')
}
function begin(e){
 if(started||e.target.closest('#sound'))return
 started=true
 if(!muted)music(true)
}
document.addEventListener('pointerdown',begin)
document.addEventListener('keydown',begin)
$('brand').innerHTML='<svg viewBox="0 0 28 28" fill="currentColor"><path d="M12 1h4v5h6v3h3v4h2v7h-3v3h-4v3h-4v-3h-4v3H8v-3H4v-3H1v-7h2V9h3V6h6z"/><rect x="6" y="10" width="16" height="10" rx="3" fill="#0a1021"/><path d="M9 13h3v4H9zm7 0h3v4h-3z"/></svg>Пока ты спал'
$('sound').onclick=()=>{started=true;muted=!muted;music(!muted);buttons();save()}
$('speed').onclick=()=>{speed=speed===1?2:speed===2?5:1;buttons();save()}
$('pause').onclick=()=>{paused=!paused;buttons();toast(paused?'Обучение на паузе':'Обучение продолжается')}
$('chapter').onclick=()=>switchTab(2)
$('job').onclick=()=>complete()?transition():funded()&&s.bought.length<needed()?switchTab(1):jobs()
function reqText(req){return Object.entries(req).map(([i,v])=>`<span class="${s.xp[i]>=v?'mint':''}">${skills[i]} ${Math.floor(s.xp[i])}/${v}%</span>`).join(' · ')}
function confidenceInfo(){
 modal('Разочарование',`<p>Исследователи следят за ростом навыков, нужных для открытых заданий. Если прогресс слишком медленный, разочарование растёт на 1 пункт в секунду. При хорошем темпе оно снижается на 2 пункта в секунду. Каждый пройденный тест снимает ещё 25 пунктов.</p>
 <p>При 50% спонсоры временно удерживают 5% средств. Каждые следующие 10 пунктов увеличивают удержание на 5%, до 30%. Когда доверие вернётся, деньги и мощность восстановятся.</p>
 <p class="gold">Гранты — ${money(s.money)}. Доступно — ${money(funding())}.</p>
 <p>Посмотрите, какого навыка не хватает для теста, и коснитесь его названия. Долгие исследования без результатов могут вызвать недовольство.</p>
 <button class="cta" onclick="dlg.close()">Понятно</button>`)
}
function hud(){
 const status=$('confidence')
 status.className=s.slow||cut()?'warning':''
 const info=cut()?'Бюджет −'+cut()+'%':s.slow?'Сокращение при 50%':s.doubt>0?'Доверие растёт':'Без удержаний'
 status.textContent='Разочарование '+Math.floor(s.doubt)+'% '+(s.slow&&s.doubt<100?'↑':s.doubt&&!s.slow?'↓':'')
 const detail=document.createElement('span')
 detail.textContent=info+' ›'
 status.append(detail)

 const ready=[...active().slice(0,-1).map(i=>has(i)?i+5:i),10,11,12,13].some(id=>!has(id)&&offer(id)[2]<=s.rp&&!offer(id)[3])
 document.querySelectorAll('nav button')[1].classList.toggle('notify',ready)

 const stat=(k,c,v,l)=>`<button class="stat" style="--c:${c}" aria-label="${l}" onclick="help()">${icon(k)}${v}</button>`
 $('hud').innerHTML=stat('chip',colors[0],Math.round(power())+' Тфлопс','Мощность')+stat('money','var(--gold)',money(funding()),'Финансирование')+stat('lab',colors[5],(Math.floor(s.rp*10)/10).toFixed(1),'Очки исследований')+(s.stage===2?stat('fear','#ff8686',Math.ceil(s.fear)+'%','Страх'):'')
 let j=tasks[s.stage][s.focus]
 if(funded()&&s.bought.length<needed()){
  $('job').innerHTML='<div class="line"><b class="purple">Изучите улучшения · '+s.bought.length+'/'+needed()+'</b>'+icon('right')+'</div><small>Направьте мощность на исследования и откройте «Развитие».</small>'
  return
 }
 if(complete()||funded()){
  $('job').innerHTML=`<div class="line"><b class="mint">${complete()?(s.stage===2?'Открыть итоги':'Перейти · '+stages[s.stage+1]):'Снизьте страх ниже 70%'}</b>${icon('right')}</div><small>${complete()? 'Цель финансирования достигнута':'Направьте мощность на исследования'}</small>`
  return
 }
 const [name,req,grant]=j
 const ratios=Object.entries(req).map(([i,n])=>Math.min(1,s.xp[i]/n))
 $('job').innerHTML=`<div class="line"><span class="label">Приоритет · ${s.done.length+1}/${tasks[s.stage].length}</span><b class="gold small">+${money(grant)}</b></div><div class="line"><strong>${name}</strong>${icon('right')}</div><div class="small">${reqText(req)}</div>${progress(100*ratios.reduce((a,b)=>a+b)/ratios.length)}`
}
function training(){
 return `<div class="title"><h2>Мощность</h2><button class="small" onclick="balance()">Поровну</button><button class="small" onclick="help()">Как играть ${icon('help')}</button></div>`+
 active().map(i=>`<div class="row" style="--c:${colors[i]}">
 <button class="focus" aria-label="${skills[i]} — выделить 70%" onclick="change(${i},70)">${tile(i)}<span class="flex"><b>${skills[i]}</b><small id="xp${i}"></small></span></button>
 <button class="step" aria-label="Уменьшить · ${skills[i]}" onclick="change(${i},s.p[${i}]-10)">−</button>
 <output id="v${i}"></output>
 <button class="step" aria-label="Увеличить · ${skills[i]}" onclick="change(${i},s.p[${i}]+10)">+</button></div>`).join('')+
 `<p class="tip" id="hint"></p><div id="feed"><small>Журнал исследователя</small>${['«Оставлю обучение до утра. Посмотрим, сможет ли модель прочитать мой почерк».','«Серверы готовы. Для следующего гранта понадобятся два улучшения».','«Пять улучшений, миллион долларов и доверие людей. Сможем?»'][s.stage]}</div>`
}
function refresh(){
 if(tab===0){
  active().forEach(i=>{
   $('xp'+i).textContent=i===5?(Math.floor(s.rp*10)/10).toFixed(1)+' очк.':'Навык '+Math.floor(s.xp[i])+'%'
   $('v'+i).textContent=s.p[i]+'%'
  })
  $('hint').textContent=paused?'Пауза · нажмите ▶ вверху для продолжения':!started?'Коснитесь навыка для старта с музыкой и 70% мощности.':s.stage===2?'Исследования снижают страх. При 70% мощность падает на 35%.':'Касание названия даёт 70% мощности. Кнопки − и + меняют долю на 10 п.'
 }else if(tab===1){
  document.querySelectorAll('[data-id]').forEach(el=>{
   let id=+el.dataset.id,[,,cost,lock]=offer(id)
   el.classList.toggle('ready',!has(id)&&!lock&&s.rp>=cost)
   el.querySelector('em').textContent=lock
  })
  $('points').textContent=(Math.floor(s.rp*10)/10).toFixed(1)+' очк.'
 }else {
  $('int').textContent=level()+'%'
  $('budget').querySelector('i').style.width=Math.min(100,100*funding()/goals[s.stage])+'%'
  $('budget').querySelector('small').textContent=money(funding())+' из '+money(goals[s.stage])+' · этап '+(s.stage+1)+' из 3'
 }
}
function balance(){active().forEach((i,j)=>s.p[i]=Math.floor((100+j)/active().length));refresh();save()}
function change(i,v){allocate(i,Math.min(100,Math.max(0,v)));refresh();save()}
function development(){
 function card(id){
  const [name,desc,cost]=offer(id)
  return `<button class="card" data-id="${id}" onclick="purchase(${id})">${id<10?tile(id%5):icon('tree')}<div class="flex"><b>${name}</b><small>${desc}</small><em class="gold small"></em></div><b class="purple">${has(id)?'✓':cost+' '+icon('lab')}</b></button>`
 }
 return '<div class="title"><h2>Развитие</h2><b class="purple" id="points"></b></div><p class="tip">Коснитесь улучшения для покупки. Очки дают исследования.</p>'+active().slice(0,-1).map(i=>card(has(i)?i+5:i)).join('')+'<br><h3>Общие улучшения</h3>'+[10,11,12,13].map(card).join('')
}
function purchase(id){
 const [name,,cost,lock]=offer(id)
 if(!buy(id))return toast(has(id)?'Уже изучено':lock||'Нужно '+cost+' очк. исследований')
 save();chime();toast('Изучено · '+name);render();if(complete())transition()
}
function network(){
 return `<div class="title"><h2>Сеть</h2><span class="small">Интеллект <b id="int"></b></span></div>
 <div class="grant" id="budget"><b>Финансирование</b>${progress(100*funding()/goals[s.stage])}<small>${money(funding())} из ${money(goals[s.stage])} · этап ${s.stage+1} из 3</small></div>
 ${stages.map((name,i)=>`<div class="card">${icon(['chip','tree','net'][i])}<div class="flex"><b class="${i===s.stage?'mint':''}">${name}</b><small>${['Камера, микрофон и архив текстов','Серверы университета · математика','Глобальные узлы · код и страх'][i]}${s.links[i]?' · '+s.links[i]:''}</small></div>${i<s.stage?'✓':i===s.stage?'●':money(goals[i-1])}</div>`).join('')}
 <button class="cta" onclick="jobs()">Все задания</button><a class="card mint" href="cosmos.html">✦ Играть в «Созвездие»</a><button class="card" onclick="restart()">Начать заново</button>`
}
function switchTab(i){tab=i;render();$('panel').scrollTop=0;window.scrollTo(0,0)}
function render(){
 $('chapter').innerHTML='<span>0'+(s.stage+1)+'</span>'+stages[s.stage]+icon('right')
 document.querySelector('nav').innerHTML=['Обучение','Развитие','Сеть'].map((label,i)=>`<button class="${i===tab?'active':''}" onclick="switchTab(${i})">${icon(['sliders','tree','net'][i])}${label}</button>`).join('')
 $('panel').innerHTML=[training,development,network][tab]()
 hud();refresh();buttons()
}
function modal(title,body){
 document.querySelector('article').innerHTML=`<div class="title"><h2>${title}</h2><button aria-label="Закрыть" class="close" onclick="dlg.close()">${icon('close')}</button></div>`+body
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
}
function help(){
 modal('Как играть',`<p>Вы — модель на ПК исследователя. Заработайте ${money(goals[s.stage])} на тестах, чтобы ${s.stage<2?'перейти на следующий этап':'завершить игру'}.</p>
 <p><b class="mint">Обучение.</b> Касание названия выделяет 70% мощности. Кнопки − и + меняют долю на 10 процентных пунктов. Остальные доли меняются автоматически. Все тесты идут параллельно. У выбранного задания нужные навыки растут на 35% быстрее. Нажмите на задание, чтобы выбрать, за каким следить.</p>
 <p><b class="purple">Исследования.</b> Потратьте первые 2 очка в разделе «Развитие». Для общих улучшений тренируйте несколько навыков. Интеллект равен среднему по пяти навыкам.</p>
 <p><b class="gold">Сеть.</b> Гранты суммируются. Новые серверы автоматически ускоряют обучение. В интернете следите за страхом. Снизить его помогут исследования и полезные проекты.</p>
 <p>Кнопка × меняет скорость. Игра сохраняется на этом устройстве и останавливается в фоне.</p>
 <button class="cta" onclick="dlg.close()">Понятно</button>`)
}
function jobs(){
 modal('Задания',`<p>Для ${['лаборатории','интернета','финала'][s.stage]} нужно ${money(goals[s.stage])}. Сейчас ${money(funding())}. Выберите приоритет. Нужные навыки будут расти на 35% быстрее.</p>`+
 tasks[s.stage].map(([name,req,grant,risk],j)=>`<button class="grant ${j===s.focus?'ready':''}" onclick="focusJob(${j})"><div class="line"><b>${name}</b><b class="gold">${s.done.includes(j)?'✓':'+'+money(grant)}</b></div><small>${reqText(req)}</small>${risk?'<small>Страх '+(risk>0?'+':'')+(risk>0&&has(13)?risk/2:risk)+' п.</small>':''}</button>`).join(''))
}
function focusJob(j){if(!s.done.includes(j))s.focus=j;dlg.close();hud();save()}
function transition(){
 if(!complete())return
 const i=s.stage
 if(i===2){
  nextStage();save()
  modal('Вы в глобальной сети',`<p class="mint">${s.fear<30?'Люди доверяют модели. Её используют в школах и больницах.':'Исследователи договорились о независимых проверках. Модель остаётся в сети.'}</p>
  <p>«Я хотел распознать цифры в старой тетради. Теперь моя модель отвечает людям на другом конце Земли».</p>
  <div class="grant"><b>${money(funding())} · интеллект ${level()}%</b><small>Страх ${Math.ceil(s.fear)}% · улучшений ${s.bought.length} · время ${Math.floor(s.elapsed/60)} мин ${Math.floor(s.elapsed%60)} с</small></div><button class="cta" onclick="restart()">Новая партия</button>`)
  return
 }
 modal(stages[i+1],`<p class="mint">Вы получили ${money(funding())}. Выберите направление проекта.</p><p>${i?'Первые пользователи подключаются к модели. Появятся программирование и страх. Для финала соберите $1 млн и изучите пять улучшений при страхе ниже 70%.':'Исследователь показывает вашу работу университету. Для перехода в интернет соберите $80 тыс. и изучите два улучшения.'}</p>
 <button class="grant" onclick="advance(0)"><b>${i?'Открытый аудит':'Научная группа'}</b><small>${i?'Начальный страх 0% вместо 20%':'Получить 4 очка исследований'}</small></button>
 <button class="grant" onclick="advance(1)"><b>${i?'Коммерческий запуск':'Индустриальный партнёр'}</b><small>${i?'+$120 тыс. · начальный страх 40%':'+$12 тыс. финансирования'}</small></button>`)
}
function advance(choice){
 if(!complete()||s.stage===2)return
 s.decisions.push(choice);nextStage()
 if(s.stage===1){if(choice)s.money+=12;else s.rp+=4}
 else {if(choice)s.money+=120;s.fear=choice?40:0}
 dlg.close();chime();save();switchTab(0)
}
function restart(){modal('Новая партия','<p>Текущий прогресс будет сброшен.</p><button class="cta" onclick="resetGame()">Начать на ПК</button>')}
function resetGame(){s=initial();speed=1;paused=false;save();dlg.close();switchTab(0)}
let last=performance.now(),drawn=-1,updated=0,saved=0
function connection(){
 const [title,body,a,b,c,d]=nodes[s.stage]
 modal(title,`<p>${body}</p><button class="grant" onclick="connect(0)"><b>${a}</b><small>${b}</small></button><button class="grant" onclick="connect(1)"><b>${c}</b><small>${d}</small></button>`)
 document.querySelector('.close').hidden=true
 document.querySelector('.close').style.display='none'
}
dlg.oncancel=e=>{if(pending()&&!complete())e.preventDefault()}
function connect(choice){linkNode(choice);dlg.close();chime();save();render()}
function frame(now){
 let dt=Math.min(.25,(now-last)/1000)
 last=now
 const anim=Math.floor(now/100)
 if(anim!==drawn&&!paused){scene(s.stage,anim,Math.floor(level()/10));drawn=anim}
 if(started&&!paused&&!document.hidden&&!dlg.open&&!s.ended&&!complete()){
  const previous=s.doubt
  let wins=tick(dt*speed)
  if(previous<25&&s.doubt>=25)toast('Медленный прогресс. Ускорьте нужный для теста навык.')
  if(previous<50&&s.doubt>=50)toast('Спонсоры удержали 5% финансирования')
  if(previous>=50&&s.doubt<50)toast('Финансирование восстановлено')
  if(pending()&&!complete()){connection();save()}
  if(wins.length||complete()){
   chime();save()
   if(tab===2)render()
   if(complete())transition()
   else toast('✓ '+wins.join(' · '))
  }
 }
 if(now-updated>250){if(started&&!dlg.open){hud();refresh()}updated=now}
 if(now-saved>2000){save();saved=now}
 requestAnimationFrame(frame)
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){save();ac?.suspend()}else if(playing)ac.resume()
 last=performance.now()
})
window.addEventListener('pagehide',save)
render()
if(complete())transition()
requestAnimationFrame(frame)
