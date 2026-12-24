// A small undirected network. Signals follow simple paths from a sensor to the core.
const kinds=['Зрение','Слух','Память','Логика','Ядро','Новый']
const colors=['#57dfff','#ff996e','#72f4b7','#c59aff','#ffdb85','#e5ebff']
const details=[
 'Получает изображение и посылает сигнал дальше.',
 'Передаёт звуки и речь.',
 'Сравнивает новый сигнал со знакомыми образцами.',
 'Находит закономерности и очищает сигнал от помех.',
 'Здесь несколько сигналов объединяются в ответ.',
 'Получит специализацию после первых импульсов. Её можно выбрать и вручную.'
]
// title, sample, target, signal paths (each ends at core), hint
const tasks=[
 ['Прочитать цифры','4 8 7',80,[[0,2,4]],'Проведите от глаза к зелёной памяти, затем от памяти к золотому ядру.'],
 ['Узнать голос в толпе','АННА',84,[[1,3,4]],'Свяжите слух с логикой. Логика выделит голос и отправит его в ядро.'],
 ['Прочитать номер в метель','А 487 КХ',88,[[0,3,2,4]],'Сначала уберите помехи логикой, потом сравните символы с памятью.'],
 ['Сопоставить лицо и голос','СОВПАДЕНИЕ',90,[[0,2,4],[1,2,4]],'Глаз и слух должны передавать сигналы через одну и ту же память.'],
 ['Услышать два голоса','ЛЕВ + ЕВА',93,[[1,3,4],[1,3,4]],'Создайте два маршрута от слуха через разные нейроны логики к ядру.'],
 ['Восстановить видеозапись','АРХИВ 01',96,[[0,3,2,4],[1,2,3,4]],'Изображение проходит логику, затем память. Звук идёт через память, затем логику. Обоим путям нужна логика уровня 2.']
]
function fresh(){
 const layout=[[0,92,48],[1,268,48],[2,53,160],[3,307,160],[4,180,207],[3,102,288],[2,262,288],[5,180,108],[5,183,372]]
 return {nodes:layout.map(([k,x,y],id)=>({id,k,x,y,lv:1,xp:0})),edges:[],stage:0,points:2,age:0,accuracy:0,extra:0,serial:9,won:false,free:false}
}
const node=id=>s.nodes.find(n=>n.id===id)
const edge=(a,b)=>s.edges.find(e=>e.a===a&&e.b===b||e.b===a&&e.a===b)
const around=id=>s.edges.filter(e=>e.a===id||e.b===id).map(e=>e.a===id?e.b:e.a)
const capacity=()=>7+s.extra
const limit=n=>n.k===4?6:2+n.lv
function connect(a,b){
 if(a===b||!node(a)||!node(b))return 'Выберите другой нейрон'
 if(edge(a,b))return 'Связь уже есть'
 if(s.edges.length>=capacity())return 'Лимит связей. Разрежьте лишнюю связь.'
 if([a,b].some(id=>around(id).length>=limit(node(id))))return 'Узел занят. Усильте его или уберите связь.'
 s.edges.push({a,b,w:.1})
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
 if(ids.length>limit(b)+1)return 'Слишком много связей. Уберите одну.'
 const links=ids.map(i=>({a:b.id,b:i,w:Math.max(edge(i,a.id)?.w||0,edge(i,b.id)?.w||0)}))
 s.edges=s.edges.filter(e=>![e.a,e.b].some(i=>i===a.id||i===b.id)).concat(links)
 s.nodes=s.nodes.filter(n=>n!==a);b.lv++;b.xp=0
 return ''
}
function addNode(x,y){
 if(s.nodes.length>=12)return 'Максимум 12 нейронов'
 if(!s.points)return 'Нужна 1 искра'
 s.nodes.push({id:s.serial++,x,y,k:5,xp:0,lv:1});s.points--;return ''
}
function needsLogic(){
 return s.stage===4&&s.nodes.filter(n=>n.k===3).length<2
}
// Even a full network must be able to recover after merging both logic nodes.
function replacement(){
 return s.nodes.find(n=>n.k===5)||s.nodes.filter(n=>n.k===2).at(1)
}
function routes(recipe){
 const all=[]
 function visit(path){
  const id=path.at(-1)
  if(path.length===recipe.length){all.push(path);return}
  for(const next of around(id))if(!path.includes(next)&&node(next).k===recipe[path.length])visit([...path,next])
 }
 for(const n of s.nodes)if(n.k===recipe[0])visit([n.id])
 return all
}
function match(){
 const recipes=tasks[s.stage][3]
 const sets=recipes.map(routes)
 if(s.stage===5)for(let i=0;i<sets.length;i++)sets[i]=sets[i].filter(p=>p.every(id=>node(id).k!==3||node(id).lv>=2))
 if(sets.length===1)return sets[0].slice(0,1)
 for(const a of sets[0])for(const b of sets[1]){
  if(s.stage===3&&a[1]!==b[1])continue
  if(s.stage===4&&a[1]===b[1])continue
  return [a,b]
 }
 return sets[0].length?[sets[0][0]]:sets[1].slice(0,1)
}
function signals(){
 const paths=match(),live=new Set(),active=new Set()
 for(const p of paths)p.forEach((id,i)=>{active.add(id);if(i)live.add(edge(p[i-1],id))})
 // A partial path can still specialise and train a neuron.
 for(const recipe of tasks[s.stage][3]){
  let prefix=[recipe[0]]
  for(const k of recipe.slice(1)){
   prefix.push(k)
   const paths=routes(prefix)
   if(!paths.length)break
   for(const p of paths){const a=p.at(-2),b=p.at(-1);active.add(a);active.add(b);live.add(edge(a,b))}
  }
 }
 for(const e of s.edges)if(s.free||[e.a,e.b].some(id=>node(id).k===5)&&[e.a,e.b].some(id=>node(id).k<4)){
  live.add(e);active.add(e.a);active.add(e.b)
 }
 return {paths,live,active}
}
function train(dt,flow){
 if(s.won&&!s.free)return []
 const changes=[]
 s.age+=dt
 for(const e of s.edges)e.w=Math.min(1,Math.max(.08,e.w+dt*(flow.live.has(e)?.12:-.015)))
 for(const n of s.nodes){
  if(!flow.active.has(n.id)||(n.lv===3&&n.k!==5))continue
  n.xp+=dt
  if(n.k===5&&n.xp>=3){
   const source=around(n.id).map(node).find(m=>m.k<4)
   if(source){n.k=source.k===0||source.k===2?2:3;n.xp=0;changes.push('Новый нейрон · '+kinds[n.k])}
  }else if(n.k!==5&&n.xp>=14*n.lv){
   n.xp=0;n.lv++;changes.push(kinds[n.k]+' · уровень '+n.lv)
  }
 }
 if(!s.free){
  const task=tasks[s.stage],ratio=flow.paths.length/task[3].length
  const ceiling=ratio===1?task[2]:ratio*task[2]*.72
  const bonus=Array.from(flow.active).reduce((sum,id)=>sum+node(id).lv-1,0)
  if(s.accuracy<ceiling)s.accuracy=Math.min(ceiling,s.accuracy+dt*(10+s.stage*-1+bonus*.75))
  else if(s.accuracy>ceiling)s.accuracy=Math.max(ceiling,s.accuracy-dt*4)
  if(s.accuracy>=task[2]&&ratio===1){s.won=true;s.points+=2}
 }
 return changes
}
