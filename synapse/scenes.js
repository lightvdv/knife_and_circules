// Each camera draws one sample at the rate of its own network.
const inks=['#72ffda','#d4a1ff','#ffda88','#77eaff','#ffa587','#a2ef80','#ffd27a','#ff9871','#81d9ff','#d3b1ff']
function drawSample(canvas,index,p,n){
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
 function scan(x,y,w,h){
  const u=x+w*p
  rect(x,y,w*p,h,ink+'22');line(u,y,u,y+h,ink,2);light(u,y+h/2,24,ink+'55')
 }
 rect(left-1,0,span+2,184,night)
 light(165,88,208,ink+'29')
 // Thin signal traces carry the audio and document scenes into the margins.
 if([1,2,4,6].includes(index))for(const dir of [-1,1]){
  const y=[0,86,92,0,55,0,83][index]
  for(let j=0;j*6<span/2-176;j++){
   const x=180+dir*(178+j*6)
   const h=index===2?2:2+Math.abs(Math.sin(j*.43+p*7)*Math.cos(j*1.27))*19
   line(x,y-h,x,y+h,ink+'68',2)
  }
 }
 switch(index){
  case 0:{
   // Low-light camera, finding a plate among headlight flares.
   for(let j=Math.floor(left/22);j*22<right;j++){
    const top=14+Math.sin(j*17)*12
    rect(j*22,top,20,60,'#13223e')
    for(let k=0;k<3;k++)rect(j*22+4+k*4,top+6+k*10,4,4,(j+k)%3?'#253556':'#bd906955')
   }
   for(let j=Math.floor(left/24);j*24<right;j++)light(j*24,45+Math.sin(j*23)*16,9,'#ffb85b99')
   rect(left,63,span,121,'#091326')
   for(const dir of [-1,1]){
    line(180+dir*125,63,180+dir*400,184,'#344764',3)
    for(let k=0;k<4;k++)light(180+dir*(183+k*54),70+k*11,16,'#7abfff88')
   }
   for(const x of [25,330]){light(x,94,39,'#afccff88');circle(x,94,6,white)}
   rect(64,73,232,75,'#354d71',16);rect(98,40,163,50,'#4a6990',21);rect(106,46,147,36,'#122642',14)
   rect(102,91,156,43,'#0b182f',9)
   for(let j=0;j<5;j++)line(109,96+j*7,250,96+j*7,'#466181')
   for(const x of [88,272]){
    rect(x-17,91,34,16,white,5)
    light(x,99,88-57*p,'#fff7c9');light(x,99,52-32*p,white)
    for(let j=0;j<6;j++)rect(x-13-j*2,151+j*5,26+j*4,2,'#ffecb84a')
   }
   rect(108,107,144,32,white,4)
   label(sampleText(0,n).split('').map((ch,j)=>j<=p*sampleText(0,n).length?ch:'·').join(''),180,131,22,night)
   target(180,123,156,42);scan(108,107,144,32)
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
   line(38,28+126*p,148,28+126*p,ink,2)
   for(let j=0;j<38;j++){
    const h=4+32*Math.abs(Math.sin(j*.32+p*14)*Math.cos(j*2+p*19))
    line(185+4*j,86-h,185+4*j,86+h,j/38<p?ink:'#47618b',2)
   }
   badge('Голос',260,149,80)
   break
  }
  case 2:{
   const total=921+n*193%3000,values=[320,185,total-505]
   rect(27,14,161,160,'#fff4db',4)
   label('КАССОВЫЙ ЧЕК',107,36,13,night)
   line(41,45,175,45,'#ac9c83')
   const row=Math.min(3,Math.floor(p*4))
   for(let i=0;i<3;i++){
    const y=64+i*24
    if(row===i)rect(33,y-15,149,21,'#ffcc69',3)
    label(['Кофе','Сок','Покупки'][i],70,y,12,night)
    label(values[i]+(i===2?',50':',00'),147,y,12,night)
   }
   line(41,123,175,123,'#ac9c83')
   label(sampleText(2,n),107,151,18,night)
   target(108,55+Math.min(p*4,3)*26,156,24,'#e48c19')
   label('СУММА',270,59,12,ink)
   badge(row===3?sampleText(2,n):'₽ '+values.slice(0,row+1).reduce((a,b)=>a+b,0),270,97,126)
   for(let i=0;i<3;i++)rect(226+i*32,124,25,4,i<=row?ink:'#566177',2)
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
   const x=95+164*p,y=97+29*p,stride=Math.sin(6*Math.PI*p)*10
   light(x,y-18,75,'#8cd6fd66')
   circle(x,y-40,8,white)
   line(x,y-29,x,y-8,white,9)
   for(const sign of [-1,1]){
    line(x,y-8,x+sign*stride,y+15,white,5)
    line(x,y-26,x-sign*stride,y-12,white,4)
   }
   target(x,y-15,50,79)
   badge('Пешеход',x,y-72,91)
   break
  }
  case 4:{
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
   break
  }
  case 5:{
   const x=70+220*p
   rect(left,138,span,40,'#283953')
   for(let i=Math.floor(left/30)-1;i*30<right+15;i++)circle(i*30+30*p,158,11,'#61738d')
   rect(x-63,29,126,109,'#ac6938',5);rect(x-62,30,124,95,'#e6ab6c',5)
   rect(x-10,30,20,95,'#f3cb88')
   rect(x-47,51,94,60,white,3)
   for(let i=0;i<27;i++)rect(x-40+i*3,60,1+(i+n)%3,26,night)
   label(String(101100+n%900),x,102,12,night)
   target(x,81,105,73)
   rect(x-42,55+50*p,84,2,'#ed534a')
   light(x,55+50*p,31,'#ff614764')
   if(p>.58)badge('Маршрут '+(1+n%8),x,21,108)
   break
  }
  case 6:{
   const period=52+n%4*9
   for(let j=0;j<7;j++)line(left,29+j*18,right,29+j*18,'#223959')
   for(let i=0;i<330;i+=3){
    const beat=Math.exp(-Math.pow((i%period-15)/6,2))
    const h=3+Math.abs(Math.sin(i*3+n))*(9+beat*44)
    line(15+i,83-h,15+i,83+h,i<330*p?beat>.5?'#ff775e':ink:'#50607c',2)
    if(i%period<3&&i<330*p-15)target(i+30,83,22,109,'#ff775e')
   }
   scan(15,24,330,118)
   badge(p>.6?'Стук подшипника':'Шум двигателя',180,163,174)
   break
  }
  case 7:{
   const x=94+n*71%161
   for(let i=0;i<span*.7;i++){
    const u=left+i*73%span,v=i*i*13%173
    circle(u,v,5+i%8,['#152d49','#165051','#24726b'][i%3])
   }
   for(let i=0;i<9;i++){
    const t=(i+p)/9
    circle(x+82*t,106-72*t,7+17*t,'#c3d8ef40')
   }
   light(x,109,52,'#ff431bee')
   for(let i=-2;i<=2;i++)circle(x+i*5,109+Math.sin(i+p*8)*5,6,'#ffd66c')
   scan(0,0,360,184)
   if(p*360>x){target(x,109,58,50);badge('Очаг пожара',x,157)}
   break
  }
  case 8:{
   for(let r=20;r<span/2+90;r+=30){
    c.beginPath();c.arc(180,92,r,0,Math.PI*2);c.strokeStyle='#285471';c.lineWidth=1;c.stroke()
   }
   line(left,92,right,92,'#285471');line(180,0,180,184,'#285471')
   for(let i=0;i<32;i++){
    const a=6.28*p-i*.014
    line(180,92,180+210*Math.cos(a),92+210*Math.sin(a),'#7efcd811',3)
   }
   const x=70+p*130,y=106-40*p+n%3*9
   for(let i=0;i<34;i++)circle(x+Math.cos(i*7)*i,y+Math.sin(i*3)*i*.65,10+p*7,i<6?'#f95047':i<16?'#ffd04faa':'#48d57988')
   for(let i=0;i<7;i++)circle(x+21+i*14,y-5-i*4,2,white)
   target(x+122,y-34,25,25)
   badge('Гроза через '+(25+n%6*5)+' мин',241,163,188)
   break
  }
  case 9:{
   for(let i=0;i<span*.27;i++)circle(left+i*97%span,i*i*31%184,i%3*.46,'#d4deff99')
   const r=8+n%4
   light(180,63,93,'#ffab46ee');circle(180,63,42,'#ffcb79');light(170,57,45,'#fffbdc')
   const x=180+244*(p-.5)
   circle(x,63,r,'#1b2239')
   for(let i=0;i<160;i++){
    const h=131+Math.min(1,Math.max(0,(42+r-Math.abs(i-80)*244/160)/(2*r)))*r*3
    circle(20+i*2,h+Math.sin(i*13)*1.3,1.5,i<160*p?ink:'#465576')
   }
   line(20+320*p,119,20+320*p,173,white)
   if(p>.69)badge('Транзит',292,25,92)
   break
  }
 }
 // Feather the scenery into the solid background without dimming the subject.
 const end=Math.min(span/2,540)
 const start=Math.min(174,end-20)
 for(const dir of [-1,1]){
  const a=180+dir*start,b=180+dir*end
  const fade=c.createLinearGradient(a,0,b,0)
  fade.addColorStop(0,night+'00');fade.addColorStop(.68,night+'b8');fade.addColorStop(1,night)
  rect(dir<0?left-1:a,0,span/2-start+1,184,fade)
 }
}
