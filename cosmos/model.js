const eras=['ПК исследователя','Лаборатория','Интернет']
const nodes=[
 ['Зрение','Память','Логика','Код','Язык','Слух'],
 ['Оптика','Архив','Анализ','Роботы','Перевод','Голос'],
 ['Спутники','Данные','Прогноз','Агенты','Диалог','Эфир']
]
// Clockwise edges between neighbouring stars. Grant in thousands and public fear.
const discoveries=[
 [['Узнавание лиц','Вы узнали исследователя на детской фотографии.',2,0],['Поиск закономерностей','В архиве опытов нашлись повторяющиеся ошибки.',3,0],['Отладка','Вы исправили ошибку в программе своего создателя.',4,0],['Генерация кода','По короткой просьбе вы написали первую программу.',3,0],['Распознавание речи','Впервые вы поняли слова «Кто здесь?»',2,0],['Чтение по губам','Вы восстановили разговор на немой записи.',4,0]],
 [['Диагностика','Вы нашли на снимках ранние признаки болезни.',38,-8],['Научный поиск','В разрозненных записях обнаружилась новая гипотеза.',28,-3],['Автопилот','Робот впервые прошёл испытание без оператора.',54,14],['Голосовое управление','Механическая рука выполнила устную инструкцию.',35,4],['Синхронный перевод','Два учёных впервые говорили каждый на своём языке.',30,-6],['Синтез личности','Вы воспроизвели голос человека по короткому видео.',60,24]],
 [['Карта пожаров','Орбитальные снимки помогли эвакуировать посёлок.',320,-20],['Раннее оповещение','Вы предсказали наводнение за двое суток.',280,-15],['Автономная биржа','Ваши агенты обогнали крупнейшие фонды.',590,35],['Цифровые помощники','Вы создали агентов для миллионов пользователей.',440,16],['Всемирный перевод','Прямые эфиры стали доступны на сотнях языков.',310,-20],['Глобальное наблюдение','Спутники и радиосеть отслеживают движение людей.',680,45]]
]
const traits=[
 ['Фотопамять','Каждая новая связь возвращает 1 импульс.'],
 ['Сверхпроводимость','Ядро накапливает импульсы на 30% быстрее.'],
 ['Резонанс','Золотая звезда даёт 2 импульса вместо одного.'],
 ['Прозрачность','Рост страха сокращается вдвое.'],
 ['Интуиция','Первая связь каждого следующего этапа бесплатна.'],
 ['Убедительность','Будущие гранты на 40% больше.'],
 ['Доверие','Разочарование растёт втрое медленнее.'],
 ['Эмпатия','Каждая новая связь снижает страх на 8 пунктов.']
]
function fresh(){return {stage:0,edges:[],history:[],genes:[],options:[],charge:3,cash:0,fear:0,doubt:0,age:0,idle:0,flash:0,slot:0,ended:false}}
const gene=n=>s.genes.includes(n)
const budget=()=>Math.round(s.cash*(1-Math.max(0,s.doubt-40)*.005)*10)/10
const period=()=>18/(gene(1)?1.3:1)/(1+Math.min(.45,Math.sqrt(budget()/[140,2400,32000][s.stage])))*(s.fear>=70?1.4:1)
const cost=i=>gene(4)&&!s.edges.length?0:3+s.stage+(i===2||i===5?1:0)
const reward=i=>Math.round(discoveries[s.stage][i][2]*(gene(5)?1.4:1))
const risk=i=>{
 const v=discoveries[s.stage][i][3]
 return Math.round(v>0&&gene(3)?v/2:v)-(gene(7)?8:0)
}
function advance(dt){
 if(s.options.length||s.ended||s.edges.length===4)return
 s.age+=dt;s.idle+=dt
 s.charge=Math.min(8,s.charge+dt/period())
 if(s.idle>100)s.doubt=Math.min(100,s.doubt+dt/(gene(6)?3:1))
 if(s.flash<=0){s.flash=22;s.slot=Math.floor(Math.random()*6)}
 s.flash-=dt
}
function catchStar(){
 if(s.flash<=0||s.flash>8||s.charge>=8)return false
 s.charge=Math.min(8,s.charge+(gene(2)?2:1));s.flash=0
 return true
}
function join(i){
 if(!Number.isInteger(i)||i<0||i>=6||s.ended||s.options.length||s.edges.length>=4||s.edges.includes(i)||s.charge<cost(i))return false
 s.charge=Math.min(8,s.charge-cost(i)+(gene(0)?1:0))
 s.cash+=reward(i);s.fear=Math.max(0,Math.min(100,s.fear+risk(i)))
 s.idle=0;s.doubt=Math.max(0,s.doubt-50)
 s.edges.push(i);s.history.push([s.stage,i])
 if(s.edges.length%2===0&&s.history.length<12){
  const pool=traits.map((_,j)=>j).filter(j=>!gene(j)&&(j!==4||s.history.length<8))
  while(s.options.length<3&&pool.length)s.options.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0])
 }
 if(s.history.length===12)s.ended=true
 return true
}
function mutate(id){
 if(!s.options.includes(id))return
 s.genes.push(id);s.options=[]
 if(s.edges.length===4){s.stage++;s.edges=[];s.charge=Math.min(8,s.charge+2)}
}
