// Land mask from Natural Earth, public domain, ne_110m_land. One bit per degree.
const landMask='AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP//gAAD//4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB//////Hf///8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf/////////////AAAAAAAAAAAAAAAAAHAAAAAAAAAAAAAAAAAAAAAAAAAAAB/////////////wAAAAX/8AAP8AAAAAAfwAAAAAAAAAAAAAAAAAAAAAAAAAOB////g////////AAAAD//wAAAAAAAAAAH/gAAAAAAAAAAAAAAAAAAAAAAAeP3vv/7////////+AAAAB//AAAAAAAAAAAAf8AAAAAAAAAAAAAAAAAAAAAA8+AL4f/g////////+AAAAAfvgAAAAAAAAAAAF+AAAAAAAAAAAAAAAAAAAAAH/3R////gP////////AAAAAHAAAAAAAf4AAAHP//AAAA8AAAAAAAAAAAAAAACP/5///8AAAf/////+AAAAAAAAAAAAf+AAAH////gAAD//gAAAAAAAAAAAAAf4+AN//+AAAP/////+AAAAAAAAAAAAeAAAAP///4AAAA/nAAAAAAAAAAAAAAf/B8///3wAAH/////8AAAAAAAAAAAB4AEAP//////H4AfAAAAAAAAAAAAAAA//+5/9//4AAD/////wAAAAAAAAAAAHwAHt////////8Af/AAAAA4AABgAAAA///8f8///AAD/////wAAAAAAAiAAAHwA//////////8///gQAADwAA//+gAOYf//1+///+AB/////4AAAAAAH/wAAB8A/v/////////////8AIDAAD///+P/////v/j///AB////+AAAAAAAf//gAAA+/////////////////P+4Af//////////H/z4f/AAf///4AAAAAAD///4eB//////////////////////AH/////////////45/wA///8AAAAAAAP////e///////////////////////4f/////////////gD/+A///wAycAAAAf//////////////////////////////////////////7g/+4Af//AB/+AAAA/+f+f///////////////////////jwf/////////////9//oAf/wAA/8AAAD/8//////////////////////////APH////////////PcB/wAP/gAAfgAAAP/3/////////////////////////+ACP////////////A///gAD/AAAAAAAB//H//////////////////////////AAf///////////wAG/5AAD/AAAAAAAD//H/////////////////////////gAA////////////wAA/4QAB+AAAAAAAB//n//////////////////////D/+AAAb/zwn///////wAA/44AAAAAAAAAAB//D//////////////////////D6IAAAAv4AA///////4AB//8AAAAAAAAA4B5/B///////////////////4AYPgAAAAAH8AAD///////AAf/8AAAAAAAAA+AP+H///////////////////gAA/wAAAAAfQAAB///////wAf/+AAAAAAAAB8AO8H///////////////////AAB/wAAAAD8AAAA////////x///gAAAAAAAD8AP4H//////////////////+AAB/AAAAAGAAAAD////////z///4AAAAAAAH/AP////////////////////+yAB/gAAAAAAAAADP///////x///+AAAAAAAPfj//////////////////////+AB+AAAAAAAAAABv///////5///+AAAAAAAPfz///////////////////////AA4AAAAAAAAAAAD///////////+AAAAAAAM/////////////////////////AA4AAAAAAAAAAAH///////////MAAAAAAAA////////////////////////7AAAAAAAAAAAAAAH//////////+fgAAAAAAAj///////////////////////7AAAAAAAAAAAAAAA//////////w/wAAAAAAAf///////////////////////+gAAAAAAAAAAAAAAf/////////x/wAAAAAAAf///////////////////////yAAAAAAAAAAAAAAAf/////////9DgAAAAAAAD///////////////////////nAAAAAAAAAAAAAAAP//////////gAAAAAAAAD/////P////////////////+GAAAAAAAAAAAAAAAP/////////4AAAAAAAAAD/////Hf///////////////8HQAAAAAAAAAAAAAAf////////5gAAAAAAAAP//3z/+AH///////////////8PwAAAAAAAAAAAAAAf////////wAAAAAAAAAH/4P5/8HB//////////////+wfgAAAAAAAAAAAAAAf////////4AAAAAAAAAP/8M+f//n//////////////8AdAAAAAAAAAAAAAAAf////////gAAAAAAAAAH/gMP//////////////////8AcAAAAAAAAAAAAAAAP///////8AAAAAAAAAAP/AMH/P///////////////fwAMAAAAAAAAAAAAAAAP///////8AAAAAAAAAAP/gI/Pv//////////////+T4AYAAAAAAAAAAAAAAAH///////4AAAAAAAAAAH/A3+Hn///////////////78C4AAAAAAAAAAAAAAAD///////4AAAAAAAAAAH8//MHH///////////////48D4AAAAAAAAAAAAAAAB///////4AAAAAAAAAAB//+AB4P//////////////A8/4AAAAAAAAAAAAAAAB///////wAAAAAAAAAAB//+AAgP//////////////g7/gAAAAAAAAAAAAAAAAf//////AAAAAAAAAAAH///AAAB//////////////gH8AAAAAAAAAAAAAAAAAP/////8AAAAAAAAAAAP///8PAD//////////////wHwAAAAAAAAAAAAAAAAAH/////4AAAAAAAAAAAP///+f/7//////////////wDAAAAAAAAAAAAAAAAAAH/////4AAAAAAAAAAAP/////////////////////wAAAAAAAAAAAAAAAAAAAD////i8AAAAAAAAAAAf/////////////////////4AAAAAAAAAAAAAAAAAAAB///gAcAAAAAAAAAAB//////////v///////////wAAAAAAAAAAAAAAAAAAAD//+AAcgAAAAAAAAAD//////////3///////////gAAAAAAAAAAAAAAAAAAAA7/+AAdwAAAAAAAAAH///////+//9///////////AAAAAAAAAAAAAAAAAAAAAf/+AANgAAAAAAAAAH///////+//8f//////////QAAAAAAAAAAAAAAAAAAAAc/+AABgAAAAAAAAAP///////+f//4Af///////+wAAAAAAAAAAAAAAAAAAAAGf+AAcgAAAAAAAAAf////////P//+Af///////8wAAAAAAAAAAAAIAAAAAAAGf+AB/gAAAAAAAAAf////////n///AH///////wwAAAAAAAAAAAAPAAAAAAAAP+A9H4AAAAAAAAA/////////3///AD///v//8AgAAAAAAAAAAAABgAAAAAAAP+B8B8AAAAAAAAA/////////n//+AD//8P/+YAAAAAAAAAAAAAABwAAAAAAAP/B4A/4AAAAAAAAf////////z//8AA//wH/88AAAAAAAAAAAAAAAgAAAAAAAD//4B3/gAAAAAAAf////////x//8AAf/AD/+4A4AAAAAAAAAAAAAAAAAAAAAB//wAwjgAAAAAAAf////////5//4AAf/AD/+AA4AAAAAAAAAAAAAAAAAAAAAAP/0AAAAAAAAAAAf////////4//gAAf+AD//gB4AAAAAAAAAAAAAAAAAAAAAADP/gAAAAAAAAAAf////////8/+AAAf4ADf/gBwAAAAAAAAAAAAAAAAAAAAAAAH/gAAAAAAAAAA///////////wAAAP4AAf/gA4AAAAAAAAAAAAAAAAAAAAAAAD/gAAAAAAAAAAf//////////gAAAP4AAP/wA8AAAAAAAAAAAAAAAAAAAAAAAAPgAoAAAAAAAAf/////////8MAAAPwAAP/wAzAAAAAAAAAAAAAAAAAAAAAAAAHgH8AAAAAAAAf/////////x8AAAHwAAMfwBfAAAAAAAAAAAAAAAAAAAAAAAADgP//AAAAAAAH//////////8AAADwAAMfADfAAAAAAAAAAAAAAAAAAAAAAAAD/f//AAAAAAAH//////////4AAAD4AAMOAGNgAAAAAAAAAAAAAAAAAAAAAAAA////gAAAAAAD//////////4AAAD8AAOEAEPgAAAAAAAAAAAAAAAAAAAAAAAAN///wAAAAAAB//////////wAAABcAAOAAAfgAAAAAAAAAAAAAAAAAAAAAAAAA///6AAAAAAA//////////wAAAAcAAHgAMPgAAAAAAAAAAAAAAAAAAAAAAAAA////wAAAAAAP/x///////gAAAAIABzgAfBAAAAAAAAAAAAAAAAAAAAAAAAAA////4AAAAAAPuB///////AAAAAAAB7wA+AAAAAAAAAAAAAAAAAAAAAAAAAAA////4AAAAAAAAAP/////+AAAAAAAA/wD8AAAAAAAAAAAAAAAAAAAAAAAAAAB////4AAAAAAAAAH/////+AAAAAAAAfwX+AQAAAAAAAAAAAAAAAAAAAAAAAAB////+AAAAAAAAAH/////4AAAAAAAAP4f8xYAAAAAAAAAAAAAAAAAAAAAAAAH////8AAAAAAAAAH/////wAAAAAAAAHw//+YAAAAAAAAAAAAAAAAAAAAAAAAH/////wAAAAAAAAP/////gAAAAAAAADwf98bwAAAAAAAAAAAAAAAAAAAAAAAH/////8AAAAAAAAP/////AAAAAAAAAD4f58D5gAAAAAAAAAAAAAAAAAAAAAAH//////4AAAAAAAH////+AAAAAAAAAD8P7wN78AwAAAAAAAAAAAAAAAAAAAAH//////8AAAAAAAB////+AAAAAAAAAA+H55+//gcAAAAAAAAAAAAAAAAAAAAP//////+AAAAAAAB////8AAAAAAAAAA8Ap8A3/wcAAAAAAAAAAAAAAAAAAAAH///////gAAAAAAB////4AAAAAAAAAAfABsAJ/zzAAAAAAAAAAAAAAAAAAAAP///////wAAAAAAA////8AAAAAAAAAAH+AAAI//hgAAAAAAAAAAAAAAAAAAAD///////wAAAAAAA////8AAAAAAAAAAD/gAAA/8A4AAAAAAAAAAAAAAAAAAAD///////gAAAAAAA////8AAAAAAAAAAAP37wB/OAGAAAAAAAAAAAAAAAAAAAB///////gAAAAAAA////8AAAAAAAAAAAAPnAAGHgHAAAAAAAAAAAAAAAAAAAB///////AAAAAAAAf///+AAAAAAAAAAAAAmAACHgBgAAAAAAAAAAAAAAAAAAA//////+AAAAAAAAf///+AAAAAAAAAAAAAAB+HAAAAAAAAAAAAAAAAAAAAAAA//////+AAAAAAAAf///+AwAAAAAAAAAAAAD+HAAAAAAAAAAAAAAAAAAAAAAAf/////8AAAAAAAA////+B4AAAAAAAAAAAA3+HAAAAAAAAAAAAAAAAAAAAAAAf/////8AAAAAAAA////+B4AAAAAAAAAAAB/8HwAADAAAAAAAAAAAAAAAAAAAP/////8AAAAAAAB////+H4AAAAAAAAAAAD//HwAADAAgAAAAAAAAAAAAAAAAD/////4AAAAAAAB////+P4AAAAAAAAAAAH//nwAABADAAAAAAAAAAAAAAAAAA/////4AAAAAAAB////4fwAAAAAAAAAAAP///4AAAAGAAAAAAAAAAAAAAAAAAf////4AAAAAAAB////gPwAAAAAAAAAAAf///4AAAAGAAAAAAAAAAAAAAAAAAf////4AAAAAAAA////APwAAAAAAAAAAB////+AAAAAAAAAAAAAAAAAAAAAAAf////wAAAAAAAAf//+AfgAAAAAAAAAAP////+AAMAAAAAAAAAAAAAAAAAAAAf////wAAAAAAAAf///AfAAAAAAAAAAA//////AAOAAAAAAAAAAAAAAAAAAAAf////gAAAAAAAAP///AfAAAAAAAAAAB//////gADAAAAAAAAAAAAAAAAAAAAf///8AAAAAAAAAP///AfAAAAAAAAAAB//////gAAAAAAAAAAAAAAAAAAAAAAf///wAAAAAAAAAP///AfAAAAAAAAAAB//////4AAAAAAAAAAAAAAAAAAAAAAf///AAAAAAAAAAP//8AOAAAAAAAAAAB//////4AAAAAAAAAAAAAAAAAAAAAAf///AAAAAAAAAAP//4AAAAAAAAAAAAB//////8AAAAAAAAAAAAAAAAAAAAAAf///AAAAAAAAAAH//4AAAAAAAAAAAAA//////8AAAAAAAAAAAAAAAAAAAAAA////AAAAAAAAAAD//4AAAAAAAAAAAAA//////8AAAAAAAAAAAAAAAAAAAAAA///+AAAAAAAAAAB//wAAAAAAAAAAAAAf/////8AAAAAAAAAAAAAAAAAAAAAA///8AAAAAAAAAAB//gAAAAAAAAAAAAA//////8AAAAAAAAAAAAAAAAAAAAAA///4AAAAAAAAAAA//gAAAAAAAAAAAAAf/////4AAAAAAAAAAAAAAAAAAAAAA///wAAAAAAAAAAB/+AAAAAAAAAAAAAAf/w///4AAAAAAAAAAAAAAAAAAAAAA///wAAAAAAAAAAA/8AAAAAAAAAAAAAAf+AP//wAAAAAAAAAAAAAAAAAAAAAA///gAAAAAAAAAAA8AAAAAAAAAAAAAAAfIAH//wAADAAAAAAAAAAAAAAAAAAB//4AAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAD//gAABgAAAAAAAAAAAAAAAAAB//8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf/gAABwAAAAAAAAAAAAAAAAAD//4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf/AAAA+AAAAAAAAAAAAAAAAAD//4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAAA+AAAAAAAAAAAAAAAAAD/8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIAAAB8AAAAAAAAAAAAAAAAAD/8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA2AAADYAAAAAAAAAAAAAAAAAH/sAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+AAAH4AAAAAAAAAAAAAAAAAH/4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAeAAAHAAAAAAAAAAAAAAAAAAH/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAA/AAAAAAAAAAAAAAAAAAH/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8AAAAAAAAAAAAAAAAAAH/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4AAAAAAAAAAAAAAAAAAP+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAAAAAAAAAAP/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/gAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP+AAAAAAAAAAAAAAAAAAAAAAOAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8D4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH8BgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8AAAAAAAAAAAAAAAAAAB4AAAAAAA4BAAAEAAAAAAAAAAAAAAAAAAAAAAAAAD8AAAAAAAAAAAAAAAAAAP8AAAAGAD//8f///wAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAAAAAAAAAH//34AP//////////4AAAAAAAAAAAAAAAAAAAAAAAT4AAAAAAAAAAAAAAAGD////8A/////////////AAAAAAAAAAAAAAAAAAAAAA/8AAAAAAAAAAAQRwA//////8f/////////////8AAAAAAAAAAAAAAAAAAAAA/+AAAAAAAABAH//////////8f///////////////gAAAAAAAAAAAAAB9AAAP/+AAAAAAAA/////////////5////////////////8AAAAAAAAAAAAAD/AgAH/+AAAAAAAH//////////////////////////////8AAAAAAAAAD3wgD///////AAAAAAAf//////////////////////////////wAAAAAAAB/////H//////+AAAAAAAf//////////////////////////////AAAAAAAH/////////////wAAAAAAP//////////////////////////////4AAAAAGAf////////////8AAAAAAf///////////////////////////////wAAAAAH/////////////+AAAAQAP////////////////////////////////4AAAAD3/////////////8AAAD+A/////////////////////////////////+AAAAB4/////////////wADAP+A/////////////////////////////////wAAAAAAAP////////////h/h/+Af///////////////////////////////+AAAAAAB///////////////5AH9//////////////////////////////////AAAAAAAP////////////////////////////////////////////////////8AAACAAP/////////////////////////////////////////////////////wA//8AB///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////'
function initPlanet(canvas){
 const c=canvas.getContext('2d'),rad=Math.PI/180,land=atob(landMask)
 const vectors=[],ports=places.map(([,x,y])=>[x,y])
 const vector=(lon,lat)=>[Math.cos(lat*rad)*Math.sin(lon*rad),Math.sin(lat*rad),Math.cos(lat*rad)*Math.cos(lon*rad)]
 for(let y=0;y<180;y++)for(let x=0;x<360;x++){
  if(land[y*45+(x>>3)].charCodeAt(0)&(128>>(x%8)))vectors.push(vector(x-180,90-y))
 }
 const cities=ports.map(([x,y])=>vector(x,y))
 const clusters=ports.map(([x,y],k)=>Array.from({length:32},(_,j)=>{
  const a=j*2.4+k,d=.22*j
  return vector(x+d*Math.cos(a),y+d*.54*Math.sin(a))
 }))
 let target=null,focus=-1
 canvas.focusCity=i=>{
  const [,lon,lat]=places[i]
  const delta=-lon*rad-angle
  target={angle:angle+Math.atan2(Math.sin(delta),Math.cos(delta)),tilt:lat*rad}
  focus=i;autoRotate=false
 }
 let angle=-.2,tilt=Math.asin(.42),hold=null,last=0,autoRotate=true
 canvas.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  const scale=Math.min(canvas.clientWidth/canvas.width,canvas.clientHeight/canvas.height)
  hold={id:e.pointerId,x:e.clientX,y:e.clientY,angle,tilt,radius:340*scale}
  canvas.setPointerCapture(e.pointerId)
  autoRotate=false;target=null;focus=-1
 }
 canvas.onpointermove=e=>{
  if(!hold||e.pointerId!==hold.id)return
  angle=hold.angle+(e.clientX-hold.x)/hold.radius
  tilt=Math.max(-Math.PI/2,Math.min(Math.PI/2,hold.tilt+(e.clientY-hold.y)/hold.radius))
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(hold?.id===e.pointerId)hold=null
 }
 function render(time){
  if(!dialog.open||!canvas.isConnected)return
  requestAnimationFrame(render)
  if(!hold&&time-last<48)return
  if(autoRotate)angle+=Math.min(70,time-last)*.000045
  if(target){
   const k=1-Math.exp(-Math.min(100,time-last)/190)
   angle+=(target.angle-angle)*k;tilt+=(target.tilt-tilt)*k
   if(Math.abs(target.angle-angle)+Math.abs(target.tilt-tilt)<.001)target=null
  }
  last=time
  const cs=Math.cos(angle),sn=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt),r=340
  c.clearRect(0,0,800,800)
  c.save();c.translate(400,409)
  const arc=(x,y,r,color)=>{
   c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()
  }
  for(let k=0;k<220;k++)arc(Math.sin(k*23)*405,Math.sin(k*k*13)*400,k%3*.65+.55,'#bde5ff77')
  c.strokeStyle='#568acc55';c.lineWidth=1.5
  c.beginPath();c.ellipse(0,0,r+61,r-49,-.45,0,Math.PI*2);c.stroke()
  c.shadowColor='#369aff';c.shadowBlur=56
  arc(0,0,r+3,'#69ddff');c.shadowBlur=0
  const ocean=c.createRadialGradient(-112,-145,16,0,0,r)
  for(const [k,v] of [[0,'#0d3155'],[.64,'#081831'],[.95,'#030c20'],[1,'#166ca3']])ocean.addColorStop(k,v)
  arc(0,0,r,ocean)
  const project=([x,y,z])=>{
   const depth=z*cs-x*sn
   return [(x*cs+z*sn)*r,(depth*st-y*ct)*r,depth*ct+y*st]
  }
  c.fillStyle='#8bccff33'
  for(let y=-75;y<=75;y+=3)for(let x=-180;x<180;x+=3){
   if(x%15&&y%15)continue
   const [a,b,d]=project(vector(x,y));if(d>0)c.fillRect(a,b,1.9,1.9)
  }
  const colors=['#164066','#235378','#2c6687','#4487ac']
  for(const v of vectors){
   const [a,b,d]=project(v)
   if(d<=0)continue
   c.fillStyle=colors[Math.floor((1-b/r)*1.92)]
   const size=1.35+d*1.65
   c.fillRect(a,b,size,size)
  }
  const w=s.world,metrics=society(s),t=time/1000
  const conflict=metrics.fear>metrics.trust
  const linked=cities.map((_,i)=>w.other.some((a,k)=>a.successes>0&&(i-k-4+cities.length)%cities.length<a.sites)||i===0||(i===1&&w.stock.successes>0)||Math.floor(i/2)<(i%2?w.stock.sites:w.sites)&&i>=2)
  const has=id=>w.built.includes(id)
  if(has(18)||has(20)||has(23))linked.fill(true)
  const projected=cities.map(project)
  const points=projected.filter((p,i)=>linked[i]&&p[2]>.04)
  for(let k=0;k<cities.length;k++){
   c.fillStyle='#ffcc7c'
   c.globalAlpha=conflict&&linked[k]?.28:.94
   for(const v of clusters[k]){
    const [x,y,d]=project(v)
    if(d>.015)c.fillRect(x,y,1.5+d,1.5+d)
   }
   c.globalAlpha=1
   const [x,y,d]=projected[k]
   if(d>.02){
    arc(x,y,12,'#fbb35326');arc(x,y,4.2,'#ffce72')
    if(conflict&&linked[k]&&k%2===0){
     arc(x,y,22+4*Math.sin(t*2),'#ff505058')
     arc(x+12,y-8,5,'#ff584a')
    }
   }
  }
  for(let i=1;i<points.length;i++){
   const [x,y]=points[i-1],[u,v]=points[i],mx=(x+u)*.47,my=(y+v)*.5-Math.hypot(x-u,y-v)*.23
   c.strokeStyle='#5be7ff99';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(mx,my,u,v);c.stroke()
   const q=(t*.48+i*.27)%1,p=1-q
   arc(x*p*p+2*mx*p*q+u*q*q,y*p*p+2*my*p*q+v*q*q,3.5,'white')
  }
  for(const [x,y] of points){
   arc(x,y,15+Math.sin(t*3)*4,'#5be2ff44')
   c.shadowColor='#46dbff';c.shadowBlur=20;arc(x,y,6,'#55e1ff');c.shadowBlur=0;arc(x,y,3,'white')
  }
  // Show the physical footprint of deployed projects on the visible hemisphere.
  if(w.built.length){
   c.save()
   for(let i=0;i<points.length;i++){
    const [x,y]=points[i]
    const [u,v]=points[(i+2)%points.length]
    if(has(20)||has(23)){
     c.strokeStyle=has(23)?'#b8eaffb0':'#79baff80';c.lineWidth=2
     c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
     if(has(23))for(const [a,b] of points.slice(0,4)){
      c.strokeStyle='#85abff48';c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
     }
    }
    if(has(12)||has(18)){
     const f=(t*.23+i*.43)%1
     arc(x+(u-x)*f,y+(v-y)*f,4,has(12)?'#ffb146':'#abebff')
    }
    if(has(9)||has(11))arc(x,y,14+6*Math.sin(t*2+i),'#63ff8580')
    if(has(14)&&i%3===0){
     c.fillStyle='#ffb552'
     for(let j=0;j<3;j++)c.fillRect(x+9+j*6,y-3*j,5,11+3*j)
    }
    if(has(17)&&i%2===0){c.strokeStyle='#ffac42';c.lineWidth=3;c.strokeRect(x-12,y-12,24,24)}
   }
   for(const id of w.built){
    const [x,y,d]=projected[id%places.length]
    if(d<.03)continue
    const col=traits[innovations[id].k][1]
    arc(x,y,20,col+'40');arc(x,y,6,col)
   }
   c.restore()
  }
  for(let k=0;k<w.era;k++){
   const a=t*.32+k*2.35
   if(Math.sin(a)<0)continue
   const x=(r+61)*Math.cos(a),y=(r-49)*Math.sin(a)
   c.save();c.rotate(-.45);c.translate(x,y);c.rotate(a)
   c.fillStyle='#60c2ff';c.fillRect(-18,-5,36,10)
   c.fillStyle='#eaf9ff';c.fillRect(-5,-9,10,18);c.restore()
  }
  if(focus>=0&&projected[focus][2]>0){
   const [x,y]=projected[focus]
   c.beginPath();c.arc(x,y,21,0,2*Math.PI);c.strokeStyle='white';c.lineWidth=2;c.stroke()
   c.fillStyle='white';c.font='bold 31px system-ui';c.textAlign='center'
   c.shadowColor='#000';c.shadowBlur=8;c.fillText(places[focus][0],x,y-35)
  }
  c.restore()
 }
 requestAnimationFrame(render)
}
