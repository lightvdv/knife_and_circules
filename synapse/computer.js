// A front view through the removable side panel. Component positions share
// the 360 × 240 coordinate system with the transparent touch targets.
function computerArt(){
 const repeat=(n,make)=>Array.from({length:n},(_,i)=>make(i)).join('')
 const fan=(x,y,r,color,speed)=>`<g transform="translate(${x} ${y}) scale(${r/32})">
  <circle r="32" fill="#040912" stroke="#435571" stroke-width="2"/>
  <circle r="27" stroke="${color}" stroke-width="7" opacity=".26" filter="url(#aura)"/>
  <circle r="28" fill="url(#hub)" stroke="${color}" stroke-width="1.6"/>
  <g class="rotor" style="animation-duration:${speed}s">${repeat(9,i=>`<path transform="rotate(${40*i})" d="M-3-6Q-17-12-10-24Q-4-28 4-25Q-5-20 2-7Z" fill="url(#blade)" stroke="${color}" stroke-opacity=".45" stroke-width=".6"/>`)}</g>
  <circle r="9" fill="url(#steel)" stroke="#101725" stroke-width="2"/><circle r="4" fill="#17273b"/>
  <circle r="2" fill="${color}"/>
 </g>`
 const screw=(x,y)=>`<g transform="translate(${x} ${y})"><circle r="3" fill="#070c18" stroke="#60718d"/><path d="M-1.5 0H1.5M0-1.5V1.5" stroke="#94a3b8"/></g>`
 const board=repeat(12,i=>`<path d="M${51+i*5} 26v${10+i*2}l22 22v45l-18 18v12M${180+i*5} 105v${16-i}l-19 19v25" fill="none" stroke="#4d89a1" stroke-opacity=".44"/>`)
 const cpuColor=['#94b3d5','#70dcff','#56ffd0','#c199ff','#ff8cce','#ffda75'][s.cpu]
 const gpuColor=['#94b3d5','#5be8ff','#53ffb5','#77a7ff','#cc8bff','#ff7695','#ffda75'][s.gpu]
 const cores=2*(s.cpu+1),cols=[2,2,3,4,5,4][s.cpu],rows=cores/cols
 const chipW=[43,52,60,66,74,80][s.cpu],chipH=[24,36,38,40,42,48][s.cpu]
 const fans=[1,1,2,2,3,3,3][s.gpu],radius=[19,28,23,29,24,27,29][s.gpu]
 return `<svg class="computer" viewBox="0 0 360 240" aria-hidden="true">
 <defs>
  <linearGradient id="steel" x2=".24" y2="1"><stop stop-color="#8a9daf"/><stop offset=".1" stop-color="#32455f"/><stop offset=".46" stop-color="#192437"/><stop offset="1" stop-color="#435471"/></linearGradient>
  <linearGradient id="blade" x2=".8" y2="1"><stop stop-color="#89abc8"/><stop offset=".4" stop-color="#354968"/><stop offset="1" stop-color="#0d162c"/></linearGradient>
  <radialGradient id="hub"><stop stop-color="#070b18"/><stop offset=".86" stop-color="#0f2234"/><stop offset="1" stop-color="#296578"/></radialGradient>
  <pattern id="mesh" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1.1" fill="#53617c"/></pattern>
  <pattern id="fins" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M1 0v4" stroke="#718098" stroke-width=".8"/></pattern>
  <filter id="aura" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3"/></filter>
 </defs>
 <rect x="20" y="222" width="320" height="15" rx="6" fill="#060b14"/>
 <rect x="3" y="4" width="354" height="226" rx="14" fill="url(#steel)" stroke="#70849a"/>
 <rect x="10" y="11" width="340" height="212" rx="9" fill="#070f1f" stroke="#040812" stroke-width="3"/>
 <rect x="14" y="15" width="262" height="204" rx="6" fill="#142238" stroke="#39516d"/>
 ${board}
 <path d="M20 24h40v94H20z" fill="#0b1425" stroke="#536985"/>
 <rect x="24" y="29" width="31" height="82" fill="url(#mesh)"/>
 ${repeat(4,i=>`<rect x="28" y="${36+18*i}" width="24" height="10" rx="2" fill="url(#steel)"/>`)}
 ${repeat(11,i=>`<rect x="${72+10*i}" y="19" width="7" height="12" rx="1" fill="url(#steel)" stroke="#060e1f"/>`)}
 ${repeat(7,i=>`<circle cx="72" cy="${45+12*i}" r="4" fill="url(#steel)" stroke="#060e1f"/>`)}
 <g class="hardware cpu">
  <rect x="84" y="36" width="103" height="92" rx="8" fill="#090e20" stroke="#8793ac"/>
  <rect x="88" y="40" width="95" height="84" fill="url(#fins)"/>
  <g transform="translate(135 73)">
   <rect x="${-chipW/2-5}" y="${-chipH/2-5}" width="${chipW+10}" height="${chipH+10}" rx="6" fill="url(#steel)" stroke="${cpuColor}" stroke-width="2"/>
   ${repeat(cores,i=>`<g transform="translate(${-chipW/2+i%cols*chipW/cols} ${-chipH/2+Math.floor(i/cols)*chipH/rows})">
    <rect x="1" y="1" width="${chipW/cols-2}" height="${chipH/rows-2}" rx="2" fill="${cpuColor}"/>
    <rect x="3" y="3" width="${chipW/cols-6}" height="${chipH/rows-6}" rx="1" fill="#091d39" opacity=".67"/>
    <path d="M5 6h${chipW/cols-10}" stroke="${cpuColor}" stroke-width="2"/>
   </g>`)}
  </g>
  <rect x="96" y="103" width="78" height="20" rx="4" fill="#080e1d"/>
  <text x="135" y="117" fill="${cpuColor}" font-size="12">CPU · ${cores}</text>
  ${screw(91,43)}${screw(180,43)}${screw(91,120)}${screw(180,120)}
 </g>
 <g class="hardware ram">
 ${repeat(4,i=>`<g transform="translate(${199+17*i} 26)">
   <rect width="14" height="102" rx="3" fill="#060b17" stroke="#48637b"/>
   ${i<=s.ram?`<rect x="2" y="4" width="10" height="94" rx="2" fill="#176557"/>
    <rect x="3" y="3" width="3" height="94" fill="#73ffd7"/>
    ${repeat(6,j=>`<rect x="7" y="${8+j*15}" width="5" height="11" rx="1" fill="#081925"/>`)}`:'<path d="M7 6v90" stroke="#39435f" stroke-dasharray="3 2"/>'}
   <path d="M2 0h10M2 102h10" stroke="#a2b5c6" stroke-width="4"/>
 </g>`)}
 <rect x="195" y="67" width="72" height="21" rx="4" fill="#08211e" stroke="#428675"/>
 <text x="231" y="81" fill="#9bffe3" font-size="11">${8*(s.ram+1)} ГБ</text>
 </g>
 <g class="hardware gpu">
  <path d="M25 142H252L265 155V199L253 212H25Z" fill="url(#steel)" stroke="${gpuColor}" stroke-width="1.5"/>
  <path d="M32 149H246L257 158V195L247 205H32Z" fill="#0a1425"/>
  <rect x="36" y="155" width="211" height="43" fill="url(#fins)"/>
  <path d="M31 149H${fans===3?68:87}L${fans===3?79:101} 161V204H31Z" fill="#0f2036" stroke="${gpuColor}"/>
  <text x="${fans===3?54:65}" y="174" fill="${gpuColor}" font-size="14">GPU</text>
  <text x="${fans===3?54:65}" y="192" fill="#fff" font-size="13">${s.gpu+1}</text>
  ${repeat(s.gpu,i=>`<path d="M${102+i*23} 147h17l5 5h-17z" fill="${gpuColor}"/>`)}
  ${s.gpu>=3?`<path d="M35 202h39l7 5h162l14-12" stroke="${gpuColor}" stroke-width="3" fill="none"/>`:''}
  ${s.gpu>=5?`<path d="M36 151h30l8 8M254 159v29" fill="none" stroke="${gpuColor}" stroke-width="5"/>`:''}
  ${repeat(fans,i=>fan(fans===3?110+i*59:fans===2?143+i*71:180,178,radius,gpuColor,3.4-s.gpu*.35))}
 </g>
 <rect x="283" y="15" width="63" height="204" rx="5" fill="url(#mesh)"/>
 ${[48,116,184].map((y,i)=>fan(314,y,29,['#be9aff','#66ffd1','#62d8ff'][i],4+i*.5)).join('')}
 ${screw(11,12)}${screw(349,12)}${screw(11,222)}${screw(349,222)}
 </svg>`
}

