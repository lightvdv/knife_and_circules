const symbols=[
 'M3 16V9l3-5h12l3 5v7M3 10h18M6 13h2m8 0h2M3 16h18M5 16v3M19 16v3',
 'M9 5a3 3 0 1 1 6 0v7a3 3 0 1 1-6 0ZM5 10v2a7 7 0 1 0 14 0v-2M12 19v3',
 'M5 3h14v18l-4-2-3 2-3-2-4 2ZM9 7h6M9 11h6M9 15h3',
 'M12 5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 1 0 0 3M5 13l3-4 5-2 3 5 4 1M13 7l-2 7-5 7M11 14l5 2 2 5',
 'M12 2l2 3v5l8 5v2l-8-2v4l2 2v1l-4-1-4 1v-1l2-2v-4l-8 2v-2l8-5V5Z',
 'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10M7 5l9 5'
]
const glyph=i=>'<svg viewBox="0 0 24 24"><path d="'+symbols[i]+'"/></svg>'
function drawer(open){
 $('drawer').hidden=$('shade').hidden=!open
 $('expand').setAttribute('aria-expanded',open)
 if(open){updatePanels();$('fold').focus({preventScroll:true})}
}
function initPanels(){
 $('shortcuts').innerHTML=cases.map((c,i)=>'<button id="job'+i+'"><span>'+glyph(i)+'</span><i id="orbit'+i+'"></i></button>').join('')
 $('cards').innerHTML=cases.map((c,i)=>'<button id="card'+i+'">'+glyph(i)+'<div>'+c.title+'<small></small></div></button>').join('')
 cases.forEach((c,i)=>{
  $('job'+i).onclick=()=>openTask(i)
  $('card'+i).onclick=()=>openTask(i)
 })
 $('expand').onclick=()=>drawer(true)
 $('fold').onclick=$('shade').onclick=()=>drawer(false)
 document.addEventListener('keydown',e=>{if(e.key==='Escape')drawer(false)})
 for(const panel of [$('rail'),$('drawer')]){
  let x,y
  panel.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true})
  panel.addEventListener('touchend',e=>{
   const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y
   if(Math.abs(dx)>Math.max(35,Math.abs(dy)*1.3)){e.preventDefault();drawer(dx<0)}
  },{passive:false})
 }
 $('pcBtn').onclick=()=>shop()
 let pressed=null
 $('raise').onpointerdown=()=>pressed=selected
 $('raise').onclick=e=>{
  const target=pressed;pressed=null
  if(!selected||(e.detail&&selected!==target))return
  const i=selected,level=project.levels[i],price=level===1?15:100
  if(level>=3)return
  if(s.cash<price)return say('Не хватает '+cash(price-s.cash),true)
  const old=simulation.income
  s.cash-=price;project.levels[i]++;selected=null;refresh();save()
  say(names(i)+' · '+delta(simulation.income-old))
 }
}
function placeRaise(){
 const el=$('raise')
 el.hidden=!selected||project.levels[selected]>=3
 if(el.hidden)return
 const {x,y}=coords[selected],price=project.levels[selected]===1?15:100
 const r=$('n1').offsetWidth/2+24
 const options=[-.8,-2.34,0,Math.PI,.65,2.49].map(a=>{
  const left=Math.max(24,Math.min(W-24,x+r*Math.cos(a))),top=Math.max(24,Math.min(H-24,y+r*Math.sin(a)))
  const distance=Math.min(...coords.map(p=>Math.hypot(p.x-left,p.y-top)))
  return {left,top,score:distance-Math.abs(top-y+r*.7)*.04}
 })
 const best=options.sort((a,b)=>b.score-a.score)[0]
 el.style.left=best.left+'px';el.style.top=best.top+'px'
 el.innerHTML='↑<small>'+cash(price)+'</small>'
 el.setAttribute('aria-label','Усилить нейрон за '+cash(price))
}
function flashError(i){
 $('job'+i).animate([{color:'#ff556c'},{color:'#ff556c',offset:.4},{color:'#53e7a9'}],320)
}
function updatePanels(){
 simulation.flows.forEach((f,i)=>{
  const job=$('job'+i),p=s.projects[i],card=$('card'+i)
  job.classList.toggle('live',f.running)
  job.classList.toggle('current',s.index===i)
  job.style.setProperty('--level',f.accuracy+'%')
  job.setAttribute('aria-label',cases[i].title+' · '+f.accuracy+'%')
  $('orbit'+i).style.transform='rotate('+p.progress+'turn)'
  if(!$('drawer').hidden){
   card.classList.toggle('current',s.index===i)
   const result=p.best?'★'.repeat(p.best):p.hits+'/'+cases[i].goal
   card.querySelector('small').textContent=f.running?result+' · '+f.accuracy+'% · '+f.speed.toFixed(1).replace('.',',')+' шт/мин · '+cash(f.income)+'/мин':'Собрать сеть · '+cash(cases[i].price)+' за ответ'
  }
 })
 if(dialog.open&&$('pc'))updateShop()
}
function updateShop(){
 const k=$('pc').dataset.part,price=parts[k].cost[s[k]]
 $('pcCash').textContent=cash(s.cash)
 $('buyPart').disabled=!price||s.cash<price
 $('buyPart').textContent=!price?'Максимальный уровень':s.cash<price?'Не хватает '+cash(price-s.cash):'Улучшить за '+cash(price)
}
function shop(k='gpu'){
 const price=parts[k].cost[s[k]],future=price&&simulate({...s,[k]:s[k]+1})
 const spec={gpu:'GPU · '+(s.gpu+1),cpu:2*(s.cpu+1)+' яд.',ram:8*(s.ram+1)+' ГБ'}
 const description={gpu:'Каждый уровень добавляет 30% к базовой скорости обработки данных.',cpu:'Каждый уровень процессора даёт ещё 18% к базовой скорости вычислений.',ram:'Без замедления работают до '+(2+s.ram*2)+' сетей. Каждый уровень добавляет место для двух сетей.'}
 show('Мой ПК <span class="pcCash" id="pcCash"></span>',`<section id="pc" data-part="${k}" style="--part:${parts[k].color}">
 <div class="pcVisual">${computerArt()}${Object.keys(parts).map(id=>'<button data-id="'+id+'" class="partSelect '+id+'" aria-label="'+parts[id].title+'" aria-pressed="'+(k===id)+'"></button>').join('')}</div>
 <div class="pcOptions"><div class="partTabs">${Object.keys(parts).map(id=>'<button data-id="'+id+'" aria-pressed="'+(k===id)+'">'+parts[id].title+'<b>'+spec[id]+'</b></button>').join('')}</div>
 <div class="pcNote">${description[k]}</div>
 <div class="pcDelta">Работает сетей<b>${simulation.count} из ${cases.length}</b></div>
 <div class="pcDelta">Доход в минуту<b>${cash(simulation.income)}${future?' → '+cash(future.income):''}</b></div>
 <div class="pcDelta">Цена<b>${price?cash(price):'—'}</b></div>
 <button id="buyPart"></button>
 <div class="pcNote">${simulation.spare?'Нагрузка выше лимита ОЗУ. Все сети замедлены.':'Памяти достаточно'}</div></div></section>`)
 $('pc').querySelectorAll('[data-id]').forEach(el=>el.onclick=()=>shop(el.dataset.id))
 $('buyPart').onclick=()=>{
  if(!price||s.cash<price)return
  s.cash-=price;s[k]++;refresh();save();shop(k);$('pc').classList.add('installed')
 }
 updateShop()
}
