// Living brain v0.19.0
const style = document.createElement('style')
style.textContent = "*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;user-select:none}\n:root{color-scheme:dark;--mint:#76ffe1;--gold:#ffda88;--dim:#abb7d3;--line:#2b3354}\nbody{margin:0;background:#050717;color:#f6f8ff;font:15px/1.35 system-ui,sans-serif;overscroll-behavior:none;overflow:hidden}\nmain{height:100vh;height:100dvh;display:flex;flex-direction:column;margin:auto;max-width:630px;background:#0b1026;box-shadow:0 0 150px #25286566}\nbutton,a{font:inherit;color:inherit;background:none;cursor:pointer;padding:0;border:none;text-align:center;touch-action:manipulation}\nbutton:active{filter:brightness(1.5)}\nbutton:disabled{opacity:.5}\nheader,.row,nav,.choice{display:flex;align-items:center;justify-content:space-between;gap:10px}\nheader{padding:calc(9px + env(safe-area-inset-top)) 16px 6px}\nheader button,.close,#radial button{height:39px;min-width:39px;background:#1b2440;border-radius:13px;display:grid;place-items:center}\n#balance{color:var(--gold);font-weight:700;background:transparent}\nh1,h2,h3,p{margin:0}h1{font-size:19px;letter-spacing:-.6px;margin-right:auto}h2{font-size:19px}\nsvg{width:22px;height:22px;vertical-align:middle;pointer-events:none}\n#mission{text-align:left;padding:6px 18px 10px;background:linear-gradient(#0b1026,#101631)}\nsmall,#links,#goal,#hint{font-size:12px;color:var(--dim);font-weight:650}\nsmall{color:var(--mint);text-transform:uppercase;letter-spacing:1.7px;font-size:10px}\n#title{font-size:16px;letter-spacing:-.35px;margin-top:4px}\n#goal{color:var(--mint);white-space:nowrap}\n.bar{display:block;background:#2c3556;height:5px;margin-top:10px;border-radius:5px;overflow:hidden}\n.bar i{display:block;height:100%;background:linear-gradient(90deg,#926fff,#65fff3)}\n#field{position:relative;flex:1;min-height:0;isolation:isolate;overflow:hidden;touch-action:none;background:#080b1e}\ncanvas,#targets{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}\n#targets button{position:absolute;transform:translate(-50%,-50%);width:44px;height:44px;border-radius:50%;pointer-events:auto;touch-action:none}\n#targets button:focus-visible{outline:2px solid #fff}\n#zoom,#toast{position:absolute;pointer-events:none;font-size:12px;color:var(--dim)}\n#version{display:block;color:var(--mint);font-size:14px;line-height:24px;margin-bottom:4px;font-variant-numeric:tabular-nums}\n#zoom{bottom:9px;right:13px}\n#toast{bottom:16%;left:50%;transform:translateX(-50%);width:max-content;max-width:90%;background:#20294aee;border:1px solid #6172a0;text-align:center;color:white;border-radius:16px;padding:8px 14px}\n#toast:empty{display:none}\n#radial{position:absolute;inset:0;pointer-events:none}\n#radial button{position:absolute;pointer-events:auto;transform:translate(-50%,-50%);border:1px solid var(--mint);background:#111a34;box-shadow:0 0 14px #0009;border-radius:50%;width:45px;height:45px}\n#report{padding:9px 18px 11px;border-top:1px solid var(--line);background:linear-gradient(130deg,#151e3a,#0d142b)}\n#result{font-weight:700;color:#f7fcff;font-size:14px}\n#hint{padding:8px 11px;background:#232e50;border-radius:12px;color:#cfd7ff}\n#tip{font-size:13px;color:var(--dim);min-height:2.7em;margin-top:5px}\nnav{background:#0d1227;border-top:1px solid #293252;padding:6px 6px calc(6px + env(safe-area-inset-bottom))}\nnav button{flex:1;padding:3px 0;font-size:11px;color:#bcc9e5;font-weight:600}\nnav svg{display:block;margin:0 auto 4px;width:24px;height:24px}\nnav .active,#hint.active{color:var(--mint)}\ndialog{background:linear-gradient(140deg,#20294e,#0d132d);border:1px solid #4d5d86;color:inherit;padding:18px;border-radius:23px;max-height:90dvh;width:min(92%,440px);overscroll-behavior:contain}\ndialog::backdrop{background:#030517b0;backdrop-filter:blur(5px)}\narticle p{color:#ced9f3;margin:13px 0;font-size:14px}\n.choice,a,.cta{display:block;background:#1e2a4a;border:1px solid #334168;border-radius:14px;margin-top:10px;padding:13px;width:100%;font-weight:600;text-align:left;text-decoration:none}\n.cta{background:var(--mint);color:#10182f;text-align:center}\n.choice span{display:block;color:var(--dim);font-weight:400;font-size:13px;margin-top:3px}\n@media(max-height:720px){header{padding-block:5px}#mission{padding-block:4px 8px}#report{padding-block:5px}#tip{font-size:12px}nav{padding-block:3px}#version{line-height:21px}nav svg{width:21px;height:21px}#title{font-size:14px}}\n@media(orientation:landscape) and (max-height:600px){main{max-width:none;display:grid;grid-template-columns:60% 40%;grid-template-rows:auto auto 1fr auto}#field{grid-column:1;grid-row:1/5}#tip{font-size:12px}header{padding-inline:9px}h1{font-size:16px}}\n#metrics{display:block;color:var(--mint);font-weight:650;font-size:13px;margin-top:4px;font-variant-numeric:tabular-nums}\n#goal{color:var(--gold);letter-spacing:1px;font-size:16px}\n#preview{position:absolute;top:6px;left:50%;transform:translateX(-50%);padding:7px 12px;background:#101933f5;border-radius:15px;border:1px solid #485675;font-size:13px;font-weight:700;width:max-content;max-width:95%;pointer-events:none;text-align:center}\n#result{background:var(--mint);color:#08162a;border-radius:12px;flex:1;min-height:38px;padding:4px;font-size:14px}\n#result.stop{background:#3c2640;color:#ffb7b7}\n#hint{min-height:38px}\n.bar{margin-top:6px}\n@media(max-width:360px){#result{font-size:12px}#title{font-size:14px}}\n#camera{background:linear-gradient(#0b1729,#263a52);border:1px solid #445675;border-radius:16px;overflow:hidden}\n#camera svg{display:block;width:100%;height:auto}\n.camHead{display:flex;align-items:center;justify-content:space-between}\n.camHead{font-size:12px;font-weight:700;color:var(--mint);padding:10px 12px 0}\n.job{background:#141f39;border:1px solid #293958;border-radius:14px;margin-bottom:8px;overflow:hidden;font-variant-numeric:tabular-nums}\n.job button{width:100%;padding:11px 13px;display:block;text-align:left}\n.jobHead,.jobData{display:flex;align-items:center;justify-content:space-between;gap:5px}\n.jobHead{font-size:14px;font-weight:650}\n.jobHead strong{white-space:nowrap;color:var(--mint);font-size:14px}\n.jobData{color:#bdcbe4;font-size:12px;margin:7px 0}\n.jobData span:last-child{text-align:right}\n.job .track{display:block;height:4px;background:#303f5e;overflow:hidden;border-radius:8px}\n.track i{display:block;height:100%;background:linear-gradient(90deg,#748bff,#6bffdd)}\n.job.locked{background:#0d152a;color:#abb8d4}\n.locked .jobHead strong{color:var(--dim);font-size:12px}\n.locked .track i{background:#6375a8}\n.job.open{border-color:#6b9ddd}\n.jobInfo{font-size:13px;line-height:1.65;color:#d5dff4}\n.details{padding:0 13px 12px}\n#camera{margin-top:10px}\n.gain{color:#70ffd1}.loss{color:#ff968b}\n.change{font-weight:700}\n@media(max-width:360px){.jobHead,.jobHead strong{font-size:12px}.jobData{font-size:11px}.stream #title{font-size:16px}.stream #goal:not(:empty){font-size:11px}.job button{padding:10px}}\n#tip.warning{color:#ffa38e;font-weight:600}\n.loadPanel{background:#101932;border-radius:14px;padding:10px 14px;margin:10px 0}\n.loadRow{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;margin:6px 0;color:#bccbe7}\n.loadRow b{color:white}\n.loadRow strong{font-size:19px;color:var(--mint)}\n.meter{background:#2b3953;height:6px;border-radius:8px;overflow:hidden;margin-bottom:12px}\n.meter i{display:block;height:100%;background:var(--mint)}\n.jam .meter i{background:#ff8878}\n.jam .loadRow:first-child b,.jam strong,.jam p{color:#ffac97}\n.thought{margin:1px 0 9px;background:#1b3150;border-left:3px solid var(--mint);padding:9px 11px;border-radius:3px 10px 10px 3px;color:#e1fffa;line-height:1.45;font-size:14px}\n.missing{color:#ffca83}\n.stream #toast{bottom:2%;padding:5px 12px}\n\n#rail{min-height:0;background:linear-gradient(155deg,#192342,#0d142b 85%);border-left:1px solid #384661;display:flex;flex-direction:column;align-items:center;padding:4px 0}\n#unfold{color:#b5caef;width:100%;height:39px;flex:none}\n#shortcuts{display:flex;flex-direction:column;align-items:center;overflow:auto;width:100%;scrollbar-width:none;overscroll-behavior:contain}\n#shortcuts button{flex:none;width:100%;height:49px;display:grid;place-items:center;position:relative;color:var(--ink)}\n#shortcuts span{width:39px;height:39px;border-radius:50%;display:grid;place-items:center;border:1.5px solid currentColor;background:#0a1529;position:relative;overflow:hidden;isolation:isolate}\n#shortcuts svg{width:21px;height:21px;filter:drop-shadow(0 1px 2px #041225)}\n#shortcuts button:not(.locked) svg{color:white}\n.liquid{position:absolute;z-index:-1;inset:auto -4px 0;height:var(--level,0%);transition:height .45s;background:linear-gradient(currentColor,color-mix(in srgb,currentColor 46%,#051e36));box-shadow:inset 0 1px 0 #fff9}\n.liquid:before{content:\"\";position:absolute;top:-2px;left:0;width:65%;height:5px;border-radius:50%;background:currentColor;animation:ripple 2.4s ease-in-out alternate infinite}\n.locked .liquid,.dry .liquid{display:none}\n@keyframes ripple{to{transform:translate(55%,1px)}}\n#shortcuts button:not(.locked){color:#45efaa}\n#shortcuts button:not(.locked) span{box-shadow:0 0 9px color-mix(in srgb,currentColor 24%,transparent)}\n#shortcuts .orbit{position:absolute;inset:0;margin:auto;width:39px;height:39px;pointer-events:none}\n#shortcuts .orbit:after{content:\"\";position:absolute;top:-3px;left:calc(50% - 3px);width:6px;height:6px;background:#fff;border-radius:50%;box-shadow:0 0 0 1.5px currentColor,0 0 7px 2px currentColor}\n#shortcuts .locked .orbit,#shortcuts .stopped .orbit{display:none}\n#shortcuts .locked{color:#7483a3}\n#shortcuts .locked:after{position:absolute;content:\"\";width:9px;height:8px;background:#91a0ba;bottom:7px;right:7px;border-radius:2px;box-shadow:0 0 0 2px #101b33}\n#shortcuts .locked:before{content:\"\";position:absolute;right:8px;bottom:14px;width:5px;height:5px;border-radius:6px 6px 0 0;border:1px solid #b5c3d9;z-index:1}\n#shade{position:absolute;inset:0;z-index:10;background:#02061773}\n#feed{position:absolute;z-index:11;right:0;top:0;bottom:0;width:min(366px,91%);padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) 0;display:flex;flex-direction:column;transform:translateX(102%);visibility:hidden;transition:transform .22s ease,visibility 0s .22s;background:linear-gradient(155deg,#182748,#0b1126 70%);border-left:1px solid #455779}\n.watching #feed{transform:none;visibility:visible;transition-delay:0s;box-shadow:-10px 0 50px #02031485}\n#drawerHead{display:flex;align-items:center;gap:10px;padding:7px 12px 7px 17px;border-bottom:1px solid #374366;font-size:18px}\n#taskCount{color:var(--mint);font-weight:650;font-size:13px}\n#fold{background:#26365a;border-radius:12px;margin-left:auto;width:40px;height:40px}\n#feedScroll{overflow:auto;overscroll-behavior:contain;padding:0 12px 16px;scrollbar-width:thin}\n#feed,#feed button,#rail,#rail button{touch-action:pan-y}\n.taskArt{margin-right:7px}\n.taskArt svg{height:18px;width:18px}\n.jobHead>span:first-child{display:flex;align-items:center;text-align:left}\n.caution{color:#ffcc86}\n.thought b{display:block;color:var(--mint);font-size:12px;margin-top:5px}\n/* The stream board has one compact header. The experiment view keeps its own controls. */\nmain.stream{--rail:52px;position:relative;overflow:hidden;display:grid;max-width:1440px;grid-template-columns:minmax(0,1fr) var(--rail);grid-template-rows:auto minmax(0,1fr);padding-inline:env(safe-area-inset-left) env(safe-area-inset-right)}\n.stream nav,.stream #report,.stream #links,.stream .bar{display:none}\n.stream #field{grid-row:2;grid-column:1;min-width:0}\n.stream #rail{grid-row:2;grid-column:2;padding-bottom:env(safe-area-inset-bottom)}\n.stream header{grid-column:1/-1;grid-row:1;display:grid;grid-template-columns:auto 1fr auto auto;gap:4px 10px;padding:calc(6px + env(safe-area-inset-top)) 10px 6px;border-bottom:1px solid #273553;background:linear-gradient(115deg,#121d36,#0c1328)}\n.stream #menu,.stream #pause{min-width:36px;height:38px;border-radius:12px}\nmain.stream{grid-template-rows:auto minmax(0,1fr) auto}\n.stream header{grid-template-columns:auto minmax(0,1fr) auto auto}\n.stream #mission{display:none}\n#wallet{display:flex;flex-direction:column;align-items:flex-start;font-variant-numeric:tabular-nums;white-space:nowrap}\n.stream #balance{color:var(--gold);font-size:17px;line-height:1.15}\n#perMinute{color:var(--mint);font-size:12px;font-weight:650}\n#upgrades{display:flex;align-items:center;gap:4px;padding:0 11px;font-size:13px;font-weight:700;color:#092234;background:linear-gradient(135deg,#9dffde,#68eadd)}\n#upgrades svg{width:18px;height:18px;stroke-width:2.5}\n#advice{grid-column:1/-1;grid-row:3;margin:3px 7px calc(5px + env(safe-area-inset-bottom));border:1px solid #304369;background:linear-gradient(115deg,#1a2b48,#101b33);border-radius:14px}\n#advice:not([hidden]){display:flex;align-items:center}\n.stream #tip{flex:1;text-align:left;color:#d9e2fc;min-height:38px;margin:0;padding:7px 10px;font-size:12px;line-height:1.35}\n.stream #tip.warning{color:#ffa288}\n.stream #tip b,.stream #tip.inspectable{color:var(--mint)}\n#hideTip{width:38px;min-height:38px;color:#b3c6df}\n#camera{margin:0 0 10px}\n#scene{position:static;width:100%;height:auto;vertical-align:middle}\n#jobs{padding-top:10px}\n.incomeFloat{position:absolute;pointer-events:none;white-space:nowrap;font-weight:800;font-size:16px;letter-spacing:-.3px;background:#0b1634ef;border:1px solid #93a7fd50;padding:5px 10px;border-radius:20px;box-shadow:0 5px 18px #0007;animation:incomeRise 1.65s ease-out forwards}\n@keyframes incomeRise{0%{opacity:0;transform:translate(-50%,0) scale(.76)}14%,70%{opacity:1}100%{opacity:0;transform:translate(-50%,-80px)}}\n.stream #release,.stream #center{position:absolute;bottom:env(safe-area-inset-bottom);height:34px}\n.stream #release{left:0;padding:0 11px}\n.stream #version{font-size:10px;line-height:1;margin:0;font-weight:500;color:#92a1bb}\n.stream #center{right:5px;width:38px;color:#abbede}\n.stream #center svg{width:19px}\n#boost{position:absolute;transform:translate(-50%,-50%);width:44px;height:44px;border-radius:50%;background:linear-gradient(150deg,#baffea,#3cefcc);color:#042233;box-shadow:0 0 0 2px #0a1934,0 0 18px #47ffcd70;font-size:11px;font-weight:800;line-height:1.05;touch-action:manipulation}\n#boost.poor{background:#253554;color:#c3d6ee;border:1px solid #7891b3;box-shadow:0 0 0 2px #0a1934}\n#boost svg{display:block;margin:0 auto;width:22px;height:22px;stroke-width:3}\n@media(max-width:360px){\n .stream header{gap:6px;padding-inline:6px}\n .stream #balance{font-size:15px}\n #upgrades{font-size:12px;padding:0 7px}\n .stream #tip{font-size:11px}\n}\n@media(orientation:landscape){\n #shortcuts button{height:clamp(36px,calc((100dvh - 147px)/8),48px)}\n #shortcuts span,#shortcuts .orbit{width:30px;height:30px}\n #shortcuts svg{width:18px;height:18px}\n #shortcuts .danger:after{top:1px;right:4px;width:13px;height:13px}\n .stream #tip{font-size:11px;padding-block:4px}\n .stream #rail{padding-block:0}\n}\n@media(prefers-reduced-motion:reduce){.liquid:before{animation:none}.incomeFloat{animation:none;transform:translateX(-50%)}}\ndialog:has(#linkActions){position:fixed;inset:clamp(6px,var(--menu-y,6px),calc(100dvh - 176px)) auto auto clamp(6px,var(--menu-x,6px),max(6px,100vw - 330px));margin:0;width:min(324px,96vw);padding:12px;border-radius:18px;box-shadow:0 14px 44px #0008}\ndialog:has(#linkActions)::backdrop{background:#05082070;backdrop-filter:none}\ndialog:has(#linkActions) h2{font-size:14px;line-height:1.2}\ndialog:has(#linkActions) .close{height:32px;min-width:32px}\n#linkActions{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}\n.linkStats{grid-column:1/-1;color:#c4d1ed;font-size:12px}\n#linkActions button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:12px;font-weight:650;background:#28395d;border:1px solid #405683;border-radius:12px;min-height:73px}\n#linkActions #linkUp{color:var(--mint);background:#153c42;border-color:#29706c}\n#linkActions #linkDelete{color:#ffb0ac;background:#402639;border-color:#773e55}\n#linkActions small{font-size:11px;text-transform:none;color:inherit;letter-spacing:0}\n\n/* Computer workshop */\ndialog:has(#pc){width:min(94vw,430px);max-height:95dvh;background:linear-gradient(150deg,#1e2b4a,#0b1326 65%);padding:14px}\ndialog:has(#pc) h2{display:flex;align-items:center;flex:1;justify-content:space-between}\n.pcCash{font-size:16px;font-variant-numeric:tabular-nums;color:var(--gold)}\n#pc{display:grid;gap:10px;margin-top:8px}\n.pcVisual{position:relative;width:100%;align-self:center}\n.computer{width:100%;height:auto;display:block;overflow:visible}\n.computer text{text-anchor:middle;font-family:system-ui;font-weight:800;letter-spacing:.8px}\n.computer .rotor{animation:spinFan linear infinite}\n@keyframes spinFan{to{transform:rotate(360deg)}}\n.partSelect{position:absolute;border-radius:10px;border:1px solid transparent}\n.partSelect.cpu{left:23%;top:14.5%;width:29.5%;height:40%}\n.partSelect.ram{left:54%;top:9%;width:21%;height:46%}\n.partSelect.gpu{left:6%;top:58%;width:68%;height:31%}\n.partSelect[aria-pressed=true]{border-color:var(--part);box-shadow:0 0 13px color-mix(in srgb,var(--part) 42%,transparent),inset 0 0 9px color-mix(in srgb,var(--part) 20%,transparent)}\n.installed .partSelect[aria-pressed=true]{animation:mounted .65s ease-out}\n@keyframes mounted{from{background:var(--part)}to{background:transparent}}\n.partTabs{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:10px}\n.partTabs button{border:1px solid #304061;border-radius:11px;padding:8px 1px;font-size:11px;background:#17223d;color:#cad7f4;font-weight:600}\n.partTabs b{display:block;font-size:14px;margin-top:2px}\n.partTabs [aria-pressed=true]{color:var(--part);border-color:var(--part);background:color-mix(in srgb,var(--part) 11%,#0d162b)}\n.pcDelta{display:flex;align-items:center;justify-content:space-between;gap:5px;font-size:13px;color:#d4e1f9;padding-block:4px}\n.pcDelta b{font-variant-numeric:tabular-nums;color:white;white-space:nowrap}\n.pcDelta strong{color:var(--part)}\n.pcNote{font-size:12px;line-height:1.35;color:#afc3df;margin:1px 0 8px}\n#buyPart{background:var(--part);border-radius:12px;width:100%;padding:12px 2px;font-weight:750;color:#07172a;margin:6px 0}\n#buyPart:disabled{background:#293853;color:#c1cfe8;opacity:1}\n#buyPart+.pcNote{text-align:center;margin:0}\n@media(orientation:landscape) and (min-width:530px){\n dialog:has(#pc){width:min(96vw,810px);padding:10px 14px}\n #pc{grid-template-columns:1fr 1fr;gap:16px}\n .pcOptions{align-self:center}\n}\n@media(max-height:380px){\n dialog:has(#pc){padding:7px 10px;max-height:98dvh}\n dialog:has(#pc) .close{height:32px}\n #pc{margin-top:3px}\n .partTabs{margin-bottom:4px}\n .partTabs button{padding-block:4px}\n .pcDelta{font-size:12px;padding-block:2px}\n .pcNote{font-size:11px;margin-bottom:4px}\n #buyPart{padding-block:9px;margin:5px 0}\n}\n@media(prefers-reduced-motion:reduce){.computer .rotor,.installed .partSelect[aria-pressed=true]{animation:none}}\n.stream #preview{white-space:pre-line;line-height:1.4;box-shadow:0 4px 18px #040716aa;border-color:#6b80a5;z-index:2}\n.stream #preview.below{top:auto;bottom:7px}\n@media(orientation:landscape){.stream #preview,.stream #preview.below{position:fixed;top:3px;bottom:auto;max-width:96vw;line-height:1.25;font-size:12px;padding:5px 12px;z-index:10}}\n.combo{background:#372e33;border:1px solid #71583a;color:#ffde9d;font-size:12px;font-weight:600;line-height:1.5;margin:8px 0;border-radius:10px;padding:8px 10px}\n.stream header{grid-template-columns:auto minmax(0,1fr) auto auto auto}\n#pace{min-width:43px;font-size:14px;font-weight:750;font-variant-numeric:tabular-nums}\n#pace.fast{background:#204455;color:#84ffe1;box-shadow:inset 0 0 0 1px #4dcfc3}\n#linkActions:not(:has(#linkUp)){grid-template-columns:repeat(2,1fr)}\n@media(max-width:410px){\n .stream header{gap:5px;padding-inline:6px}\n #upgrades{gap:2px;padding:0 8px;justify-content:center}\n #upgrades span{font-size:0}\n #upgrades span:after{content:'ПК';font-size:13px}\n}\n#film{position:fixed;inset:0;z-index:100;isolation:isolate;touch-action:none}\n#film canvas{position:absolute;inset:0;width:100%;height:100%}\n#film button{position:absolute;top:calc(9px + env(safe-area-inset-top));padding:0 15px;min-height:42px;color:#ecf5ff;background:#081426a3;border-radius:24px;border:1px solid #bbd9ff36;font-size:13px}\n#filmSound{left:calc(10px + env(safe-area-inset-left))}\n#skipFilm{right:calc(10px + env(safe-area-inset-right))}\n#subtitle{position:absolute;left:0;right:0;bottom:12%;font:500 clamp(17px,min(5vw,5.6vh),34px)/1.3 system-ui;text-align:center;color:#fff;text-shadow:0 2px 4px #000,0 0 14px #030619,0 0 30px #72cfff88}\n#film i{position:absolute;inset:auto 0 0;height:2px;background:#92eaff;transform-origin:left}\n"
document.head.append(style)
document.getElementById('launch').outerHTML = "<main>\n<header><button id=\"menu\" aria-label=\"Меню\"></button><h1>Живой мозг</h1><button id=\"balance\" aria-label=\"Искры\"></button><button id=\"pause\" aria-label=\"Пауза\"></button></header>\n<button id=\"mission\"><span class=\"row\"><small id=\"chapter\"></small><span id=\"links\"></span></span>\n<span class=\"row\"><strong id=\"title\"></strong><span id=\"goal\"></span></span><span id=\"metrics\"></span><span class=\"bar\"><i id=\"fill\"></i></span></button>\n<section id=\"field\" aria-label=\"Нейронная сеть\"><canvas id=\"bg\"></canvas><canvas id=\"net\"></canvas>\n<div id=\"targets\"></div><div id=\"radial\" hidden></div>\n<div id=\"preview\" hidden></div><div id=\"zoom\"></div><div id=\"toast\" role=\"status\"></div>\n</section>\n<section id=\"report\"><div class=\"row\"><button id=\"result\"></button><button id=\"hint\">Подсказка</button></div><div id=\"tip\"></div></section>\n<nav><button id=\"add\"></button><button id=\"evolve\"></button><button id=\"center\"></button><button id=\"release\"><strong id=\"version\"></strong>Версия</button></nav>\n</main>\n<dialog><article></article></dialog>\n"
// Bump on every release. The game label and the offline cache share this version.
const BRAIN_VERSION = '0.19.0'