// The rack slots are real buttons so touch targets follow the equipment artwork.
function rackArt(r,u){
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const unit=(level,slot)=>`<svg viewBox="0 0 86 32" aria-hidden="true">
  <rect x="2" y="2" width="82" height="28" rx="3" fill="#071326" stroke="#69809f"/>
  <path d="M6 5h74M6 27h74" stroke="#293c59"/>
  ${repeat(2,k=>`<g transform="translate(${15+k*21} 16)">
  <circle r="9" fill="#142238" stroke="currentColor"/>
  <g class="turbine" style="animation-duration:${3/level}s">${repeat(6,j=>`<path d="M0 0Q-3-6 3-7L0 0" fill="currentColor" transform="rotate(${j*60})"/>`)}</g>
  </g>`)}
  ${repeat(3,j=>`<rect x="${50+j*6}" y="10" width="4" height="12" rx="1" fill="${j<level?'currentColor':'#2a3c51'}"/>`)}
  <circle cx="75" cy="12" r="2.2" fill="currentColor" class="led" style="animation-delay:-${slot*.4}s"/>
  <circle cx="75" cy="20" r="1.6" fill="#73ffc6"/></svg>`
 return '<div id="racks">'+repeat(rackLimit,i=>{
  const row=s.racks[i]
  if(!row)return `<button class="newRack" data-r="${i}" data-u="0" aria-pressed="${r===i}" ${i>s.racks.length?'disabled':''}><b>${i===s.racks.length?'＋':'◇'}</b>Стойка ${i+1}</button>`
  return `<section class="rack"><strong>СТОЙКА 0${i+1}</strong>${repeat(unitLimit,j=>{
   const slot=unitLimit-1-j,level=row[slot]
   if(slot>row.length)return '<div class="blankUnit"></div>'
   return `<button data-r="${i}" data-u="${slot}" aria-pressed="${r===i&&u===slot}" aria-label="Стойка ${i+1}, ${level?'юнит '+(slot+1)+', уровень '+level:'добавить юнит'}" style="color:${['','#6de5ff','#72ffb6','#ffcc70'][level]||'#a9d8ff'}">${level?unit(level,slot):'＋ Юнит'}</button>`
  })}</section>`
 })+'</div>'
}
