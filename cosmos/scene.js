let W,H,ctx,dust=[],particles=[],burst=-10
function layout(){
 const box=$('sky')
 W=box.clientWidth;H=box.clientHeight
 const scale=Math.min(2,devicePixelRatio)
 for(const id of ['dust','stars']){
  const el=$(id);el.width=W*scale;el.height=H*scale
  ctx=el.getContext('2d');ctx.scale(scale,scale)
 }
 galaxy($('dust').getContext('2d'))
 let seed=123
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 particles=Array.from({length:5400},(_,i)=>{
  const r=.03+rand()**1.2
  return [r,i%3*2.094+5*r+(rand()+rand()+rand()-1.5)*(.28+.45*r),rand()+rand()-1,rand(),rand()]
 })
}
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
function flare(x,y,z,c){
 halo(x,y,z*6,c+'75')
 ctx.fillStyle=c;ctx.fillRect(x-.45,y-z*4,.9,z*8);ctx.fillRect(x-z*3,y-.4,z*6,.8)
 dot(x,y,z,'#fff')
}
function paint(t){
 const x=W*.5,y=H*.5+2,size=Math.min(W*.47,H*.62)
 const level=Math.min(1,s.stars/80),b=t-burst
 ctx.clearRect(0,0,W,H);ctx.globalCompositeOperation='lighter'
 for(const [u,v,p] of dust){
  ctx.globalAlpha=.45+.44*Math.sin(t+p*5)
  dot(u,v,.95,'#bfdaff')
 }
 ctx.globalAlpha=1
 ctx.save();ctx.translate(x,y);ctx.rotate(-.32)
 ctx.save();ctx.scale(1,.53)
 halo(0,0,size*1.22,'#3937b495')
 halo(0,0,size*.7,'#9639d584')
 halo(0,0,size*.33,'#ffafbe60')
 ctx.restore()
 const colors=['#75dfff','#b18cff','#e9b9ff','#ffdbb9']
 const major=s.done.flatMap(id=>Array(growth[job(id)[2]]).fill(job(id)[1]))
 for(let i=0;i<1850+level*3500;i++){
  const [r,a,z,q,f]=particles[i]
  const angle=a+(t*.048+spin)/(r+.45)
  const u=size*r*Math.cos(angle),v=size*(r*.49*Math.sin(angle)+z*.08)
  const col=colors[Math.floor(f*4)]
  if(i<major.length){
   const color=hues[major[i]]
   const d=.22+.74*((i*.61803+.31)%1)
   const theta=i*2.094+5*d+(t*.048+spin)/(d+.45)+z*.48
   flare(size*d*Math.cos(theta),size*(d*.49*Math.sin(theta)+z*.055),(1.6+level*.45+q*.6)*(.90+.14*Math.sin(t*2+i)),color)
   continue
  }
  ctx.globalAlpha=(.21+q*.48)*(.78+level*.15)*Math.min(1,r*6)
  ctx.fillStyle=col
  const d=.5+q*q*1.4
  ctx.fillRect(u,v,d,d)
  if(i%7===0&&r>.16)halo(u,v,3+q*7,col+'19')
 }
 ctx.globalAlpha=1
 const radius=size*(.1+.035*level)
 if(s.boost>0){
  halo(0,0,radius*4.4,'#ffb464bc')
  for(let j=0;j<36;j++){
   const a=t*2.5+j*2.4,r=size*(.24+(j%8)*.078)
   flare(Math.cos(a)*r,Math.sin(a)*r*.49,1+Math.sin(t*5+j)*.6,'#ffebae')
  }
 }
 halo(0,0,radius*2.3,'#ff948d90')
 halo(0,0,radius*1.3,'#ffdfcccc')
 flare(0,0,3+level*2,'#fff4e0')
 if(s.running.length){
  for(const id of s.running){
   const f=s.work[id]/duration(id)
   const a=t*.75+id,r=size*(.83-f*.68)
   flare(r*Math.cos(a),r*.49*Math.sin(a),3.1,hues[job(id)[1]])
  }
 }
 if(b<2){
  ctx.globalAlpha=1-b/2
  for(let i=0;i<66;i++)dot(Math.sin(i)*b*size*.6,Math.cos(i)*b*size*.38,2,hues[i%4])
 }
 ctx.restore();ctx.globalCompositeOperation='source-over'
}
