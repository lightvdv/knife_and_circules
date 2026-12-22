import { build } from "esbuild";
import fs from "node:fs";
const code = fs.readFileSync("game.js", "utf8");
const prelude = `
const elements={}
const fakeCanvas={createRadialGradient:()=>({addColorStop(){}}),fillRect(){},beginPath(){},moveTo(){},lineTo(){},quadraticCurveTo(){},fill(){}}
globalThis.window=globalThis
globalThis.document={createElementNS:()=>({addEventListener(){}}),createElement:()=>({getContext:()=>fakeCanvas}),getElementById:id=>elements[id]??={style:{},append(b){elements[b.textContent]=b}}}
globalThis.requestAnimationFrame=globalThis.addEventListener=()=>{}
globalThis.localStorage={}
`;
const tests = `
import {createWorld} from './world.js'
createWorld()
function check(condition,info){if(!condition)throw Error(info+' '+JSON.stringify([p.x,p.z,p.room,p.hp,p.heat]))}
function reset(){p=fresh();sync(p);change('play');p.time=12;ui(0)}
function go(x,z,run=false){
let n=0
keys={KeyW:true,ShiftLeft:run}
while(hypot(x-p.x,z-p.z)>.35&&n++<1500&&mode==='play'){
p.yaw=Math.atan2(x-p.x,p.z-z);play(.04);if(p.hp<52&&p.med)heal()
}keys={};check(n<1500&&mode==='play','Маршрут '+x+' '+z)}
function act(id){ui(0);check(nearest?.id===id,'Ожидалось '+id+' получено '+nearest?.id);use()}
reset();go(5,63,true);act('horse');check(p.ride,'Конь');use();check(!p.ride,'Спешивание')
reset();go(0,30,true);go(-6,17,true);act('gear');check(p.gear,'Броня')
reset();go(5,63,true);act('horse');go(0,47,true);go(0,-39,true);go(0,-82,true);use();act('room3');go(0+center(3),-7);act('room4');go(center(4),-4);act('end');check(mode==='panel','Финал');finish(0)
reset();p.x=-40;p.z=-25;act('room5');go(center(5),-11);act('tunnel');go(center(2),-8);act('book');resume();go(center(2),12);act('exit2');check(p.room===-1&&p.book,'Книга')
reset();p.x=40;p.z=-54;act('sewer');go(center(1),12);act('exit1')
reset();p.x=24;p.z=-39;act('wall');check(p.z===-46,'Стена')
reset();p.x=-33;p.z=73;act('loot');p.x=-5;p.z=9;act('herb');elements['Отдать медальон'].onclick();check(p.rep>0,'Квест')
reset();attack();check(p.clip[0]===19&&p.memory>0,'Выстрел');alarm(p,msg,5);check(p.elite&&p.riders,'Погоня')
p.x=75;p.z=116;for(let i=0;i<600;i++)play(.05);check(!p.memory,'Поиск')
reset();p.x=-4;p.z=55;act('courier');elements['Отдать аптечку'].onclick();check(p.courier&&p.med===1,'Помощь гонцу')
p.book=true;enter(4,{x:0,z:-83});go(center(4),-4);act('end')
for(const label of ['Вернуться в своё время','Остаться с Миррой','Освободить пленников']){
check(elements[label],label);elements[label].onclick();check(elements.panel.innerHTML.includes('Исход'),label)
}
let loaded=JSON.parse(storage[saveKey]);check(loaded.room===4&&loaded.book&&loaded.rep>0,'Сохранение')
reset();p.x=-7;p.z=17;act('gear');check(p.mask&&p.w===3,'Маскировка')
console.log('OK')
`;
const result = await build({
  stdin: { contents: code + tests, resolveDir: process.cwd() },
  bundle: true,
  platform: "node",
  write: false,
});
new Function(prelude + result.outputFiles[0].text)();
