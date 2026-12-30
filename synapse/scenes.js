// p is the continuous camera phase, n changes only between subjects.
const inks=['#72ffda','#d4a1ff','#ffda88','#77eaff','#ffa587','#a2ef80','#ffd27a','#ff9871','#81d9ff','#d3b1ff']
function drawSample(canvas,index,p,n){
 const ease=(a,b)=>{
  const t=Math.max(0,Math.min(1,(p-a)/(b-a)))
  return t*t*(3-2*t)
 }
 const envelope=ease(0,.12)*(1-ease(.84,1))
 const angle=p*Math.PI*2
 const c=canvas.getContext('2d'),ink=inks[index],white='#eaf7ff',night='#09172c'
 // Keep the subject in a 360 × 184 frame. Extend the scenery to the rail.
 const scale=canvas.height/184,span=canvas.width/scale,left=180-span/2,right=180+span/2
 c.setTransform(scale,0,0,scale,-left*scale,0)
 c.lineCap='round';c.lineJoin='round'
 function rect(x,y,w,h,color,r=0){
  c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 }
 function line(x,y,u,v,color,w=1){
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
 }
 function circle(x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()
 }
 function light(x,y,r,color){
  const glow=c.createRadialGradient(x,y,0,x,y,r)
  glow.addColorStop(0,color);glow.addColorStop(1,color.slice(0,7)+'00')
  circle(x,y,r,glow)
 }
 function label(text,x,y,size,color=white){
  c.fillStyle=color;c.textAlign='center';c.font='bold '+size+'px system-ui';c.fillText(text,x,y)
 }
 function target(x,y,w,h,color=ink){
  for(const a of [-1,1])for(const b of [-1,1]){
   const u=x+a*w/2,v=y+b*h/2
   line(u,v,u-a*10,v,color,2);line(u,v,u,v-b*8,color,2)
  }
 }
 function badge(text,x,y,w=112){
  const font=Math.min(20,Math.max(12,15/scale))
  c.font='bold '+font+'px system-ui'
  w=Math.max(w,c.measureText(text).width+16)
  x=Math.min(right-w/2,Math.max(left+w/2,x))
  rect(x-w/2,y-font-2,w,font+11,night,6);label(text,x,y+2,font,ink)
 }
 function scan(x,y,w,h,progress=p){
  const u=x+w*progress
  rect(x,y,w*progress,h,ink+'22');line(u,y,u,y+h,ink,2);light(u,y+h/2,24,ink+'55')
 }
 rect(left-1,0,span+2,184,night)
 light(165,88,208,ink+'29')
 // Thin signal traces carry the audio and document scenes into the margins.
 if(!lab&&[1,2,4,6].includes(index))for(const dir of [-1,1]){
  const y=[0,86,92,0,55,0,83][index]
  for(let j=0;j*6<span/2-176;j++){
   const x=180+dir*(178+j*6)
   const h=index===2?2:2+Math.abs(Math.sin(j*.43+angle)*Math.cos(j*1.27))*19
   line(x,y-h,x,y+h,ink+'68',2)
  }
 }
 switch(lab?index+10:index){
  case 10:{
   // Vital signs and a registered surgical target.
   for(let i=-10;i<12;i++)line(180+i*20,8,180+i*20,175,'#184455')
   for(let i=0;i<9;i++)line(-20,i*20,380,i*20,'#184455')
   for(let i=0;i<3;i++){
    c.beginPath();c.ellipse(180,90,60+i*8,55+i*5,0,0,Math.PI*2)
    c.strokeStyle='#52849c';c.lineWidth=2;c.stroke()
   }
   for(const d of [-1,1]){
    c.beginPath();c.ellipse(180+d*29,86,22,40,d*.24,0,Math.PI*2)
    c.fillStyle='#11263a';c.fill();c.strokeStyle='#8be5ef';c.stroke()
   }
   const x=207+3*Math.sin(angle),y=84+Math.cos(angle)*2
   const f=flow
   circle(x,y,10,'#5a415b')
   if(f.scan){
    light(x,y,28,'#ff5943dd');circle(x,y,9,'#ff9a88')
    const beam=86+62*Math.sin(angle)
    line(104,beam,256,beam,'#48dfff',2)
    target(x,y,43,40,'#83daff')
   }
   if(f.diagnosed){
    c.beginPath()
    for(let i=0;i<=48;i++){
     const a=2*Math.PI*i/48,r=13+2*Math.sin(a*3)
     c.lineTo(x+r*Math.cos(a),y+r*Math.sin(a))
    }
    c.closePath();c.strokeStyle='#e0aaff';c.lineWidth=2.5;c.stroke()
   }
   if(f.plan){
    c.save();c.setLineDash([5,4]);c.lineDashOffset=-p*36
    line(124,125,167,113,'#ffdb79',3);line(167,113,x,y,'#ffdb79',3);c.restore()
   }
   if(f.doctor){
    line(89,48,x-25,y-17,ink,1.5)
    rect(9,23,87,45,'#123642',8)
    rect(23,32,7,25,ink,1);rect(14,41,25,7,ink,1)
    label('Врач',65,51,16)
    target(53,45,88,46)
   }
   if(f.robot){
    const ax=282+8*Math.sin(angle),ay=48+9*Math.cos(angle)
    const u=x+22+6*Math.cos(angle),v=y+5
    for(const [a,b,d,e] of [[337,16,ax,ay],[ax,ay,u,v]]){
     line(a,b,d,e,'#47526a',17);line(a,b,d,e,'#bfcede',11)
     circle(a,b,11,'#122840');circle(a,b,7,'#ffbf77')
    }
    line(u,v,x+11,y,'#ffd099',4)
    circle(u,v,6,'#f5a76a')
   }
   if(f.monitor){
    let last=112
    for(let i=1;i<94;i++){
     const z=i-46+12*Math.sin(angle),v=112+4*Math.sin(z*.22)+Math.sin(z*.45)*Math.exp(-z*z/92)*34
     line(257+i-1,last,257+i,v,'#ff82ac',2.6);last=v
    }
   }
   if(f.learning)for(let j=0;j<12;j++){
    const a=angle+j*Math.PI/6
    circle(60+25*Math.cos(a),115+25*Math.sin(a),1+j/5,'#dbb1ff')
   }
   break
  }
  case 11:{
   const f=flow,x=180-145*Math.cos(angle),y=92
   for(let i=-4;i<=8;i++)for(const row of [10,130]){
    const a=10+i*70
    rect(a,row,62,44,'#284660',3)
    for(let k=0;k<3;k++){
     rect(a+4+k*19,row+5,16,32,'#996847',2)
     rect(a+10+k*19,row+5,4,32,'#eabb87')
    }
   }
   for(let k=-1;k<=1;k+=2)line(left,92+k*29,right,92+k*29,'#527491',3)
   if(f.plan){
    c.save();c.setLineDash([8,6]);c.lineDashOffset=-28*p
    line(23,y,338,y,'#ffcc75',3);c.restore()
   }
   if(f.robot){
    rect(x-34,69,68,46,'#e8984b',7)
    for(const a of [-1,1])for(const b of [-1,1])rect(x+a*22-6,89+b*23,12,7,'#6f8baa',2)
    circle(x+29,y,3,'#88ffbc')
   }
   rect(x-21,73,42,38,'#eab67e',3);rect(x-4,73,8,38,'#ffdfaa')
   rect(x-14,83,28,18,white)
   for(let k=0;k<10;k++)line(x-11+k*2.4,86,x-11+k*2.4,98,night,k%3?1:2)
   if(f.scan)scan(x-21,73,42,38,(1-Math.cos(angle*3))/2)
   if(f.diagnosed)target(x,y,51,45,'#72ffda')
   if(f.doctor)badge('Сборщик',65,46,84)
   if(f.watched)badge('Вес ✓',290,46,74)
   if(f.learning)for(let j=0;j<8;j++){
    const h=19+11*Math.sin(angle+j*.8)
    rect(26+j*9,166-h,6,h,'#ceb3ff',2)
   }
   if(f.coordinated)badge('Склад '+(1+n%Math.min(99,s.world.stock.sites)),284,158,98)
   break
  }
  case 12:{
   for(let i=0;i<3;i++){
    const x=88+(i%2)*78,y=18+50*i
    rect(x,y,118,40,i%2?'#285686':'#23505d',13)
    for(let j=0;j<3;j++)circle(x+42+j*17,y+20+4*Math.sin(angle*2-j+i),4,white)
   }
   if(flow.diagnosed)target(147,38,128,45,traits[1][1])
   if(flow.running)badge(flow.robot?'Бот':'Психолог',69,103,88)
   if(flow.watched)scan(222,115,94,44,.5-.5*Math.cos(angle))
   if(flow.coordinated)badge('Линия '+(1+n%6),292,46,82)
   for(let j=0;j<22;j++){
    const h=3+Math.abs(Math.sin(j*.4+angle))*17
    line(225+j*4,137-h,225+j*4,137+h,ink,2)
   }
   break
  }
  case 13:{
   rect(40,8,280,162,'#0a1227',10)
   for(let i=0;i<3;i++)circle(57+i*12,21,3,['#ff8282','#ffe485','#6cffbe'][i])
   for(let j=0;j<8;j++){
    const y=39+j*16,x=58+(j%4)*9
    rect(x,y,29,6,'#bb96ff',2);rect(x+35,y,65+(j*41)%74,6,j===4?'#ff9587':'#4997ab',2)
   }
   if(flow.running)badge(flow.robot?'Автоправка':'Инженер',237,25,90)
   if(flow.watched)badge('Автотест',105,158,88)
   if(flow.coordinated)badge('Сборка '+(n+1),235,158,94)
   if(flow.robot&&p>.5)rect(93,103,120,6,traits[2][1],2)
   target(173,106,232,17);scan(58,97,228,17,.5-.5*Math.cos(angle))
   break
  }
  case 14:{
   if(flow.running)badge(flow.robot?'Авто':'Диспетчер',91,159,84)
   const hubs=[[36,125],[94,43],[166,116],[235,31],[325,99],[270,145]]
   for(let i=0;i<hubs.length;i++){
    const [x,y]=hubs[i],[a,b]=hubs[(i+1)%hubs.length]
    line(x,y,a,b,flow.coordinated?traits[3][1]:'#5494aa',3)
    if(flow.watched)target(x,y,36,36,traits[1][1])
    if(flow.learning)circle(x,y,18+4*Math.sin(angle+i),traits[0][1]+'55')
    const u=(p+i*.31)%1
    circle(x+(a-x)*u,y+(b-y)*u,4,white)
    light(x,y,36,ink+'99');rect(x-12,y-12,24,24,night,4)
    line(x-4,y+6,x-4,y-3,ink,3);line(x+3,y+6,x+3,y-7,ink,3)
   }
   break
  }
  case 15:{
   for(let j=0;j<9;j++)line(0,11+j*20,360,11+j*20,'#244964')
   for(let j=0;j<18;j++)line(j*20,0,j*20,184,'#244964')
   if(flow.planned)for(let i=0;i<48;i++)circle(180+94*Math.sin(i*Math.PI/24),89+32*Math.sin(i*Math.PI/12),2,'#9ee6fd')
   if(flow.coordinated)for(const offset of [-1,1]){
    const a=180+offset*126+19*Math.sin(angle),b=94+42*Math.cos(angle)
    for(const d of [-1,1])line(a-d*10,b-10,a+d*10,b+10,traits[3][1],3)
    circle(a,b,5,white)
   }
   if(flow.running)badge(flow.robot?'Автопилот':'Пилот',72,34,88)
   if(flow.watched)badge('Ветер '+(3+n%5)+' м/с',275,162,98)
   const x=180+94*Math.sin(angle),y=89+32*Math.sin(2*angle)
   for(const a of [-1,1])for(const b of [-1,1]){
    const u=x+a*29,v=y+b*22
    line(x,y,u,v,'#81b5cb',6);circle(u,v,15,'#477387')
    line(u-12*Math.cos(angle*7),v-12*Math.sin(angle*7),u+12*Math.cos(angle*7),v+12*Math.sin(angle*7),ink,4)
   }
   rect(x-13,y-22,26,44,'#d7f1ff',8);circle(x,y+9,7,night);target(x,y,105,88)
   break
  }

  case 0:{
   // Night skyline and moving reflections on wet asphalt.
   const sky=c.createLinearGradient(0,0,0,74)
   sky.addColorStop(0,'#101839');sky.addColorStop(.84,'#52427b');sky.addColorStop(1,'#ec926d')
   rect(left,0,span,74,sky)
   for(let j=Math.floor(left/13);j*13<right;j++){
    const y=26+Math.sin(j*8)*17
    rect(j*13,y,12,65-y,'#21294a')
   }
   for(let j=Math.floor(left/22);j*22<right;j++){
    const top=29+Math.sin(j*17)*20
    rect(j*22,top,20,60,'#13223e')
    for(let k=0;k<3;k++)rect(j*22+4+k*4,top+6+k*10,4,4,(j+k)%3?'#253556':'#bd906955')
   }
   for(let j=Math.floor(left/24);j*24<right;j++)light(j*24,45+Math.sin(j*23)*16,9,'#ffb85b99')
   rect(left,63,span,121,'#091326')
   for(let i=0;i<95;i++){
    const d=(i*.618+p)%1,x=180+(i%2?-1:1)*(100+(i*43)%400)*(1+d)
    rect(x,68+109*d*d,3+d*12,1+d,i%3?'#76baff55':'#ffba7a66')
   }
   for(const dir of [-1,1]){
    line(180+dir*125,63,180+dir*400,184,'#344764',3)
    for(let k=0;k<4;k++)light(180+dir*(183+k*54),70+k*11,16,'#7abfff88')
   }
   for(const x of [25,330]){light(x,94,39,'#afccff88');circle(x,94,6,white)}
   c.save()
   // Approach from the vanishing point, read the plate, then pass below the camera.
   const read=ease(.32,.65),depart=Math.max(0,(p-.74)/.24)**2
   const approach=.07+.93*ease(.015,.38)+1.35*depart
   c.globalAlpha=ease(.015,.12)
   c.translate(180+depart*64,65+depart*195);c.scale(approach,approach);c.translate(-180,-65)
   for(const x of [75,257])rect(x,117,28,45,'#040a19',8)
   const steel=c.createLinearGradient(0,73,0,148)
   steel.addColorStop(0,'#99cef0');steel.addColorStop(.15,['#446590','#a74e52','#477e7c','#82899c'][n%4]);steel.addColorStop(.8,'#233353');steel.addColorStop(1,'#0c1631')
   rect(64,73,232,75,steel,16);rect(98,40,163,50,'#4a6990',21);rect(106,46,147,36,'#122642',14)
   line(120,72,153,48,'#6094be66',6);line(148,72,181,48,'#6094be55',3)
   line(86,82,274,82,'#d3faff88',2)
   rect(102,91,156,43,'#0b182f',9)
   for(let j=0;j<5;j++)line(109,96+j*7,250,96+j*7,'#466181')
   for(const x of [88,272]){
    rect(x-17,91,34,16,white,5)
    light(x,99,80-45*read,'#fff7c9');light(x,99,46-26*read,white)
    for(let j=0;j<6;j++)rect(x-13-j*2,151+j*5,26+j*4,2,'#ffecb84a')
   }
   rect(108,107,144,32,white,4)
   label(sampleText(0,n).split('').map((ch,j)=>j<read*sampleText(0,n).length?ch:'·').join(''),180,131,22,night)
   c.globalAlpha*=ease(.25,.32)*(1-ease(.69,.76))
   target(180,123,156,42);scan(108,107,144,32,read)
   c.restore()
   break
  }
  case 1:{
   target(93,91,116,137)
   circle(93,155,43,'#284b74');rect(82,97,22,36,'#c18872',7)
   circle(93,68,37,'#141b31');rect(61,46,64,70,'#e1ab89',28)
   rect(58,34,68,23,'#18223c',12)
   for(const x of [80,106]){circle(x,73,3,night);line(x-6,65,x+5,64,'#704e49',2)}
   line(93,78,90,91,'#ae715d',2);line(85,100,101,100,'#8b4549',2)
   for(const [x,y] of [[80,73],[106,73],[93,90],[85,100],[101,100]]){
    line(93,90,x,y,ink+'aa');circle(x,y,2,white)
   }
   const sweep=.5-.5*Math.cos(angle)
   line(38,28+126*sweep,148,28+126*sweep,ink,2)
   for(let j=0;j<38;j++){
    const h=4+32*Math.abs(Math.sin(j*.32+angle*2)*Math.cos(j*2+angle*3))
    line(185+4*j,86-h,185+4*j,86+h,j/38<sweep?ink:'#47618b',2)
   }
   badge('Голос',260,149,80)
   break
  }
  case 2:{
   c.save()
   c.translate(0,184*(1-ease(0,.17)-ease(.85,1)))
   const total=921+n*193%3000,values=[320,185,total-505]
   rect(27,14,161,160,'#fff4db',4)
   label('КАССОВЫЙ ЧЕК',107,36,13,night)
   line(41,45,175,45,'#ac9c83')
   const row=Math.min(3,Math.floor(ease(.16,.8)*4))
   for(let i=0;i<3;i++){
    const y=64+i*24
    if(row===i)rect(33,y-15,149,21,'#ffcc69',3)
    label(['Кофе','Сок','Покупки'][i],70,y,12,night)
    label(values[i]+(i===2?',50':',00'),147,y,12,night)
   }
   line(41,123,175,123,'#ac9c83')
   label(sampleText(2,n),107,151,18,night)
   target(108,[61,85,109,146][row],156,24,'#e48c19')
   label('СУММА',270,59,12,ink)
   badge(row===3?sampleText(2,n):'₽ '+values.slice(0,row+1).reduce((a,b)=>a+b,0),270,97,126)
   for(let i=0;i<3;i++)rect(226+i*32,124,25,4,i<=row?ink:'#566177',2)
   c.restore()
   break
  }
  case 3:{
   for(let i=Math.floor(left/16);i*16<right;i++){
    const y=12+Math.sin(i*5)*14
    rect(i*16,y,15,90,'#182d4b')
    for(let j=0;j<4;j++)rect(i*16+4,y+8+j*11,5,4,(j+i)%3?'#34516c':'#ffcf8299')
   }
   rect(left,93,span,91,'#101d31')
   for(let i=0;i<9;i++){
    const x=90+i*22
    pathStripe(x)
   }
   function pathStripe(x){
    c.fillStyle='#53718a';c.beginPath();c.moveTo(x,105);c.lineTo(x+12,105)
    c.lineTo(x+12+(x-180)*.6,181);c.lineTo(x+(x-180)*.6,181);c.fill()
   }
   const x=-56+472*p,y=97+29*p,stride=Math.sin(8*angle)*10
   c.save()
   c.globalAlpha=envelope
   light(x,y-18,75,'#8cd6fd66')
   circle(x,y-40,8,white)
   line(x,y-29,x,y-8,white,9)
   for(const sign of [-1,1]){
    line(x,y-8,x+sign*stride,y+15,white,5)
    line(x,y-26,x-sign*stride,y-12,white,4)
   }
   target(x,y-15,50,79)
   badge('Пешеход',x,y-72,91)
   c.restore()
   break
  }
  case 4:{
   c.save();c.globalAlpha=envelope
   const words=[['Набрать','высоту'],['Снизить','скорость'],['Выпустить','шасси']][n%3]
   for(let i=0;i<67;i++){
    const h=4+Math.abs(Math.sin(i*4+n)*Math.cos(i*.08+p*3))*29
    line(15+i*5,55-h,15+i*5,55+h,i/67<p?ink:'#445678',3)
   }
   scan(13,16,334,78)
   for(let i=0;i<2;i++){
    const x=98+i*164
    rect(x-76,107,152,58,'#1d2d49',10)
    label(i?'Объект':'Действие',x,126,16,ink)
    label(p>.22+.42*i?words[i]:'···',x,151,20)
    if(i===Number(p>.55))target(x,136,151,57)
   }
   c.restore()
   break
  }
  case 5:{
   rect(left,138,span,40,'#283953')
   for(let i=Math.floor(left/30)-1;i*30<right+15;i++)circle(i*30+30*((p*15)%1),158,11,'#61738d')
   // Constant belt speed; packages enter and leave the visible scanner.
   const x=-45+450*p
   c.save();c.globalAlpha=envelope
   rect(x-63,29,126,109,'#ac6938',5);rect(x-62,30,124,95,'#e6ab6c',5)
   rect(x-10,30,20,95,'#f3cb88')
   rect(x-47,51,94,60,white,3)
   for(let i=0;i<27;i++)rect(x-40+i*3,60,1+(i+n)%3,26,night)
   label(String(101100+n%900),x,102,12,night)
   target(x,81,105,73)
   rect(x-42,55+50*p,84,2,'#ed534a')
   light(x,55+50*p,31,'#ff614764')
   if(p>.58)badge('Маршрут '+(1+n%8),x,21,108)
   c.restore()
   break
  }
  case 6:{
   const period=52+n%4*9
   for(let j=0;j<7;j++)line(left,29+j*18,right,29+j*18,'#223959')
   c.save();c.globalAlpha=envelope
   for(let i=0;i<330;i+=3){
    const beat=Math.exp(-Math.pow((i%period-15)/6,2))
    const h=3+Math.abs(Math.sin(i*3+n))*(9+beat*44)
    line(15+i,83-h,15+i,83+h,i<330*p?beat>.5?'#ff775e':ink:'#50607c',2)
    if(i%period<3&&i<330*p-15)target(i+30,83,22,109,'#ff775e')
   }
   scan(15,24,330,118)
   badge(p>.6?'Стук подшипника':'Шум двигателя',180,163,174)
   c.restore()
   break
  }
  case 7:{
   const x=94+n*71%161
   for(let i=0;i<span*.7;i++){
    const u=left+i*73%span,v=i*i*13%173
    circle(u,v,5+i%8,['#152d49','#165051','#24726b'][i%3])
   }
   c.save();c.globalAlpha=envelope
   for(let i=0;i<9;i++){
    const t=(i+p)/9
    circle(x+82*t,106-72*t,7+17*t,'#c3d8ef40')
   }
   light(x,109,52,'#ff431bee')
   for(let i=-2;i<=2;i++)circle(x+i*5,109+Math.sin(i+p*8)*5,6,'#ffd66c')
   scan(0,0,360,184)
   if(p*360>x){target(x,109,58,50);badge('Очаг пожара',x,157)}
   c.restore()
   break
  }
  case 8:{
   for(let r=20;r<span/2+90;r+=30){
    c.beginPath();c.arc(180,92,r,0,Math.PI*2);c.strokeStyle='#285471';c.lineWidth=1;c.stroke()
   }
   line(left,92,right,92,'#285471');line(180,0,180,184,'#285471')
   for(let i=0;i<32;i++){
    const a=angle-i*.014
    line(180,92,180+210*Math.cos(a),92+210*Math.sin(a),'#7efcd811',3)
   }
   c.save();c.globalAlpha=envelope
   const x=70+p*130,y=106-40*p+n%3*9
   for(let i=0;i<34;i++)circle(x+Math.cos(i*7)*i,y+Math.sin(i*3)*i*.65,10+p*7,i<6?'#f95047':i<16?'#ffd04faa':'#48d57988')
   for(let i=0;i<7;i++)circle(x+21+i*14,y-5-i*4,2,white)
   target(x+122,y-34,25,25)
   badge('Гроза через '+(25+n%6*5)+' мин',241,163,188)
   c.restore()
   break
  }
  case 9:{
   for(let i=0;i<span*.27;i++)circle(left+i*97%span,i*i*31%184,i%3*.46,'#d4deff99')
   const r=8+n%4
   light(180,63,93,'#ffab46ee');circle(180,63,42,'#ffcb79');light(170,57,45,'#fffbdc')
   c.save();c.globalAlpha=envelope
   const x=180+244*(p-.5)
   circle(x,63,r,'#1b2239')
   for(let i=0;i<160;i++){
    const h=131+Math.min(1,Math.max(0,(42+r-Math.abs(i-80)*244/160)/(2*r)))*r*3
    circle(20+i*2,h+Math.sin(i*13)*1.3,1.5,i<160*p?ink:'#465576')
   }
   line(20+320*p,119,20+320*p,173,white)
   if(p>.69)badge('Транзит',292,25,92)
   c.restore()
   break
  }
 }
 // Feather the scenery into the solid background without dimming the subject.
 const end=span/2
 const start=Math.min(174,end-20)
 for(const dir of [-1,1]){
  const a=180+dir*start,b=180+dir*end
  const fade=c.createLinearGradient(a,0,b,0)
  fade.addColorStop(0,night+'00');fade.addColorStop(.7,night+'85');fade.addColorStop(1,night+'cd')
  rect(dir<0?left-1:a,0,span/2-start+1,184,fade)
 }
 // Break up the bottom into small, staggered fragments of the scene.
 c.save()
 c.globalCompositeOperation='destination-out'
 for(let j=0;j<span/6;j++){
  const t=(j*.618+p)%1
  const depth=(9+24*t)*Math.min(1,.32+Math.abs(left+6*j-180)/135)
  rect(left+6*j,184-depth,6,depth,'#000a')
  rect(left+6*j,173-depth,5,5,'#0006')
 }
 c.restore()
}

