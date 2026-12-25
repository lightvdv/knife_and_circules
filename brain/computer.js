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
 const fans=1+Math.floor(s.gpu/3)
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
  <rect x="100" y="48" width="71" height="68" rx="10" fill="url(#steel)" stroke="#e3ecff"/>
  <rect x="105" y="53" width="61" height="58" rx="7" fill="#16132d" stroke="#c49cff" stroke-width="2"/>
  <rect x="109" y="57" width="53" height="50" rx="6" fill="#a87ef9" opacity=".24" filter="url(#aura)"/>
  <text x="135" y="81" fill="#efe4ff" font-size="15">CPU</text>
  <text x="135" y="98" fill="#cfa9ff" font-size="11">${2*(s.cpu+1)} ЯД.</text>
  ${repeat(6,i=>`<rect x="${95+i*14}" y="120" height="3" width="10" rx="1" fill="${i<=s.cpu?'#d4aaff':'#182139'}"/>`)}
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
  <path d="M25 142H252L265 155V199L253 212H25Z" fill="url(#steel)" stroke="#8b9cb8"/>
  <path d="M32 149H246L257 158V195L247 205H32Z" fill="#0a1425"/>
  <rect x="36" y="155" width="211" height="43" fill="url(#fins)"/>
  <path d="M39 150H109L118 157H175L182 150H240" stroke="#67ebff" stroke-width="2" fill="none"/>
  ${repeat(fans,i=>fan(132+(i+.5)*119/fans,178,fans===3?19:27,'#66ebff',3.4-s.gpu*.32))}
  <path d="M31 149H114L128 162V201H31Z" fill="#132a43" stroke="#3b5f87"/>
  <text x="77" y="176" fill="#9cf5ff" font-size="15">GPU</text>
  ${repeat(7,i=>`<rect x="${47+i*9}" y="185" height="5" width="6" rx="1" fill="${i<=s.gpu?'#6ff5ff':'#354765'}"/>`)}
 </g>
 <rect x="283" y="15" width="63" height="204" rx="5" fill="url(#mesh)"/>
 ${[48,116,184].map((y,i)=>fan(314,y,29,['#be9aff','#66ffd1','#62d8ff'][i],4+i*.5)).join('')}
 ${screw(11,12)}${screw(349,12)}${screw(11,222)}${screw(349,222)}
 </svg>`
}
function shop(key='gpu'){
 if(!Object.hasOwn(parts,key))key='gpu'
 const {title,color}=parts[key],price=hardwarePrice(key)
 const stats={
  gpu:['Поток кадров',n=>'×'+(1+n*.65).toFixed(2).replace('.',',')],
  cpu:['Мощность всех узлов',n=>(100+25*n)+'%'],
  ram:['Очередь на задачу',n=>12*(1+n)+' кадр.']
 }
 const spec={gpu:'GPU · '+(s.gpu+1),cpu:2*(s.cpu+1)+' яд.',ram:8*(s.ram+1)+' ГБ'}
 const [name,stat]=stats[key]
 const description=key==='gpu'?'Больше кадров в минуту. Следите за нагрузкой на узлы.':
  key==='cpu'?'Все узлы обрабатывают больше кадров без перегрузки.':
  'Больше места для кадров. Мощность узла «Память» '+(100+50*s.ram)+'%'+(price?' → '+(150+50*s.ram)+'%':'')+'.'
 modal('Мой ПК',`<section id="pc" data-part="${key}" style="--part:${color}">
  <div class="pcVisual">${computerArt()}
   ${Object.entries(parts).map(([id,part])=>`<button class="partSelect ${id}" aria-label="${part.title}" aria-pressed="${key===id}" onclick="shop('${id}')"></button>`).join('')}
  </div>
  <div class="pcOptions">
   <div class="partTabs">${Object.keys(parts).map(k=>`<button aria-pressed="${key===k}" onclick="shop('${k}')"><span>${({gpu:'Видеокарта',cpu:'Процессор',ram:'ОЗУ'})[k]}</span><b>${spec[k]}</b></button>`).join('')}</div>
   <div class="pcDelta"><strong>${name}</strong><b>${stat(s[key])}${price?' → '+stat(s[key]+1):''}</b></div>
   <div class="pcNote">${description}</div>
   <div class="pcDelta">Доход в минуту<b id="pcIncome"></b></div>
   <div class="pcDelta">Цена<b>${price?usd(price):'—'}</b></div>
   <button id="buyPart" onclick="purchasePart('${key}')"></button>
   <div class="pcNote" id="pcEffect"></div>
  </div>
 </section>`)
 dlg.querySelector('h2').insertAdjacentHTML('beforeend','<span class="pcCash"></span>')
 // Update in place so a payout cannot interrupt a tap or reset the selected tab.
 const cash=dlg.querySelector('.pcCash'),buy=$('buyPart')
 updateOpenPanel=unlocked=>{
  cash.textContent=usd(s.points)
  buy.disabled=!price||s.points<price
  const label=!price?'Максимальный уровень':buy.disabled?'Не хватает '+usd(price-s.points):'Улучшить за '+usd(price)
  if(buy.textContent!==label)buy.textContent=label
  if(!unlocked)return
  const future=partForecast(key),delta=future?tenth(future.income-flow.income):0
  $('pcIncome').textContent=usd(flow.income)+(future?' → '+usd(future.income):'')
  $('pcEffect').textContent=!price?title+' · максимум':delta?'Изменение дохода · '+signed(delta)+'/мин':future.crowded.length?'Поток ограничен · '+kinds[future.crowded[0].k]:'Пока без изменения дохода'
 }
 updateOpenPanel(true)
}
function purchasePart(key){
 if(!buyPart(key))return
 refresh();buzz(28);shop(key)
 $('pc').classList.add('installed')
}
