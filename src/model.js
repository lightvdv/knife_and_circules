const stages=['ПК исследователя','Лаборатория','Интернет']
const skills=['Зрение','Речь','Язык','Математика','Код','Исследования']
const colors=['#61e1ff','#ffac80','#82efb4','#fbdf78','#93a3ff','#c699ff']
const tasks=[
 // title, skill thresholds, grant in thousands, fear change
 [['Распознать цифры',{0:25},2],['Расшифровать запись',{1:25},2],['Прочитать вывески',{0:30,2:20},3],['Составить субтитры',{1:30,2:20},3]],
 [['Озвучить книгу',{1:55,2:35},24],['Предсказать погоду',{3:40},26],['Найти опухоль на снимке',{0:60,3:30},35],['Перевести лекцию',{1:45,2:60},30]],
 [['Собрать голосового помощника',{1:75,2:70,4:30},260,12],['Открыть доступ к образованию',{2:80,3:60},200,-22],['Автоматизировать биржу',{3:85,4:65},420,32],['Вернуть зрение пациентам',{0:85,4:50},270,-25],['Создать цифрового двойника',{0:75,1:80,4:65},350,30],['Запустить сеть переводчиков',{1:85,2:85,4:70},310,9]]
]
const goals=[5,80,1000]
const tech=[
 ['Контуры','Контекст речи','Словарь','Статистика','Синтаксис'],
 ['Анализ движения','Синтез голоса','Смысл текста','Прогнозирование','Генерация кода']
]
const common=[
 ['Перенос знаний','15% обучения получают все остальные доступные навыки',2,25,4],
 ['Оптимизация','Мощность всех узлов +30%',3,35,6],
 ['Самообучение','Исследования вдвое быстрее',3,55,7],
 ['Объяснимый ИИ','Снижает страх на 30 п. и вдвое замедляет его рост',4,60,8]
]
function initial(){
 return {stage:0,p:[40,25,15,0,0,20],xp:[0,0,0,0,0],rp:0,money:0,doubt:0,slow:false,fear:0,done:[],focus:0,bought:[],elapsed:0,ended:false,decisions:[],links:[]}
}
const has=id=>s.bought.includes(id)
const active=()=>[...Array(3+s.stage).keys(),5]
// Grants remain on the books. Sponsors release withheld funds as confidence recovers.
const cut=()=>Math.max(0,Math.floor((s.doubt-40)/10)*5)
const funding=()=>Math.round(s.money*(100-cut())*10)/1000
const power=()=>[12,24,48][s.stage]*(1+[2,35,500].filter(x=>funding()>=x).length*.18)*(has(11)?1.3:1)*(s.fear>=70?.65:1)
const funded=()=>funding()>=goals[s.stage]
const needed=()=>[0,2,5][s.stage]
const complete=()=>funded()&&s.bought.length>=needed()&&(s.stage!==2||s.fear<70)
function allocate(i,value){
 const others=active().filter(j=>j!==i)
 const total=100-s.p[i]
 let left=100-value,base=total||others.length
 for(const j of others){
  const weight=total?s.p[j]:1
  s.p[j]=base?Math.round(left*weight/base):0
  left-=s.p[j];base-=weight
 }
 s.p[i]=value
}
function offer(id){
 if(id<10){
  const i=id%5,k=Math.floor(id/5)
  return [tech[k][i],skills[i]+' · скорость обучения ×'+(k?'1,6':'1,4'),k?5:2,k?(!has(i)?tech[0][i]:s.xp[i]<45?'Нужно 45%':''):'']
 }
 const [name,desc,n,level,cost]=common[id-10]
 return [name,desc,cost,s.xp.filter(x=>x>=level).length<n?n+' навыка от '+level+'%':'']
}
function buy(id){
 const [,,cost,lock]=offer(id)
 if(lock||has(id)||s.rp<cost)return false
 s.rp-=cost;s.bought.push(id)
 if(id===13)s.fear=Math.max(0,s.fear-30)
 return true
}
function nextStage(){
 if(!complete())return
 if(s.stage===2){s.ended=true;return}
 s.doubt=0;s.slow=false
 s.stage++;s.focus=0;s.done=[]
 allocate(s.stage+2,25)
 if(s.stage===2)s.fear=20
}
const pace=2.2
function assess(dt,before,wins){
 // Each skill counts once even when several contracts need it.
 let gain=0
 for(let i=0;i<5;i++){
  const goal=Math.max(...tasks[s.stage].map(task=>task[1][i]||0))
  gain+=Math.min(goal,s.xp[i])-Math.min(goal,before[i])
 }
 s.slow=!wins.length&&!funded()&&gain<dt*[.045,.035,.018][s.stage]
 s.doubt=Math.max(0,Math.min(100,s.doubt+(s.slow?dt:-2*dt)-25*wins.length))
}
function tick(dt){
 s.elapsed+=dt
 const before=s.xp.slice()
 const work=dt*power()/12/pace
 s.rp+=work*s.p[5]/100/7*(has(12)?2:1)
 for(const i of active().slice(0,-1)){
  const share=s.p[i]+(has(10)?.15*(100-s.p[5]-s.p[i]):0)
  const focusBonus=tasks[s.stage][s.focus]?.[1][i]>s.xp[i]?1.35:1
  const rate=share/100*focusBonus*1.05*(has(i)?1.4:1)*(has(i+5)?1.6:1)
  s.xp[i]=Math.min(100,s.xp[i]+work*rate*Math.pow(1-s.xp[i]/105,1.8))
 }
 if(s.stage===2)s.fear=Math.max(0,s.fear-dt*s.p[5]*.003/pace)
 const wins=[]
 tasks[s.stage].forEach(([name,req,reward,risk=0],j)=>{
  if(s.done.includes(j)||!Object.entries(req).every(([i,x])=>s.xp[i]>=x))return
  s.done.push(j);s.money+=reward;wins.push(name)
  s.fear=Math.min(100,Math.max(0,s.fear+risk*(risk>0&&has(13)?.5:1)))
 })
 assess(dt,before,wins)
 if(s.done.includes(s.focus))s.focus=tasks[s.stage].findIndex((_,j)=>!s.done.includes(j))
 return wins
}
// Each connection offers a one-time hardware or data decision.
const nodes=[
 ['Первая закономерность','Модель начинает различать знакомые образцы. Исследователь предлагает подключить ещё один источник данных.','Фотоархив','Зрение +8 п.', 'Диктофон','Речь +8 п.'],
 ['Узел университета','Лаборатория открывает доступ к одному из двух отделов.','Вычислительный центр','Математика +12 п.', 'Кафедра лингвистики','Речь и язык +7 п.'],
 ['Публичный релиз','Новую модель предлагают встроить в городские сервисы. Кто получит доступ первым?','Открытое сообщество','Код +15 п. · страх +15 п.', 'Городские клиники','Зрение +8 п. · страх −20 п.']
]
function pending(){return !s.links[s.stage]&&[s.xp.some(x=>x>=12),s.xp[3]>=18,s.xp[4]>=22][s.stage]}
function linkNode(choice){
 const add=(i,x)=>s.xp[i]=Math.min(100,s.xp[i]+x)
 if(!pending())return
 s.links[s.stage]=nodes[s.stage][2+choice*2]
 if(!s.stage)add(choice,8)
 if(s.stage===1){if(choice){add(1,7);add(2,7)}else add(3,12)}
 if(s.stage===2){add(choice?0:4,choice?8:15);s.fear=Math.max(0,Math.min(100,s.fear+(choice?-20:15)))}
}