// A small directed network. Signals follow simple paths from a sensor to the core.
const kinds=['Зрение','Слух','Память','Логика','Ядро','Новый','Свет','Движение','Лица','Текст','Датчики']
const colors=['#57dfff','#ff996e','#72f4b7','#c59aff','#ffdb85','#e5ebff','#ff87bf','#a6da63','#8aa6ff','#ffbc8d','#51e6d9']
const details=[
 'Получает изображение и посылает сигнал дальше.',
 'Передаёт звуки и речь.',
 'Сравнивает новый сигнал со знакомыми образцами.',
 'Находит закономерности и очищает сигнал от помех.',
 'Здесь несколько сигналов объединяются в ответ.',
 'Получит специализацию после первых импульсов. Её можно выбрать и вручную.',
 'Восстанавливает детали в темноте.',
 'Сравнивает положение объектов в соседних кадрах.',
 'Выделяет черты лица для сравнения с памятью.',
 'Передаёт данные из базы розыска в логику.',
 'Передаёт замеры скорости в узел движения.'
]
// Title, answer, base seconds, [sensor, skill, contribution], sample description.
const tasks=[
 ['Прочитать цифры','4 8 7',9,[[0,2,54]],'На снимке три рукописные цифры. Сравните их форму с примерами из памяти.'],
 ['Прочитать номер авто','А 487 КХ',12,[[0,2,23],[0,3,23]],'Буквы похожи на цифры. Логика проверяет формат номера, память узнаёт символы.'],
 ['Прочитать номер ночью','А 487 КХ',15,[[0,2,16],[0,3,12],[0,6,23]],'Блики фар скрывают буквы. Восстановите контраст до распознавания.'],
 ['Отследить авто на видео','КАМЕРА 04',18,[[0,2,10],[0,3,9],[0,6,10],[0,7,24]],'Тёмная машина пропадает между кадрами. Сравните её траекторию на соседних кадрах.'],
 ['Узнать голос водителя','АННА',19,[[1,2,27],[1,3,26]],'Запись заглушает шум дороги. Очистите звук и сравните голос со знакомыми образцами.'],
 ['Сверить лицо и голос','СОВПАДЕНИЕ',24,[[0,2,9],[0,6,9],[0,8,21],[1,2,11],[1,3,9]],'Ночная запись и звонок. Сопоставьте черты лица и голос с образцами одного человека.']
]
function migrate(){
 if(s.version===3)return
 // Old undirected links have no intrinsic direction. Orient sources and sinks first.
 for(const e of s.edges){
  const a=node(e.a),b=node(e.b)
  if(a.k===4||b.k<2)[e.a,e.b]=[e.b,e.a]
 }
 s.version=3;s.run=null
 if(!s.won)s.accuracy=0
 else s.reward=2
}
function fresh(){
 const layout=[[0,92,48],[1,268,48],[2,53,160],[3,307,160],[4,180,207],[3,102,288],[2,262,288],[5,180,108],[5,183,372]]
 return {version:3,nodes:layout.map(([k,x,y],id)=>({id,k,x,y,lv:1,xp:0})),edges:[],stage:0,points:2,age:0,accuracy:0,extra:0,serial:9,won:false,free:false}
}
const node=id=>s.nodes.find(n=>n.id===id)
const edge=(a,b)=>s.edges.find(e=>e.a===a&&e.b===b||e.b===a&&e.a===b)
const around=id=>s.edges.filter(e=>e.a===id||e.b===id).map(e=>e.a===id?e.b:e.a)
const capacity=()=>100+20*s.extra+10*s.stage
const isInput=n=>n.k<2||n.k===9||n.k===10
function connect(a,b){
 if(a===b||!node(a)||!node(b))return 'Выберите другой нейрон'
 if(node(a).k===4)return 'Ядро принимает сигнал. Проведите к нему.'
 if(isInput(node(b)))return 'Начните с «'+kinds[node(b).k]+'» и проведите линию к навыку.'
 const old=edge(a,b)
 if(old){
  if(!old.sleep&&old.a===a)return 'Связь уже есть'
  old.a=a;old.b=b
  old.sleep=false;old.manual=true;old.idle=0;return ''
 }
 s.edges.push({a,b,w:.1,idle:0})
 return ''
}
function disconnect(e){s.edges=s.edges.filter(l=>l!==e)}
function neuronPrice(n){return n.lv===1?15:100}
function strengthen(n){
 if(s.stream&&isInput(n))return 'Выберите нейрон'
 const price=s.stream?neuronPrice(n):1
 if(n.lv>=3)return 'Достигнут третий уровень'
 if(s.points<price)return s.stream?'Нужно $'+price:'Нужна 1 искра. Завершите задачу.'
 s.points-=price;n.lv++;n.xp=0;return ''
}
function fuse(a,b){
 if(a===b||a.k!==b.k||a.k===4)return 'Объединяйте нейроны одного цвета'
 if(b.lv>=3)return 'Этот нейрон уже достиг предела'
 if(a.k!==5&&s.nodes.filter(n=>n.k===a.k).length<=1)return 'Последний нейрон этого типа'
 const ids=[...new Set([...around(a.id),...around(b.id)])].filter(i=>i!==a.id&&i!==b.id)
 const links=ids.map(i=>{
  const pair=[edge(i,a.id),edge(i,b.id)].filter(Boolean)
  const best=pair.sort((x,y)=>y.w-x.w)[0]
  return {...best,a:best.a===i?i:b.id,b:best.b===i?i:b.id,sleep:pair.every(e=>e.sleep)}
 })
 s.edges=s.edges.filter(e=>![e.a,e.b].some(i=>i===a.id||i===b.id)).concat(links)
 s.nodes=s.nodes.filter(n=>n!==a);b.lv++;b.xp=0
 return ''
}
function addNode(x,y){
 if(s.stream)return "Усильте существующий узел"
 const price=s.stream?15:1
 if(s.nodes.filter(n=>n.k<6).length>=12)return 'Максимум 12 нейронов'
 if(s.points<price)return s.stream?'Нужно $15':'Нужна 1 искра'
 s.nodes.push({id:s.serial++,x,y,k:5,xp:0,lv:1});s.points-=price;return ''
}
function vacant(){
 let best=-1,spot
 for(let x=40;x<=320;x+=12)for(let y=40;y<=372;y+=12){
  const score=Math.min(...s.nodes.map(n=>Math.hypot(n.x-x,n.y-y)))
  if(score>best){best=score;spot={x,y}}
 }
 return spot
}
function unlock(){
 for(const k of [6,7,8]){
  if(s.stage<[2,3,5][k-6]||s.nodes.some(n=>n.k===k))continue
  s.nodes.push({id:s.serial++,k,...vacant(),lv:1,xp:0})
 }
}
function advance(){
 for(const e of s.edges){e.manual=false}
 if(s.stage===tasks.length-1){s.free=true;s.points+=5}
 else s.stage++
 unlock()
 s.accuracy=0;s.won=false;s.reward=0;s.run=null
}
function reinforce(e){
 if(s.stream)return 'Выберите нейрон'
 const price=1
 if(e.w>=.999)return 'Связь уже максимальной силы'
 if(s.points<price)return s.stream?'Нужно $15':'Нужна 1 искра'
 s.points-=price;e.w=Math.min(1,e.w+.45);e.trained=true;e.idle=0
 return ''
}
const bandwidth=n=>n.lv+1
function signals(){
 if(s.stream)return parallelFlow()
 const goals=tasks[s.stage][3]
 const best=goals.map(()=>null)
 const sources=new Set(goals.map(g=>g[0])),reached=new Set()
 const live=new Set(),active=new Set(),adj=new Map(s.nodes.map(n=>[n.id,[]]))
 for(const e of s.edges)if(!e.sleep)adj.get(e.a).push([node(e.b),e])
 // Pick one useful path per skill. Duplicate skills never multiply the score.
 function visit(path,links,quality){
  const last=path.at(-1)
  if(last.k===4){
   const source=path[0].k
   reached.add(source)
   const score=quality/links.length-.18*(links.length-2)
   goals.forEach(([sensor,k],i)=>{
    if(sensor===source&&path.some(n=>n.k===k)&&(!best[i]||best[i].score<score))
     best[i]={score,links,path:path.map(n=>n.id)}
   })
   return
  }
  for(const [n,e] of adj.get(last.id)){
   if(isInput(n)||n.k===5||path.includes(n)||(links.length>=4&&n.k!==4))continue
   visit([...path,n],[...links,e],quality+e.w+.1*(n.lv-1))
  }
 }
 for(const n of s.nodes)if(sources.has(n.k))visit([n],[],0)
 const found=best.filter(Boolean),used=new Set(found.flatMap(p=>p.links))
 // A second processor on a separate branch can handle other cars concurrently.
 const lanes=new Set(found.map(p=>p.path[1]))
 for(const e of s.edges){
  if(e.sleep)continue
  if(s.free||used.has(e)||e.manual||(!e.trained&&(e.idle||0)<10)||node(e.b).k===5)live.add(e)
 }
 const counts=new Map()
 for(const e of live)for(const id of [e.a,e.b]){
  active.add(id);counts.set(id,(counts.get(id)||0)+1)
 }
 const load=live.size*10+s.edges.filter(e=>e.trained&&!e.sleep&&!live.has(e)).length
 const excess=n=>Math.max(0,(counts.get(n.id)||0)-bandwidth(n))
 const crowded=s.nodes.filter(excess)
 const stress=crowded.reduce((v,n)=>v+excess(n),0)
 const complete=reached.size===sources.size
 const skills=goals.reduce((v,g,i)=>v+(best[i]?g[2]:0),0)
 const paths=found.map(p=>p.path)
 const sequence=paths.some(p=>p.some((id,i)=>[3,6,8].includes(node(id).k)&&p.slice(i+1).some(j=>node(j).k===2)))
 const strength=[...used].reduce((v,e)=>v+e.w-.1,0)/(used.size||1)
 const base=[40,40,36,34,34,30][s.stage]
 const raw=base+skills+(sequence?8:0)+strength*6-stress*3
 const accuracy=reached.size?Math.min(complete?100:45,Math.max(1,Math.round(raw))):0
 const reward=accuracy>=90?3:accuracy>=70?2:accuracy>=50?1:0
 const depth=Math.max(2,...paths.map(p=>p.length-1))
 const branches=lanes.size
 const seconds=Math.max(5,Math.round(tasks[s.stage][2]*(1+.32*(depth-2)+.14*stress)*
  Math.max(1,load/capacity())/(1+.3*Math.max(0,branches-1)+.35*strength)))
 return {live,active,used,best,load,counts,crowded,accuracy,reward,seconds,ready:reached.size>0,complete}
}
function preview(a,b){
 const original=s.edges
 try{
  s.edges=original.map(e=>({...e}))
  const error=connect(a,b)
  return error?{error}:signals()
 }finally{s.edges=original}
}
function startRun(flow){
 if(!flow.ready||s.won||s.run||s.free)return
 const {seconds,accuracy,reward,load}=flow
 s.run={seconds,accuracy,reward,load,elapsed:0}
}
function cluster(dt,flow){
 for(const e of flow.used){
  if(e.w<.45)continue
  const a=node(e.a),b=node(e.b),dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)
  if(d<100)continue
  const step=dt*e.w*Math.min(1.4,(d-100)*.03)/d
  for(const [n,sign] of [[a,1],[b,-1]]){
   if(n.k===4)continue
   const x=n.x+sign*step*dx,y=n.y+sign*step*dy
   if(s.nodes.every(m=>m===n||Math.hypot(x-m.x,y-m.y)>85)){n.x=x;n.y=y}
  }
 }
}
function train(dt,flow){
 if(!s.free&&(!s.run||s.won))return []
 const changes=[]
 s.age+=dt
 for(const e of s.edges){
  if(flow.used.has(e)||s.free&&flow.live.has(e)){
   e.w=Math.min(1,e.w+dt*.075);e.idle=0;e.trained=true
  }else if(!e.manual||e.sleep){
   e.idle=(e.idle||0)+dt
   if(e.idle>(e.trained?90:15))e.w-=dt*(e.trained?.004:.006)
   if(e.w<=0){disconnect(e);changes.push('Слабая связь угасла')}
  }
 }
 for(const n of s.nodes){
  if(!flow.active.has(n.id)||(n.lv===3&&n.k!==5))continue
  n.xp+=dt
  if(n.k===5&&n.xp>=3){
   const source=around(n.id).map(node).find(m=>m.k<4&&flow.live.has(edge(n.id,m.id)))
   if(source){n.k=source.k===0||source.k===2?2:3;n.xp=0;changes.push('Новый нейрон · '+kinds[n.k])}
  }else if(n.k!==5&&n.xp>=14*n.lv){
   n.xp=0;n.lv++;changes.push(kinds[n.k]+' · уровень '+n.lv)
  }
 }
 if(s.run){
  const run=s.run
  run.elapsed+=dt
  if(run.elapsed>=run.seconds){
   s.accuracy=run.accuracy;s.reward=run.reward;s.points+=run.reward
   s.won=run.reward>0;s.run=null
  }
 }
 return changes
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

// Never read the release pointer from the offline game cache.
async function latestVersion(){
 const response=await fetch('./latest.json?check='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout?.(8000)})
 if(!response.ok)throw Error('Release unavailable')
 const {version}=await response.json()
 if(!/^\d+\.\d+\.\d+$/.test(version))throw Error('Invalid release')
 return version
}
function newer(a,b){
 return a.localeCompare(b,'en',{numeric:true})>0
}
function workerVersion(worker){
 return new Promise(resolve=>{
  if(!worker)return resolve(null)
  const channel=new MessageChannel()
  function done(value){clearTimeout(timer);channel.port1.close();resolve(value)}
  const timer=setTimeout(()=>done(null),1500)
  channel.port1.onmessage=({data})=>done(data)
  worker.postMessage('version',[channel.port2])
 })
}
async function installRelease(version,force=false){
 const sw=navigator.serviceWorker
 const current=await workerVersion(sw.controller)
 if(current&&(newer(current,version)||current===version&&!force))return current
 const url='./sw.js?v='+version+(force?'&check='+Date.now():'')
 const reg=await sw.register(url,{updateViaCache:'none'})
 for(let i=0;i<150;i++){
  if(sw.controller&&sw.controller===reg.active&&reg.active.state==='activated'){
   const active=await workerVersion(reg.active)
   if(active&&(active===version||newer(active,version)))return active
  }
  await new Promise(resolve=>setTimeout(resolve,120))
 }
 throw Error('Activation timed out')
}

