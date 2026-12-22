const $=id=>document.getElementById(id),dlg=document.querySelector('dialog')
const key='galaxy.v1'
let s=fresh(),speed=1,muted=false,started=false,paused=false,clock=0,tab=0
try{const data=JSON.parse(localStorage.getItem(key));if(data)({s,speed,muted}=data)}catch{}
if(s.running.length)paused=true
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
 $('pause').innerHTML=icon(paused?8:7);$('speed').textContent=speed+'×'
 $('pause').setAttribute('aria-label',paused?'Продолжить':'Пауза')
}
$('sound').onclick=()=>{started=true;muted=!muted;music(!muted);buttons();save()}
$('speed').onclick=()=>{speed=speed===1?2:speed===2?5:1;buttons();save()}
$('pause').onclick=()=>{paused=!paused;buttons();render()}
function modal(title,body,locked=false){
 document.querySelector('article').innerHTML=`<div class="line"><h2>${title}</h2>${locked?'':'<button class="close" aria-label="Закрыть" onclick="dlg.close()">✕</button>'}</div>`+body
 dlg.oncancel=e=>{if(locked)e.preventDefault()}
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
}
const amount=v=>'$'+v.toLocaleString('ru-RU')+(v?' тыс.':'')
const time=n=>n>=60?Math.floor(n/60)+' мин '+(n%60?n%60+' с':''):n+' с'
const tile=i=>`<span class="tile" style="--c:${hues[i%4]}">${icon([0,5,4,2,1,3,0,2][i])}</span>`
const detail=id=>[difficulty[job(id)[2]],time(eta(id))+' при 1×',amount(job(id)[3])].join(' · ')
const choices=id=>!s.decisions[id]&&job(id)[2]>1&&s.work[id]>=.4*duration(id)
const next=id=>stageIds().find(i=>job(i)[5]===id%100)
function info(){
 modal('Как растёт интеллект',`<p>Выберите проект. Выполненная работа зажигает яркие звёзды в галактике и приносит очки улучшений. Звёзды ускоряют все будущие проекты, а опыт в каждой области даёт ещё 4% за выполненное задание.</p>
 <p>Для перехода нужно добавить ${goals[s.stage]} звёзд на текущем этапе. Вы сами выбираете заказы. Переход закрывает оставшиеся проекты этапа.</p>
 <p>На 40% работы можно ускорить результат или провести исследование за бонусные очки. Это доступно со средней сложности. Время в карточках указано при 1×.</p>
 <p>Гранты дают до 38% к скорости. Разочарование растёт после минуты простоя и при низкой производительности. Сверх 40% спонсоры удерживают часть бюджета, до 30%. Завершение проекта снимает 25 пунктов. При страхе от 70% скорость падает на 30%.</p>
 <button class="choice" onclick="restart()">Новая партия</button><a href="orbits.html">Прежнее «Созвездие»</a><a href="index.html">Классический режим</a>`)
}
$('menu').onclick=info
function restart(){modal('Новая партия?','<p>Прогресс этой галактики будет сброшен. Сохранения других режимов останутся.</p><button class="primary" onclick="reset()">Создать галактику</button>')}
function reset(){s=fresh();paused=false;speed=1;dlg.close();switchTab(0);save()}
function switchTab(n){
 tab=n;render();$('deck').scrollTop=0
 if(n===0)window.scrollTo(0,0)
 else if(window.scrollY>0)document.querySelector('nav').scrollIntoView()
}
function jobCard(id){
 const [title,type,d,,,pre]=job(id)
 const open=eligible(id)
 return `<button class="card" data-job="${id}" onclick="preview(${id})">${tile(type)}<div class="flex">
 <strong>${title}</strong><div class="meta" style="--c:${hues[type]}">${open?`<span>${difficulty[d]}</span> · ${time(eta(id))} · ${amount(job(id)[3])}`:'После «'+job(s.stage*100+pre)[0]+'»'}</div>
 ${s.work[id]?'<small>Сохранено '+Math.floor(100*s.work[id]/duration(id))+'%</small>':''}</div><span class="gold">+${reward(id)} ✦</span></button>`
}
function preview(id){
 const [name,type,d,,,pre]=job(id)
 if(!eligible(id)){
  const parent=s.stage*100+pre
  modal(name,'<p>Сначала выполните задание «'+job(parent)[0]+'».</p>'+(s.running.includes(parent)?'<p>Работа уже идёт.</p>':'<button class="primary" onclick="preview('+parent+')">Посмотреть задание</button>'))
  return
 }
 const delta=fearDelta(id)
 const full=s.running.length>=capacity()
 const follow=next(id)
 modal(name,`<p>${detail(id)}<br>${branches[type]} · сложность ${d} из 5</p>
 <small>+${growth[d]} ЗВЁЗД · +${reward(id)} ОЧК. УЛУЧШЕНИЙ</small>
 ${delta?`<p>Страх ${delta>0?'+':''}${delta} п.</p>`:''}
 ${follow!==undefined?'<p>Откроется проект «'+job(follow)[0]+'».</p>':''}
 ${full?'<p>Какой проект отложить? Прогресс сохранится.</p>'+s.running.map(j=>`<button class="choice" onclick="launch(${id},${j})">Отложить «${job(j)[0]}»</button>`).join(''):
 (parallel(id)?'<p>Оба проекта будут идти на 70% скорости.</p>':'')+`<button class="primary" onclick="launch(${id})">${s.work[id]?'Продолжить':'Начать работу'}</button>`}`)
}
function launch(id,old){
 if(old!==undefined)stop(old)
 if(start(id)){paused=false;dlg.close();switchTab(0);save()}
}
function progress(id){
 return `<div class="running"><div class="line"><b>${job(id)[0]}</b><small id="remaining${id}"></small></div>
 <div class="meter"><div id="bar${id}"></div></div>
 <div class="line"><button id="path${id}" onclick="strategy(${id})"></button><button onclick="stop(${id});render();save()">Отложить</button></div></div>`
}
function strategy(id){
 if(!choices(id))return
 modal('Как продолжить?',`<p>${job(id)[0]}</p>
 <button class="choice" onclick="selectPath(${id},'fast')">Использовать готовую модель<span>Сразу добавить 25% прогресса. Награда останется прежней.</span></button>
 <button class="choice" onclick="selectPath(${id},'study')">Проверить гипотезу<span>Потратить ещё 15% исходного времени. Получить 2 дополнительных очка после завершения.</span></button>`)
}
function selectPath(id,option){decide(id,option);dlg.close();render();save()}
function storeCard(i){
 const [name,desc]=upgrades[i],max=s.levels[i]>=maxLevel(i)
 return `<button class="card" data-up="${i}" onclick="purchase(${i})" ${max?'disabled':''}>${tile(i)}<div class="flex"><strong>${name} ${i<4?'· '+s.levels[i]+'/3':''}</strong><div class="meta">${desc}${i<4?' +35% за уровень.':''}</div></div><span class="gold">${max?'✓':price(i)+' ✦'}</span></button>`
}
function purchase(i){
 if(!buy(i)){modal('Не хватает очков',`<p>Выполните задания ещё на ${price(i)-s.points} очк.</p><button class="primary" onclick="dlg.close();switchTab(0)">К заданиям</button>`);return}
 chime();burst=clock;render();save()
}
function report(){
 return '<p>Выполнено проектов: '+s.done.length+'. Время в игре — '+time(Math.floor(s.age))+'.</p>'+[...s.done].reverse().map(id=>`<div class="card">${tile(job(id)[1])}<div class="flex"><strong>${job(id)[0]}</strong><div class="meta">${eras[Math.floor(id/100)]} · +${growth[job(id)[2]]} звёзд · ${amount(job(id)[3])}</div></div><b class="gold">+${reward(id)} ✦</b></div>`).join('')
}
function render(){
 buttons()
 $('era').textContent=eras[s.stage]
 document.querySelector('nav').innerHTML=['Задания','Улучшения','История'].map((n,i)=>`<button class="${i===tab?'on':''}" onclick="switchTab(${i})">${n}</button>`).join('')
 const waiting=stageIds().filter(id=>!s.done.includes(id)&&!s.running.includes(id)).sort((a,b)=>Number(eligible(b))-Number(eligible(a)))
 $('list').innerHTML=tab===2?report():tab===1?upgrades.map((_,i)=>storeCard(i)).join(''):s.ended?report():waiting.map(jobCard).join('')
 $('live').innerHTML=(paused?'<button class="primary" onclick="$(\'pause\').click()">Продолжить игру</button>':'')+s.running.map(progress).join('')+
 (ready()&&!s.running.length?`<button class="primary" onclick="transition()">${s.ended?'Итоги':s.stage===2?'Завершить эволюцию':'Перейти · '+eras[s.stage+1]}</button>`:'')
 update()
}
function update(){
 $('stats').innerHTML=`<span>Бюджет<b>${amount(budget())}</b></span><span>Разочарование<b>${Math.floor(s.doubt)}%</b></span><span>Страх<b>${s.fear}%</b></span>`
 $('level').textContent='★ '+s.stars+(ready()?' · цель достигнута':' / '+(s.base+goals[s.stage])+' звёзд')
 $('points').textContent=s.points+' ✦ очк.'
 $('fill').style.width=Math.min(100,100*(s.stars-s.base)/goals[s.stage])+'%'
 for(const id of s.running){
  const percent=Math.floor(100*s.work[id]/duration(id))
  $('bar'+id).style.width=percent+'%'
  $('remaining'+id).textContent=percent+'% · '+time(Math.ceil(eta(id)/speed))
  const b=$('path'+id)
  b.disabled=!choices(id)
  b.textContent=choices(id)?'Выбрать подход ›':s.decisions[id]==='study'?'Исследование · +2 ✦':s.decisions[id]?'Готовая модель':job(id)[2]>1?'Выбор подхода на 40%':'Награда +1 ✦'
 }
}
function transition(){
 if(s.ended){ending();return}
 modal(s.stage===2?'Завершить эволюцию?':'Расширить галактику?',`<p>Вы собрали ${s.stars-s.base} звёзд на этом этапе. ${s.stage===2?'Можно продолжать работу или подвести итоги.':'Неоконченные задания останутся на этом этапе. Звёзды, деньги и улучшения перейдут с вами.'}</p><button class="primary" onclick="moveOn()">${s.stage===2?'Итоги':eras[s.stage+1]}</button>`)
}
function moveOn(){evolve();save();burst=clock;chime();dlg.close();switchTab(0);if(s.ended)ending()}
function ending(){
 const main=branches.map((_,i)=>s.done.filter(id=>job(id)[1]===i).length)
 const title=s.fear>=70?'Разум под надзором':['Наблюдатель','Голос планеты','Дипломат','Архитектор будущего'][main.indexOf(Math.max(...main))]
 modal(title,`<p>В вашей галактике ${s.stars} звёзд. Финансирование — ${amount(budget())}. Страх — ${s.fear}%.</p><p>Выполнено проектов — ${s.done.length}. Время — ${time(Math.floor(s.age))}.</p><button class="primary" onclick="reset()">Новая галактика</button>`)
}
function results(ids){
 chime();burst=clock;save();render()
 const html=ids.map(id=>{
  const follow=next(id)
  return `<p><b>${job(id)[0]}</b><br>+${growth[job(id)[2]]} звёзд · +${reward(id)} ✦ · ${amount(job(id)[3])}</p>`+(follow!==undefined?'<p>Открыто задание «'+job(follow)[0]+'».</p>':'')
 }).join('')
 modal('Работа завершена',html+'<button class="primary" onclick="dlg.close();switchTab(1)">Потратить очки</button><button class="choice" onclick="dlg.close();switchTab(0)">К заданиям</button>')
}
let last=performance.now(),draw=0,updated=0,saved=0
function loop(now){
 const dt=Math.min(.25,(now-last)/1000);last=now
 if(!paused&&!document.hidden&&!dlg.open){
  clock+=dt
  if(started&&!s.ended){
   const done=advance(dt*speed)
   if(done.length)results(done)
  }
 }
 if(now-draw>40){paint(clock);draw=now}
 if(now-updated>250){update();updated=now}
 if(now-saved>2000){save();saved=now}
 requestAnimationFrame(loop)
}
window.addEventListener('pagehide',save)
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();ac?.suspend()}else if(playing)ac.resume();last=performance.now()})
render();layout();new ResizeObserver(layout).observe($('sky'));requestAnimationFrame(loop)
