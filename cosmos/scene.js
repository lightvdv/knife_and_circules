const hues=['#75eaff','#b795ff','#ffb4da','#ffb36d','#fff099','#67ffcb']
let W,H,R,points=[],dust=[],ctx,burst=-10
const orbit=(i,r=1)=>[W*.5+R*.87*r*Math.sin(i*Math.PI/3),H*.51-R*r*Math.cos(i*Math.PI/3)]
function layout(){
 const box=$('space')
 W=box.clientWidth;H=box.clientHeight;R=Math.min(W*.435,H*.355)
 const scale=Math.min(2,devicePixelRatio)
 for(const id of ['sky','lines']){
  const el=$(id);el.width=W*scale;el.height=H*scale
  ctx=el.getContext('2d');ctx.scale(scale,scale)
 }
 points=nodes[0].map((_,i)=>orbit(i))
 points.forEach(([x,y],i)=>Object.assign($('n'+i).style,{left:x+'px',top:y+'px'}))
 galaxy($('sky').getContext('2d'),scale)
}
// Layered value noise creates a stationary band of interstellar dust.
function galaxy(c,scale){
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
  const a=Math.exp(-d*d*14)*(.58+f)**2
  const b=Math.exp(-Math.abs(d)*10)*(.5+rand()*.45)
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
function thread(a,b,color,t,active){
 const [x,y]=a,[u,v]=b
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v)
 ctx.strokeStyle=color+(active?'dd':'61')
 ctx.lineWidth=active?1.7:.95
 if(!active)ctx.setLineDash([3,6])
 ctx.stroke();ctx.setLineDash([])
 if(active){
  const f=t%1,X=x+(u-x)*f,Y=y+(v-y)*f
  halo(X,Y,12,color);dot(X,Y,2,'white')
 }
}
function paint(t){
 const X=W*.5,Y=H*.51
 ctx.clearRect(0,0,W,H)
 ctx.globalCompositeOperation='lighter'
 for(let [x,y,z] of dust){
  ctx.globalAlpha=.5+.45*Math.sin(t+z*5)
  dot(x,y,1,'#b9dcff')
  if(z<1){ctx.fillStyle='#a2caff';ctx.fillRect(x-3,y,6,.6);ctx.fillRect(x,y-4,.6,8)}
 }
 ctx.globalAlpha=1
 ctx.beginPath();ctx.ellipse(X,Y,R*.87,R,0,0,Math.PI*2);ctx.strokeStyle='#b7c1ff35';ctx.lineWidth=1;ctx.stroke()
 points.forEach((p,i)=>{
  let on=s.edges.includes(i),near=s.edges.includes((i+5)%6)
  thread([X,Y],p,hues[i],t*.35+i*.21,on||near||first===i)
  thread(p,points[(i+1)%6],hues[i],t*.48+i*.3,on||edge===i)
  if(on||near)halo(...p,52,hues[i]+'55')
 })
 // Completed connections survive as nested constellations.
 for(const [stage,i] of s.history){
  if(stage===s.stage)continue
  const r=.54+stage*.15
  const a=orbit(i+.5,r),b=orbit(i+1.5,r)
  thread(a,b,hues[i],t*.22+i/6,true)
  for(const p of [a,b]){
   halo(...p,8,hues[i]);dot(...p,2,'#fff')
  }
 }
 const color=['#8261ff','#2abfff','#ff7654'][s.stage],size=R*.185+1.6*Math.sin(t*2)+s.edges.length
 halo(X,Y,size*3.1,color+'bb')
 for(let j=0;j<4+s.genes.length;j++){
  ctx.beginPath();ctx.ellipse(X,Y,size*(1.7+.18*Math.cos(j+t)),size*(.53+.12*Math.sin(t+j)),t*.18+j*1.4,0,Math.PI*2)
  ctx.strokeStyle=['#dcacff99','#8bffff88','#ffffff66'][j%3];ctx.lineWidth=.85;ctx.stroke()
 }
 for(let j=0;j<95;j++){
  const a=j*2.4+t*(j%4+1)*.26,r=size*(1+(j%10)*.094)
  dot(X+r*Math.cos(a),Y+r*Math.sin(a),j%3===1?1.05:.52,'#c7adff')
 }
 ctx.globalCompositeOperation='source-over'
 let g=ctx.createRadialGradient(X-4,Y-5,0,X,Y,size)
 g.addColorStop(0,'white');g.addColorStop(.22,'#fff9ff');g.addColorStop(.64,color);g.addColorStop(.92,'#201741');g.addColorStop(1,'#fbefff')
 dot(X,Y,size,g)
 ctx.globalCompositeOperation='lighter'
 halo(X,Y,size*1.35,'#dda4ff97')
 for(let j=0;j<210;j++){
  const a=j*2.4+t*.7,r=size*Math.sqrt((j*73%211)/211)
  dot(X+r*Math.cos(a),Y+r*Math.sin(a),.7,'#ffefff98')
 }
 if(t-burst<1.3){
  ctx.globalAlpha=Math.max(0,1-(t-burst)/1.3)
  for(let j=0;j<70;j++){
   let r=(t-burst)*R*(.6+j%7*.12)
   dot(X+r*Math.cos(j*2.4),Y+r*Math.sin(j*2.4),2,hues[j%6])
  }
  ctx.globalAlpha=1
 }
 ctx.globalCompositeOperation='source-over'
}
