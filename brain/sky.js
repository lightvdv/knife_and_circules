// Layered value noise creates a stationary band of interstellar dust.
function galaxy(c){
 let seed=7331
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 let table=Float32Array.from({length:65536},rand)
 function noise(x,y){
  const ix=Math.floor(x),iy=Math.floor(y),k=(ix+iy*256)&65535
  x-=ix;y-=iy;x*=x*(3-2*x);y*=y*(3-2*y)
  return (table[k]*(1-x)+table[(k+1)&65535]*x)*(1-y)+(table[(k+256)&65535]*(1-x)+table[(k+257)&65535]*x)*y
 }
 const w=Math.floor(W),h=Math.floor(H),off=document.createElement('canvas')
 off.width=w;off.height=h
 const g=off.getContext('2d'),im=g.createImageData(w,h)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let u=x/w,v=y/h,f=0
  for(let k=1;k<=64;k*=2)f+=(noise(u*k*4+24,v*k*4+4)-.5)/k**.7
  const d=v+.65*u-.8+f*.36
  const a=.52*Math.exp(-d*d*14)*(.58+f)**2
  const b=.42*Math.exp(-Math.abs(d)*10)*(.5+rand()*.45)
  const j=(x+w*y)*4,grain=rand()*4
  im.data[j]=5+grain+a*(20+80*u)+b*33
  im.data[j+1]=8+grain+a*(50-35*u)+b*42
  im.data[j+2]=26+grain+a*104+b*86
  im.data[j+3]=255
 }
 g.putImageData(im,0,0);c.drawImage(off,0,0,W,H)
 for(let i=0;i<w*h/65;i++){
  c.fillStyle='rgba(220,229,255,'+rand()**2*.85+')'
  const z=rand()**4*1.15+.45;c.fillRect(rand()*w,rand()*h,z,z)
 }
 dust=Array.from({length:100},()=>[rand()*W,rand()*H,rand()*5])
 const shade=c.createLinearGradient(0,0,0,H)
 shade.addColorStop(0,'#090d22e0');shade.addColorStop(.18,'transparent');shade.addColorStop(.8,'transparent');shade.addColorStop(1,'#0c1028ee')
 c.fillStyle=shade;c.fillRect(0,0,W,H)
}
function halo(x,y,r,color){
 let g=ctx.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
}
function dot(x,y,r,color){
 ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()
}
let W,H,ctx,dust=[],base=1,t=0,zoom=1,pan={x:0,y:0},flash=[]
const field=document.getElementById('field'),net=document.getElementById('net')
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
const dist=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y)
let sideways=false,sx=1,sy=1
function project(p){
 const x=(p.x-180)*sx*zoom,y=(p.y-210)*sy*zoom
 return {x:W/2+(sideways?y:x)+pan.x,y:H/2+(sideways?x:y)+pan.y}
}
function world(p){
 const x=p.x-W/2-pan.x,y=p.y-H/2-pan.y
 return {x:180+(sideways?y:x)/(sx*zoom),y:210+(sideways?x:y)/(sy*zoom)}
}
const position=n=>drag?.mode==='move'&&n===drag.n?drag.p:project({x:n.x+2*Math.sin(n.id*4+t*.71),y:n.y+2*Math.cos(n.id*2+t*.55)})
function resize(){
 const previousWidth=W,previousOrientation=sideways
 W=field.clientWidth;H=field.clientHeight
 if(!W||!H)return
 sideways=streaming&&matchMedia('(orientation:landscape)').matches
 base=sideways?Math.min(W/420,H/360,Math.max(.4,(H-86)/252)):Math.min(W/360,H/420)
 sx=base
 sy=streaming?Math.min(base*1.65,(sideways?W:H)/420):base
 const dpr=Math.min(2,devicePixelRatio)
 for(const el of [document.getElementById('bg'),net]){
  el.width=W*dpr;el.height=H*dpr
  ctx=el.getContext('2d');ctx.scale(dpr,dpr)
 }
 galaxy(document.getElementById('bg').getContext('2d'))
 if(!streaming||previousWidth!==W||previousOrientation!==sideways)center()
}
function center(){zoom=1;pan={x:0,y:0}}
function panLimit(){
 const x=(sideways?195*sy:165*sx)*zoom,y=(sideways?165*sx:195*sy)*zoom
 pan.x=clamp(pan.x,-x,x);pan.y=clamp(pan.y,-y,y)
}
function focusAt(p,origin,z){
 zoom=clamp(z,.72,3.2)
 const projected=project(origin)
 pan.x+=p.x-projected.x;pan.y+=p.y-projected.y
 panLimit()
}
const art=[
 'M2 12Q12 -2 22 12Q12 26 2 12Z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 'M2 10v4m5-9v14m5-17v20m5-16v12m5-9v6',
 'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 'M12 2 3 7v10l9 5 9-5V7zM3 7l9 5 9-5M12 12v10',
 'M12 1Q13 11 23 12Q13 13 12 23Q11 13 1 12Q11 11 12 1Z',
 'M12 5v14M5 12h14',
 'M17 12a5 5 0 1 1-10 0a5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 'M3 5l7 7-7 7m9-14 7 7-7 7',
 'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5M9 10v1m6-1v1m-6 4q3 3 6 0',
 'M4 5h16M12 5v14M8 19h8M4 5v3M20 5v3',
 'M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0M6 6Q0 12 6 18M18 6Q24 12 18 18M3 3Q-5 12 3 21M21 3Q29 12 21 21'
]
if(location.hash!=='#experiments'){
 art[3]='M12 21v-7L4 6m0 6V6h6m2 8 8-8m-6 0h6v6'
 art[6]='M2 12Q12 -2 22 12Q12 26 2 12Z M12 2v6m0 8v6M2 12h5m10 0h5M14 12a2 2 0 1 1-4 0a2 2 0 1 1 4 0'
 art[7]='M3 18l6-7 4 4 8-10M14 5h7v7'
 art[8]='M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5M8 10v4m4-5v6m4-5v4'
}
const marks=art.map(p=>new Path2D(p))
function stroke(c,w=1){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()}
function line(p,q,c,w=1){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);stroke(c,w)}
function pop(n){const p=position(n);flash.push({...p,ts:t,c:colors[n.k]})}
// Pick a shallow arc that clears intervening cells. Both touch and paint use this polyline.
const curves=new WeakMap()
function trace(e){
 const a=position(node(e.a)),b=position(node(e.b)),dx=b.x-a.x,dy=b.y-a.y
 const size=base*zoom,d=Math.hypot(dx,dy)||1
 const cached=curves.get(e)
 let bend=cached?.bend||0
 if(!cached||cached.size!==size||cached.time+.5<t||cached.count!==s.nodes.length){
  let best=Infinity
  for(const offset of [0,26,-26,48,-48,72,-72,96,-96]){
   let cost=Math.abs(offset)*.08+(offset===bend?0:3)
   for(const n of s.nodes){
    if(n.id===e.a||n.id===e.b)continue
    const p=position(n),u=((p.x-a.x)*dx+(p.y-a.y)*dy)/(d*d)
    if(u<=0||u>=1)continue
    const side=((p.y-a.y)*dx-(p.x-a.x)*dy)/(d*size)
    const gap=Math.abs(side-offset*4*u*(1-u))
    cost+=Math.max(0,(n.k===4?48:37)-gap)
   }
   if(cost<best){best=cost;bend=offset}
   if(cost===0)break
  }
  curves.set(e,{size,time:t,count:s.nodes.length,bend})
 }
 const corner=project({x:14,y:14}),end=project({x:346,y:406})
 return Array.from({length:21},(_,i)=>{
  const f=i/20,h=bend*size*4*f*(1-f)/d
  const x=a.x+dx*f-dy*h,y=a.y+dy*f+dx*h
  if(drag?.mode==='move')return {x,y}
  return {x:clamp(x,corner.x,end.x),y:clamp(y,corner.y,end.y)}
 })
}
function pathLine(points,color,width){
 ctx.beginPath();ctx.moveTo(points[0].x,points[0].y)
 for(let i=1;i<points.length;i++)ctx.lineTo(points[i].x,points[i].y)
 stroke(color,width)
}
function wire(points,color,weight,active,slow=1){
 const p=points[0],q=points.at(-1)
 const g=ctx.createLinearGradient(p.x,p.y,q.x,q.y)
 g.addColorStop(0,color);g.addColorStop(1,active?'#aeffce':'#88afff')
 ctx.globalAlpha=active?.14:.06;pathLine(points,g,8+weight*4)
 ctx.globalAlpha=active?.92:.52;pathLine(points,g,1.3+weight*2.4)
 ctx.globalAlpha=1
 if(!active||(!s.run&&!s.free&&!s.stream))return
 for(let j=0;j<2;j++){
  const f=(t*.72/slow+j*.5)%1*(points.length-1),i=Math.floor(f)
  const a=points[i],b=points[i+1],x=a.x+(b.x-a.x)*(f-i),y=a.y+(b.y-a.y)*(f-i)
  halo(x,y,15,color);dot(x,y,2.6,'white')
 }
}
function statusRing(n,r,c,m){
 const portal=isInput(n),end=n.k===4
 const ratio=m?.ratio||0
 const jam=m?ratio>1:flow.crowded.includes(n)
 ctx.save()
 if((portal||end)&&ctx.globalAlpha===1){
  // Portals emit particles, the core pulls them in.
  for(let i=0;i<10;i++){
   const phase=(t*.6+i*.373)%1
   const a=i*2.4+t*.15,d=r+7+(end?1-phase:phase)*20
   ctx.globalAlpha=Math.sin(phase*Math.PI)
   dot(Math.cos(a)*d,Math.sin(a)*d,1.6,c)
  }
  ctx.globalAlpha=1
 }
 if(m){
  const start=-Math.PI/2
  ctx.beginPath();ctx.arc(0,0,r+5,0,Math.PI*2);stroke('#091126',5)
  ctx.beginPath();ctx.arc(0,0,r+5,0,Math.PI*2);stroke('#bac9fa55',2)
  if(ratio>0){
   ctx.beginPath();ctx.arc(0,0,r+5,start,start+Math.min(1,ratio)*2*Math.PI)
   stroke(jam?'#ff7867':ratio>.9?'#ffc577':c,jam?4:3)
  }
 }
 ctx.font='bold 10px system-ui';ctx.textAlign='center'
 if((portal||end||jam)&&ctx.globalAlpha===1&&!(s.stream&&drag?.mode==="wire")){
  const role=portal?'ВХОД':end?'ВЫХОД':''
  const load=m?loadPercent(m):(flow.counts.get(n.id)||0)+'/'+bandwidth(n)
  const text=jam?(role?role+' · ':'')+load:role
  const w=ctx.measureText(text).width+12
  const {x,y}=position(n)
  let left=clamp(x-w/2,2,W-w-2)-x
  let top=Math.max(-y+2,-r-29)
  // On short screens a badge above the node can obscure a neighbour's name.
  const scale=clamp(base*zoom,.74,2.4)
  const center=project(n)
  const clear=(dx,dy)=>s.nodes.every(other=>{
   if(other===n)return true
   const p=project(other),radius=(other.k===4?27:20)*scale+3
   const u=Math.abs(center.x+dx-p.x),v=center.y+dy-p.y
   return (u>w/2+radius+4||Math.abs(v)>radius+12)&&
     (u>w/2+34||Math.abs(v-radius-10)>17)
  })
  if(!clear(0,-(end?27:20)*scale-21)){
   outer: for(const dy of [0,14,-14,22])for(const side of [center.x<W/2?-1:1,center.x<W/2?1:-1]){
    const dx=side*((end?27:20)*scale+12+w/2)
    if(center.x+dx-w/2<3||center.x+dx+w/2>W-3||!clear(dx,dy))continue
    left=dx-w/2;top=dy-8;break outer
   }
  }
  ctx.beginPath();ctx.roundRect(left,top,w,16,6)
  ctx.fillStyle=jam?'#ff9785':'#091427';ctx.fill()
  stroke(jam?'#ffc9bd':c,1)
  ctx.fillStyle=jam?'#240d18':c;ctx.fillText(text,left+w/2,top+11.5)
 }
 ctx.restore()
}
// Flow is measured on each link. Keep phases across changes in speed and focus.
const streams=new WeakMap()
function signalWire(e,points,meter){
 const feeds=flow.links.get(e)
 const focus=focusedJob()
 const jobs=focus?[focusIndex]:feeds
 const rate=jobs.reduce((v,i)=>v+flow.jobs[i].rate,0)
 const jam=meter.ratio>1
 const density=Math.min(1,Math.sqrt(rate/165))
 const color=jam?'#ff795c':jobs.length===1?jobColors[jobs[0]]:'#67e9ff'
 const width=1.2+2*density+e.w
 const state=streams.get(e)||{time:t,phase:(e.a*.38+e.b*.71)%1}
 const speed=(.32+.99*density)/(jam?Math.min(3,meter.ratio*1.4):1)
 state.phase=(state.phase+Math.min(.15,t-state.time)*speed)%1
 state.time=t;streams.set(e,state)
 pathLine(points,color+'24',width+6)
 pathLine(points,color+'b3',width)
 const count=Math.min(16,Math.max(jobs.length,Math.ceil(rate**.55*.72)))
 for(let i=0;i<count;i++){
  const p=(state.phase+(i+.08*Math.sin(i*4))/count)%1
  const f=p*20,a=points[Math.floor(f)],b=points[Math.floor(f)+1]
  const dx=b.x-a.x,dy=b.y-a.y,dist=Math.hypot(dx,dy)||1
  const offset=(i%3-1)*density*3
  const x=a.x+dx*(f%1)-dy/dist*offset,y=a.y+dy*(f%1)+dx/dist*offset
  const tint=jam&&p>.53?'#ff835e':jobColors[jobs[i%jobs.length]]
  const r=1.8+.8*density
  const tail=points[Math.max(0,Math.floor(f)-1)]
  line({x,y},tail,tint+'ab',r)
  halo(x,y,r*4,tint+'cd');dot(x,y,r,tint);dot(x,y,r*.45,'white')
 }
 if(jam)queueDots(points,jobs)
}
function queueDots(points,jobs){
 const q=jobs.reduce((sum,i)=>sum+(s.jobs[i].queue||0),0)
 if(q<.08)return
 const count=Math.min(8,Math.ceil(q))
 for(let i=0;i<count;i++){
  const f=(.73-i*.043+.009*Math.cos(t*4+i))*(points.length-1)
  const k=Math.floor(f),a=points[k],b=points[k+1]
  const x=a.x+(b.x-a.x)*(f-k),y=a.y+(b.y-a.y)*(f-k)
  dot(x,y,3.3,'#541d32');dot(x,y,2.3,i%2?'#ffb186':'#ff7465')
 }
}
function areaColor(n){
 const load=flow.traffic.get(n.id).ratio
 return load>1?'#ff735f':load>.9?'#ffb34b':'#57ffc4'
}
function rankFrame(r,level){
 if(level<2)return
 const gold=level===3
 const light=gold?'#ffe083':'#d9f6ff',shade=gold?'#cc751d':'#698dbb'
 ctx.save()
 ctx.lineJoin='round'
 const metal=ctx.createLinearGradient(-r*.45,-r,r*.45,r)
 const stops=[light,'#fff',shade,light,shade]
 stops.forEach((color,i)=>metal.addColorStop(i/4,color))
 const rim=new Path2D()
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3
  rim.lineTo(Math.cos(a)*r,Math.sin(a)*r)
 }
 rim.closePath()
 ctx.strokeStyle='#09152e';ctx.lineWidth=5;ctx.stroke(rim)
 ctx.strokeStyle=metal;ctx.lineWidth=gold?3.2:2;ctx.stroke(rim)
 if(gold){
  ctx.save();ctx.scale(.81,.81);ctx.lineWidth=1.3;ctx.strokeStyle=light;ctx.stroke(rim);ctx.restore()
 }
 ctx.restore()
}
function rankStars(r,level){
 if(level<2)return
 const tint=level===3?'#ffd258':'#d5f4ff'
 const size=clamp(r*.26,4.4,7)
 ctx.save();ctx.translate(0,-r-3)
 const w=size*level*2.25
 ctx.beginPath();ctx.roundRect(-w/2,-size-1,w,2*size+2,size)
 ctx.fillStyle='#0a1025';ctx.fill();stroke(tint,1)
 for(let i=0;i<level;i++){
  const x=(i-(level-1)/2)*size*2.16
  halo(x,0,size*1.8,tint+'66')
  ctx.beginPath()
  for(let j=0;j<10;j++){
   const a=j*Math.PI/5-Math.PI/2,d=size*(j%2 ? .47 : 1)
   ctx.lineTo(x+Math.cos(a)*d,Math.sin(a)*d)
  }
  ctx.closePath();ctx.fillStyle=tint;ctx.fill()
 }
 ctx.restore()
}
function actionLabel(a,b){
 const from=a.k
 if(b.k===2)return ({0:'Запомнить кадр',1:'Сверить голос',8:'Сверить номер',3:'Запомнить выбор',6:'Запомнить детали',7:'Запомнить прогноз'})[from]
 if(b.k===3)return ({0:'Оценить кадр',1:'Оценить звук',2:'Решить по базе',7:'Оценить риск'})[from]||'Принять решение'
 if(b.k===8)return from===2?'Узнать образец':from===1?'Разобрать звук':'Прочитать номер'
 if(b.k===6)return from===1?'Выделить голос':'Найти детали'
 if(b.k===7)return 'Предсказать путь'
 return ''
}
function previewLabel(n,r,c){
 if(!s.stream||drag?.mode!=='wire'||n===drag.n||isInput(n))return false
 const old=edge(drag.n.id,n.id)
 if(old&&!old.sleep&&old.a===drag.n.id)return true
 const compact=sideways?H<340:W<310
 const text=compact?({2:drag.n.k===8?'Сверить':'Запомнить',3:'Решить',8:'Распознать',6:'Выделить',7:'Предсказать'})[n.k]:actionLabel(drag.n,n)
 if(!text)return false
 const {x,y}=position(n)
 const w=ctx.measureText(text).width+10
 const left=clamp(x-w/2,2,W-w-2)-x
 const top=clamp(sideways&&y<H*.4||y+r+27>=H?-r-26:r+6,2-y,H-y-21)
 ctx.beginPath();ctx.roundRect(left,top,w,19,6)
 ctx.fillStyle='#09132cf5';ctx.fill();stroke(c+'b0',1)
 ctx.fillStyle='white';ctx.fillText(text,left+w/2,top+13)
 return true
}
// Data sources are small displays. The three segments show channel load.
function sourceTile(n,r,c,m,chosen){
 const scale=r/20
 ctx.save()
 ctx.scale(scale,scale)
 halo(0,0,58,c+(chosen?'aa':'60'))
 ctx.beginPath();ctx.roundRect(-28,-19,56,38,7)
 ctx.fillStyle='#08142c';ctx.fill();stroke(chosen?'white':c,chosen?2.6:1.7)
 ctx.save();ctx.clip()
 const g=ctx.createLinearGradient(0,-18,0,18)
 g.addColorStop(0,c+'12');g.addColorStop(1,c+'44')
 ctx.fillStyle=g;ctx.fillRect(-28,-19,56,38)
 ctx.lineJoin='round';ctx.lineCap='round'
 if(n.k===0){
  dot(-13,-8,3.4,'#fff')
  ctx.beginPath();ctx.moveTo(-28,11);ctx.lineTo(-11,-2);ctx.lineTo(3,11);ctx.lineTo(-28,11)
  ctx.fillStyle=c+'88';ctx.fill()
  ctx.beginPath();ctx.moveTo(-15,12);ctx.lineTo(7,-10);ctx.lineTo(28,11)
  ctx.fillStyle=c+'aa';ctx.fill();stroke('#e1faff',1.7)
  ctx.beginPath();ctx.moveTo(1,-4);ctx.lineTo(7,-10);ctx.lineTo(13,-4);ctx.lineTo(8,-5);ctx.lineTo(6,-3)
  ctx.fillStyle='white';ctx.fill()
  const x=26*Math.sin(t*1.6)
  ctx.fillStyle=c+'32';ctx.fillRect(x-5,-18,5,30)
  ctx.fillStyle='#dcffffbc';ctx.fillRect(x,-18,1,30)
 }else{
  for(let i=-7;i<=7;i++){
   const h=1+(10-Math.abs(i))*(.56+.44*Math.sin(5*t+i*.92))
   ctx.beginPath();ctx.moveTo(i*3.2,-3-h);ctx.lineTo(i*3.2,-3+h)
   stroke(Math.abs(i)<4?'#fff':c,2)
  }
 }
 ctx.restore()
 ctx.fillStyle='#08142c';ctx.fillRect(-23,11,46,6)
 for(let i=0;i<3;i++){
  ctx.beginPath();ctx.roundRect(-20+i*14,13,12,3,1.5)
  ctx.fillStyle=i<Math.ceil(m.ratio*3)?c:'#42516c';ctx.fill()
 }
 ctx.font='600 '+clamp(12*scale,11,15)/scale+'px system-ui'
 ctx.textAlign='center';ctx.strokeStyle='#080b1dee';ctx.lineWidth=4
 const label=kinds[n.k],w=ctx.measureText(label).width/2,x=position(n).x/scale
 const offset=clamp(x,w+2,W/scale-w-2)-x
 ctx.strokeText(label,offset,35);ctx.fillStyle='#f8fbff';ctx.fillText(label,offset,35)
 if(m.ratio>1){
  ctx.font='bold 12px system-ui';ctx.fillStyle='#ffae97'
  ctx.strokeText(loadPercent(m),0,-24);ctx.fillText(loadPercent(m),0,-24)
 }
 ctx.restore()
}
function neuron(n,active,target){
 const m=flow.traffic?.get(n.id),jam=m?.ratio>1
 const pulse=jam?1+.045*Math.sin(t*8)+.025*Math.cos(t*13):1+.02*Math.sin(t*3+n.id)
 const {x,y}=position(n),c=focusedJob()?.ids.has(n.id)?areaColor(n):jam?'#ff735f':colors[n.k],sz=clamp(base*zoom,.74,2.4)
 const r=(n.k===4?27:n.k===5?15:20)*sz*pulse+(n.lv-1)*1.3
 const chosen=selected===n||target===n
 const el=document.getElementById('node'+n.id)
 if(el){el.style.left=x+'px';el.style.top=y+'px'}
 if(x< -100||x>W+100||y< -100||y>H+100)return
 ctx.save();ctx.translate(x,y)
 const dim=focusedJob()&&!active&&!chosen
 if(dim)ctx.globalAlpha=.32
 if(m&&isInput(n)){
  sourceTile(n,20*sz,c,m,chosen)
  ctx.restore();return
 }
 ctx.globalCompositeOperation='lighter'
 halo(0,0,r*3.4,c+(active?'82':'47'))
 // Fine branching dendrites around the cell membrane.
 if(!isInput(n)&&n.k!==4)for(let i=0;i<13;i++){
  const a=i*2.4+n.id+.06*Math.sin(i+t),l=r*(1.65+.55*Math.sin(i*9+n.id))
  ctx.save();ctx.rotate(a)
  ctx.beginPath();ctx.moveTo(r*.82,0);ctx.quadraticCurveTo(r*1.3,-r*.27,l,r*.12);stroke(c+'69',.8)
  ctx.beginPath();ctx.moveTo(l*.82,-r*.045);ctx.lineTo(l*.98,-r*.23);stroke(c+'55',.65)
  dot(l,r*.12,1+Math.sin(t+i)*.44,c+'ae')
  ctx.restore()
 }
 if(isInput(n)){
  for(let i=0;i<3;i++){const a=t*.8+i*2.094;ctx.beginPath();ctx.arc(0,0,r+10,a,a+1.35);stroke(c+'a0',1.6)}
 }
 if((active&&!m)||chosen){
  ctx.beginPath();ctx.arc(0,0,r+5+(t*12%12),0,Math.PI*2)
  ctx.globalAlpha=1-(t%1);stroke(c,1.4);ctx.globalAlpha=1
 }
 ctx.globalCompositeOperation='source-over'
 const g=ctx.createRadialGradient(-r*.2,-r*.25,0,0,0,r)
 g.addColorStop(0,'#101330');g.addColorStop(.62,'#171934');g.addColorStop(.88,c+'c0');g.addColorStop(1,c)
 dot(0,0,r,g)
 ctx.beginPath();ctx.arc(0,0,r,0,2*Math.PI);stroke(chosen?'white':c,chosen?3:1)
 if(chosen){ctx.beginPath();ctx.arc(0,0,r+6,0,Math.PI*2);stroke('#fff',1.5)}
 if(n.k===4){
  ctx.beginPath();ctx.ellipse(0,0,r*1.6,r*.45,-.4,0,2*Math.PI);stroke(c+'ac')
 }
 ctx.save();ctx.scale(r/(m?21:18),r/(m?21:18));ctx.translate(-12,-12);ctx.strokeStyle='#fff';ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=1.75;ctx.stroke(marks[n.k]);ctx.restore()
 if(m)rankFrame(r,n.lv)
 else for(let i=0;i<n.lv;i++)dot((i-(n.lv-1)/2)*6,-r-6,2,c)
 if(!m&&zoom>1.45){
  for(let i=0;i<12;i++){
   const a=t*.6+i*.524
   dot(Math.cos(a)*r*.78,Math.sin(a)*r*.78,1.8,'#fff')
  }
 }
 statusRing(n,r,c,m)
 if(m)rankStars(r,n.lv)
 ctx.font='600 '+clamp(12*sz,11,15)+'px system-ui';ctx.textAlign='center'
 ctx.lineWidth=4;ctx.strokeStyle='#080b1dee';ctx.lineJoin='round'
 if(previewLabel(n,r,c)){ctx.restore();return}
 if(flow.combined?.has(n.id)){
  ctx.save();ctx.rotate(t*.85)
  for(let i=0;i<2;i++){
   ctx.rotate(Math.PI)
   ctx.beginPath();ctx.arc(0,0,r+10,-.64,.64);stroke('#ffda86',1.6)
   halo(r+10,0,10,'#ffb940bd');dot(r+10,0,2.5,'#fff9be')
  }
  ctx.restore()
 }
 const compact=sideways&&W<365
 const label=(flow.combined?.has(n.id)?'✦ ':'')+kinds[n.k]+(n.lv>1&&!compact?' '+n.lv:'')
 if(dim)ctx.globalAlpha=.64
 const offset=clamp(x+(compact&&n.k===8?10:0),ctx.measureText(label).width/2+4,W-ctx.measureText(label).width/2-4)-x
 ctx.strokeText(label,offset,r+17);ctx.fillStyle='#f8fbff';ctx.fillText(label,offset,r+17)
 ctx.restore()
}
function draw(flow){
 ctx.clearRect(0,0,W,H)
 for(const [x,y,z] of dust){
  ctx.globalAlpha=.45+.4*Math.cos(t+z*4)
  dot((W+x+pan.x*.08)%W,(H+y+pan.y*.08)%H,1,'#d4eeff')
 }
 ctx.globalAlpha=1
 for(const e of [...s.edges].sort((a,b)=>Number(flow.live.has(a))-Number(flow.live.has(b)))){
  const points=trace(e)

  if(focusedJob()&&!focusedJob().used.has(e)){
   pathLine(points,'#879bd640',1.3)
   continue
  }
  const meter=flow.traffic?.get(e.b)
  if(flow.live.has(e)&&meter)signalWire(e,points,meter)
  else if(flow.live.has(e))wire(points,'#54ffcc',e.w,true)
  else if(s.stream&&!e.sleep)wire(points,'#81a6de',e.w,false)
  else if(e.trained&&!e.sleep)wire(points,'#438aff',e.w,false)
  else{
   ctx.setLineDash([4,6]);pathLine(points,'#b7c6f97a',1.3);ctx.setLineDash([])
  }
 }
 if(drag?.mode==='wire')wire([position(drag.n),drag.target?position(drag.target):drag.p],colors[drag.n.k],.3,true)
 if(drag?.mode==='line')pathLine(trace(drag.connection),'#e3fffa',3)
 for(const n of s.nodes){
  neuron(n,(focusedJob()?.ids||flow.active).has(n.id),drag?.target)
 }
 flash=flash.filter(f=>t-f.ts<.65)
 for(const f of flash){
  const v=(t-f.ts)/.65
  ctx.globalAlpha=1-v
  for(let i=0;i<16;i++)dot(f.x+Math.cos(i*2.4)*v*80,f.y+Math.sin(i*2.4)*v*80,2,f.c)
 }
 ctx.globalAlpha=1
}