// The visible camera follows the same processing clock as its task.
function drawScene(canvas,index,job){
 const c=canvas.getContext('2d'),p=job.progress,ink=jobColors[index]
 const id=plate(job.done+index*37),white='#eaf7ff',night='#09172c'
 c.setTransform(2,0,0,2,0,0)
 c.lineCap='round';c.lineJoin='round'
 function rect(x,y,w,h,color,r=0){
  c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
 }
 function line(x,y,u,v,color,w=1){
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
 }
 function circle(x,y,r,color){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()
 }
 function light(x,y,r,color){
  const glow=c.createRadialGradient(x,y,0,x,y,r)
  glow.addColorStop(0,color);glow.addColorStop(1,color.slice(0,7)+'00')
  circle(x,y,r,glow)
 }
 function label(text,x,y,size,color=white){
  c.fillStyle=color;c.textAlign='center';c.font='bold '+size+'px system-ui';c.fillText(text,x,y)
 }
 function target(x,y,w,h,color=ink){
  for(const a of [-1,1])for(const b of [-1,1]){
   const u=x+a*w/2,v=y+b*h/2
   line(u,v,u-a*10,v,color,2);line(u,v,u,v-b*8,color,2)
  }
 }
 function badge(text,x,y,w=112){
  rect(x-w/2,y-14,w,23,night,6);label(text,x,y+2,12,ink)
 }
 function car(x,y,color,k=1){
  c.save();c.translate(x,y);c.scale(k,k)
  rect(-31,-13,64,32,'#02081ca1',9)
  for(const u of [-19,18])for(const v of [-14,10])rect(u-5,v,11,5,'#030c1f',2)
  rect(-30,-13,60,26,color,7);rect(-28,-11,54,2,'#ffffff80',1)
  rect(-19,-11,35,22,'#10253e',5);rect(-12,-10,20,20,color,3)
  line(11,-8,13,5,'#aedfff85',2)
  for(const v of [-9,5]){
   rect(-30,v,3,5,'#ff606e',1);rect(26,v,4,5,'#fffce4',1)
   light(30,v+2,10,'#fffbe56a')
  }
  c.restore()
 }
 function highway(lanes,speed){
  rect(0,12,360,160,'#233957')
  for(let n=0;n<=lanes;n++){
   const y=16+152*n/lanes
   if(!n||n===lanes)line(0,y,360,y,'#84a5c6',2)
   else for(let j=-1;j<10;j++){
    const x=j*44-(p*speed)%44
    line(x,y,x+23,y,'#91a9bc99',2)
   }
  }
 }
 function scan(x,y,w,h){
  const u=x+w*p
  rect(x,y,w*p,h,ink+'22');line(u,y,u,y+h,ink,2);light(u,y+h/2,24,ink+'55')
 }
 function gate(x,y,f){
  rect(x-7,y-13,14,26,'#587797',3)
  c.save();c.translate(x,y);c.rotate(-Math.min(1,Math.max(0,f))*1.5)
  rect(-4,0,8,75,white,2)
  for(let j=6;j<70;j+=16)rect(-4,j,8,8,'#fa5c6c')
  c.restore()
  circle(x,y,6,f>0?'#69ffb4':'#ff796f')
 }
 rect(0,0,360,184,night)
 light(165,88,208,ink+'29')
 switch(index){
  case 1:{
   // Access list and lift barrier.
   highway(2,0)
   const x=40+110*Math.min(1,p*2)+240*Math.max(0,p-.65)*2.7
   car(x,55,ink,1.2);car(280,132,'#547ea5')
   gate(222,22,(p-.49)*7)
   rect(206,101,33,63,'#40536a',6);rect(211,107,23,42,night,4)
   for(let j=0;j<4;j++)line(215,115+j*9,229,115+j*9,'#669bc9',2)
   badge(id,103,130)
   target(103,127,122,32);scan(47,115,112,23)
   badge(p<.5?'Проверка':'Въезд',295,93,94)
   break
  }
  case 2:{
   // Low-light camera, finding a plate among headlight flares.
   for(let j=0;j<26;j++)rect(j*15,15+Math.sin(j*17)*13,12,50,'#13223e')
   for(let j=0;j<16;j++)light(j*24,45+Math.sin(j*23)*16,9,'#ffb85b99')
   rect(0,63,360,121,'#091326')
   for(const x of [25,330]){light(x,94,39,'#afccff88');circle(x,94,6,white)}
   rect(64,73,232,75,'#354d71',16);rect(98,40,163,50,'#4a6990',21);rect(106,46,147,36,'#122642',14)
   rect(102,91,156,43,'#0b182f',9)
   for(let j=0;j<5;j++)line(109,96+j*7,250,96+j*7,'#466181')
   for(const x of [88,272]){
    rect(x-17,91,34,16,white,5)
    light(x,99,88-57*p,'#fff7c9');light(x,99,52-32*p,white)
    for(let j=0;j<6;j++)rect(x-13-j*2,151+j*5,26+j*4,2,'#ffecb84a')
   }
   rect(124,111,112,25,white,4)
   label(id.split('').map((ch,j)=>j<=p*id.length?ch:'·').join(''),180,129,16,night)
   target(180,123,127,35);scan(122,110,116,26)
   break
  }
  case 3:{
   highway(3,352)
   car(400-p*490,42,'#7791bb',.85);car(245-p*220,143,'#a67098',.92)
   const x=49+210*p
   car(x,92,ink);target(x,92,76,42)
   c.setLineDash([5,5]);line(x+35,92,x+93,92,ink,2);c.setLineDash([])
   circle(x+93,92,4,ink);badge('+'+(1-p*.5).toFixed(1)+' с',x+67,64,60)
   badge((82+job.done%35)+' км/ч',x,133,79)
   break
  }
  case 4:{
   // Match the live plate to a changing list of records.
   rect(12,19,145,146,'#1d3451',10)
   car(84,65,'#ffa7b5',1.65)
   rect(25,110,119,27,white,5);label(id,84,129,16,night)
   target(84,123,130,38);scan(25,110,119,27)
   const active=Math.min(4,Math.floor(p*6))
   for(let j=0;j<5;j++){
    const y=28+j*32
    rect(182,y-12,163,26,j===active?ink+'45':'#09182d',6)
    circle(196,y+1,3,j===active?ink:'#557699')
    label(j===4?id:plate(73+j+job.done),265,y+6,14,j===active?white:'#8ba3bc')
   }
   line(150,123,174,123,ink,2);line(174,123,174,29+active*32,ink,2);line(174,29+active*32,191,29+active*32,ink,2)
   break
  }
  case 5:{
   highway(1,176)
   for(let i=0;i<9;i++){
    const x=i*48-(p*192)%48
    rect(x,4,26,5,'#c7eaff',2);light(x+12,8,34,'#8acfff66')
    rect(x,174,26,5,'#c7eaff',2)
   }
   const gap=154-129*Math.sin(p*Math.PI)
   const x=264-gap-60,alert=gap<61?'#ff7575':ink
   car(x,92,'#94cbff');car(264,92,'#ffb66a')
   line(x+30,92,234,92,alert,2)
   for(const u of [x+30,234])line(u,82,u,102,alert,2)
   badge(Math.round(gap/3)+' м',(x+264)/2, 54,66)
   badge(gap<61?'Риск столкновения':'Дистанция',180,143,155)
   break
  }
  case 6:{
   target(93,91,116,137)
   circle(93,155,43,'#284b74');rect(82,97,22,36,'#c18872',7)
   circle(93,68,37,'#141b31');rect(61,46,64,70,'#e1ab89',28)
   rect(58,34,68,23,'#18223c',12)
   for(const x of [80,106]){circle(x,73,3,night);line(x-6,65,x+5,64,'#704e49',2)}
   line(93,78,90,91,'#ae715d',2);line(85,100,101,100,'#8b4549',2)
   for(const [x,y] of [[80,73],[106,73],[93,90],[85,100],[101,100]]){
    line(93,90,x,y,ink+'aa');circle(x,y,2,white)
   }
   line(38,28+126*p,148,28+126*p,ink,2)
   for(let j=0;j<38;j++){
    const h=4+32*Math.abs(Math.sin(j*.32+p*14)*Math.cos(j*2+p*19))
    line(185+4*j,86-h,185+4*j,86+h,j/38<p?ink:'#47618b',2)
   }
   badge('Голос',260,149,80)
   break
  }
  case 7:{
   highway(2,0)
   for(const x of [25,101,177])car(x+76*p,55,x===177?ink:'#6583a2')
   for(const x of [13,96,179])car(x+56*p,132,'#6583a2')
   gate(288,20,(p-.69)*6);gate(288,96,0)
   target(177+76*p,55,68,42)
   for(const x of [66,180,294]){
    rect(x-47,82,94,20,night,5)
    const j=(x-66)/114
    circle(x-35,92,3,p>(j+1)/4?'#64ffe1':'#7685a8')
    label(['Камера','База','Допуск'][j],x+5,96,11)
   }
   break
  }
 }
}

