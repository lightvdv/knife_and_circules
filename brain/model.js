// A small undirected network. Signals follow simple paths from a sensor to the core.
const kinds=['Зрение','Слух','Память','Логика','Ядро','Новый','Свет','Движение','Лица']
const colors=['#57dfff','#ff996e','#72f4b7','#c59aff','#ffdb85','#e5ebff','#ff87bf','#a6da63','#8aa6ff']
const details=[
 'Получает изображение и посылает сигнал дальше.',
 'Передаёт звуки и речь.',
 'Сравнивает новый сигнал со знакомыми образцами.',
 'Находит закономерности и очищает сигнал от помех.',
 'Здесь несколько сигналов объединяются в ответ.',
 'Получит специализацию после первых импульсов. Её можно выбрать и вручную.',
 'Восстанавливает детали в темноте.',
 'Сравнивает положение объектов в соседних кадрах.',
 'Выделяет черты лица для сравнения с памятью.'
]
// Each pair specifies a source and a capability. Branches may share any part of a path.
const tasks=[
 ['Прочитать цифры','4 8 7',80,[[0,2]],'Соедините глаз с памятью, затем память с ядром.'],
 ['Прочитать номер авто','А 487 КХ',84,[[0,2],[0,3]],'Сохраните память цифр. Добавьте логику для разбора номера.'],
 ['Прочитать номер ночью','А 487 КХ',88,[[0,2],[0,3],[0,6]],'Подключите розовый узел «Свет», чтобы различить цифры в темноте.'],
 ['Отследить авто на видео','КАМЕРА 04',90,[[0,2],[0,3],[0,6],[0,7]],'Сравните кадры с помощью узла «Движение».'],
 ['Узнать голос водителя','АННА',93,[[1,2],[1,3]],'Направьте звук в знакомые области памяти и логики. Зрение пока отдыхает.'],
 ['Сверить лицо и голос','СОВПАДЕНИЕ',96,[[0,2],[0,6],[0,8],[1,2],[1,3]],'Добавьте распознавание лица. Для сверки нужны и голос, и изображение.']
]
function fresh(){
 const layout=[[0,92,48],[1,268,48],[2,53,160],[3,307,160],[4,180,207],[3,102,288],[2,262,288],[5,180,108],[5,183,372]]
 return {version:2,nodes:layout.map(([k,x,y],id)=>({id,k,x,y,lv:1,xp:0})),edges:[],stage:0,points:2,age:0,accuracy:0,extra:0,serial:9,won:false,free:false}
}
const node=id=>s.nodes.find(n=>n.id===id)
const edge=(a,b)=>s.edges.find(e=>e.a===a&&e.b===b||e.b===a&&e.a===b)
const around=id=>s.edges.filter(e=>e.a===id||e.b===id).map(e=>e.a===id?e.b:e.a)
const capacity=()=>100+20*s.extra+10*s.stage
function connect(a,b){
 if(a===b||!node(a)||!node(b))return 'Выберите другой нейрон'
 const old=edge(a,b)
 if(old){
  if(!old.sleep)return 'Связь уже есть'
  old.sleep=false;old.manual=true;old.idle=0;return ''
 }
 s.edges.push({a,b,w:.1,idle:0})
 return ''
}
function disconnect(e){s.edges=s.edges.filter(l=>l!==e)}
function strengthen(n){
 if(n.lv>=3)return 'Достигнут третий уровень'
 if(s.points<1)return 'Нужна 1 искра. Завершите задачу.'
 s.points--;n.lv++;n.xp=0;return ''
}
function fuse(a,b){
 if(a===b||a.k!==b.k||a.k===4)return 'Объединяйте нейроны одного цвета'
 if(b.lv>=3)return 'Этот нейрон уже достиг предела'
 if(a.k!==5&&s.nodes.filter(n=>n.k===a.k).length<=1)return 'Последний нейрон этого типа'
 const ids=[...new Set([...around(a.id),...around(b.id)])].filter(i=>i!==a.id&&i!==b.id)
 const links=ids.map(i=>{
  const pair=[edge(i,a.id),edge(i,b.id)].filter(Boolean)
  return {...pair.sort((x,y)=>y.w-x.w)[0],a:b.id,b:i,sleep:pair.every(e=>e.sleep)}
 })
 s.edges=s.edges.filter(e=>![e.a,e.b].some(i=>i===a.id||i===b.id)).concat(links)
 s.nodes=s.nodes.filter(n=>n!==a);b.lv++;b.xp=0
 return ''
}
function addNode(x,y){
 if(s.nodes.filter(n=>n.k<6).length>=12)return 'Максимум 12 нейронов'
 if(!s.points)return 'Нужна 1 искра'
 s.nodes.push({id:s.serial++,x,y,k:5,xp:0,lv:1});s.points--;return ''
}
function vacant(){
 let best=-1,spot
 for(let x=40;x<=320;x+=12)for(let y=40;y<=372;y+=12){
  const score=Math.min(...s.nodes.map(n=>Math.hypot(n.x-x,n.y-y)))
  if(score>best){best=score;spot={x,y}}
 }
 return spot
}
function unlock(){
 for(const k of [6,7,8]){
  if(s.stage<[2,3,5][k-6]||s.nodes.some(n=>n.k===k))continue
  s.nodes.push({id:s.serial++,k,...vacant(),lv:1,xp:0})
 }
}
function advance(){
 for(const e of s.edges){e.manual=false}
 if(s.stage===tasks.length-1){s.free=true;s.points+=5}
 else s.stage++
 unlock()
 s.accuracy=0;s.won=false
}
function reinforce(e){
 if(e.w>=.999)return 'Связь уже максимальной силы'
 if(!s.points)return 'Нужна 1 искра'
 s.points--;e.w=Math.min(1,e.w+.45);e.trained=true;e.idle=0
 return ''
}
function signals(){
 const goals=tasks[s.stage][3],best=goals.map(()=>null)
 const live=new Set(),active=new Set(),adj=new Map(s.nodes.map(n=>[n.id,[]]))
 for(const e of s.edges)if(!e.sleep){
  adj.get(e.a).push([node(e.b),e]);adj.get(e.b).push([node(e.a),e])
 }
 // Only complete sensor-to-core paths count. Prefer strong, compact paths.
 function visit(path,links,quality){
  const last=path.at(-1)
  if(last.k===4){
   const score=quality/links.length-.12*(links.length-2)
   goals.forEach(([source,k],i)=>{
    if(source===path[0].k&&path.some(n=>n.k===k)&&(!best[i]||best[i].score<score))
     best[i]={score,links,path:path.map(n=>n.id)}
   })
   return
  }
  for(const [n,e] of adj.get(last.id)){
   if(n.k<2||n.k===5||path.includes(n)||(links.length>=3&&n.k!==4))continue
   visit([...path,n],[...links,e],quality+e.w+.1*(n.lv-1))
  }
 }
 for(const n of s.nodes)if(goals.some(g=>g[0]===n.k))visit([n],[],0)
 const found=best.filter(Boolean)
 for(const p of found)for(const e of p.links)live.add(e)
 for(const e of s.edges){
  if(e.sleep)continue
  const a=node(e.a),b=node(e.b)
  if(s.free||e.manual||(!e.trained&&(e.idle||0)<10)||
   (a.k===5&&b.k<4)||(b.k===5&&a.k<4))live.add(e)
 }
 for(const e of live){active.add(e.a);active.add(e.b)}
 const load=live.size*10+s.edges.filter(e=>e.trained&&!e.sleep&&!live.has(e)).length
 return {paths:found.map(p=>p.path),live,active,load,best,used:new Set(found.flatMap(p=>p.links))}
}
function speed(flow){
 const strength=[...flow.used].reduce((v,e)=>v+e.w,0)/(flow.used.size||1)
 const bonus=[...flow.active].reduce((v,id)=>v+node(id).lv-1,0)
 return (7-.65*s.stage)*(1+strength*.65+bonus*.025)*Math.min(1,capacity()/Math.max(1,flow.load))
}
function cluster(dt,flow){
 for(const e of flow.used){
  if(e.w<.45)continue
  const a=node(e.a),b=node(e.b),dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)
  if(d<100)continue
  const step=dt*e.w*Math.min(1.4,(d-100)*.03)/d
  for(const [n,sign] of [[a,1],[b,-1]]){
   if(n.k===4)continue
   const x=n.x+sign*step*dx,y=n.y+sign*step*dy
   if(s.nodes.every(m=>m===n||Math.hypot(x-m.x,y-m.y)>85)){n.x=x;n.y=y}
  }
 }
}
function train(dt,flow){
 if(s.won&&!s.free)return []
 const changes=[]
 s.age+=dt
 for(const e of s.edges){
  if(flow.used.has(e)||s.free&&flow.live.has(e)){
   e.w=Math.min(1,e.w+dt*.075);e.idle=0;e.trained=true
  }else if(!e.manual||e.sleep){
   e.idle=(e.idle||0)+dt
   if(e.idle>(e.trained?90:15))e.w-=dt*(e.trained?.004:.006)
   if(e.w<=0){disconnect(e);changes.push('Слабая связь угасла')}
  }
 }
 for(const n of s.nodes){
  if(!flow.active.has(n.id)||(n.lv===3&&n.k!==5))continue
  n.xp+=dt
  if(n.k===5&&n.xp>=3){
   const source=around(n.id).map(node).find(m=>m.k<4&&flow.live.has(edge(n.id,m.id)))
   if(source){n.k=source.k===0||source.k===2?2:3;n.xp=0;changes.push('Новый нейрон · '+kinds[n.k])}
  }else if(n.k!==5&&n.xp>=14*n.lv){
   n.xp=0;n.lv++;changes.push(kinds[n.k]+' · уровень '+n.lv)
  }
 }
 if(!s.free){
  const task=tasks[s.stage],ratio=flow.paths.length/task[3].length
  const confidence=[...flow.used].reduce((v,e)=>v+e.w,0)/(flow.used.size||1)
  const ceiling=Math.min(task[2],ratio*(64+confidence*52))
  if(s.accuracy<ceiling)s.accuracy=Math.min(ceiling,s.accuracy+dt*speed(flow))
  else if(s.accuracy>ceiling)s.accuracy=Math.max(ceiling,s.accuracy-dt*4)
  if(s.accuracy>=task[2]&&ratio===1){s.won=true;s.points+=2}
 }
 return changes
}
