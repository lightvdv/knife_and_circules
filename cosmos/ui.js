const $=id=>document.getElementById(id),dlg=document.querySelector('dialog')
const key='galaxy.v1'
let s=fresh(),speed=1,muted=false,started=false,paused=false,clock=0,tab=0
try{const data=JSON.parse(localStorage.getItem(key));if(data)({s,speed,muted}=data)}catch{}
s=restore(s)
if(!s.ended&&(s.running.length||s.event||s.doubt))paused=true
function save(){try{localStorage.setItem(key,JSON.stringify({s,speed,muted}))}catch{}}
const paths=[
'M2 12Q12 -3 22 12Q12 27 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
'M12 2 2 7l10 5 10-5zM2 12l10 5 10-5M2 17l10 5 10-5',
'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10',
'M7 6l-6 6 6 6M17 6l6 6-6 6M14 4l-4 16',
'M4 4h16v13h-9l-6 4v-4H4zM8 9h8m-8 4h5',
'M3 10v4m4-8v12m5-16v20m5-15v10m4-8v6',
'M4 6h16M4 12h16M4 18h16','M8 5v14M16 5v14','M6 3l14 9-14 9z',
'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14','M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6']
const icon=i=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[i]}"/></svg>`
function begin(e){
 if(started||e.target.closest('#sound'))return
 started=true
 if(!muted)music(true)
}
document.addEventListener('pointerdown',begin)
document.addEventListener('keydown',begin)
function buttons(){
 $('menu').innerHTML=icon(6);$('sound').innerHTML=icon(muted?10:9)
 $('pause').innerHTML=icon(paused?8:7);$('speed').textContent=currentSpeed()+'×';$('speed').disabled=!!s.event
 $('pause').setAttribute('aria-label',paused?'Продолжить':'Пауза')
}
$('sound').onclick=()=>{started=true;muted=!muted;music(!muted);buttons();save()}
$('speed').onclick=()=>{speed=speed===1?2:speed===2?5:1;render();save()}
$('pause').onclick=()=>{paused=!paused;buttons();render()}
function modal(title,body,locked=false){
 document.querySelector('article').innerHTML=`<div class="line"><h2>${title}</h2>${locked?'':'<button class="close" aria-label="Закрыть" onclick="dlg.close()">✕</button>'}</div>`+body
 dlg.oncancel=e=>{if(locked)e.preventDefault()}
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
}
const currentSpeed=()=>s.event?1:speed
const amount=v=>'$'+v.toLocaleString('ru-RU')+(v?' тыс.':'')
const time=n=>n>=60?Math.floor(n/60)+' мин '+(n%60?n%60+' с':''):n+' с'
const tile=i=>`<span class="tile" style="--c:${hues[i%4]}">${icon([0,5,4,2,1,3,0,2][i])}</span>`
let spin=0
const sparks={
 blue:['#66ddff','+5%','Голубая звезда · +5% работы'],
 violet:['#d399ff','×2','Фиолетовая звезда · ×2 на 10 с'],
 gold:['#ffdd74','+1 ✦','Золотая звезда · +1 очко'],
 red:['#ff777e','+20% !','Красная звезда · +20% работы, риск перегрева 40%']
}
function powerUI(){
 const core=$('core'),pulse=$('pulse')
 core.hidden=!s.running.length||s.ended
 core.disabled=paused||s.boost>0||s.cooldown>0||s.event?.kind==='heat'
 core.classList.toggle('hot',multiplier()>1)
 const label=s.cooldown?'↻ '+Math.ceil(s.cooldown)+' с':s.event?.kind==='heat'?'Перегрев':'Разгон ×4'
 const activeTime=Math.ceil(Math.min(s.boost||Infinity,s.double||Infinity))
 const active='×'+multiplier()+' · '+activeTime+' с'
 core.firstElementChild.textContent=s.boost?active:s.double?active+' | '+label:label
 core.setAttribute('aria-label','Ядро · '+core.firstElementChild.textContent)
 pulse.hidden=core.hidden||!s.star||paused
 if(pulse.hidden)return
 const [color,text,title]=sparks[s.star.kind]
 const slot=s.star.slot
 pulse.style.left=(slot<3?19:81)+'%'
 pulse.style.top=[43,49,55][slot%3]+'%'
 pulse.style.setProperty('--color',color)
 pulse.setAttribute('aria-label',title)
 pulse.lastElementChild.textContent=text
}
$('core').onclick=()=>{
 if(paused||!overclock())return
 if(playing)tone(60,ac.currentTime,1,.12)
 burst=clock;save();render()
}
$('pulse').onclick=()=>{
 if(paused)return
 const hit=catchStar()
 if(!hit)return
 if(playing)tone(hit.kind==='red'?55:88,ac.currentTime,.7,.14)
 if(hit.done.length)results(hit.done)
 else{save();render()}
}
function info(){
 modal('Как растёт интеллект',`<p>Выберите проект. Выполненная работа зажигает яркие звёзды в галактике и приносит очки улучшений. Звёзды ускоряют все будущие проекты, а опыт в каждой области даёт ещё 4% за выполненное задание.</p>
 <p>Коснитесь ядра во время работы. Разгон даёт ×4 на 15 игровых секунд, затем 90 секунд уходит на восстановление. Риск перегрева — 25%.</p>
 <p>Ловите вспышки на рукавах галактики. Голубая добавляет 5% работы, красная — 20% с риском перегрева 40%. Золотая даёт 1 очко. Фиолетовая удваивает скорость на 10 секунд, вместе с разгоном получается ×8. Бонусы к работе действуют на оба активных задания.</p>
 <p>Для перехода нужно добавить ${goals[s.stage]} звёзд на текущем этапе. Вы сами выбираете заказы. Переход закрывает оставшиеся проекты этапа.</p>
 <p>Каждая строка — одно направление. Коснитесь задания, чтобы начать. Повторное касание откладывает работу с сохранением прогресса. После завершения появится следующее задание этого типа, если оно есть. Время учитывает выбранную скорость.</p>
 <p>Гранты дают до 38% к скорости. Через 60 игровых секунд без готового результата разочарование растёт даже во время работы. При 100% спонсоры закрывают проект. Смена заданий не сбрасывает срок. Сверх 40% спонсоры удерживают часть бюджета, до 30%. Завершение проекта снимает 20 пунктов. При страхе от 70% скорость падает на 30%.</p>
 <p>При угрозе можно успеть закончить работу, охладить оборудование или проверить данные. При проверке спонсора сдайте любое задание в срок. На время предупреждения игра автоматически замедлится до 1×.</p>
 <button class="choice" onclick="restart()">Новая партия</button><a href="orbits.html">Прежнее «Созвездие»</a><a href="index.html">Классический режим</a>`)
}
$('menu').onclick=info
function restart(){modal('Новая партия?','<p>Прогресс этой галактики будет сброшен. Сохранения других режимов останутся.</p><button class="primary" onclick="reset()">Создать галактику</button>')}
function reset(){$('notice').textContent='';s=fresh();paused=false;speed=1;dlg.close();switchTab(0);save()}
function switchTab(n){
 tab=n;render();$('deck').scrollTop=0
 if(n===0)window.scrollTo(0,0)
 else if(window.scrollY>0)document.querySelector('nav').scrollIntoView()
}
function jobCard(id){
 const [title,type,d]=job(id)
 const active=s.running.includes(id)
 const percent=Math.floor(100*(s.work[id]||0)/duration(id))
 const risk= fearDelta(id)
 const label=risk?' · страх '+(risk>0?'+':'')+risk:''
 return `<button class="task ${active?'active':''}" data-job="${id}" aria-pressed="${active}" style="--c:${hues[type]}" onclick="pick(${id})">
 ${tile(type)}<span class="flex"><strong>${title}</strong>
 <span class="meta">${active?'<span id="remaining'+id+'"></span>':`<span>${difficulty[d]}</span> · <span data-estimate="${id}">${time(Math.ceil(eta(id)/currentSpeed()))}</span>${percent?' · '+percent+'%':''}${label}`}</span>
 ${active?'<span class="meter"><span id="bar'+id+'"></span></span>':''}</span>
 <span class="gold">+${reward(id)} ✦</span></button>`
}
function pick(id){
 if(s.running.includes(id)){
  stop(id);render();save();return
 }
 if(s.running.length===2){
  modal('Что отложить?',s.running.map(j=>`<button class="choice" onclick="launch(${id},${j})">${job(j)[0]}</button>`).join(''))
  return
 }
 launch(id,s.running.length===capacity()?s.running[0]:undefined)
}
function launch(id,old){
 if(old!==undefined)stop(old)
 if(start(id)){paused=false;dlg.close();render();save()}
}
function storeCard(i){
 const [name,desc]=upgrades[i],max=s.levels[i]>=maxLevel(i)
 return `<button class="card" data-up="${i}" onclick="purchase(${i})" ${max?'disabled':''}>${tile(i)}<div class="flex"><strong>${name} ${i<4?'· '+s.levels[i]+'/3':''}</strong><div class="meta">${desc}${i<4?' +35% за уровень.':''}</div></div><span class="gold">${max?'✓':price(i)+' ✦'}</span></button>`
}
function purchase(i){
 if(!buy(i)){modal('Не хватает очков',`<p>Выполните задания ещё на ${price(i)-s.points} очк.</p><button class="primary" onclick="dlg.close();switchTab(0)">К заданиям</button>`);return}
 chime();burst=clock;render();save()
}
function report(){
 const log=s.incidents.map(e=>`<div class="meta">${time(e.age)} · ${e.name}. ${e.result}</div>`).join('')
 return log+'<p>Выполнено проектов: '+s.done.length+'. Время в игре — '+time(Math.floor(s.age))+'.</p>'+[...s.done].reverse().map(id=>`<div class="card">${tile(job(id)[1])}<div class="flex"><strong>${job(id)[0]}</strong><div class="meta">${eras[Math.floor(id/100)]} · +${growth[job(id)[2]]} звёзд · ${amount(job(id)[3])}</div></div><b class="gold">+${reward(id)} ✦</b></div>`).join('')
}
function render(){
 buttons()
 $('era').textContent=eras[s.stage]
 document.querySelector('nav').innerHTML=['Задания','Улучшения','История'].map((n,i)=>`<button class="${i===tab?'on':''}" onclick="switchTab(${i})">${n}</button>`).join('')
 $('list').innerHTML=tab===2?report():tab===1?upgrades.map((_,i)=>storeCard(i)).join(''):s.ended?'':offers().map(jobCard).join('')
 $('live').innerHTML=(paused?'<button class="primary" onclick="$(\'pause\').click()">Продолжить игру</button>':'')+
 (s.ended||ready()&&!s.running.length&&!s.event?`<button class="primary" onclick="transition()">${s.ended?'Итоги':s.stage===2?'Завершить эволюцию':'Перейти · '+eras[s.stage+1]}</button>`:'')
 update()
}
function warn(){
 const el=$('alert'),e=s.event
 const critical=s.doubt>=75&&!s.ended
 el.hidden=!e&&!critical
 $('stats').classList.toggle('danger',critical||!!s.loss)
 if(el.hidden){el.replaceChildren();return}
 const title=critical?'До закрытия '+Math.ceil(100-s.doubt)+' п.':''
 const key=[e?.kind,e?.target,e&&s.running.includes(e.target),e?.left>=10,s.points>0,critical].join('/')
 if(!el.firstChild||el.dataset.mode!==key){
  el.dataset.mode=key
  let hint='Завершите задание, чтобы снять 20 пунктов разочарования.',action=''
  if(e){
   if(e.kind==='heat'){
    hint='Остановите на 10 с или завершите в срок. Иначе −50% работы и +30 п. разочарования.'
    action=s.running.includes(e.target)&&e.left>=10?'Охладить':''
    if(e.cooling+e.left<10)hint='Охладить уже не успеть. Завершите задачу, иначе потеряете половину работы и получите +30 п. разочарования.'
   }else if(e.kind==='data'){
    hint='Без проверки −30% работы и +25 п. разочарования.'
    action=s.points?'Проверить · 1 ✦':'Очистить · −10% работы'
   }else hint='Сдайте любое задание в срок. Иначе −20% бюджета и +30 п. разочарования.'
  }
  el.innerHTML=`<div class="line"><b id="countdown"></b>${action?`<button onclick="intervene()">${action}</button>`:''}</div>${e&&e.kind!=='audit'?job(e.target)[0]+'. ':''}${hint}<strong id="dangerText"></strong>`
 }
 $('countdown').textContent=e?incidentNames[e.kind]+' · '+Math.ceil(e.left)+' с':title
 $('dangerText').textContent=e?.kind==='heat'&&e.cooling+e.left>=10&&!s.running.includes(e.target)?'Остывание · '+Math.ceil(10-e.cooling)+' с':e?title:''
}
function intervene(){
 if(s.event?.kind==='heat'){cool();render();save()}
 else if(repair()){resolved()}
}
function resolved(){
 render();save()
 notify(s.incidents[0].result)
}
function update(){
 powerUI()
 warn()
 $('stats').innerHTML=`<span>Бюджет<b>${amount(budget())}</b></span><span>Разочарование<b>${Math.floor(s.doubt)}%</b></span><span>Страх<b>${s.fear}%</b></span>`
 $('level').textContent='★ '+s.stars+(ready()?' · цель достигнута':' / '+(s.base+goals[s.stage])+' звёзд')
 $('points').textContent=s.points+' ✦'
 $('fill').style.width=Math.min(100,100*(s.stars-s.base)/goals[s.stage])+'%'
 if(tab!==0)return
 for(const el of document.querySelectorAll("[data-estimate]"))el.textContent=time(Math.ceil(eta(+el.dataset.estimate)/currentSpeed()))
 for(const id of s.running){
  const percent=Math.floor(100*s.work[id]/duration(id))
  $('bar'+id).style.width=percent+'%'
  $('remaining'+id).textContent=percent+'% · '+time(Math.ceil(eta(id)/currentSpeed()))

 }
}
function transition(){
 if(s.ended){ending();return}
 modal(s.stage===2?'Завершить эволюцию?':'Расширить галактику?',`<p>Вы собрали ${s.stars-s.base} звёзд на этом этапе. ${s.stage===2?'Можно продолжать работу или подвести итоги.':'Неоконченные задания останутся на этом этапе. Звёзды, деньги и улучшения перейдут с вами.'}</p><button class="primary" onclick="moveOn()">${s.stage===2?'Итоги':eras[s.stage+1]}</button>`)
}
function moveOn(){evolve();save();burst=clock;chime();dlg.close();switchTab(0);if(s.ended)ending()}
function ending(){
 if(s.loss){
  modal('Проект закрыт',`<p>Разочарование достигло 100%. Спонсоры остановили финансирование.</p><p>Причина — ${s.loss.toLowerCase()}. Выполнено заданий — ${s.done.length}. Звёзд — ${s.stars}.</p><button class="primary" onclick="reset()">Новая галактика</button><button class="choice" onclick="dlg.close();switchTab(2)">История партии</button>`)
  return
 }
 const main=branches.map((_,i)=>s.done.filter(id=>job(id)[1]===i).length)
 const title=s.fear>=70?'Разум под надзором':['Наблюдатель','Голос планеты','Дипломат','Архитектор будущего'][main.indexOf(Math.max(...main))]
 modal(title,`<p>В вашей галактике ${s.stars} звёзд. Финансирование — ${amount(budget())}. Страх — ${s.fear}%.</p><p>Выполнено проектов — ${s.done.length}. Время — ${time(Math.floor(s.age))}.</p><button class="primary" onclick="reset()">Новая галактика</button>`)
}
let notice
function results(ids){
 chime();burst=clock;save();render()
 const sum=f=>ids.reduce((total,id)=>total+f(id),0)
 notify('Готово · +'+sum(id=>growth[job(id)[2]])+' ★ · +'+sum(reward)+' ✦ · +'+amount(sum(id=>job(id)[3])))
}
function notify(text){
 $('notice').textContent=text
 clearTimeout(notice)
 notice=setTimeout(()=>$('notice').textContent='',3200)
}
let last=performance.now(),draw=0,updated=0,saved=0
function loop(now){
 const dt=Math.min(.25,(now-last)/1000);last=now
 if(!paused&&!document.hidden&&!dlg.open){
  clock+=dt
  if(s.boost)spin+=dt*.52
  if(started&&!s.ended){
   const event=s.event,critical=s.doubt>=75,boost=multiplier(),star=s.star
   const done=advance(dt*currentSpeed())
   if(s.loss){save();render();ending()}
   else if(done.length)results(done)
   else if(event&&!s.event)resolved()
   else if(!event&&s.event){
    if(playing)tone(48,ac.currentTime,.8,.12)
    render();save()
   }
   if(star!==s.star||boost!==multiplier())update()
   if(!s.ended&&((!event&&s.event)||(!critical&&s.doubt>=75))){
    $('deck').scrollTop=0;window.scrollTo(0,0)
   }
  }
 }
 if(now-draw>40){paint(clock);draw=now}
 if(now-updated>250){update();updated=now}
 if(now-saved>2000){save();saved=now}
 requestAnimationFrame(loop)
}
window.addEventListener('pagehide',save)
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();ac?.suspend()}else if(playing)ac.resume();last=performance.now()})
render();if(s.loss)ending();layout();new ResizeObserver(layout).observe($('sky'));requestAnimationFrame(loop)