// Parallel tasks combine the skills reached by each input.
const streaming=location.hash!=='#experiments'
const roles={
 0:['Изображение','Кадры с камеры. Проведите линию от изображения к навыку, чтобы отправить ему кадры.'],
 8:['Распознавание','Читаю номера и узнаю объекты на изображении.'],
 2:['Память','Сверяю номер, лицо или голос с записями в базе.'],
 3:['Логика','Принимаю решение по правилам. Например, открывать ли шлагбаум.'],
 6:['Внимание','Выделяю нужную машину среди других машин и бликов.'],
 7:['Прогноз','Предсказываю, где окажется машина через секунду.'],
 1:['Звук','Запись голоса водителя. Соедините звук с памятью, чтобы сверить голос с образцом.'],
}
if(streaming)for(const [k,[name,description]] of Object.entries(roles)){
 kinds[k]=name;details[k]=description
}
const cameras=[
 {name:'Парковка',price:5,need:0,seconds:12,base:32,skills:[[8,64]],hint:'Прочитать номер на въезде.'},
 {name:'Пропускной пункт',price:8,need:0,seconds:18,base:16,skills:[[8,24],[2,28],[3,28]],hint:'Сверить номер со списком и решить, открыть ли шлагбаум.'},
 {name:'Ночная улица',price:10,need:25,seconds:16,base:18,skills:[[6,42],[8,36]],hint:'Выделить машину в свете фар и прочитать номер.'},
 {name:'Трасса',price:15,need:130,seconds:20,base:14,skills:[[6,25],[8,23],[7,34]],hint:'Выделить автомобиль и предсказать его положение.'},
 {name:'Поиск угнанных авто',price:22,need:380,seconds:25,base:16,skills:[[8,29],[2,51]],min:80,hint:'Сверить номер с базой розыска. Оплата от 80%.'},
 {name:'Тоннель',price:25,need:900,seconds:23,base:14,skills:[[6,22],[8,18],[7,25],[3,17]],hint:'Предсказать сближение машин и решить, когда включить предупреждение.'},
 {name:'Проверка водителя',price:32,need:1650,seconds:29,base:12,skills:[[8,22],[2,27],[2,35,1]],hint:'Сверить лицо и голос водителя с образцами.'},
 {name:'Пограничный контроль',price:50,need:2800,seconds:36,base:12,skills:[[6,17],[8,22],[2,23],[3,22]],min:90,hint:'Найти автомобиль в очереди, сверить номер и разрешить проезд. Оплата от 90%.'}
]
const places={0:[180,65],8:[180,191],2:[65,305],3:[295,305],6:[59,122],7:[301,122],1:[180,355]}
const counter=()=>({progress:0,done:0,hits:0,earned:0})
function area(k,id){
 const [x,y]=places[k]
 return {id,k,x,y,lv:1,xp:0}
}
function newStream(){
 return {...fresh(),nodes:[0,8,2,3].map(k=>area(k,k)),stream:true,unlocked:2,points:0,stage:1,done:0,hits:0,earned:0,gpu:0,cpu:0,ram:0,jobs:cameras.map(counter),
  edges:[{a:0,b:8,w:.1}]}
}
function prepareStreams(){
 s.unlocked=Math.max(s.unlocked,cameras.filter(c=>s.hits>=c.need).length)
 s.stage=1
 for(const [count,k] of [[3,6],[4,7],[7,1]])if(s.unlocked>=count&&!s.nodes.some(n=>n.k===k))
  s.nodes.push(area(k,s.serial++))
}
// Trace each source once. Each reachable skill contributes directly.
// A path cannot feed its own signal back into a skill to earn a bonus.
function traceInputs(){
 const paths=[]
 function walk(start,n,links,visited){
  for(const e of s.edges){
   if(e.sleep||e.a!==n.id||visited.includes(e.b))continue
   const target=node(e.b)
   if(isInput(target))continue
   const chain=[...links,e]
   paths.push({source:start.k,k:target.k,id:e.b,input:e.a,links:chain})
   walk(start,target,chain,[...visited,e.b])
  }
 }
 for(const n of s.nodes)if(isInput(n))walk(n,n,[],[n.id])
 return paths.sort((a,b)=>a.links.length-b.links.length)
}
// Only direct, meaningful handoffs earn a bonus. Count a wire once per job.
const handoffs=new Map([['6>8',.1],['8>7',.1],['8>2',.1],['2>3',.1],['7>3',.2]])
function route(camera,paths){
 const best=camera.skills.map(([k,,source=0])=>paths.find(p=>p.source===source&&p.k===k)||null)
 const used=new Set()
 const include=p=>p.links.forEach(e=>used.add(e))
 const visual=paths.find(p=>p.source===0)
 if(!visual)return {best:best.map(()=>null),used,accuracy:0,seconds:camera.seconds,synergy:null}
 const found=best.filter(Boolean)
 if(!found.some(p=>p.source===0))include(visual)
 found.forEach(include)
 // Two complementary incoming channels are enough. Extra wires cannot stack bonuses.
 let synergy=null
 for(const main of found){
  const second=paths.find(p=>p.id===main.id&&p.input!==main.input&&
   camera.skills.some(([k,,source=0])=>k===p.k&&source===p.source)&&
   (isInput(node(p.input))||camera.skills.some(([k])=>k===node(p.input).k)))
  if(!second)continue
  include(second)
  synergy={id:main.id,inputs:[main.input,second.input]}
  break
 }
 const bonuses=new Map()
 for(const p of paths){
  const from=node(p.input).k
  const boost=handoffs.get(from+'>'+p.k)
  const line=p.links.at(-1)
  if(!boost||bonuses.has(line)||p.source!==0||!found.some(g=>g.k===p.k&&g.source===0))continue
  if(from!==7&&!found.some(g=>g.k===from&&g.source===0))continue
  include(p)
  bonuses.set(line,boost)
 }
 const raw=camera.skills.reduce((total,g,i)=>total+(best[i]?g[1]:0),camera.base)
 const accuracy=Math.min(100,Math.round(raw+(synergy?4:0)))
 const speed=1+.08*Math.max(0,found.length-1)
 return {best,used,accuracy,bonuses,seconds:camera.seconds/speed/(synergy?1.15:1),synergy}
}
const usd=n=>(n<0?'−':'')+'$'+Math.abs(n).toLocaleString('en-US',{maximumFractionDigits:1})
const signed=n=>(n>0?'+':'')+usd(n)
const tenth=n=>Math.round(n*10)/10
const speedText=n=>n.toFixed(1).replace('.',',')
const parts={
 gpu:{title:'Видеокарта',cost:[25,100,350,1000,4000,12000],color:'#62edff'},
 cpu:{title:'Процессор',cost:[40,150,500,1600,5500],color:'#c49cff'},
 ram:{title:'Оперативная память',cost:[20,90,320],color:'#74ffd1'}
}
const hardwarePrice=k=>parts[k].cost[s[k]]
const queueLimit=()=>12*(1+s.ram)
function buyPart(k){
 const price=hardwarePrice(k)
 if(!price||s.points<price)return false
 s.points-=price;s[k]++;return true
}
function partForecast(k){
 if(!hardwarePrice(k))return null
 s[k]++
 try{return parallelFlow()}finally{s[k]--}
}
function plate(index){
 const chars='АВЕКМНОРСТУХ'
 const letter=i=>chars[(index*i+3*i)%chars.length]
 return letter(7)+' '+String((index*379+487)%1000).padStart(3,'0')+' '+letter(5)+letter(11)
}
// Requests per minute. Source and output bandwidth is shared across all feeds.
function throughput(n){
 if(isInput(n))return 125+125*s.cpu
 const limits=n.k===2?[32,105,310]:[46,135,360]
 return Math.round(limits[n.lv-1]*(1+s.cpu*.25)*(n.k===2?1+s.ram*.5:1))
}
function parallelFlow(){
 const paths=traceInputs()
 // Extra signal routing consumes time even when all neurons are at capacity.
 const efficiency=.98**Math.max(0,s.edges.filter(e=>!e.sleep).length-1)
 const traffic=new Map(s.nodes.map(n=>[n.id,{limit:throughput(n),demand:0,parts:[],ratio:0}]))
 const jobs=cameras.slice(0,s.unlocked).map((camera,i)=>{
  const f=route(camera,paths)
  const ids=new Set([...f.used].flatMap(e=>[e.a,e.b]))
  const working=ids.has(0)
  if(!working)ids.clear()
  const demand=working?Math.min(90,120/f.seconds*(1+s.gpu*.65)):0
  for(const id of ids){
   const meter=traffic.get(id)
   meter.parts.push({i,volume:demand})
   meter.demand+=demand
  }
  return {...f,ids,demand}
 })
 for(const m of traffic.values())m.ratio=m.demand/m.limit
 for(const [i,j] of jobs.entries()){
  const camera=cameras[i]
  const peak=Math.max(0,...[...j.ids].map(id=>traffic.get(id).ratio))
  const factor=efficiency*(1+[...(j.bonuses?.values()||[])].reduce((sum,b)=>sum+b,0))
  j.demand*=factor
  j.ceiling=peak?j.demand/peak:0
  j.rate=Math.min(j.demand,j.ceiling)
  j.accuracy=j.rate?j.accuracy:0
  j.eligible=j.accuracy>=(camera.min||1)
  j.income=j.eligible?tenth(j.rate*j.accuracy/100*camera.price):0
 }
 const total=key=>jobs.reduce((sum,j)=>sum+j[key],0)
 const rate=total('rate')
 const used=new Set(jobs.flatMap(j=>j.demand?[...j.used]:[]))
 const active=new Set(jobs.flatMap(j=>[...j.ids]))
 const links=new Map([...used].map(e=>[e,[]]))
 jobs.forEach((job,i)=>{if(job.rate)for(const e of job.used)links.get(e).push(i)})
 const crowded=s.nodes.filter(n=>traffic.get(n.id).ratio>1.000001)
 crowded.sort((a,b)=>traffic.get(b.id).ratio-traffic.get(a.id).ratio)
 const combined=new Set(jobs.flatMap(j=>j.synergy?[j.synergy.id]:[]))
 return {...jobs[0],jobs,efficiency,combined,links,traffic,crowded,rate,income:tenth(total('income')),live:used,active,used,
  accuracy:rate?Math.round(jobs.reduce((v,j)=>v+j.accuracy*j.rate,0)/rate):0}
}
function loadPercent(m){
 return Math.max(m.ratio>1?101:0,Math.round(100*m.ratio))+'%'
}
function snapshot(f){
 return f.jobs.map(j=>({income:j.income,rate:j.rate,accuracy:j.accuracy}))
}
function rememberChange(previous,next){
 if(!previous?.jobs)return
 if(previous.jobs.length!==next.jobs.length){s.reference=null;return}
 if(next.jobs.some((j,i)=>j.income!==previous.jobs[i].income||j.rate!==previous.jobs[i].rate||j.accuracy!==previous.jobs[i].accuracy))
  s.reference=snapshot(previous)
}
const missedFrames=new WeakSet()
function tickStream(dt,f,random=Math.random){
 let changed=false
 for(const [i,j] of f.jobs.entries()){
  const job=s.jobs[i]
  // A bounded input buffer prevents an unbounded backlog on a slow network.
  if(!j.demand){job.queue=0;continue}
  const incoming=(job.queue||0)+dt*j.demand/60
  const processed=Math.min(incoming,dt*j.ceiling/60)
  job.queue=Math.min(queueLimit(),incoming-processed)
  job.progress+=processed
  while(job.progress>=1){
   job.progress--
   const ok=random()*100<j.accuracy
   const paid=ok&&j.eligible?cameras[i].price:0
   job.done++;s.done++
   if(ok){job.hits++;s.hits++}
   job.earned+=paid;s.earned+=paid;s.points+=paid
   job.last=paid;job.correct=ok
   if(!ok)missedFrames.add(job)
   changed=true
  }
 }
 if(!changed)return
 if(cameras[s.unlocked]?.need<=s.hits){
  const name=cameras[s.unlocked].name
  prepareStreams()
  return 'Новая задача · '+name
 }
 return 'done'
}
const jobColors=['#5deaff','#ad97ff','#ffd484','#70ffc1','#ff96ac','#ffac68','#82b6ff','#e7a0ff']
const jobArt=[
 'M5 21V3h8a5 5 0 0 1 0 10H5',
 'M3 19V9h4v10M7 9l13-5 1 4-14 5M12 8l2 2m2-4 2 2M1 20h8',
 'M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11ZM17 3v6m-3-3h6',
 'M8 3 3 21M16 3l5 18M12 3v4m0 4v3m0 4v3',
 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6M7 10h6',
 'M2 20V12a10 10 0 0 1 20 0v8h-4v-8a6 6 0 0 0-12 0v8ZM12 14v2m0 3v2',
 'M15 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM3 21a8 7 0 0 1 13-5m-1 3 2 2 5-6',
 'M12 2 3 6v6q1 6 9 10 8-4 9-10V6ZM8 12l3 3 5-6'
]
function jobIcon(i){
 return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+jobArt[i]+'"/></svg>'
}
let showingFeed=false,focusIndex=-1
let timeScale=1
function setupStream(){
 const main=document.querySelector('main')
 main.classList.add('stream')
 const header=main.querySelector('header')
 header.querySelector('h1').replaceWith($('mission'))
 $('balance').outerHTML='<div id="wallet"><b id="balance"></b><span id="perMinute"></span></div><button id="upgrades">'+icon('up')+'<span>Улучшения</span></button>'
 $('upgrades').onclick=shop
 $('pause').insertAdjacentHTML('beforebegin','<button id="pace" aria-label="Скорость игры ×1">×1</button>')
 $('pace').onclick=()=>{
  timeScale=({1:2,2:5,5:10,10:1})[timeScale]
  $('pace').textContent='×'+timeScale
  $('pace').setAttribute('aria-label','Скорость игры ×'+timeScale)
  $('pace').classList.toggle('fast',timeScale>1)
 }
 $('tip').remove()
 main.insertAdjacentHTML('beforeend','<div id="advice"><button id="tip"></button><button id="hideTip" aria-label="Скрыть подсказку">✕</button></div>')
 $('hideTip').onclick=()=>{s.hideTip=true;clearSelection();refresh()}
 $('release').replaceChildren($('version'))
 $('release').setAttribute('aria-label','Проверить обновления')
 field.append($('release'),$('center'))
 $('center').setAttribute('aria-label','Вернуть сеть в центр')
 $('center').innerHTML=icon('center')
 field.insertAdjacentHTML('beforeend','<button id="boost" hidden>'+icon('up')+'<span>$15</span></button>')
 // A touch on the edge of a tile can end over the newly displayed button.
 let pressedNode=null
 $('boost').onpointerdown=()=>{pressedNode=selected}
 $('boost').onpointercancel=()=>{pressedNode=null}
 $('boost').onclick=event=>{
  const pressed=pressedNode
  pressedNode=null
  if(event.detail&&pressed!==selected)return
  if(!selected||paused||selected.lv>=3)return
  if(s.points<neuronPrice(selected))return toast('Нужно $'+neuronPrice(selected)+' для усиления')
  upgrade(selected)
 }
 header.insertAdjacentHTML('afterend',`
 <aside id="rail" aria-label="Задания">
  <button id="unfold" aria-label="Развернуть задачи" aria-controls="feed"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 6-6 6 6 6m6-12-6 6 6 6"/></svg></button>
  <div id="shortcuts">${cameras.map((c,i)=>`<button id="task${i}" style="--ink:${jobColors[i]}" aria-controls="feed" title="${c.name}"><span><i class="liquid"></i>${jobIcon(i)}</span><i class="orbit" aria-hidden="true"></i></button>`).join('')}</div>
 </aside>
 <button id="shade" aria-label="Свернуть задачи" tabindex="-1" hidden></button>
 <section id="feed" aria-label="Задачи" inert>
  <div id="drawerHead"><strong>Задачи</strong><span id="taskCount"></span><button id="fold" aria-label="Закрыть панель">✕</button></div>
  <div id="feedScroll">
  <div id="jobs"></div><div id="camera" hidden>
   <div class="camHead"><span id="camName"></span><span id="camCount"></span></div>
   <canvas id="scene" width="720" height="368" hidden></canvas>
   <svg id="parking" viewBox="0 0 360 184" aria-hidden="true">
    <defs>
     <linearGradient id="paint" x2="0" y2="1"><stop stop-color="#acdaff"/><stop offset=".43" stop-color="#466c9d"/><stop offset="1" stop-color="#14213b"/></linearGradient>
     <linearGradient id="glass" x2=".3" y2="1"><stop stop-color="#061329"/><stop offset="1" stop-color="#263952"/></linearGradient>
    </defs>
    <path d="M112 0 4 184M248 0l108 184" stroke="#6288af" stroke-width="3" opacity=".5"/>
    <path d="M95 0 -20 184M265 0l115 184" stroke="#92cffb" stroke-width="4" stroke-dasharray="20 24" id="lanes"/>
    <ellipse cx="180" cy="162" rx="123" ry="14" fill="#030816"/>
    <g fill="#060919"><rect x="76" y="118" width="32" height="50" rx="7"/><rect x="252" y="118" width="32" height="50" rx="7"/></g>
    <path d="M74 145V90Q74 81 94 70L113 35Q119 23 137 23H223Q241 23 247 35L266 70Q286 81 286 90V145Q286 155 270 155H90Q74 155 74 145" fill="url(#paint)" stroke="#9cbfe5"/>
    <path d="M105 68L122 36Q125 31 140 31H220Q235 31 238 36L255 68Z" fill="url(#glass)"/>
    <path d="M113 63H247M118 54H242M123 45H237" stroke="#93b6cd" opacity=".19"/>
    <path d="M78 87Q180 96 282 87L278 113H82Z" fill="#132438"/>
    <path d="M83 95l47 4 9 8H90ZM277 95l-47 4-9 8h49Z" fill="#ff526d" stroke="#ffabac" stroke-width="2"/>
    <path d="M87 144H273" stroke="#0a1121" stroke-width="8" stroke-linecap="round"/>
    <rect x="131" y="111" width="98" height="26" rx="4" fill="#edf6ff"/>
    <text id="camPlate" x="180" y="130" font-size="17" font-weight="800" text-anchor="middle" fill="#0b1321"></text>
    <path d="M122 115v-12h14m88 0h14v12m0 18v12h-14m-88 0h-14v-12" stroke="#76ffe1" stroke-width="2" fill="none"/>
    <path id="laser" d="M113 103H247" stroke="#76ffe1" stroke-width="2"/>
   </svg>
  </div>

  </div>
 </section>`)
 $('unfold').onclick=()=>openDrawer()
 $('shade').onclick=$('fold').onclick=closeDrawer
 cameras.forEach((_,i)=>$('task'+i).onclick=()=>openDrawer(i))
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&showingFeed&&!dlg.open)closeDrawer()
 })
 for(const region of [$('rail'),$('feed')]){
  let start
  region.addEventListener('pointerdown',e=>{start={x:e.clientX,y:e.clientY}})
  region.addEventListener('pointercancel',()=>{start=null})
  region.addEventListener('pointerup',e=>{
   if(!start||Math.abs(start.y-e.clientY)>45)return
   const dx=e.clientX-start.x
   if(!showingFeed&&dx< -32)openDrawer()
   else if(showingFeed&&dx>55)closeDrawer()
   start=null
  })
 }
 $('tip').onclick=()=>selected?inspect(selected):openDrawer(Number($('tip').dataset.job))
 $('mission').onclick=()=>openDrawer()
 $('center').onclick=()=>{clearSelection();center();refresh()}
}
function positionBoost(){
 const el=$('boost')
 el.hidden=!selected||isInput(selected)||selected.lv>=3||paused||!!radialNode||!!drag||!!pinch
 if(el.hidden)return
 const {x,y}=project(selected)
 if(x<0||x>W||y<0||y>H){el.hidden=true;return}
 // Keep the touch target clear of neighbouring nodes and the centre of the selected one.
 const radius=(isInput(selected)?28:20)*clamp(base*zoom,.74,2.4)+(selected.lv-1)*1.3
 let best=-Infinity,point
 const badge=isInput(selected)||flow.crowded.includes(selected)
 const angles=badge?[0,Math.PI,-.35,-2.8,.8,2.34]:[-.8,-2.34,0,Math.PI,.8,2.34,-1.57,1.57]
 for(const angle of angles){
  const u=clamp(x+Math.cos(angle)*(radius+20),25,W-25)
  const v=clamp(y+Math.sin(angle)*(radius+20),24,H-24)
  const space=Math.min(...s.nodes.filter(n=>n!==selected).map(n=>dist({x:u,y:v},project(n))))
  const score=Math.min(62,space)-Math.max(0,radius+13-Math.hypot(u-x,v-y))*4
  if(score>best){best=score;point={x:u,y:v}}
 }
 el.style.left=Math.round(point.x)+'px'
 el.style.top=Math.round(point.y)+'px'
}
function setDrawer(open){
 showingFeed=open
 focusIndex=open?expanded:-1
 document.querySelector('main').classList.toggle('watching',open)
 $('shade').hidden=!open
 $('feed').inert=!open
 for(const el of document.querySelectorAll('main > :not(#feed):not(#shade)'))el.inert=open
 $('unfold').setAttribute('aria-expanded',open)

 refresh();buzz()
}
function openDrawer(i=-1){
 cancelGesture();clearSelection()
 expanded=i
 setDrawer(true)
 $('fold').focus({preventScroll:true})
 scrollJob()
}
function closeDrawer(){
 setDrawer(false)
 $('unfold').focus({preventScroll:true})
}
function scrollJob(){
 const list=$('feedScroll')
 if(expanded<0){list.scrollTop=0;return}
 const y=$('job'+expanded).getBoundingClientRect().top-list.getBoundingClientRect().top
 list.scrollTop+=y-5
}
function updateRail(){
 const next=cameras[s.unlocked]
 $('taskCount').textContent=s.unlocked+' / '+cameras.length+(next?' · '+s.hits+' из '+next.need+' ✓':'')
 for(const [i,c] of cameras.entries()){
  const el=$('task'+i),j=flow.jobs[i]
  el.classList.toggle('locked',!j)
  const issue=j?jobIssue(i,j):''
  el.classList.toggle('stopped',!j?.rate)
  el.classList.toggle('dry',!j?.accuracy)
  if(j&&missedFrames.delete(s.jobs[i])){
   el.animate([{color:'#ff5068'},{color:'#ff5068',offset:.48},{color:'#45efaa'}],320)
  }
  el.setAttribute('aria-label',c.name+(j?', точность '+j.accuracy+'%'+(issue?', '+issue:''):', откроется после '+c.need+' верных ответов'))
  el.title=c.name+(issue?' · '+issue:'')
  el.style.setProperty('--level',(j?j.accuracy:0)+'%')
 }
}
function jobIssue(i,j){
 if(!j.rate)return 'Нет сигнала от камеры'
 if(!j.eligible)return 'Для оплаты нужно '+cameras[i].min+'%'
 if(s.jobs[i].correct===false)return 'Ошибка в последнем ответе'
 if(j.rate+.001<j.demand)return 'Перегрузка'
 return j.best.includes(null)?'Не хватает навыка':''
}
function moveCursors(){
 for(let i=0;i<s.unlocked;i++){
  const marker=$('task'+i).lastElementChild
  marker.style.transform='rotate('+s.jobs[i].progress+'turn)'
 }
}
let expanded=-1
function difference(value){
 return '<span class="change '+(value<0?'loss':value>0?'gain':'')+'">'+(value?signed(value):'±$0')+'</span>'
}
function expandJob(i){
 expanded=expanded===i?-1:i
 focusIndex=expanded
 $('camera').hidden=expanded<0
 renderJobs()
 if(expanded>=0)scrollJob()
}
function renderJobs(){
 const list=$('jobs')
 if(list.childElementCount!==cameras.length){
  list.innerHTML=cameras.map((c,i)=>`<article class="job" id="job${i}">
  <button onclick="expandJob(${i})" aria-expanded="false">
   <span class="jobHead"><span><i class="taskArt" style="color:${jobColors[i]}">${jobIcon(i)}</i>${c.name}</span><strong></strong></span>
   <span class="jobData"></span><span class="track"><i></i></span>
  </button><div class="details" hidden></div></article>`).join('')
 }
 for(const [i,c] of cameras.entries()){
  const row=$('job'+i),btn=row.querySelector('button'),j=flow.jobs[i],job=s.jobs[i]
  const ref=s.reference?.[i],open=expanded===i
  row.classList.toggle('locked',!j)
  row.classList.toggle('open',open)
  btn.setAttribute('aria-expanded',open)
  const amount=row.querySelector('strong')
  const revenue=j?usd(j.income)+'/мин':c.need+' верных'
  if(amount.textContent!==revenue)amount.textContent=revenue
  const stats=row.querySelector('.jobData')
  const line=j?'<span>'+speedText(j.rate)+' ном./мин</span><span>'+j.accuracy+'%</span>'+
   (ref?difference(tenth(j.income-ref.income)):j.eligible?'<span>'+usd(c.price)+' / шт.</span>':'<span class="loss">'+(j.rate?'Нужно '+c.min+'%':'Нет пути')+'</span>'):
   '<span>Осталось '+(c.need-s.hits)+'</span><span>'+usd(c.price)+' / шт.</span>'
  if(stats.innerHTML!==line)stats.innerHTML=line
  row.querySelector('.track i').style.width=(j?job.progress:s.hits/c.need)*100+'%'
  const details=row.querySelector('.details')
  details.hidden=!open
  if(!open)continue
  let info=details.querySelector('.jobInfo')
  if(!info){info=document.createElement('div');info.className='jobInfo';details.append(info)}
  const congestion=j&&j.rate+0.001<j.demand?'Поступает '+speedText(j.demand)+'/мин · очередь '+Math.floor(job.queue||0)+' из '+queueLimit()+'<br>':''
  const comparison=ref?'Было · '+speedText(ref.rate)+' ном./мин · '+ref.accuracy+'% · '+usd(ref.income)+'/мин':''
  const routeText=c.skills.map(([k,w,source],index)=>(source?'<br>'+kinds[source]+' → ':index?' · ':'')+'<b class="'+(!j?'':j.best[index]?'gain':'missing')+'">'+(j?.best[index]?'✓ ':'')+kinds[k]+'</b>').join('')
  const step=j&&(!j.rate||j.best.includes(null))?nextLink(i,j):''
  const combo=j?.synergy
  const bonus=combo?'<div class="combo">✦ '+combo.inputs.map(id=>kinds[node(id).k]).join(' + ')+' → '+kinds[node(combo.id).k]+'<br>Синергия · +4 п. п. точности и +15% к скорости обработки</div>':''
  const text=bonus+(j?'<div class="thought">'+advice(i,j)+(step?'<b>Можно добавить · '+step+'</b>':'')+'</div>':'')+congestion+c.hint+'<br>'+routeText+
   '<br>'+usd(c.price)+' за верный ответ'+
   (comparison?'<br>'+comparison:'')
  if(info.innerHTML!==text)info.innerHTML=text
  if(!j){$('camera').hidden=true;continue}
  if($('camera').parentElement!==details)details.prepend($('camera'))
  $('camera').hidden=false
  $('parking').style.display=i?'none':'block'
  $('scene').hidden=i===0
  const issue=jobIssue(i,j)
  $('camName').textContent=issue||'● Обработка'
  $('camName').className=issue?(j.eligible&&job.correct!==false?'caution':'loss'):''
  $('camCount').textContent=job.last?'+'+usd(job.last):'№ '+(job.done+1)
 }
}
function animateJob(){
 if(!showingFeed||expanded<0||!flow.jobs[expanded])return
 const job=s.jobs[expanded]
 if(expanded)return drawScene($('scene'),expanded,job)
 $('camPlate').textContent=plate(job.done)
 $('laser').setAttribute('transform','translate(0 '+job.progress*42+')')
 $('lanes').setAttribute('stroke-dashoffset',job.progress*88)
}
function linkImpact(e){
 const sleep=e.sleep
 try{
  e.sleep=!sleep
  const next=signals()
  const gain=tenth(next.income-flow.income)
  const bonus=Math.max(0,...(sleep?next:flow).jobs.map(j=>j.bonuses?.get(e)||0))
  const effect=gain?signed(gain)+'/мин':zeroImpact(flow,next)
  return (bonus?'Бонус к скорости задач +'+Math.round(bonus*100)+'%<br>':'')+(sleep?'Включить':'Отключить')+' · '+effect
 }finally{e.sleep=sleep}
}
function zeroImpact(before,after){
 const change=tenth(100*(after.efficiency/before.efficiency-1))
 if(change)return 'Скорость '+(change>0?'+':'')+change+'%'
 return after.rate?'Доход прежний':'Нужен источник данных'
}
function incomeFloat(e,gain,combo,next){
 const p=e===true?{x:W/2,y:H/2}:trace(e)[10]
 const el=document.createElement('div')
 el.className='incomeFloat '+(gain>0?'gain':gain<0?'loss':'')
 el.textContent=(combo?'✦ Синергия · ':'')+(gain?signed(gain)+'/мин':zeroImpact(flow,next))
 const margin=Math.min(W/2,combo?120:69)
 el.style.left=clamp(p.x,margin,W-margin)+'px'
 el.style.top=clamp(p.y,85,H-28)+'px'
 field.append(el)
 el.onanimationend=()=>el.remove()
 setTimeout(()=>el.remove(),1900)
}
function renderStream(){
 $('balance').textContent=s.points>=1000000?'$'+tenth(s.points/1000000)+' млн':usd(s.points)
 $('perMinute').textContent=usd(flow.income)+'/мин'
 $('advice').hidden=!!s.hideTip
 $('center').hidden=zoom===1&&!pan.x&&!pan.y
 $('zoom').hidden=true
 $('tip').classList.toggle('inspectable',!!selected)
 if(selected&&!isInput(selected)){
  const price=neuronPrice(selected)
  $('boost').querySelector('span').textContent='$'+price
  $('boost').setAttribute('aria-label','Усилить · '+kinds[selected.k]+' за $'+price)
  $('boost').classList.toggle('poor',s.points<price)
 }
 positionBoost()
 updateRail()
 if(showingFeed)renderJobs()
 let tip='',step=''
 const bottleneck=flow.crowded[0]
 {
  const i=flow.jobs.findIndex(j=>!j.rate||j.best.includes(null))
  $('tip').dataset.job=i
  if(i>=0){
   const j=flow.jobs[i]
   step=(!j.rate||j.best.includes(null))?nextLink(i,j):''
   tip=cameras[i].name+' · '+advice(i,j)
  }else tip=flow.rate?'Все навыки подключены. Проверьте, какие линии замедляют сеть.':'Соедините изображение с любым навыком.'
  const feeds=(a,b)=>s.edges.some(e=>!e.sleep&&e.a===a&&e.b===b)
  if(!flow.jobs[1]?.synergy&&feeds(0,8)&&feeds(0,2)!==feeds(8,2)&&!edge(2,8)?.sleep){
   $('tip').dataset.job=1
   tip='Объедините кадр и номер в памяти для ускорения на 15%.'
   step=(feeds(0,2)?'Распознавание':'Изображение')+' → Память'
  }
  if(bottleneck&&!step)tip='Перегрузка · '+kinds[bottleneck.k]+' '+loadPercent(flow.traffic.get(bottleneck.id))+'. Откройте «Свойства» узла.'
 }
 if(selected)tip=isInput(selected)?kinds[selected.k]+' · '+throughput(selected)+'/мин · Свойства ›':kinds[selected.k]+' · '+(selected.lv===3?'максимум':'ур. '+selected.lv)+' · '+loadPercent(flow.traffic.get(selected.id))+' · Свойства ›'
 if(selected||paused)step=''
 $('tip').classList.toggle('warning',!step&&!paused&&!!bottleneck&&(!selected||flow.crowded.includes(selected)))
 if(paused)tip='Пауза · нажмите ▶, чтобы продолжить.'
 const message=tip+(step?' <b>'+step+'</b>':'')
 if($('tip').innerHTML!==message)$('tip').innerHTML=message
}
function advice(i,j){
 if(!j.rate)return 'Проведите линию от изображения к любому навыку.'
 const missing=cameras[i].skills.find((g,index)=>!j.best[index])
 if(missing){
  if(missing[2]===1)return 'Я вижу лицо, но не могу сверить голос с образцом.'
  return ({
   8:i===6?'Я вижу кадр, но не различаю лицо.':'Я вижу кадр, но не могу прочитать номер.',
   2:i===4?'Я читаю номер, но не могу сверить его с базой розыска.':i===6?'Я не могу сравнить лицо с фото из базы.':'Я читаю номер, но не знаю, есть ли он в списке.',
   3:i===5?'Я вижу опасность, но не знаю, когда включить предупреждение.':'Я сверил номер, но не знаю, открыть ли шлагбаум.',
   6:i===2?'Блики фар мешают мне выделить машину.':'Я теряю нужную машину среди других.',
   7:'Я вижу машину, но не знаю, где она окажется через секунду.'
  })[missing[0]]
 }
 const jam=flow.crowded.find(n=>j.ids.has(n.id))
 if(jam&&isInput(jam))return 'Улучшите процессор, чтобы ускорить передачу данных.'
 if(jam)return 'Я справляюсь, но узел «'+kinds[jam.k]+'» задерживает кадры.'
 return ['Я читаю номера на въезде.','Я сверяю номер и решаю, открыть ли шлагбаум.','Я различаю номера даже в свете фар.','Я предсказываю движение машины.','Я сверяю номера с базой розыска.','Я предупреждаю о риске столкновения.','Я сверяю и лицо, и голос.','Я проверяю автомобиль и решаю, разрешить ли проезд.'][i]
}
function nextLink(i,j=signals().jobs[i]){
 const goal=cameras[i].skills.find((g,index)=>!j.best[index])
 if(!goal)return ''
 return kinds[goal[2]??0]+' → '+kinds[goal[0]]
}
function areaGuide(){
 const group=source=>s.nodes.filter(n=>isInput(n)===source).map(n=>button(kinds[n.k]+' · '+(source?throughput(n)+'/мин':n.lv+' ур.'),details[n.k],'inspect(node('+n.id+'))')).join('')
 modal('Источники данных',group(true)+'<h3>Навыки сети</h3>'+group(false))
}
function focusedJob(){return flow?.jobs?.[focusIndex]}
function streamHelp(){
 modal('Как устроена сеть','<p>На прямоугольных экранах видны данные с камеры и микрофона. Проведите линию от экрана к круглому навыку. Деления показывают загрузку канала. Его мощность растёт с улучшением процессора. Подключайте навыки в любом порядке. Они могут работать параллельно.</p>'+
 '<p>Подведите палец к узлу для прогноза. В нём показаны точность самой изменившейся задачи и доход всей сети.</p>'+
 '<p>Синергия возникает, когда два разных полезных сигнала встречаются в одном узле. Передайте в память кадр с камеры и номер от распознавания. Задача получит до 4 дополнительных пунктов точности и 15% к скорости до учёта перегрузки. Бонус действует один раз на задачу.</p>'+
 '<p>Уровень жидкости в значке показывает точность. За один кадр точка делает полный оборот. При ошибке зелёный значок на мгновение вспыхивает красным. Коснитесь значка, чтобы увидеть обработку и причину предупреждения.</p>'+
 '<p>Каждый навык представлен одним узлом. Коснитесь нейрона и нажмите ↑. Второй уровень стоит $15, третий $100. Для просмотра нагрузки коснитесь строки «Свойства» внизу или удерживайте узел и выберите ⓘ. Усиление повышает пропускную способность. На втором уровне появляется серебряная рамка с двумя звёздами, на третьем — золотая с тремя. Видеокарта увеличивает поток кадров. Процессор повышает пропускную способность всех узлов. Оперативная память расширяет очередь и ускоряет сверку с базой. При перегрузке усильте узел или проведите для части задач более короткий путь.</p>'+
 '<p>Цвет искр соответствует значку в раскрытом списке задач. Чем больше кадров проходит по связи за минуту, тем плотнее и быстрее поток. Красные сигналы скапливаются в очереди.</p>'+
 '<p>Коснитесь линии, затем выберите действие. Линию можно отключить, включить или удалить. Каждая активная линия после первой снижает скорость сети на 2%. Прогноз → Логика ускоряет принятие решений на 20%. Внимание → Распознавание, Распознавание → Прогноз, Распознавание → Память и Память → Логика дают по 10% задачам, где нужны оба навыка.</p><p>Кнопка ×1 рядом с паузой переключает скорость игры. Доход указан за игровую минуту. В меню и при выборе улучшений сеть продолжает работать. Чтобы остановить её, нажмите паузу.</p>'+
 '<p>Доход за минуту зависит от скорости, точности и тарифа. Деньги поступают за верные ответы. Изменение дохода считается относительно последней правки.</p>'+button('Навыки сети','','areaGuide()'))
}
function loadPanel(n){
 const m=flow.traffic.get(n.id)
 const jam=m.ratio>1
 const incoming=around(n.id).filter(id=>edge(id,n.id).b===n.id).length
 const rows=m.parts.map(({i,volume})=>'<div class="loadRow"><span>'+cameras[i].name+'</span><b>'+speedText(volume)+'/мин</b></div>').join('')
 return `<section class="loadPanel ${jam?'jam':''}">
  <div class="loadRow"><b>${jam?'Перегрузка':'Загрузка'}</b><strong>${loadPercent(m)}</strong></div>
  <div class="meter"><i style="width:${Math.min(100,100*m.ratio)}%"></i></div>
  <div class="loadRow"><span>Поток / предел</span><b>${speedText(m.demand)} / ${m.limit} в мин</b></div>
  <div class="loadRow">${isInput(n)?'<span>Подключено навыков · '+around(n.id).length+'</span>':'<span>Источников · '+incoming+'</span><span>Получателей · '+(around(n.id).length-incoming)+'</span>'}</div>
  ${flow.combined.has(n.id)?'<div class="combo">✦ Синергия · два сигнала дополняют друг друга</div>':''}
  ${rows}
  ${jam&&isInput(n)?'<p>Канал перегружен. Улучшите процессор в разделе «Мой ПК».</p>':jam?'<p>Очередь замедляет обработку. '+(n.lv<3?'Усиление увеличит предел до '+throughput({...n,lv:n.lv+1})+'/мин. ':'')+'Попробуйте провести часть сигналов в обход этого узла.</p>':''}
 </section>`
}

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

