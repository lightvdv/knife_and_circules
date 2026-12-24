// A small directed network. Signals follow simple paths from a sensor to the core.
const kinds=['Зрение','Слух','Память','Логика','Ядро','Новый','Свет','Движение','Лица','Текст','Датчики']
const colors=['#57dfff','#ff996e','#72f4b7','#c59aff','#ffdb85','#e5ebff','#ff87bf','#a6da63','#8aa6ff','#ffbc8d','#51e6d9']
const details=[
 'Получает изображение и посылает сигнал дальше.',
 'Передаёт звуки и речь.',
 'Сравнивает новый сигнал со знакомыми образцами.',
 'Находит закономерности и очищает сигнал от помех.',
 'Здесь несколько сигналов объединяются в ответ.',
 'Получит специализацию после первых импульсов. Её можно выбрать и вручную.',
 'Восстанавливает детали в темноте.',
 'Сравнивает положение объектов в соседних кадрах.',
 'Выделяет черты лица для сравнения с памятью.',
 'Передаёт данные из базы розыска в логику.',
 'Передаёт замеры скорости в узел движения.'
]
// Title, answer, base seconds, [sensor, skill, contribution], sample description.
const tasks=[
 ['Прочитать цифры','4 8 7',9,[[0,2,54]],'На снимке три рукописные цифры. Сравните их форму с примерами из памяти.'],
 ['Прочитать номер авто','А 487 КХ',12,[[0,2,23],[0,3,23]],'Буквы похожи на цифры. Логика проверяет формат номера, память узнаёт символы.'],
 ['Прочитать номер ночью','А 487 КХ',15,[[0,2,16],[0,3,12],[0,6,23]],'Блики фар скрывают буквы. Восстановите контраст до распознавания.'],
 ['Отследить авто на видео','КАМЕРА 04',18,[[0,2,10],[0,3,9],[0,6,10],[0,7,24]],'Тёмная машина пропадает между кадрами. Сравните её траекторию на соседних кадрах.'],
 ['Узнать голос водителя','АННА',19,[[1,2,27],[1,3,26]],'Запись заглушает шум дороги. Очистите звук и сравните голос со знакомыми образцами.'],
 ['Сверить лицо и голос','СОВПАДЕНИЕ',24,[[0,2,9],[0,6,9],[0,8,21],[1,2,11],[1,3,9]],'Ночная запись и звонок. Сопоставьте черты лица и голос с образцами одного человека.']
]
function migrate(){
 if(s.version===3)return
 // Old undirected links have no intrinsic direction. Orient sources and sinks first.
 for(const e of s.edges){
  const a=node(e.a),b=node(e.b)
  if(a.k===4||b.k<2)[e.a,e.b]=[e.b,e.a]
 }
 s.version=3;s.run=null
 if(!s.won)s.accuracy=0
 else s.reward=2
}
function fresh(){
 const layout=[[0,92,48],[1,268,48],[2,53,160],[3,307,160],[4,180,207],[3,102,288],[2,262,288],[5,180,108],[5,183,372]]
 return {version:3,nodes:layout.map(([k,x,y],id)=>({id,k,x,y,lv:1,xp:0})),edges:[],stage:0,points:2,age:0,accuracy:0,extra:0,serial:9,won:false,free:false}
}
const node=id=>s.nodes.find(n=>n.id===id)
const edge=(a,b)=>s.edges.find(e=>e.a===a&&e.b===b||e.b===a&&e.a===b)
const around=id=>s.edges.filter(e=>e.a===id||e.b===id).map(e=>e.a===id?e.b:e.a)
const capacity=()=>100+20*s.extra+10*s.stage
const isInput=n=>n.k<2||n.k===9||n.k===10
function connect(a,b){
 if(a===b||!node(a)||!node(b))return 'Выберите другой нейрон'
 if(node(a).k===4)return 'Ядро принимает сигнал. Проведите к нему.'
 if(isInput(node(b)))return kinds[node(b).k]+' — вход. Тяните от него к навыку.'
 const old=edge(a,b)
 if(old){
  if(!old.sleep&&old.a===a)return 'Связь уже есть'
  old.a=a;old.b=b
  old.sleep=false;old.manual=true;old.idle=0;return ''
 }
 s.edges.push({a,b,w:.1,idle:0})
 return ''
}
function disconnect(e){s.edges=s.edges.filter(l=>l!==e)}
function strengthen(n){
 const price=s.stream?15:1
 if(n.lv>=3)return 'Достигнут третий уровень'
 if(s.points<price)return s.stream?'Нужно $15':'Нужна 1 искра. Завершите задачу.'
 s.points-=price;n.lv++;n.xp=0;return ''
}
function fuse(a,b){
 if(a===b||a.k!==b.k||a.k===4)return 'Объединяйте нейроны одного цвета'
 if(b.lv>=3)return 'Этот нейрон уже достиг предела'
 if(a.k!==5&&s.nodes.filter(n=>n.k===a.k).length<=1)return 'Последний нейрон этого типа'
 const ids=[...new Set([...around(a.id),...around(b.id)])].filter(i=>i!==a.id&&i!==b.id)
 const links=ids.map(i=>{
  const pair=[edge(i,a.id),edge(i,b.id)].filter(Boolean)
  const best=pair.sort((x,y)=>y.w-x.w)[0]
  return {...best,a:best.a===i?i:b.id,b:best.b===i?i:b.id,sleep:pair.every(e=>e.sleep)}
 })
 s.edges=s.edges.filter(e=>![e.a,e.b].some(i=>i===a.id||i===b.id)).concat(links)
 s.nodes=s.nodes.filter(n=>n!==a);b.lv++;b.xp=0
 return ''
}
function addNode(x,y){
 const price=s.stream?15:1
 if(s.nodes.filter(n=>n.k<6).length>=12)return 'Максимум 12 нейронов'
 if(s.points<price)return s.stream?'Нужно $15':'Нужна 1 искра'
 s.nodes.push({id:s.serial++,x,y,k:5,xp:0,lv:1});s.points-=price;return ''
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
 s.accuracy=0;s.won=false;s.reward=0;s.run=null
}
function reinforce(e){
 const price=s.stream?15:1
 if(e.w>=.999)return 'Связь уже максимальной силы'
 if(s.points<price)return s.stream?'Нужно $15':'Нужна 1 искра'
 s.points-=price;e.w=Math.min(1,e.w+.45);e.trained=true;e.idle=0
 return ''
}
const bandwidth=n=>n.lv+1
function signals(camera){
 if(s.stream&&!camera)return parallelFlow()
 const goals=camera?camera.skills.map(([k,w,source=0])=>[source,k,w]):tasks[s.stage][3]
 const best=goals.map(()=>null)
 const sources=new Set(goals.map(g=>g[0])),reached=new Set()
 const live=new Set(),active=new Set(),adj=new Map(s.nodes.map(n=>[n.id,[]]))
 for(const e of s.edges)if(!e.sleep)adj.get(e.a).push([node(e.b),e])
 // Pick one useful path per skill. Duplicate skills never multiply the score.
 function visit(path,links,quality){
  const last=path.at(-1)
  if(last.k===4){
   const source=path[0].k
   reached.add(source)
   const score=quality/links.length-.18*(links.length-2)
   goals.forEach(([sensor,k],i)=>{
    if(sensor===source&&path.some(n=>n.k===k)&&(!best[i]||best[i].score<score))
     best[i]={score,links,path:path.map(n=>n.id)}
   })
   return
  }
  for(const [n,e] of adj.get(last.id)){
   if(isInput(n)||n.k===5||path.includes(n)||(links.length>=4&&n.k!==4))continue
   visit([...path,n],[...links,e],quality+e.w+.1*(n.lv-1))
  }
 }
 for(const n of s.nodes)if(sources.has(n.k))visit([n],[],0)
 const found=best.filter(Boolean),used=new Set(found.flatMap(p=>p.links))
 // A second processor on a separate branch can handle other cars concurrently.
 const lanes=new Set(found.map(p=>p.path[1]))
 if(s.stream)for(const [n,input] of adj.get(0)){
  if(!goals.some(g=>g[1]===n.k))continue
  const output=adj.get(n.id).find(([target])=>target.k===4)
  if(output){lanes.add(n.id);used.add(input);used.add(output[1])}
 }
 for(const e of s.edges){
  if(e.sleep)continue
  if(s.free||used.has(e)||e.manual||(!e.trained&&(e.idle||0)<10)||node(e.b).k===5)live.add(e)
 }
 const counts=new Map()
 for(const e of live)for(const id of [e.a,e.b]){
  active.add(id);counts.set(id,(counts.get(id)||0)+1)
 }
 const load=live.size*10+s.edges.filter(e=>e.trained&&!e.sleep&&!live.has(e)).length
 const excess=n=>Math.max(0,(counts.get(n.id)||0)-bandwidth(n))
 const crowded=camera?[]:s.nodes.filter(excess)
 const stress=crowded.reduce((v,n)=>v+excess(n),0)
 const complete=camera?reached.has(0):reached.size===sources.size
 const skills=goals.reduce((v,g,i)=>v+(best[i]?g[2]:0),0)
 const paths=found.map(p=>p.path)
 const sequence=paths.some(p=>p.some((id,i)=>(camera?.bonus?[3]:[3,6,8]).includes(node(id).k)&&p.slice(i+1).some(j=>node(j).k===2)))
 const strength=[...used].reduce((v,e)=>v+e.w-.1,0)/(used.size||1)
 const base=camera?.base??[40,40,36,34,34,30][s.stage]
 const raw=base+skills+(sequence?(camera?.bonus??8):0)+strength*6-stress*3
 const accuracy=reached.size?Math.min(complete?100:45,Math.max(1,Math.round(raw))):0
 const reward=accuracy>=90?3:accuracy>=70?2:accuracy>=50?1:0
 const depth=Math.max(2,...paths.map(p=>p.length-1))
 const branches=lanes.size
 const seconds=Math.max(5,Math.round((camera?.seconds??tasks[s.stage][2])*(1+.32*(depth-2)+.14*stress)*
  (camera?1:Math.max(1,load/capacity()))/(1+.3*Math.max(0,branches-1)+.35*strength)))
 return {live,active,used,best,load,counts,crowded,accuracy,reward,seconds,ready:reached.size>0,complete}
}
function preview(a,b){
 const original=s.edges
 try{
  s.edges=original.map(e=>({...e}))
  const error=connect(a,b)
  return error?{error}:signals()
 }finally{s.edges=original}
}
function startRun(flow){
 if(!flow.ready||s.won||s.run||s.free)return
 const {seconds,accuracy,reward,load}=flow
 s.run={seconds,accuracy,reward,load,elapsed:0}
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
 if(!s.free&&(!s.run||s.won))return []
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
 if(s.run){
  const run=s.run
  run.elapsed+=dt
  if(run.elapsed>=run.seconds){
   s.accuracy=run.accuracy;s.reward=run.reward;s.points+=run.reward
   s.won=run.reward>0;s.run=null
  }
 }
 return changes
}
