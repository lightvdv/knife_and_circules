const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
function scene(stage,t,level){
 let seed=44
 const rand=n=>(seed=seed*16807%2147483647,Math.floor(seed/2147483647*n))
 function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.floor(x),Math.floor(y),w,h)}
 function grad(x,y,w,h,...colors){let g=ctx.createLinearGradient(0,y,0,y+h);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));rect(x,y,w,h,g)}
 function glow(x,y,r,c){let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');rect(x-r,y-r,r*2,r*2,g)}
 function circle(x,y,r,c){for(let i=-r;i<=r;i++){let a=Math.floor(Math.sqrt(r*r-i*i));rect(x-a,y+i,a*2+1,1,c)}}
 function line(x,y,a,b,c,w=1){let n=Math.max(Math.abs(a-x),Math.abs(b-y));for(let i=0;i<=n;i++)rect(x+(a-x)*i/n,y+(b-y)*i/n,w,w,c)}
 const ink='#080b21',teal='#66ffea',lit='#e1fffa',purple='#9062d2'
 grad(0,0,360,184,'#10102e','#343577','#be6297','#271b55')
 for(let i=0;i<130;i++)rect(rand(360),rand(96),1,1,i%6===t%6?lit:'#ac97ed')
 if(stage===2){
  grad(0,0,360,184,ink,'#241c51','#52449f')
  glow(188,142,156,'#00ffff80')
  for(let i=0;i<260;i++)rect(rand(360),rand(184),1,1,i%4===t%4?lit:'#8b82cb')
  circle(180,173,129,'#4789ed');circle(180,173,127,teal);circle(180,173,124,'#18396d')
  for(let y=50;y<184;y+=2)for(let x=55;x<305;x+=2){
   let d=Math.hypot(x-180,y-173),u=x+t*.3
   if(d<122){
    let land=Math.sin(u*.09)+Math.sin(y*.13+u*.03)+.55*Math.cos(y*.27+u*.2)+rand(10)/20
    rect(x,y,2,2,land>.65?(rand(8)?'#267f98':'#78dfcf'):d>114?'#3667ae':'#152d60')
   }
  }
  for(let i=0;i<12;i++){
   let x=70+rand(210),y=80+rand(74),a=90+rand(175),b=80+rand(74)
   for(let k=0;k<=100;k++){
    let f=k/100,q=x+(a-x)*f,h=y+(b-y)*f-Math.sin(f*Math.PI)*54
    rect(q,h,1,1,'#7efce5aa')
    if((t*3+i*8)%100===k)circle(q,h,2,lit)
   }
   glow(x,y,12,teal);circle(x,y,2,lit)
  }
  glow(180,98,50,'#020b25');circle(180,98,23,ink)
 }else{
  circle(282,32,13,'#ffdaa9');circle(277,28,12,'#383172');glow(282,32,37,'#ffd6aa55')
  for(let i=0;i<29;i++)rect(rand(360),36+rand(45),rand(62),1+rand(3),'#ff8dc02b')
  for(let l=0;l<3;l++)for(let x=0;x<360;){
   let w=11+rand(23),y=48+rand(30)+l*15,c=['#564380','#302858','#171a41'][l]
   rect(x,y,w,120,c);rect(x+2,y-4,w/2|0,4,c)
   if(rand(3)===1){rect(x+4,y-17,1,15,c);rect(x+4,y-17,1,2,'#ff86b6')}
   for(let a=x+3;a<x+w-2;a+=5)for(let b=y+4;b<130;b+=6)if(!rand(3))rect(a,b,2,3,['#9181ed','#ffd0a1','#71beec'][rand(3)])
   x+=w+1
  }
  for(let x of [0,62,177,310,354]){rect(x,0,6,130,ink);rect(x+6,0,2,130,'#62427d')}
  rect(0,116,360,8,'#11142e');rect(0,116,360,2,'#935980')
  for(let i=0;i<86;i++){let x=rand(360),y=(rand(120)+t*(2+rand(4)))%119;rect(x,y,1,rand(7)+2,'#bbdfff40')}
  grad(0,124,360,60,'#694373','#312047',ink);rect(0,124,360,2,'#ee96ae')
  for(let i=0;i<60;i++)rect(rand(360),126+rand(43),2+rand(47),1,'#06093544')
  if(stage){
   for(let x of [0,53,255,308]){
    rect(x,0,52,145,ink);rect(x+2,0,2,144,'#3e6084')
    for(let y=3;y<139;y+=14){
     rect(x+5,y,44,12,'#203155');rect(x+7,y+2,39,8,ink)
     for(let j=0;j<9;j++)rect(x+9+j*4,y+4,2,4,(rand(16)+t)%7<2?teal:'#414780')
     rect(x+41,y+4,3,4,'#ff945e')
    }
   }
   for(let x of [109,237]){rect(x,0,12,128,ink);rect(x+3,0,5,120,teal);glow(x,60,49,'#38eefb99')}
  }else{
   // Ceramic pot and leaves
   for(let i=0;i<11;i++){
    let x=27+rand(45),y=61+rand(37)
    line(52,114,x,y,'#102442',2)
    for(let j=0;j<14;j++){let w=Math.ceil(4*Math.sin(j/4.6));rect(x+j*(52-x)/19-w,y+j,2*w+1,2,'#0f2941');rect(x+j*(52-x)/19-w,y+j,w,1,'#33888c')}
   }
   rect(39,109,25,23,ink);rect(37,107,29,6,'#273355');rect(41,114,19,16,'#24264f');rect(58,114,4,16,'#49477b')
   for(let i=0;i<3;i++){let x=4+rand(8);rect(x,125+i*7,51,7,ink);rect(x+2,126+i*7,44,4,['#b36b89','#8069ba','#364977'][i])}
   // PC case
   rect(252,66,46,71,ink);rect(255,69,39,63,'#292753');rect(258,71,28,59,'#0e1534')
   for(let y of [87,113]){
    circle(272,y,12,purple);circle(272,y,10,'#12183e')
    for(let j=0;j<6;j++)circle(272+Math.cos(j*1.047+t*.2)*6, y+Math.sin(j*1.047+t*.2)*6,3,'#50387e')
    circle(272,y,3,teal);glow(272,y,23,'#745aff77')
   }
   rect(289,76,2,3,teal)
  }
  glow(180,111,90,'#44f9fa66')
  rect(168,114,24,23,ink);rect(173,122,16,13,'#1b3953');rect(154,134,52,4,ink)
  rect(119,40,122,82,ink);rect(122,38,116,85,ink);rect(123,39,114,2,'#727599')
  rect(125,44,110,70,'#1d4761');grad(127,46,106,66,'#0d1e39','#10505e','#101931')
  for(let i=0;i<26;i++){let x=rand(2)?130:211,y=51+rand(56);rect(x,y,rand(17)+1,1,'#52e6e366')}
  for(let y=46;y<112;y+=3)rect(127,y,106,1,'#00051b33')
  rect(224,117,5,2,teal)
  line(134,141,124,154,ink,3);line(225,141,235,154,ink,3)
  for(let y=0;y<4;y++){rect(134-y*3,141+y*4,93+y*6,5,ink);for(let x=0;x<15+y;x++)rect(136-y*3+x*6,141+y*4,5,2,(x+y)%4?'#50608a':'#8a92bf')}
  if(!stage){
   // Coffee and a sleeping cat
   rect(86,121,19,19,ink);rect(88,122,15,16,'#bb6386');rect(89,122,4,15,'#ffbaa5');rect(88,121,15,3,'#593354')
   rect(104,124,6,9,ink);rect(104,126,4,5,'#936280')
   for(let j=0;j<14;j++)rect(96+Math.sin(j*.55+t*.4)*2,117-j,2,1,'#ffdabb80')
   circle(333,133,21,ink);circle(306,139,15,ink)
   for(let j=0;j<11;j++){rect(291,119+j,j+1,3,ink);rect(319-j,118+j,j+1,3,ink)}
   rect(296,138,6,1,'#c689ab');rect(310,138,6,1,'#c689ab');rect(304,140,3,2,'#ff9c99')
   line(294,129,291,119,'#b16790');line(322,115,336,112,'#b16790')
  }
 }
 // Animated pixel companion
 const y=(stage===2?98:79)+Math.round(2*Math.sin(t*.19))
 glow(180,y,39,'#37ffdf88')
 for(let i=0;i<7+level;i++){
  let x=151+rand(59),h=y+20-(rand(40)+t)%40
  rect(x,h,2,2,'#8ffffe99')
 }
 rect(165,y-9,30,20,teal);rect(168,y-12,24,26,teal);rect(162,y-5,36,12,teal)
 rect(168,y-8,24,16,ink);rect(166,y-5,28,10,ink)
 for(let x of [172,184])rect(x,y-3,4,t%45<2?2:7,lit)
 rect(179,y-17,2,6,teal);rect(178,y-19,4,4,lit)
 rect(170,y+14,5,3,teal);rect(185,y+14,5,3,teal)
}