// The film runs on its own clock. The game stays frozen behind the last shot.
let film=null
const filmKey='living.firstThought.1'
function firstScreening(){
 try{return !localStorage.getItem(filmKey)}catch{return true}
}
function playFilm(){
 if(film)return
 dlg.close()
 cancelGesture()
 const layer=document.createElement('section')
 layer.id='film'
 layer.setAttribute('aria-label','Первая мысль')
 layer.innerHTML='<canvas aria-hidden="true"></canvas><button id="filmSound"></button><button id="skipFilm">Пропустить ›</button><div id="subtitle" aria-live="polite"></div><i></i>'
 document.body.append(layer)
 document.querySelector('main').inert=true
 film={layer,canvas:layer.firstChild,elapsed:0,previous:null}
 const showSound=()=>{$('filmSound').textContent=playing&&sound?'♫ Выкл. звук':'♫ Вкл. звук'}
 showSound()
 $('filmSound').onclick=()=>{
  sound=!(playing&&sound)
  music(sound);audioStarted=sound;showSound();save()
 }
 $('skipFilm').onclick=endFilm
 layer.onkeydown=e=>{if(e.key==='Escape')endFilm()}
 $('skipFilm').focus({preventScroll:true})
 paintFilm(0)
}
function endFilm(){
 if(!film)return
 film.layer.remove();film=null
 document.querySelector('main').inert=false
 try{localStorage.setItem(filmKey,'1')}catch{}
 last=performance.now()
}
function filmFrame(now){
 if(document.hidden){film.previous=null;return}
 const dt=film.previous==null?0:(now-film.previous)/1000
 if(dt>0&&dt<.031)return
 film.previous=now
 const old=film.elapsed
 film.elapsed+=Math.min(.25,dt)
 if(old<14.1&&film.elapsed>=14.1&&sound&&playing)chime()
 if(film.elapsed>=19)return endFilm()
 paintFilm(film.elapsed)
}
function paintFilm(sec){
 const {canvas,layer}=film,w=layer.clientWidth,h=layer.clientHeight
 const d=Math.min(2,devicePixelRatio,1600/Math.max(w,h))
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
  canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
 }
 const c=canvas.getContext('2d'),u=Math.min(w/580,h/460)
 const ease=(a,b)=>{const v=clamp((sec-a)/(b-a),0,1);return v*v*(3-2*v)}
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
 const dissolve=ease(16.4,18.9)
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
  type('ОБУЧЕНИЕ ИИ',0,-24,15,'#e6faff')
  rect(-72,-5,144,3,'#294c66');rect(-72,-5,144*ease(.12,3.15),3,ice)
  type('МОДЕЛЬ  01',0,20,10,ice)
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
 if(sec>3.3){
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
  const box=field.getBoundingClientRect()
  const dest=n=>{const p=position(n);return [p.x+box.left,p.y+box.top]}
  const a=dest(node(0)),b=dest(node(8)),settle=ease(15.55,18.4)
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
   const text=plate(0),ok=sec>=14.1,fail=sec>9.45&&!ok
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
   const glyphs=plate(0).replaceAll(' ','')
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
 const controls=1-ease(16,16.65)
 for(const button of layer.querySelectorAll('button')){
  button.style.opacity=controls
  button.style.visibility=controls?'visible':'hidden'
 }
 const lines=[[.25,4.25,'Всё начинается с одной связи.'],[4.65,7.6,'Моя первая задача'],[8,9.6,'Прочитать номер'],[9.55,11.7,'Я пока ничего не умею…'],[11.7,13.85,'Учусь на примерах.'],[13.85,16.45,'Но я могу научиться.'],[16.45,19,'Научи меня.']]
 const caption=lines.find(([a,b])=>a<=sec&&sec<b)
 const sub=$('subtitle')
 if(caption&&sub.textContent!==caption[2])sub.textContent=caption[2]
 sub.style.opacity=caption?fade(caption[0],caption[1]):0
 layer.lastChild.style.transform='scaleX('+sec/19+')'
}

