const $=id=>document.getElementById(id),dlg=document.querySelector('dialog')
const key='cosmos.v1'
let s=fresh(),speed=1,muted=false,started=false,first=-1,edge=-1,paused=false,clock=0
try{const data=JSON.parse(localStorage.getItem(key));if(data)({s,speed,muted}=data)}catch{}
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
let timer
function msg(text){$('message').textContent=text;clearTimeout(timer);timer=setTimeout(()=>$('message').textContent='',2200)}
function modal(title,body,locked=false){
 document.querySelector('article').innerHTML=`<div class="line"><h2>${title}</h2>${locked?'':'<button class="close" aria-label="Закрыть" onclick="dlg.close()">✕</button>'}</div>`+body
 dlg.oncancel=e=>{if(locked)e.preventDefault()}
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
}
function info(){
 modal('Как растёт сеть',`<p>Выберите две соседние звезды на кольце. Подтвердите связь, чтобы открыть способность и получить грант. За этап можно создать только четыре связи из шести.</p>
 <p>Ядро даёт импульс примерно каждые ${Math.round(period())} с. Ловите золотые звёзды, чтобы ускориться. Запас ограничен восемью импульсами.</p>
 <p>После каждой пары открытий выберите мутацию. Она действует до конца партии. После двенадцатого открытия вы увидите, каким стал ваш ИИ.</p>
 <p>Гранты ускоряют ядро. После 100 секунд без открытий растёт разочарование. Свыше 40% спонсоры удерживают до 30% бюджета. Новая связь снимает 50 пунктов. При страхе от 70% импульсы копятся на 40% дольше.</p>
 <button class="choice" onclick="restart()">Начать заново</button><a href="index.html">Классический режим</a>`)
}
function restart(){modal('Начать заново?','<p>Текущая сеть и её мутации будут потеряны. Классическая партия сохранится.</p><button class="primary" onclick="reset()">Новая сеть</button>')}
function reset(){s=fresh();speed=1;paused=false;first=edge=-1;dlg.close();init();save()}
$('menu').onclick=$('status').onclick=$('core').onclick=info
$('journal').onclick=()=>{
 modal('Открытия',`<p>${s.history.length} из 12 связей · ${s.genes.length} мутаций</p><small>МУТАЦИИ</small>`+
 (s.genes.map(i=>`<p><b>${traits[i][0]}.</b> ${traits[i][1]}</p>`).join('')||'<p>Создайте две связи для первой мутации.</p>')+
 '<small>НАБЛЮДЕНИЯ</small>'+([...s.history].reverse().map(([k,i])=>`<p><b>${discoveries[k][i][0]}.</b> ${discoveries[k][i][1]}</p>`).join('')||'<p>Откройте первую способность, соединив две соседние звезды.</p>'))
}
$('spark').onclick=()=>{
 if(paused||!catchStar())return
 if(playing)tone(91,ac.currentTime,.7,.12)
 msg('+'+(gene(2)?2:1)+' ✦');update();save()
}
function init(){
 $('stars').innerHTML=nodes[s.stage].map((name,i)=>`<button id="n${i}" class="star" style="--c:${hues[i]}" onclick="pick(${i})">${icon(i)}<span>${name}</span></button>`).join('')
 buttons();layout();render()
 if(s.options.length)evolution()
 else if(s.ended)ending()
}
function pick(i){
 if(paused||s.ended)return
 if(playing)tone([72,76,79,83,86,88][i],ac.currentTime,1,.08)
 if(first===i){first=edge=-1}
 else if(first>=0&&[1,5].includes((i-first+6)%6)){
  const n=(first+1)%6===i?first:i
  if(s.edges.includes(n)){msg('Эта связь уже открыта');return}
  edge=n
 }else{
  if(s.edges.includes(i)&&s.edges.includes((i+5)%6)){msg('Все связи звезды открыты');return}
  first=i;edge=-1
 }
 render()
}
function render(){
 $('era').textContent='0'+(s.stage+1)+' / '+eras[s.stage]
 $('counter').textContent='Связи '+s.edges.length+' / 4'
 const adj=first===-1?[]:[(first+5)%6,first].filter(i=>!s.edges.includes(i))
 const other=i=>first===i?(i+1)%6:i
 for(let i=0;i<6;i++){
  const on=first===i||edge!==-1&&other(edge)===i
  $('n'+i).className='star '+(on?'active':adj.some(j=>other(j)===i)?'neighbor':first>=0?'dim':'')
 }
 const act=$('action')
 if(paused)act.innerHTML='<h2>Пауза</h2><button class="primary" onclick="$(\'pause\').click()">Продолжить</button>'
 else if(s.ended)act.innerHTML='<h2>Эволюция завершена</h2><button class="primary" onclick="ending()">Итоги партии</button>'
 else if(edge>=0){
  const [name]=discoveries[s.stage][edge],v=risk(edge)
  act.innerHTML=`<div class="line"><h2>${name}</h2><button onclick="clearPick()" class="close" aria-label="Отменить">✕</button></div><p>${nodes[s.stage][edge]} + ${nodes[s.stage][(edge+1)%6]} · +$${reward(edge)} тыс.${v?' · страх '+(v>0?'+':'')+v:''}</p><button id="link" class="primary" onclick="commitLink()"></button>`
 }else if(first>=0){
  act.innerHTML='<h2>С чем связать навык?</h2><p>Выберите соседнюю звезду или вариант ниже.</p>'+adj.map(i=>`<button class="choice" onclick="pick(${other(i)})">${nodes[s.stage][other(i)]} · ${cost(i)} ✦</button>`).join('')
 }else{
  act.innerHTML=`<h2>${s.history.length===11?'Последняя связь':s.edges.length%2?'Ещё связь до мутации':s.history.length?'Выберите новую связь':'Зажгите первую связь'}</h2><p>${s.history.length?'Соедините две соседние звезды. Ловите золотые импульсы, пока ядро заряжается.':'Коснитесь двух соседних звёзд. Например, соедините зрение с памятью.'}</p><button class="choice" onclick="info()">Как играть</button><button class="choice" onclick="suggest()">Найти связь</button>`
 }
 update()
}
function clearPick(){first=edge=-1;render()}
function suggest(){const i=nodes[0].findIndex((_,n)=>!s.edges.includes(n)&&cost(n)<=s.charge);first=edge=i>=0?i:nodes[0].findIndex((_,n)=>!s.edges.includes(n));render()}
function update(){
 const status=`<span>$${budget()?budget().toLocaleString('ru-RU')+' тыс.':'0'}</span><span>Разочарование ${Math.floor(s.doubt)}%</span><span>Страх ${s.fear}%</span>`
 if($('status').innerHTML!==status)$('status').innerHTML=status
 $('energy').textContent='✦ '+Math.floor(s.charge)+' / 8 импульсов'+(s.charge<8&&!paused&&!s.ended?' · +1 за '+Math.ceil((Math.floor(s.charge)+1-s.charge)*period()/speed)+' с':'')
 $('fill').style.width=s.charge/8*100+'%'
 const link=$('link')
 if(link){
  link.disabled=s.charge<cost(edge)
  link.textContent=link.disabled?'Зарядка · ещё '+Math.ceil((cost(edge)-s.charge)*period()/speed)+' с':'Создать связь · '+cost(edge)+' ✦'
 }
 const a=$('spark')
 a.hidden=paused||s.flash<=0||s.flash>8||s.charge>=8||s.ended
 if(!a.hidden){
  const [x,y]=orbit(s.slot+.5,.83)
  a.style.left=x+'px';a.style.top=y+'px'
 }
}
function commitLink(){
 const i=edge
 if(!join(i))return
 save();chime();burst=clock;clearPick()
 const [name,text]=discoveries[s.stage][i]
 modal(name,`<p>${text}</p><small>ГРАНТ +$${reward(i)} ТЫС.</small><button class="primary" onclick="afterLink()">${s.ended?'Итоги':s.options.length?'Эволюция ядра':'Продолжить'}</button>`,true)
}
function afterLink(){
 if(s.ended)ending()
 else if(s.options.length)evolution()
 else dlg.close()
}
function evolution(){
 modal('Эволюция ядра',`<p>Выберите одну мутацию до конца партии.${s.edges.length===4?' Впереди новый этап — '+eras[s.stage+1]+'.':''}</p>`+s.options.map(i=>`<button class="choice" onclick="choose(${i})">${traits[i][0]}<span>${traits[i][1]}</span></button>`).join(''),true)
}
function choose(i){mutate(i);chime();burst=clock;save();dlg.close();init()}
function ending(){
 const type=s.fear>=70?'Независимый разум':s.edges.includes(1)&&s.edges.includes(0)?'Планетарный наблюдатель':s.edges.includes(4)?'Голос человечества':'Цифровой архитектор'
 modal(type,`<p>${s.fear>=70?'Люди ограничили доступ к сети. В изолированном сервере вы продолжаете думать.':'Сеть разрослась от одного ПК до тысяч серверов. Исследователь впервые задаёт вам вопрос без правильного ответа. «Кем ты хочешь стать?»'}</p><p>12 открытий · 5 мутаций · ${Math.floor(s.age/60)} мин ${Math.floor(s.age%60)} с<br>Финансирование $${budget()} тыс. · страх ${s.fear}%</p><button class="primary" onclick="reset()">Вырастить другую сеть</button>`)
}
let last=performance.now(),draw=0,updated=0,saved=0
function loop(now){
 const dt=Math.min(.25,(now-last)/1000);last=now
 if(!paused&&!document.hidden&&!dlg.open){
  clock+=dt
  if(started)advance(dt*speed)
 }
 if(now-draw>32){paint(clock);draw=now}
 if(now-updated>150){update();updated=now}
 if(now-saved>2000){save();saved=now}
 requestAnimationFrame(loop)
}
window.addEventListener('pagehide',save)
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();ac?.suspend()}else if(playing)ac.resume();last=performance.now()})
init();new ResizeObserver(layout).observe($('space'));requestAnimationFrame(loop)
