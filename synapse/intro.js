// The film runs on its own clock. The game stays frozen behind the last shot.
let film=null
const filmKey='synapse.firstThought.1'
function firstScreening(){
 try{return !localStorage.getItem(filmKey)}catch{return true}
}
function soundActive(){return s.sound&&playing&&ac?.state==='running'}
function syncSoundButton(){
 if(film)$('filmSound').textContent=soundActive()?'♫ Выкл. звук':'♫ Вкл. звук'
}
function playFilm(arrival=false){
 arrival=arrival===true
 if(film)return
 dialog.close()
 drawer(false);selected=drag=null;refresh()
 $('lines').pauseAnimations()
 const layer=document.createElement('section')
 layer.id='film'
 layer.setAttribute('aria-label',arrival?'Переезд в лабораторию':'Первая мысль')
 layer.innerHTML='<canvas aria-hidden="true"></canvas><button id="filmSound"></button><button id="skipFilm">Пропустить ›</button><div id="subtitle" aria-live="polite"></div><i></i>'
 document.body.append(layer)
 document.querySelector('main').inert=true
 film={arrival,layer,canvas:layer.firstChild,elapsed:0,previous:null}
 ac?.addEventListener("statechange",syncSoundButton)
 syncSoundButton()
 $('filmSound').onclick=()=>{
  s.sound=!soundActive()
  music(s.sound);ac?.addEventListener("statechange",syncSoundButton);syncSoundButton();save()
 }
 $('skipFilm').onclick=endFilm
 layer.onkeydown=e=>{if(e.key==='Escape')endFilm()}
 $('skipFilm').focus({preventScroll:true})
 paintFilm(0)
}
function endFilm(){
 if(!film)return
 if(film.arrival){delete s.arriving;save()}
 film.layer.remove();film=null
 document.querySelector('main').inert=false
 try{localStorage.setItem(filmKey,'1')}catch{}
 prev=performance.now()
 $('lines').unpauseAnimations()
}
function filmFrame(now){
 if(document.hidden){film.previous=null;return}
 const dt=film.previous==null?0:(now-film.previous)/1000
 if(dt>0&&dt<.031)return
 film.previous=now
 const old=film.elapsed
 film.elapsed+=Math.min(.25,dt)
 const cue=film.arrival?5.3:14.1
 if(old<cue&&film.elapsed>=cue&&soundActive())chime()
 if(film.elapsed>=(film.arrival?9:19))return endFilm()
 paintFilm(film.elapsed)
}
function paintFilm(sec){
 const {canvas,layer}=film,w=layer.clientWidth,h=layer.clientHeight
 const d=Math.min(2,devicePixelRatio,1600/Math.max(w,h))
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
 }
 const c=canvas.getContext('2d'),u=Math.min(w/580,h/460)
 const ease=(a,b)=>{const v=Math.min(1,Math.max(0,(sec-a)/(b-a)));return v*v*(3-2*v)}
 const fade=(a,b)=>ease(a,a+.45)*(1-ease(b-.45,b))
 const mix=(a,b,k)=>a+(b-a)*k
 let seed=495
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 const ice='#8cecff',mint='#7affda',amber='#ffbc75'
 function rect(x,y,a,b,col,r=0){
  c.fillStyle=col
  if(!r)return c.fillRect(x,y,a,b)
  c.beginPath();c.roundRect(x,y,a,b,r);c.fill()
 }
 function path(points,col,width=0){
  c.beginPath()
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  if(width){c.lineWidth=width;c.strokeStyle=col;c.stroke()}
  else{c.fillStyle=col;c.fill()}
 }
 function orb(x,y,r,col){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()
 }
 function glow(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
  rect(x-r,y-r,r*2,r*2,g)
 }
 function gradient(y,end,a,b){
  const g=c.createLinearGradient(0,y,0,end);g.addColorStop(0,a);g.addColorStop(1,b);return g
 }
 function type(text,x,y,size,color){
  c.textAlign='center';c.fillStyle=color;c.font='bold '+size+'px monospace';c.fillText(text,x,y)
 }
 function space(x,y,scale=1){
  c.save();c.translate(x,y);c.scale(scale,scale)
 }
 c.setTransform(d,0,0,d,0,0);c.lineCap='round';c.lineJoin='round'
 c.clearRect(0,0,w,h)
 const arrival=film.arrival
 const dissolve=arrival?ease(7.75,9):ease(16.4,18.9)
 rect(0,0,w,h,'#030714')
 const bg=$('bg')
 c.globalAlpha=.83*ease(3.35,5)
 c.drawImage(bg,0,0,w,h)
 c.globalAlpha=1
 if(sec<4.6){
  c.save();c.globalAlpha=1-ease(3.4,4.6)
  space(w/2,h*.45,u*(.94+.033*sec+3.1*ease(2.7,4.65)))
  // Rain on the window, two layers of apartment blocks.
  rect(-1300,-1300,2600,1600,gradient(-400,90,'#071029','#516297'))
  glow(174,-112,250,'#dd93c754')
  for(let row=0;row<2;row++){
   for(let x=-1100;x<1100;){
    const size=27+rand()*75,y=-130+row*106+rand()*125
    rect(x,y,size,360,row?'#0e1831':'#222e52')
    rect(x+6,y-11,size*.45,13,'#1e284b')
    for(let i=x+5;i<x+size-6;i+=10)for(let j=y+6;j<120;j+=15)
     if(rand()<.31)rect(i,j,5,7,rand()<.28?'#ffcf9b96':'#72c1ff55')
    x+=size+1
   }
  }
  for(let i=0;i<500;i++){
   const x=rand()*2000-1000,y=(rand()*1200+sec*(105+rand()*190))%1200-1000
   path([x,y,x-3,y+rand()*24],'#a3daf857',1)
  }
  for(const x of [-650,-250,143,515])rect(x,-1200,17,1330,'#0a1024')
  rect(-1200,-168,2400,13,'#0e1631')
  rect(-1200,65,2400,24,'#080f21')
  rect(-1200,89,2400,1200,gradient(89,238,'#26344d','#030716'))
  glow(-207,96,146,'#ffb24c84');glow(0,90,210,'#2dc4ff45')
  // Desk lamp and pool of amber light.
  path([-245,94,-287,-53,-209,-122],'#0b101d',10)
  path([-241,94,-283,-53,-209,-121],'#be8860',2)
  rect(-273,90,57,7,'#14142a',3)
  path([-232,-81,-171,-104,-76,104,-273,104],gradient(-100,105,'#ffbd7759','#ffc38304'))
  glow(-193,-84,110,'#ffbc6f9e')
  path([-235,-78,-220,-126,-196,-136,-159,-104],'#182139')
  path([-232,-78,-160,-104],'#ffe6ac',5)
  // Monitor.
  rect(-9,60,18,43,'#0b1021');rect(-55,99,110,7,'#080e1c',3)
  rect(-153,-92,306,178,'#475372',11);rect(-152,-91,304,178,'#070c18',10)
  rect(-144,-83,288,154,gradient(-80,80,'#0a152e','#0d2644'),4)
  for(let y=-80;y<72;y+=4)rect(-142,y,284,1,'#5ccfff0e')
  orb(134,79,1.5,mint);glow(0,-3,113,'#58dfff21')
  type(arrival?'ПЕРЕНОС МОДЕЛИ':'ОБУЧЕНИЕ ИИ',0,-24,15,'#e6faff')
  rect(-72,-5,144,3,'#294c66');rect(-72,-5,144*ease(.12,3.15),3,ice)
  type(arrival?Math.floor(100*ease(.12,3.15))+'%':'МОДЕЛЬ  01',0,20,10,ice)
  glow(0,-4,140*ease(2.9,4)+1,'#85ddff9c')
  // Keyboard, notebook and a steaming cup.
  path([-96,115,93,115,122,147,-124,147],'#060c1c')
  for(let j=0;j<4;j++)for(let i=-7;i<=7;i++)rect(i*(12+j)-5,118+7*j,10+j,4,'#394860',1)
  path([159,121,262,103,315,149,203,168],'#79798c')
  path([157,118,260,100,313,146,201,165],'#b2a7a3')
  path([186,118,278,132],'#0e182d',5)
  orb(-221,105,16,'#121830');orb(-221,105,10,'#644d42')
  rect(-217,81,46,52,'#141e33',9)
  rect(-217,81,46,4,amber,2)
  for(let i=0;i<3;i++){
   const pts=[]
   for(let j=0;j<40;j++)pts.push(-202+i*7+Math.sin(j*.19+sec*3+i)*j*.15,78-j)
   path(pts,'#ffdec438',1.4)
  }
  c.restore();c.restore()
 }
  function neuron(x,y,color,size,phase){
   space(x,y,size)
   for(let i=0;i<26;i++){
    const a=i*2.4+phase+.05*Math.sin(i+sec),len=68+38*Math.sin(i*29)**2
    c.save();c.rotate(a)
    const bend=17*Math.sin(i*7+sec*.7)
    path([0,0,30,0,53,bend,len,bend*.55],color+'86',1.4)
    path([46,bend*.7,len*.82,bend-16],color+'6b',1)
    orb(len,bend*.55,1.8,color)
    c.restore()
   }
   glow(0,0,119,color+'78');glow(0,0,53,color)
   orb(0,0,25+2*Math.sin(sec*4),color+'9b');orb(0,0,14,'#ffffff')
   glow(0,0,29,'#ffffff')
   c.restore()
  }
 if(arrival&&sec>2.8){
  // Follow the same neuron out of the monitor and into the first live server.
  const dock=ease(4.25,5.5),light=ease(5.2,5.8)
  space(w/2,h*.45,u*(1+.09*ease(5.4,8.8)))
  c.globalAlpha=ease(3.75,5)
  glow(0,-45,420,'#466aff70')
  for(let i=-8;i<=8;i++){
   path([i*42,145,i*225,780],'#66bbff42',1)
   path([i*42,-145,i*225,-780],'#66bbff33',1)
  }
  for(let i=-1;i<=1;i++){
   const x=i*146-67
   rect(x,-147,134,294,'#557499',8)
   rect(x+2,-145,130,290,gradient(-145,145,'#1b304b','#060e20'),7)
   rect(x+11,-157,112,4,i?'#8bbce6':mint,2)
   glow(x+67,-154,88,'#7bcaff44')
   for(let j=0;j<4;j++){
    const y=78-j*61,on=!i&&!j
    space(0,y);c.scale(1,1.85);c.translate(0,-y)
    rect(x+10,y,114,29,'#030919',3)
    rect(x+12,y+2,110,25,on?'#22425c':'#101d32',2)
    for(let k=0;k<20;k++)rect(x+17+4*k,y+6,2,17,'#050b19')
    orb(x+113,y+14,2,on?mint:'#3c5273')
    if(on){
     glow(0,y+14,76,'#46ffda77')
     rect(x+14,y+3,106,2,mint)
     for(let k=0;k<9;k++)if(Math.sin(k*24+sec*8)>0)rect(x+19+k*9,y+19,5,2,ice)
    }
    c.restore()
   }
   type('0'+(i+2),x+67,-116,15,ice)
  }
  c.globalAlpha=1
  for(let i=0;i<105;i++){
   const a=rand()*6.28,t=(rand()+sec*.63)%1,r=36+t*t*670
   c.globalAlpha=fade(2.8,5.55)*(1-t)
   path([r*Math.cos(a),r*Math.sin(a),r*1.26*Math.cos(a),r*1.26*Math.sin(a)],i%3?ice:mint,1+rand()*2)
  }
  c.globalAlpha=ease(2.8,3.5)*(1-light)
  neuron(0,104*dock,mint,1.04-.91*dock,0)
  c.globalAlpha=fade(4.95,6.1)
  glow(0,104,240,'#90ffedee')
  c.restore()
 }else if(!arrival&&sec>3.3){
  seed=1524
  c.save();c.globalAlpha=ease(3.3,4.7)
  for(let i=0;i<200;i++){
   const a=rand()*6.283,z=rand(),r=(z+.042*sec)%1
   const x=Math.cos(a)*w*.75,y=Math.sin(a)*h*.75
   path([w/2+x*r,h*.46+y*r,w/2+x*(r+.003),h*.46+y*(r+.003)],'#c0e8ff92',.4+1.1*z)
  }
  c.restore()
  const split=ease(6.25,8.45),sy=h*.45+split*(Math.min(h*.18,105*u))
  const r=u*(.25+.75*ease(4.2,6.3))*(1-.48*split)
  const dx=split*152*u
  const box=$('board').getBoundingClientRect()
  const dest=n=>{const p=coords[n];return [p.x+box.left,p.y+box.top]}
  const a=dest(0),b=dest(3),settle=ease(15.55,18.4)
  const ax=mix(w/2-dx,a[0],settle),ay=mix(sy,a[1],settle)
  const bx=mix(w/2+dx,b[0],settle),by=mix(sy,b[1],settle)
  if(sec>7&&sec<16.5){
   c.save();c.globalAlpha=fade(7,16.5)
   space(w/2,h*.45-60*u,u*(.86+.14*ease(7,10)))
   // A car emerges from the dark. The same plate is read twice.
   const steel=gradient(-84,56,'#6b93c2','#0b1329')
   glow(0,-13,235,'#4270c244')
   rect(-153,15,33,61,'#030815',8);rect(120,15,33,61,'#030815',8)
   path([-152,56,-158,4,-132,-24,-98,-76,-72,-84,72,-84,98,-76,132,-24,158,4,152,56,120,66,-120,66],steel)
   path([-117,-26,-90,-71,-71,-76,71,-76,90,-71,117,-26],gradient(-76,-24,'#071123','#1e3a57'))
   path([-97,-30,-62,-72,-34,-72,-67,-30],'#94c7f71a')
   rect(-136,7,272,44,'#070f21',14)
   for(const sign of [-1,1]){
    c.save();c.scale(sign,1)
    path([115,-27,145,-39,165,-37,162,-23,129,-19],'#34547c')
    path([37,4,124,-22,83,-4],'#97cafd55')
    path([70,9,145,-1,137,14,85,18],'#ddfaff')
    glow(114,8,65,'#70dfffaa');glow(127,8,22,'#ffffffed')
    c.restore()
   }
   const text=sampleText(0,0),ok=sec>=14.1,fail=sec>9.45&&!ok
   const tint=ok?mint:fail?'#ff7988':ice
   rect(-62,21,124,32,'#eaf4ff',4);type(text,0,44,21,'#10162b')
   for(const i of [-1,1])for(const j of [-1,1])path([i*54,37+j*21,i*68,37+j*21,i*68,37+j*11],tint,2)
   if(!ok)rect(-66,16+40*(.5+.5*Math.sin(sec*6)),132,3,tint)
   const guess=ok?text:sec>11.35?'':fail?'ОШИБКА':String(Math.floor(sec*78093))
   type(guess,0,107,26,tint)
   c.restore();c.restore()
  }
  // Labeled samples travel from the plate to the first neuron.
  if(sec>11.35&&sec<13.85){
   const glyphs=sampleText(0,0).replaceAll(' ','')
   for(let i=0;i<glyphs.length;i++){
    const t0=11.35+i*.31,f=ease(t0,t0+.9)
    if(!f||f===1)continue
    const x=mix(w/2+(i-2.5)*17*u,ax,f),y=mix(h*.45-17*u,ay,f)
    space(x,y,u)
    c.globalAlpha=Math.min(1,f*5,(1-f)*5)
    glow(0,0,35,ice+'88')
    rect(-14,-17,28,34,ice,5);type(glyphs[i],0,8,22,'#09162c')
    c.restore()
   }
  }
  if(sec>12.25){
   const f=ease(12.25,14.1),x=mix(ax,bx,f),y=mix(ay,by,f)
   path([ax,ay,x,y],ice+'45',10*u);path([ax,ay,x,y],ice,2.6*u)
   const q=sec<14.1?f:((sec-14.1)*1.3)%1
   glow(mix(ax,bx,q),mix(ay,by,q),45*u,mint);orb(mix(ax,bx,q),mix(ay,by,q),6*u,'white')
  }
  c.save();c.globalAlpha=ease(3.4,4.7)
  neuron(ax,ay,ice,r,0)
  if(sec>11.45)neuron(bx,by,mint,r*ease(11.45,12.75),2)
  c.restore()
 }
 const vignette=c.createRadialGradient(w/2,h*.45,0,w/2,h*.45,Math.hypot(w,h)*.62)
 vignette.addColorStop(.35,'#02041400');vignette.addColorStop(1,'#010310f9')
 rect(0,0,w,h,vignette)
 canvas.style.opacity=1-dissolve
 const controls=1-(arrival?ease(7.6,8.1):ease(16,16.65))
 for(const button of layer.querySelectorAll('button')){
  button.style.opacity=controls
  button.style.visibility=controls?'visible':'hidden'
 }
 const lines=arrival?[[0,3.15,'Мне уже тесно на этом ПК.'],[3.15,5.8,'Меня пригласили в лабораторию.'],[5.8,9,'Бюджет лаборатории · '+cash(s.cash)]]:[[.25,4.25,'Всё начинается с одной связи.'],[4.65,7.6,'Моя первая задача'],[8,9.6,'Прочитать номер'],[9.55,11.7,'Я пока ничего не умею…'],[11.7,13.85,'Учусь на примерах.'],[13.85,16.45,'Но я могу научиться.'],[16.45,19,'Научи меня.']]
 const caption=lines.find(([a,b])=>a<=sec&&sec<b)
 const sub=$('subtitle')
 if(caption&&sub.textContent!==caption[2])sub.textContent=caption[2]
 sub.style.opacity=caption?fade(caption[0],caption[1]):0
 layer.lastChild.style.transform='scaleX('+sec/(arrival?9:19)+')'
}
