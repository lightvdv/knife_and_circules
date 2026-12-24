// The visible camera follows the same processing clock as its task.
function drawScene(canvas,index,job){
 const c=canvas.getContext('2d'),p=job.progress,ink=jobColors[index]
 const id=plate(job.done+index*37),white='#eaf7ff',night='#09172c'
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
 function car(x,y,color,k=1){
  c.save();c.translate(x,y);c.scale(k,k)
  rect(-31,-13,64,32,'#02081ca1',9)
  for(const u of [-19,18])for(const v of [-14,10])rect(u-5,v,11,5,'#030c1f',2)
  rect(-30,-13,60,26,color,7);rect(-28,-11,54,2,'#ffffff80',1)
  rect(-19,-11,35,22,'#10253e',5);rect(-12,-10,20,20,color,3)
  line(11,-8,13,5,'#aedfff85',2)
  for(const v of [-9,5]){
   rect(-30,v,3,5,'#ff606e',1);rect(26,v,4,5,'#fffce4',1)
   light(30,v+2,10,'#fffbe56a')
  }
  c.restore()
 }
 function highway(lanes,speed){
  rect(0,12,360,160,'#233957')
  for(let n=0;n<=lanes;n++){
   const y=16+152*n/lanes
   if(!n||n===lanes)line(0,y,360,y,'#84a5c6',2)
   else for(let j=-1;j<10;j++){
    const x=j*44-(p*speed)%44
    line(x,y,x+23,y,'#91a9bc99',2)
   }
  }
 }
 function scan(x,y,w,h){
  const u=x+w*p
  rect(x,y,w*p,h,ink+'22');line(u,y,u,y+h,ink,2);light(u,y+h/2,24,ink+'55')
 }
 function gate(x,y,f){
  rect(x-7,y-13,14,26,'#587797',3)
  c.save();c.translate(x,y);c.rotate(-Math.min(1,Math.max(0,f))*1.5)
  rect(-4,0,8,75,white,2)
  for(let j=6;j<70;j+=16)rect(-4,j,8,8,'#fa5c6c')
  c.restore()
  circle(x,y,6,f>0?'#69ffb4':'#ff796f')
 }
 rect(0,0,360,184,night)
 light(165,88,208,ink+'29')
 switch(index){
  case 1:{
   // Access list and lift barrier.
   highway(2,0)
   const x=40+110*Math.min(1,p*2)+240*Math.max(0,p-.65)*2.7
   car(x,55,ink,1.2);car(280,132,'#547ea5')
   gate(222,22,(p-.49)*7)
   rect(206,101,33,63,'#40536a',6);rect(211,107,23,42,night,4)
   for(let j=0;j<4;j++)line(215,115+j*9,229,115+j*9,'#669bc9',2)
   badge(id,103,130)
   target(103,127,122,32);scan(47,115,112,23)
   badge(p<.5?'Проверка':'Въезд',295,93,94)
   break
  }
  case 2:{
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
   label(id.split('').map((ch,j)=>j<=p*id.length?ch:'·').join(''),180,129,16,night)
   target(180,123,127,35);scan(122,110,116,26)
   break
  }
  case 3:{
   highway(3,352)
   car(400-p*490,42,'#7791bb',.85);car(245-p*220,143,'#a67098',.92)
   const x=49+210*p
   car(x,92,ink);target(x,92,76,42)
   c.setLineDash([5,5]);line(x+35,92,x+93,92,ink,2);c.setLineDash([])
   circle(x+93,92,4,ink);badge('+'+(1-p*.5).toFixed(1)+' с',x+67,64,60)
   badge((82+job.done%35)+' км/ч',x,133,79)
   break
  }
  case 4:{
   // Match the live plate to a changing list of records.
   rect(12,19,145,146,'#1d3451',10)
   car(84,65,'#ffa7b5',1.65)
   rect(25,110,119,27,white,5);label(id,84,129,16,night)
   target(84,123,130,38);scan(25,110,119,27)
   const active=Math.min(4,Math.floor(p*6))
   for(let j=0;j<5;j++){
    const y=28+j*32
    rect(182,y-12,163,26,j===active?ink+'45':'#09182d',6)
    circle(196,y+1,3,j===active?ink:'#557699')
    label(j===4?id:plate(73+j+job.done),265,y+6,14,j===active?white:'#8ba3bc')
   }
   line(150,123,174,123,ink,2);line(174,123,174,29+active*32,ink,2);line(174,29+active*32,191,29+active*32,ink,2)
   break
  }
  case 5:{
   highway(1,176)
   for(let i=0;i<9;i++){
    const x=i*48-(p*192)%48
    rect(x,4,26,5,'#c7eaff',2);light(x+12,8,34,'#8acfff66')
    rect(x,174,26,5,'#c7eaff',2)
   }
   const gap=154-129*Math.sin(p*Math.PI)
   const x=264-gap-60,alert=gap<61?'#ff7575':ink
   car(x,92,'#94cbff');car(264,92,'#ffb66a')
   line(x+30,92,234,92,alert,2)
   for(const u of [x+30,234])line(u,82,u,102,alert,2)
   badge(Math.round(gap/3)+' м',(x+264)/2, 54,66)
   badge(gap<61?'Риск столкновения':'Дистанция',180,143,155)
   break
  }
  case 6:{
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
  case 7:{
   highway(2,0)
   for(const x of [25,101,177])car(x+76*p,55,x===177?ink:'#6583a2')
   for(const x of [13,96,179])car(x+56*p,132,'#6583a2')
   gate(288,20,(p-.69)*6);gate(288,96,0)
   target(177+76*p,55,68,42)
   for(const x of [66,180,294]){
    rect(x-47,82,94,20,night,5)
    const j=(x-66)/114
    circle(x-35,92,3,p>(j+1)/4?'#64ffe1':'#7685a8')
    label(['Камера','База','Допуск'][j],x+5,96,11)
   }
   break
  }
 }
}
