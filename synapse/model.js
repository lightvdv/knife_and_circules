// IDs 0..4 are local to a single assignment. Each pair describes a useful handoff.
const cases=[
 ['Прочитать номер авто','Снимок номера','А 487 КТ',12,5,
  [['Убрать блики',6],['Выделить знаки',8],['Прочитать знаки',9],['Проверить формат',2]],
  ['01','02','12','23','34'],['03','34'],'Проведите от снимка номера к «Прочитать знаки».'],
 ['Узнать водителя','Запись голоса','wave',16,8,
  [['Отсечь шум',1],['Снять отпечаток',10],['Сверить голос',2],['Найти подделку',6]],
  ['01','02','12','23','14','43'],['02','23'],'Соедините запись с отпечатком, затем сверьте голос.'],
 ['Посчитать сумму чека','Фото чека','₽ 921,50',18,10,
  [['Найти цены',6],['Считать скидки',9],['Сложить суммы',5],['Сверить итог',2]],
  ['01','02','13','23','34'],['01','13'],'Подайте цены и скидки на сложение отдельно.'],
 ['Заметить пешехода','Ночная камера','road',20,12,
  [['Осветлить кадр',6],['Найти силуэт',8],['Оценить риск',3],['Отследить шаг',7]],
  ['01','12','23','24','43'],['02','23'],'Свяжите силуэт с оценкой риска. Учитывайте движение.'],
 ['Распознать команду','Речь пилота','wave',24,15,
  [['Разделить слова',1],['Узнать глагол',9],['Собрать команду',3],['Найти объект',6]],
  ['01','12','14','23','43'],['01','13'],'Определите действие и объект по словам пилота.'],
 ['Проверить посылку','Этикетка','code',30,20,
  [['Считать код',8],['Найти адрес',9],['Выбрать маршрут',3],['Сверить индекс',2]],
  ['01','02','14','24','43','13'],['01','13'],'Сверьте индекс по коду и адресу перед отправкой.']
].map(([title,source,sample,goal,price,ops,good,auto,hint])=>({title,source,sample,goal,price,ops,good,auto,hint}))
const blank=()=>({edges:[],levels:[0,1,1,1,1],done:0,hits:0,progress:0,best:0})
function fresh(){return {stage:1,index:0,cash:0,projects:cases.map(blank),sound:true}}
function evaluate(task,project,edges=project.edges){
 const active=new Set([0])
 for(let i=1;i<=4;i++)for(const e of edges)if(active.has(+e[0]))active.add(+e[1])
 const useful=task.good.filter(e=>edges.includes(e)&&active.has(+e[0]))
 // A secondary operation only earns credit when its signal reaches the reader
 // or is supplied by it. Dangling branches still consume processing time.
 const connected=new Set([3])
 for(let i=1;i<=4;i++)for(const e of useful){
  if(connected.has(+e[1])&&+e[0])connected.add(+e[0])
  if(connected.has(+e[0]))connected.add(+e[1])
 }
 const valid=useful.filter(e=>connected.has(+e[1])&&(!+e[0]||connected.has(+e[0])))
 const running=active.has(3)
 const excess=edges.filter(e=>!valid.includes(e)&&e[1]!=='3').length
 const quality=valid.length/task.good.length
 const accuracy=running?Math.max(20,Math.round(56+43*quality-4*excess)):0
 const levels=[...connected].reduce((v,i)=>v+project.levels[i]-1,0)
 const speed=running?(15+quality*14+levels*4)*.95**(edges.length-valid.length):0
 const income=Math.round(speed*accuracy*task.price/100)
 return {active,valid,running,accuracy,speed,income,stars:!running?0:accuracy>=95?3:accuracy>=80?2:1}
}
function withWire(edges,a,b){
 if(a===b||!b)return edges
 const line=''+a+b
 if(edges.includes(line))return edges
 return [...edges.filter(e=>e!==''+b+a),line]
}
function tick(project,task,flow,dt,random=Math.random){
 project.progress+=dt*flow.speed/60
 let pay=0
 while(project.progress>=1){
  project.progress--;project.done++
  if(random()*100<flow.accuracy){
   project.hits++;pay+=task.price
   if(project.hits>=task.goal)project.best=Math.max(project.best,flow.stars)
  }
 }
 return pay
}