const $=id=>document.getElementById(id),dlg=document.querySelector('dialog')
$('version').textContent='v'+BRAIN_VERSION
const key=streaming?'living.stream.1':'living.network.1'
let s=streaming?newStream():fresh(),sound=true,vibration=true,paused=false,flow,drag=null,selected=null,holdTimer,lastTap,toastTimer,radialNode,installPrompt
try{
 const data=JSON.parse(localStorage.getItem(key))
 if(data){
  sound=data.sound;vibration=data.vibration
  if(!streaming||data.release===BRAIN_VERSION)s=data.s
 }
}catch{}
if(!s.version){
 if(s.won)advance()
 s.accuracy=0
 for(const e of s.edges)e.trained=e.w>.2
 s.version=2
}
migrate()
if(streaming)prepareStreams()
else unlock()
function save(){try{localStorage.setItem(key,JSON.stringify({s,sound,vibration,release:BRAIN_VERSION}))}catch{}}
function buzz(ms=18){if(vibration&&navigator.vibrate)navigator.vibrate(ms)}
function toast(text){
 $('toast').textContent=text;clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>$('toast').textContent='',2300)
}
const glyph={
 menu:'M4 6h16M4 12h16M4 18h16',play:'M6 3l14 9-14 9z',pause:'M8 5v14M16 5v14',
 add:'M9 3a6 6 0 1 0 .01 0M18 12v10m-5-5h10',
 cut:'M9 6a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M9 18a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M8 8l13 12M8 16 21 4',
 evolve:'M12 2l5 5-5 5-5-5zM12 12v4M5 19v-3h14v3M3 19h4v3H3zM17 19h4v3h-4z',
 center:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v6m0 10v6M1 12h6m10 0h6',
 up:'M12 20V4M5 11l7-7 7 7',info:'M12 11v6m0-11v1M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
 clear:'M4 4l16 16M4 20 20 4'
}
const icon=name=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${name==='pause'?3.5:1.9}" stroke-linecap="round" stroke-linejoin="round"><path d="${glyph[name]}"/></svg>`
for(const [i,text] of Object.entries({add:'Нейрон',evolve:'Эволюция',center:'В центр'}))$(i).innerHTML=icon(i)+text
$('menu').innerHTML=icon('menu')
let updateOpenPanel=null
function modal(title,html){
 updateOpenPanel=null
 closeRadial()
 $('toast').textContent=''
 document.querySelector('dialog article').innerHTML=`<div class="row"><h2>${title}</h2><button class="close" aria-label="Закрыть" onclick="dlg.close()">✕</button></div>`+html
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
}
function button(title,desc,action){return `<button class="choice" onclick="${action}">${title}${desc?'<span>'+desc+'</span>':''}</button>`}
function update(){
 if(streaming)return renderStream()
 const task=tasks[s.stage],run=s.run
 const view=run||flow,accuracy=s.won?s.accuracy:view.accuracy
 const stars=s.won?s.reward:view.reward
 $('links').textContent='⚡ '+view.load+' / '+capacity()
 $('links').style.color=view.load>capacity()?'#ffa58a':''
 $('goal').textContent=s.free?'∞':'★'.repeat(stars)+'☆'.repeat(3-stars)
 $('metrics').textContent=s.free?'Свободная сеть':(s.won?'Итог':run?'Обучение':'Точность')+' · '+accuracy+'%'+(s.won?'':run?' · осталось '+Math.ceil(run.seconds-run.elapsed)+' с':flow.ready?' · '+flow.seconds+' с':'')
 $('fill').style.width=(s.free?100:run?run.elapsed/run.seconds*100:accuracy)+'%'
 $('result').textContent=s.free?'Свободный режим':s.won?'✓ '+task[1]:run?'Остановить':paused?'Продолжить':'Запустить обучение'
 $('result').disabled=s.free||(!paused&&!run&&!s.won&&!flow.ready)
 $('result').classList.toggle('stop',!!run)
 $('zoom').textContent=Math.round(zoom*100)+'%'
 tips()
}
function refresh(changedLink){
 const nextFlow=signals()
 if(streaming&&changedLink&&flow){
  const combined=[...nextFlow.combined].find(id=>!flow.combined.has(id))
  if(combined!==undefined)pop(node(combined))
  incomeFloat(changedLink,tenth(nextFlow.income-flow.income),combined!==undefined,nextFlow)
 }
 if(streaming)rememberChange(flow,nextFlow)
 flow=nextFlow
 $('pause').innerHTML=icon(paused?'play':'pause')
 $('balance').textContent=s.points+' ✦'
 $('chapter').textContent=s.free?'Песочница':'Опыт 0'+(s.stage+1)+' / 0'+tasks.length
 $('title').textContent=tasks[s.stage][0]
 $('hint').classList.toggle('active',s.won||!!selected)
 $('hint').textContent=s.won?'Дальше →':selected?'Свойства':s.free?'Правила':'Задача'
 for(const id of ['evolve','add','balance'])$(id).disabled=!!s.run||s.won
 $('targets').innerHTML=s.nodes.map(n=>`<button id="node${n.id}" aria-label="${streaming&&isInput(n)?'Источник данных, '+kinds[n.k]:(isInput(n)?'Вход, ':n.k===4?'Выход, ':'')+kinds[n.k]+', уровень '+n.lv}${flow.crowded.includes(n)?', перегрузка':''}" onclick="if(event.detail===0)tap(node(${n.id}))"></button>`).join('')
 update();save()
}
function tips(){
 const goals=tasks[s.stage][3]
 const missing=goals.filter((g,i)=>!flow.best[i]).sort((a,b)=>b[2]-a[2])[0]
 let tip=flow.reward===3?'Отличный прогноз. Запустите обучение, чтобы получить 3 искры.':'Навыки подключены. Попробуйте поставить логику перед памятью.'
 if(missing)tip=kinds[missing[0]]+' → '+kinds[missing[1]]+' → Ядро · навык даёт +'+missing[2]+' п. п. Можно добавить другие узлы.'
 if(!s.stage&&!flow.best[0])tip=s.edges.some(e=>!e.sleep&&e.a===0&&node(e.b).k===2)?'Теперь проведите от этой памяти к золотому ядру.':'Проведите от голубого глаза к зелёной памяти.'
 if(s.stage===5&&!flow.complete)tip='В ядро должны прийти и изображение, и звук.'
 if(flow.crowded.length)tip='Перегрузка · '+kinds[flow.crowded[0].k]+'. Усильте узел или усыпите лишнюю связь.'
 if(flow.load>capacity())tip='Не хватает мощности. Усыпите лишние связи или купите мощность.'
 if(flow.ready&&!flow.reward)tip='Провал ниже 50%. '+tip
 if(selected)tip=kinds[selected.k]+' · связи '+(flow.counts.get(selected.id)||0)+'/'+bandwidth(selected)+'. '+details[selected.k]
 if(s.free)tip='Экспериментируйте со связями. Направление задаёт ваш жест.'
 if(s.run)tip='Обучение запущено. Чтобы изменить сеть, остановите запуск.'
 if(s.won)tip='Результат подтверждён. Награда · '+s.reward+' ✦'
 if(paused)tip='Пауза · нажмите ▶, чтобы продолжить.'
 if($('tip').textContent!==tip)$('tip').textContent=tip
}
function help(){
 const [name,,,goals,hint]=tasks[s.stage]
 const rows=goals.map(([a,b,w],i)=>'<p>'+(flow.best[i]?'✓ ':'○ ')+kinds[a]+' · <b style="color:'+colors[b]+'">'+kinds[b]+'</b> · +'+w+' п. п.</p>').join('')
 modal(name,'<p>'+hint+'</p><b>Вклад в точность</b>'+rows+'<p>Начните со зрения или слуха и доведите сигнал до ядра. Учитывается лучший путь для каждого навыка. Повторы не дают очков.</p><p>Логика, свет или лица перед памятью дают +8 п. п. Параллельные ветви ускоряют обработку. Допустимо до четырёх промежуточных узлов.</p><p>От 50% — 1 ✦ · от 70% — 2 ✦ · от 90% — 3 ✦. Ниже 50% можно повторить опыт без награды.</p>'+button('Жесты и мощность','','instructions()'))
}
function delta(before,after){
 if(after.error)return after.error
 if(streaming){
  const gain=tenth(after.income-before.income)
  const i=after.jobs.reduce((best,j,k)=>{
   const change=x=>Math.abs(after.jobs[x].accuracy-before.jobs[x].accuracy)
   return change(k)>change(best)?k:best
  },0)
  const j=after.jobs[i],old=before.jobs[i]
  const bonus=after.jobs.some((job,k)=>job.synergy&&!before.jobs[k].synergy)
  const result=old.accuracy!==j.accuracy?cameras[i].name+' · '+old.accuracy+'% → '+j.accuracy+'%':'Скорость · '+speedText(before.rate)+' → '+speedText(after.rate)+'/мин'
  return result+'\n'+(bonus?'✦ Синергия · ':'')+usd(after.income)+'/мин ('+(gain?signed(gain):zeroImpact(before,after))+')'
 }
 const diff=after.accuracy-before.accuracy
 const time=after.seconds-before.seconds
 const sign=n=>(n>0?'+':'')+n
 if(!after.ready)return before.ready?'Путь к ядру потерян':'Продолжите путь к ядру'
 if(!before.ready)return 'Точность '+after.accuracy+'% · '+after.seconds+' с'
 if(!diff&&!time)return 'Прогноз без изменений'
 return sign(diff)+' п. п. · '+after.accuracy+'% · '+(before.ready?sign(time):after.seconds)+' с'
}
function showPreview(){
 const el=$('preview')
 const target=drag?.mode==='wire'&&drag.target
 el.hidden=!target
 if(!target)return
 const next=preview(drag.n.id,target.id)
 if(streaming){
  el.classList.toggle('below',position(target).y<H/2)
  el.textContent=next.error||(sideways?'':actionLabel(drag.n,target)+'\n')+delta(flow,next)
 }else el.textContent=delta(flow,next)
 const metric=streaming?'income':'accuracy'
 el.style.color=next.error||next[metric]<flow[metric]?'#ffa39d':next[metric]>flow[metric]?'var(--mint)':'var(--gold)'
}
function instructions(){
 if(streaming)return streamHelp()
 modal('Управление',`<p>Искры движутся от первого узла ко второму. Проведите в обратную сторону между навыками, чтобы развернуть связь. Зрение и слух только отправляют сигнал, ядро только принимает. Можно также коснуться двух узлов по очереди.</p><p>У узла первого уровня два активных соединения. За каждое лишнее сеть теряет 3 п. п. точности и работает медленнее. Каждый уровень добавляет одно соединение.</p>
 <p>Коснитесь линии, затем выберите действие. Можно усилить связь за 1 ✦, отключить, включить или удалить её.</p>
 <p style="color:#76ffe1">Зелёная · активна, 10 ⚡</p><p style="color:#82abff">Синяя · обучена, 1 ⚡</p><p>Пунктир · спит, 0 ⚡. Ненужные линии со временем исчезают. Обученные сохраняются дольше и возвращаются в работу сами. Отключённые вручную связи можно включить в меню линии.</p>
 <p>Сильные связи ускоряют обучение. При перегрузке обучение замедляется. За каждый опыт спонсор даёт ещё 10 ⚡.</p>
 <p>Дважды коснитесь нейрона для усиления. Удерживайте для меню или перетащите на узел того же цвета для слияния. Белые нейроны перенимают память или логику от соседей.</p>
 <p>Двигайте фон одним пальцем, двумя меняйте масштаб.</p><button class="cta" onclick="dlg.close()">К сети</button>`)
}
function evolution(){
 if(streaming)return shop()
 modal('Эволюция · '+s.points+' ✦','<p>Загрузка '+flow.load+' из '+capacity()+' ⚡. Активных связей — '+flow.live.size+'. Мощность растёт после каждого успешного опыта.</p>'+
 button('Добавить 20 ⚡ · 2 ✦','Улучшений '+s.extra+' из 4','expand()')+
 button('Создать нейрон · 1 ✦','Обычных нейронов '+s.nodes.filter(n=>n.k<6).length+' из 12','newNode()')+
 button('Жесты и мощность','','instructions()')+
 button('Сбросить соединения','Уровни и положение нейронов сохранятся','confirmClear()'))
}
function confirmClear(){
 modal('Убрать все связи?','<p>Понадобится заново соединить узлы. Баланс и нейроны сохранятся.</p><button class="cta" onclick="clearEdges()">Сбросить связи</button>')
}
function clearEdges(){const hadLinks=s.edges.length>0;s.edges=[];if(!s.won)s.accuracy=0;if(showingFeed)closeDrawer();dlg.close();clearSelection();refresh(hadLinks)}
function expand(){
 if(s.extra>=4||s.points<2){dlg.close();toast(s.extra>=4?'Лимит уже максимальный':'Нужно 2 искры');return}
 s.extra++;s.points-=2;dlg.close();refresh();buzz()
}
function newNode(){
 dlg.close()
 if(showingFeed)closeDrawer()
 const {x,y}=vacant()
 const error=addNode(x,y)
 if(error)return toast(error)
 clearSelection();center();refresh();pop(s.nodes.at(-1));inspect(s.nodes.at(-1))
}
function inspect(n,linksOnly=false){
 const specialize=n.k===5?button('Сделать памятью','','specialize('+n.id+',2)')+button('Сделать логикой','','specialize('+n.id+',3)'):''
 const links=around(n.id).map(id=>button('Разорвать · '+kinds[node(edge(n.id,id).a).k]+' → '+kinds[node(edge(n.id,id).b).k],streaming?'':'Сила связи '+Math.round(edge(n.id,id).w*100)+'%','removeLink('+n.id+','+id+')')).join('')
 if(linksOnly)return modal('Разорвать связь',links||'<p>У этого нейрона пока нет связей.</p>')
 const source=streaming&&isInput(n)
 modal(source?kinds[n.k]+' · источник данных':kinds[n.k]+' · уровень '+n.lv,'<p>'+details[n.k]+'</p>'+(streaming?loadPanel(n):'<p>Активные связи · '+(flow.counts.get(n.id)||0)+' из '+bandwidth(n)+(!streaming&&n.lv<3&&n.k!==5?' · До роста '+Math.ceil(14*n.lv-n.xp)+' с активной работы':'')+'</p>')+specialize+(!source&&n.lv<3?button(streaming?'Усилить · $'+neuronPrice(n):'Усилить · 1 ✦','','upgrade(node('+n.id+'))'):'')+links)
 if(streaming)updateOpenPanel=unlocked=>{
  if(unlocked)dlg.querySelector('.loadPanel').outerHTML=loadPanel(n)
 }
}
function specialize(id,k){const n=node(id);n.k=k;n.xp=0;dlg.close();clearSelection();pop(n);refresh()}
function removeLink(a,b){const e=edge(a,b);disconnect(e);dlg.close();clearSelection();refresh(e);buzz()}
function upgrade(n){
 const error=strengthen(n)
 dlg.close();clearSelection()
 if(error){toast(error);refresh();return}
 pop(n);buzz();refresh();toast(kinds[n.k]+(streaming&&isInput(n)?' · '+throughput(n)+'/мин':' · уровень '+n.lv))
}
function next(){
 if(!s.won)return
 advance()
 clearSelection();dlg.close();center();refresh()
}
function victory(){
 clearSelection();refresh();chime();buzz([30,50,30])
 const end=s.stage===tasks.length-1
 modal(end?'Разум пробудился':'Опыт завершён',`<p>${tasks[s.stage][0]} · ${s.accuracy}%</p><h2 style="color:var(--mint)">${tasks[s.stage][1]}</h2>
 <p>+${s.reward} ✦ ${end?'':'· +10 ⚡'} · ${s.nodes.length} нейронов · ${s.edges.length} связей</p>
 <button class="cta" onclick="next()">${end?'Свободный режим':'Дальше · '+tasks[s.stage+1][0]}</button>`)
}
$('result').onclick=()=>{
 if(s.won)return next()
 if(paused){paused=false;refresh();return}
 cancelGesture();clearSelection()
 if(s.run){s.run=null;toast('Запуск остановлен')}
 else startRun(signals())
 refresh()
}
function menu(){
 modal('Живой мозг · v'+BRAIN_VERSION,button('Как играть','Жесты и обучение','instructions()')+
 (streaming?button(s.hideTip?'Вернуть подсказку':'Скрыть подсказку','','s.hideTip=!s.hideTip;dlg.close();clearSelection();refresh()')+button('Навыки сети','Назначение и нагрузка узлов','areaGuide()')+button('Мой ПК · '+usd(s.points),'Видеокарта, процессор и память','shop()')+button('Сбросить соединения','Сохранить деньги и оборудование','confirmClear()')+button('В центр','','dlg.close();clearSelection();center();refresh()'):'')+
 button(streaming?'Шесть опытов':'Поток номеров','Перейти в другой режим','switchMode()')+
 (streaming?button('Первая мысль','Повторить вступление','playFilm()'):'')+
 button('Музыка · '+(sound?'вкл.':'выкл.'),'','toggleSound()')+
 (navigator.vibrate?button('Вибрация · '+(vibration?'вкл.':'выкл.'),'','vibration=!vibration;save();buzz();menu()'):'')+
 button('Установить на Android',navigator.serviceWorker?.controller?'Офлайн-режим готов':'Откройте в Chrome','installApp()')+
 button('Начать заново','','restart()')+'<a href="../cosmos.html">К «Созвездию» ↗</a>')
}
function switchMode(){
 save()
 location.hash=streaming?'experiments':''
 location.reload()
}
function toggleSound(){sound=!sound;music(sound);save();menu()}
function restart(){modal('Начать заново?','<p>Текущая сеть будет сброшена. Другие прототипы сохранятся.</p><button class="cta" onclick="reset()">Новая сеть</button>')}
function reset(){focusIndex=expanded=-1;if(showingFeed)closeDrawer();flow=null;s=streaming?newStream():fresh();paused=false;dlg.close();clearSelection();center();refresh()}
async function installApp(){
 if(installPrompt){
  const event=installPrompt;installPrompt=null;dlg.close();await event.prompt();return
 }
 modal('Установка',matchMedia('(display-mode: standalone)').matches?'<p>Вы уже в приложении.</p>':'<p>Откройте игру в Chrome на Android. Нажмите ⋮ → «Добавить на главный экран» → «Установить». Названия пунктов зависят от версии Chrome.</p><p>Для игры без сети дождитесь первого запуска с интернетом. Прогресс хранится в этом браузере.</p>')
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e})
$('release').onclick=()=>{
 modal('Живой мозг · v'+BRAIN_VERSION,
  '<p>При подключении к интернету игра обновляется автоматически. '+(streaming?'Каждая новая версия демо начинает партию заново. В пределах версии прогресс сохраняется.':'Прогресс хранится на этом устройстве.')+'</p>'+
  button('Проверить обновления','Требуется интернет', "save();location.href='./update.html?check='+Date.now()"))
}
if('serviceWorker' in navigator){
 const sw=navigator.serviceWorker
 let checking=false,reloading=false,pendingCheck=false
 function openRelease(version){
  if(!version||!newer(version,BRAIN_VERSION)||reloading||document.hidden)return
  if(drag||pinch){setTimeout(()=>openRelease(version),500);return}
  reloading=true
  save()
  location.reload()
 }
 async function checkUpdates(){
  if(document.hidden||reloading)return
  if(checking){pendingCheck=true;return}
  checking=true
  try{
   const installed=await workerVersion(sw.controller)
   openRelease(installed)
   if(reloading||!navigator.onLine)return
   const latest=await latestVersion().catch(()=>BRAIN_VERSION)
   const target=newer(latest,BRAIN_VERSION)?latest:BRAIN_VERSION
   if(!installed||newer(target,installed))openRelease(await installRelease(target))
  }catch{
   if(!sw.controller)toast('Офлайн-режим пока недоступен')
  }finally{
   checking=false
   if(pendingCheck){pendingCheck=false;checkUpdates()}
  }
 }
 sw.addEventListener('controllerchange',async()=>openRelease(await workerVersion(sw.controller)))
 document.addEventListener('visibilitychange',checkUpdates)
 window.addEventListener('online',checkUpdates)
 window.addEventListener('pageshow',event=>{if(event.persisted)checkUpdates()})
 setInterval(checkUpdates,300000)
 checkUpdates()
}
$('menu').onclick=menu
$('hint').onclick=()=>s.won?next():selected?inspect(selected):s.free?instructions():help()
$('mission').onclick=()=>s.free?instructions():help()
$('pause').onclick=()=>{paused=!paused;cancelGesture();refresh()}
$('add').onclick=()=>{if(!paused&&!s.won)newNode()}
$('evolve').onclick=$('balance').onclick=evolution
$('center').onclick=()=>{clearSelection();center();refresh()}
const fingers=new Map()
let pinch=null
function local(e){const box=field.getBoundingClientRect();return {x:e.clientX-box.left,y:e.clientY-box.top}}
function hit(p,skip,magnet=0){
 const candidates=s.nodes.filter(n=>{
  if(n===skip)return false
  const q=position(n)
  if(streaming&&isInput(n)){
   const scale=clamp(base*zoom,.74,2.4)
   return Math.abs(q.x-p.x)<=Math.max(23,29*scale)+magnet&&Math.abs(q.y-p.y)<=Math.max(23,20*scale)+magnet
  }
  return dist(q,p)<=Math.max(23,base*zoom*(n.k===4?30:24))+magnet
 })
 return candidates.sort((a,b)=>dist(p,position(a))-dist(p,position(b)))[0]
}
function closeRadial(){radialNode=null;$('radial').hidden=true}
function clearSelection(){
 closeRadial();selected=null;lastTap=null
}
function wheel(n){
 radialNode=n;selected=n
 const p=position(n),el=$('radial')
 el.hidden=false
 el.innerHTML=[['info','Свойства'],['up','Усилить'],['cut','Разорвать связи'],['clear','Закрыть']].map(([name,title],i)=>{
  if(i===1&&streaming&&isInput(n))return ''
  const angle=i*Math.PI*.5-Math.PI/2
  const x=clamp(p.x,82,W-82)+Math.cos(angle)*57,y=clamp(p.y,82,H-82)+Math.sin(angle)*57
  return `<button aria-label="${title}" style="left:${x}px;top:${y}px" onclick="radialAction(${i})">${icon(name)}</button>`
 }).join('')
 buzz(28);refresh()
}
function radialAction(i){
 const n=radialNode
 if(!n)return
 closeRadial()
 if(i===0)inspect(n)
 if(i===1)upgrade(n)
 if(i===2)inspect(n,true)
 if(i===3){clearSelection();refresh()}
}
function cancelGesture(){clearTimeout(holdTimer);fingers.clear();pinch=drag=null;closeRadial()}
function link(a,b){
 const err=connect(a.id,b.id)
 clearSelection()
 if(err)toast(err)
 else{buzz();pop(b);if(!streaming)toast(delta(flow,signals()));if(playing)tone(68+b.k*2,ac.currentTime,.4,.055)}
 refresh(!err&&edge(a.id,b.id))
}
function tap(n){
 if(paused||s.won||s.run)return
 if(streaming&&selected===n){clearSelection();refresh();return}
 if(!streaming&&lastTap?.id===n.id&&performance.now()-lastTap.time<330){upgrade(n);return}
 if(selected&&selected!==n){link(selected,n);return}
 selected=n;lastTap={id:n.id,time:performance.now()};refresh()
}
function mid(a,b){return {x:(a.x+b.x)/2,y:(a.y+b.y)/2}}
function distanceToLine(p,a,b){
 const u=b.x-a.x,v=b.y-a.y
 const k=clamp(((p.x-a.x)*u+(p.y-a.y)*v)/(u*u+v*v||1),0,1)
 return dist(p,{x:a.x+k*u,y:a.y+k*v})
}
function lineAt(p){
 let nearest=15,result
 for(const e of s.edges){
  const points=trace(e)
  for(let i=1;i<points.length;i++){
   const d=distanceToLine(p,points[i-1],points[i])
   if(d<nearest){nearest=d;result=e}
  }
 }
 return result
}
function toggleLink(e){
 if(!s.edges.includes(e)||s.won)return
 e.sleep=streaming?!e.sleep:flow.live.has(e);e.manual=!e.sleep;e.idle=0
 buzz();refresh(e);toast(e.sleep?'Связь отключена':'Связь включена')
}
function tapLink(e,p){
 linkPress=false
 clearSelection()
 const full=e.w>=.999,price=1
 const cost='1 ✦'
 const enabled=streaming?!e.sleep:flow.live.has(e)
 const label=kinds[node(e.a).k]+' → '+kinds[node(e.b).k]
 const strength=Math.round(e.w*100)+'%'
 const after=Math.min(100,Math.round((e.w+.45)*100))+'%'
 modal(label,`<div id="linkActions">
  ${streaming?'<div class="linkStats">'+linkImpact(e)+'</div>':`<div class="linkStats">Сила связи · ${strength}${full?' · максимум':' → '+after}</div>
  <button id="linkUp" ${full||s.points<price?'disabled':''}>${icon('up')}${full?'Максимум':'Усилить'}<small>${full?'100%':(s.points<price?'Нужно ':'')+cost}</small></button>`}
  <button id="linkToggle">${icon(enabled?'pause':'play')}${enabled?'Отключить':'Включить'}</button>
  <button id="linkDelete">${icon('cut')}Удалить</button>
 </div>`)
 const bounds=field.getBoundingClientRect()
 const x=bounds.left+p.x,y=bounds.top+p.y
 const top=y+dlg.offsetHeight+30<innerHeight?y+20:y-dlg.offsetHeight-20
 dlg.style.setProperty('--menu-x',clamp(x-dlg.offsetWidth/2,6,innerWidth-dlg.offsetWidth-6)+'px')
 dlg.style.setProperty('--menu-y',clamp(top,6,innerHeight-dlg.offsetHeight-6)+'px')
 if(streaming)updateOpenPanel=unlocked=>{
  if(unlocked)dlg.querySelector('.linkStats').innerHTML=linkImpact(e)
 }
 else $('linkUp').onclick=()=>{
  dlg.close()
  const error=reinforce(e)
  if(!error)buzz(28)
  refresh(!error&&e);toast(error||'Сила связи · '+Math.round(e.w*100)+'%')
 }
 $('linkToggle').onclick=()=>{dlg.close();toggleLink(e)}
 $('linkDelete').onclick=()=>{removeLink(e.a,e.b);toast('Связь удалена')}
}
// A touch ending on the canvas can send a synthetic click to the new dialog.
// Accept an action only when the next touch starts inside the menu.
let linkPress=false
dlg.addEventListener('pointerdown',()=>{linkPress=true})
dlg.addEventListener('click',event=>{
 if(!$('linkActions'))return
 if(!linkPress&&event.detail){event.stopImmediatePropagation();return}
 linkPress=false
 if(event.target!==dlg)return
 const box=dlg.getBoundingClientRect()
 if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)dlg.close()
},true)
field.addEventListener('contextmenu',e=>e.preventDefault())
field.addEventListener('pointerdown',e=>{
 if(e.target.closest('#radial,#boost,#center,#release')||paused||s.won||s.run||e.button!==0)return
 e.preventDefault();field.setPointerCapture(e.pointerId)
 const p=local(e);fingers.set(e.pointerId,p)
 clearTimeout(holdTimer)
 if(fingers.size>=2){
  const [a,b]=[...fingers.values()]
  pinch={origin:world(mid(a,b)),distance:Math.max(1,dist(a,b)),zoom}
  drag=null;clearSelection();refresh();return
 }
 if(radialNode){clearSelection();refresh();return}
 const n=hit(p),connection=!n&&lineAt(p)
 drag={n,connection,start:p,p,mode:connection?'line':n?'press':'pan',origin:{...pan}}
 if(n)holdTimer=setTimeout(()=>{
  if(drag?.mode==='press'){drag.mode='held';wheel(n)}
 },420)
})
field.addEventListener('pointermove',e=>{
 if(!fingers.has(e.pointerId))return
 const p=local(e);fingers.set(e.pointerId,p)
 if(pinch&&fingers.size>=2){
  const [a,b]=[...fingers.values()]
  focusAt(mid(a,b),pinch.origin,pinch.zoom*dist(a,b)/pinch.distance);return
 }
 if(!drag)return
 drag.p=p
 if(dist(drag.start,p)>8){
  clearTimeout(holdTimer)
  if(drag.mode==='line')drag.mode='pan'
  if(drag.mode==='press'){drag.mode='wire';$('toast').textContent=''}
  if(drag.mode==='held'){closeRadial();drag.mode='move'}
 }
 if(drag.mode==='pan'){
  pan={x:drag.origin.x+p.x-drag.start.x,y:drag.origin.y+p.y-drag.start.y};panLimit()
 }
 if(drag.mode==='wire'||drag.mode==='move'){
  const target=hit(p,drag.n,drag.mode==='wire'?10:2)
  if(target!==drag.target){drag.target=target;showPreview()}
 }
})
field.addEventListener('pointerup',e=>{
 if(!fingers.delete(e.pointerId))return
 clearTimeout(holdTimer)
 if(pinch){if(!fingers.size)pinch=null;return}
 if(!drag)return
 const {mode,n,start,connection}=drag,p=local(e)
 drag=null
 if(mode==='line'&&s.edges.includes(connection))tapLink(connection,p)
 if(mode==='press')tap(n)
 if(mode==='pan'&&dist(p,start)<8){clearSelection();refresh()}
 if(mode==='wire'){
  showPreview()
  const end=hit(p,n,10)
  if(end)link(n,end)
  else toast('Доведите линию до другого нейрона')
 }
 if(mode==='move'){
  const end=hit(p,n,2)
  if(end){
   const error=streaming?"Каждый навык занимает своё место":fuse(n,end)
   if(error)toast(error)
   else {pop(end);toast('Слияние · уровень '+end.lv);buzz()}
  }else{
   const loc=world(p),dest={x:clamp(loc.x,34,326),y:clamp(loc.y,38,378)}
   if(s.nodes.some(m=>m!==n&&dist(m,dest)<68))toast('Нужно больше места')
   else Object.assign(n,dest)
  }
  clearSelection();refresh()
 }
})
field.addEventListener('pointercancel',cancelGesture)
field.addEventListener('wheel',e=>{e.preventDefault();const p=local(e);focusAt(p,world(p),zoom*Math.exp(-e.deltaY*.001))},{passive:false})
let audioStarted=false
document.addEventListener('pointerdown',()=>{
 if(!film&&!audioStarted&&sound){audioStarted=true;music(true)}
})
document.addEventListener('visibilitychange',()=>{
 if(film)film.previous=null
 if(document.hidden){save();cancelGesture();ac?.suspend()}else if(playing)ac.resume()
 last=performance.now()
})
window.addEventListener('pagehide',save)
let last=performance.now(),painted=0,updated=0,saved=0
function frame(now){
 const dt=clamp((now-last)/1000,0,.12);last=now
 if(film){if(film.elapsed>=16)draw(flow);filmFrame(now);requestAnimationFrame(frame);return}
 if(!paused&&!document.hidden&&(streaming||!dlg.open)){
  t+=dt
  if(streaming){
   const event=tickStream(dt*timeScale,flow)
   if(event){
    refresh()
    if(dlg.open)updateOpenPanel?.(event!=='done')
    if(event!=='done')toast(event)
   }
  }else if(s.run||s.free){
   if(!drag&&!pinch&&!selected)cluster(dt,flow)
   const changes=train(dt,flow)
   if(changes.length){refresh();toast(changes.join(' · '))}
   if(s.won){cancelGesture();victory()}
   else if(!s.free&&!s.run){
    refresh()
    modal('Точность · '+s.accuracy+'%', '<p>Нужно хотя бы 50%. Измените путь сигнала и повторите опыт. Искры не списаны.</p>'+button('Разобрать задачу','','help()'))
   }
  }
 }
 if(now-painted>30||drag||pinch){draw(flow);if(streaming){positionBoost();moveCursors();animateJob()}painted=now}
 if(now-updated>100){if(drag?.mode!=='wire')$('preview').hidden=true;if(s.free)flow=signals();update();updated=now}
 if(now-saved>2000){save();saved=now}
 requestAnimationFrame(frame)
}
if(streaming)setupStream()
refresh();resize()
 if(streaming&&firstScreening())playFilm()
new ResizeObserver(resize).observe(field)
requestAnimationFrame(frame)
