// Each camera draws one sample at the rate of its own network.
const inks=['#72ffda','#d4a1ff','#ffda88','#77eaff','#ffa587','#a2ef80']
function drawSample(canvas,index,p,n){
 const c=canvas.getContext('2d'),ink=inks[index],white='#eaf7ff',night='#09172c'
 c.setTransform(2,0,0,2,0,0)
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
  rect(x-w/2,y-14,w,23,night,6);label(text,x,y+2,12,ink)
 }
 function scan(x,y,w,h){
  const u=x+w*p
  rect(x,y,w*p,h,ink+'22');line(u,y,u,y+h,ink,2);light(u,y+h/2,24,ink+'55')
 }
 rect(0,0,360,184,night)
 light(165,88,208,ink+'29')
 switch(index){
  case 0:{
   // Low-light camera, finding a plate among headlight flares.
   for(let j=0;j<26;j++)rect(j*15,15+Math.sin(j*17)*13,12,50,'#13223e')
   for(let j=0;j<16;j++)light(j*24,45+Math.sin(j*23)*16,9,'#ffb85b99')
   rect(0,63,360,121,'#091326')
   for(const x of [25,330]){light(x,94,39,'#afccff88');circle(x,94,6,white)}
   rect(64,73,232,75,'#354d71',16);rect(98,40,163,50,'#4a6990',21);rect(106,46,147,36,'#122642',14)
   rect(102,91,156,43,'#0b182f',9)
   for(let j=0;j<5;j++)line(109,96+j*7,250,96+j*7,'#466181')
   for(const x of [88,272]){
    rect(x-17,91,34,16,white,5)
    light(x,99,88-57*p,'#fff7c9');light(x,99,52-32*p,white)
    for(let j=0;j<6;j++)rect(x-13-j*2,151+j*5,26+j*4,2,'#ffecb84a')
   }
   rect(124,111,112,25,white,4)
   label(sampleText(0,n).split('').map((ch,j)=>j<=p*sampleText(0,n).length?ch:'·').join(''),180,129,16,night)
   target(180,123,127,35);scan(122,110,116,26)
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
   for(let i=0;i<25;i++){
    const y=12+Math.sin(i*5)*14
    rect(i*16,y,15,90,'#182d4b')
    for(let j=0;j<4;j++)rect(i*16+4,y+8+j*11,5,4,(j+i)%3?'#34516c':'#ffcf8299')
   }
   rect(0,93,360,91,'#101d31')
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
    label(i?'Объект':'Действие',x,126,12,ink)
    label(p>.22+.42*i?words[i]:'···',x,151,17)
    if(i===Number(p>.55))target(x,136,151,57)
   }
   break
  }
  case 5:{
   const x=70+220*p
   rect(0,138,360,40,'#283953')
   for(let i=-1;i<14;i++)circle(i*30+30*p,158,11,'#61738d')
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
 }
}