let routes=[],signalTime=0
function cacheSignals(){
 // Sample the actual routed wires only when the graph or layout changes.
 routes=[]
 for(const path of $('lines').querySelectorAll('[data-link]')){
  const edge=path.dataset.link
  if(!flow?.active.has(+edge[0]))continue
  const length=path.getTotalLength()
  const points=Array.from({length:81},(_,j)=>path.getPointAtLength(length*j/80))
  routes.push({points,length,color:path.getAttribute('stroke'),edge})
 }
 if(flow)drawSignals(0)
}
function drawSignals(dt){
 const c=$('signals').getContext('2d')
 c.setTransform(2,0,0,2,0,0)
 c.clearRect(0,0,W,H)
 const power=Math.min(1,Math.sqrt(flow.speed/230))
 signalTime+=dt*(.65+power)*Math.pow(scale,.25)
 const mid=W/2,t=signalTime,reach=Math.min(W*.5,band*2.45)
 c.globalCompositeOperation='lighter'
 c.save()
 c.translate(mid,band);c.scale(reach,band*.31)
 const glow=c.createRadialGradient(0,0,0,0,0,1)
 glow.addColorStop(0,'#27dfff80');glow.addColorStop(.35,'#1477ff36');glow.addColorStop(1,'#003bff00')
 c.fillStyle=glow;c.fillRect(-1,-1,2,2)
 c.restore()
 // Loose hologram pixels coalesce at the same port the user drags from.
 const feeding=routes.some(r=>r.edge[0]==='0')
 for(let i=0;i<(feeding?100+100*power:58);i++){
  const u=(t*(.47+.11*(i%4))+i*.618)%1
  const spread=(i*.754877%1-.5)*2
  const x=mid+spread*reach*(feeding?1-u*u:1-.18*u)
  const y=band+Math.sin(Math.PI*u)*(6+Math.sin(i*37)*8)-band*.21*(1-u)+Math.cos(i*9)*3
  const size=.7+(i%5)*.42
  c.globalAlpha=Math.sin(Math.PI*u)*(.88-.4*Math.abs(spread))
  c.fillStyle=i%4?'#62eaff':inks[s.index]
  c.fillRect(x,y,size,size)
 }
 for(const {points,length,color,edge} of routes){
  const count=Math.max(2,Math.ceil(length*(.015+power*.035)))
  for(let i=0;i<count;i++){
   const u=(t*110/length+i/count+Number(edge)*.17)%1
   for(let j=0;j<7;j++){
    const a=(u-j*2.3/length)*80
    if(a<0)break
    const k=Math.floor(a),b=points[k],d=points[k+1]
    const x=b.x+(d.x-b.x)*(a-k),y=b.y+(d.y-b.y)*(a-k)
    c.globalAlpha=(1-j/7)*.88
    c.fillStyle=j?color:'#dcffff'
    const r=j?1.25:2
    c.fillRect(x-r,y-r,r*2,r*2)
    if(!j){
     c.globalAlpha=.16;c.fillStyle=color
     c.beginPath();c.arc(x,y,5,0,Math.PI*2);c.fill()
    }
   }
  }
 }
 c.globalAlpha=1
}
