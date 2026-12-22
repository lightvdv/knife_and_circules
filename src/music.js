let ac,master,echo,beat=0,playing=false,nextNote=0
function tone(n,at,dur,volume,type='sine'){
 if(!playing)return
 const osc=ac.createOscillator(),g=ac.createGain()
 osc.type=type;osc.frequency.value=440*2**((n-69)/12)
 g.gain.setValueAtTime(.0001,at)
 g.gain.exponentialRampToValueAtTime(volume,at+Math.min(.18,dur*.09))
 g.gain.exponentialRampToValueAtTime(.0001,at+dur)
 osc.connect(g);g.connect(master);g.connect(echo)
 osc.start(at);osc.stop(at+dur+.02)
}
function chime(){if(playing)[76,83,88].forEach((n,i)=>tone(n,ac.currentTime+i*.12,.9,.09))}
function music(on){
 if(!window.AudioContext&&!window.webkitAudioContext)return
 if(on&&!ac){
  ac=new (window.AudioContext||window.webkitAudioContext)()
  master=ac.createGain();master.connect(ac.destination)
  echo=ac.createDelay();echo.delayTime.value=.56
  const feedback=ac.createGain();feedback.gain.value=.27
  echo.connect(feedback);feedback.connect(echo);feedback.connect(master)
 }
 playing=on
 if(on)ac.resume()
 if(ac)master.gain.setTargetAtTime(on?.48:0,ac.currentTime,.06)
}
setInterval(()=>{
 if(!playing||document.hidden)return
 if(nextNote<ac.currentTime)nextNote=ac.currentTime+.04
 while(nextNote<ac.currentTime+.25){
  const chord=[[45,52,60,64,71],[41,48,57,64,67],[48,55,59,64,67],[43,50,57,62,67]][Math.floor(beat/16)%4]
  let k=beat%16
  if(!k)chord.slice(0,4).forEach((n,i)=>tone(n,nextNote+i*.04,6,.095))
  if([0,3,6,10,12,15].includes(k))tone(chord[[2,4,3,1,3,2][[0,3,6,10,12,15].indexOf(k)]]+12,nextNote,1.65,.044,'triangle')
  if(s.stage&&k%4===0)tone(chord[0]-12,nextNote,.75,.13)
  if(s.stage===2&&k%4===2)tone(chord[3]+12,nextNote,.27,.035)
  nextNote+=[.24,.216,.192][s.stage];beat++
 }
},90)
