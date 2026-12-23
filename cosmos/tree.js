// The SVG connectors and HTML buttons share the same coordinate system.
const nodeX=[12.5,37.5,62.5,87.5,25,50,75,50]
const nodeY=[13,13,13,13,46,46,46,79]
const nodeColors=[...hues,'#80acff','#ec9eff','#61e2f2','#ffd18b']
const nodeNames=['Резкость','Фильтр','Контекст','Расчёты','Два потока','Опыт','Проверка','Оптимизация ядра']
const glyphs=[
 '<path d="M3 16Q16-2 29 16Q16 34 3 16Z"/><circle cx="16" cy="16" r="5"/><path d="M16 2v4m0 20v4M2 6h5M4.5 3.5v5"/>',
 '<path d="M3 14v4M8 9v14m5-19v24m6-21v18m5-13v8m5-6v4"/>',
 '<path d="M4 5h24v17H16l-7 6v-6H4ZM9 11h14M9 16h9"/>',
 '<path d="M16 2 28 9v14l-12 7-12-7V9ZM4 9l12 7 12-7M16 16v14M10 5.5l12 7v6"/>',
 '<path d="M16 25v-6c0-5-9-3-9-9V8m9 11c0-5 9-3 9-9V8"/><circle cx="7" cy="5" r="3"/><circle cx="25" cy="5" r="3"/><circle cx="16" cy="27" r="3"/>',
 '<path d="M3 10l13-7 13 7-13 7zM3 16l13 7 13-7M3 22l13 7 13-7"/>',
 '<path d="M16 2 27 6v9q0 9-11 15Q5 24 5 15V6ZM10 15l4 4 8-8"/>',
 '<circle cx="16" cy="16" r="3" fill="currentColor"/><ellipse cx="16" cy="16" rx="14" ry="6" transform="rotate(45 16 16)"/><ellipse cx="16" cy="16" rx="14" ry="6" transform="rotate(-45 16 16)"/><path d="M16 1v5m0 20v5M1 16h5m20 0h5"/>'
]
function pictogram(i){
 return `<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${glyphs[i]}</svg>`
}
const lockIcon='<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="7" width="10" height="8" rx="2"/><path d="M5 7V5a3 3 0 0 1 6 0v2"/></svg>'
function branchesSvg(){
 const paths=parents.flatMap((sources,i)=>sources.map(j=>{
  const x=nodeX[j],y=nodeY[j],u=nodeX[i],v=nodeY[i]
  const lit=s.levels[j]>0
  const d=`M${x} ${y} C${x} ${y+25},${u} ${v-19},${u} ${v}`
  const line=`<path d="${d}" vector-effect="non-scaling-stroke"/>`
  return `<g stroke="${lit?nodeColors[j]:'#485276'}" class="${lit?'lit':'unlit'}">${line}${lit?line:''}</g>`
 }))
 return `<svg class="wires" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none">${paths.join('')}</svg>`
}
function upgradeTree(){
 const nodes=upgrades.map(([name],i)=>{
  const lv=s.levels[i],max=lv===maxLevel(i),locked=!unlocked(i)
  const state=locked?'locked':max?'learned':price(i)<=s.points?'available':''
  const caption=locked?'Заблокировано':max?'Изучено':price(i)+' очк.'
  const pips=i<4?[1,2,3].map(j=>`<i class="${lv>=j?'filled':''}"></i>`).join(''):''
  return `<button class="skill ${state}" style="--c:${nodeColors[i]};left:${nodeX[i]}%;top:${nodeY[i]}%" data-up="${i}" aria-label="${name}. ${caption}" onclick="inspectSkill(${i})">
   <span class="medal">${pictogram(i)}${locked||max?`<span class="seal">${locked?lockIcon:'✓'}</span>`:''}</span>
   <span class="skill-text"><b>${nodeNames[i]}</b>${pips?`<span class="pips">${pips}</span>`:''}<span class="cost">${max?'Изучено':price(i)+' ✦'}</span></span>
  </button>`
 }).join('')
 return `<div class="tree">${branchesSvg()}${nodes}</div>`
}
function inspectSkill(i){
 const [name,desc]=upgrades[i],lv=s.levels[i],max=lv===maxLevel(i)
 const available=unlocked(i)
 const progress=i<4?'Уровень '+lv+' из 3':max?'Изучено':available?'Доступно':'Заблокировано'
 const effect=i<4?`Скорость · +${lv*35}%${max?'':' → +'+(lv+1)*35+'%'}`:''
 const links=available?'':`<p>${i===7?'Изучите два улучшения из трёх':'Откройте любую из двух веток'}.</p><div class="prereqs">${parents[i].map(j=>`<button style="--c:${nodeColors[j]}" onclick="inspectSkill(${j})">${pictogram(j)} ${upgrades[j][0]}${s.levels[j]?' ✓':''}</button>`).join('')}</div>`
 const action=s.ended||max?'':!available?`<p class="gold">Стоимость · ${price(i)} ✦</p>`:s.points<price(i)?`<button class="choice" onclick="dlg.close();switchTab(0)">К заданиям · не хватает ${price(i)-s.points} ✦</button>`:`<button class="primary" id="learn" onclick="purchase(${i})">${lv?'Улучшить':'Изучить'} · ${price(i)} ✦</button>`
 modal(name,`<div class="skill-detail" style="--c:${nodeColors[i]}"><span class="medal">${pictogram(i)}</span><div><small>${progress}</small><div>${effect||'Баланс · '+s.points+' ✦'}</div></div></div><p>${desc}</p>${links}${action}`)
}
function purchase(i){
 if(!buy(i))return
 dlg.close();chime();burst=clock;render();save()
 const node=document.querySelector('[data-up="'+i+'"]')
 node.classList.add('ignition')
 node.focus({preventScroll:true})
}
