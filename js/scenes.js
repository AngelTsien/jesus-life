/* 全部画面均为代码绘制（SVG + CSS），无任何外部/受版权图片。 */
(function(){
'use strict';
function R(seed){let a=seed>>>0;return function(){a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
let UID=0;const YB=980;
/* —— 基础：svg 图层 / css 特效元素 —— */
function L(d,y0,y1,inner,defs,cls,k){const h=y1-y0;return `<svg class="p lay ${cls||''}" data-d="${d}" ${k?`data-k="${k}"`:''} style="--y0:${y0};--h:${h}" viewBox="0 ${y0} 1600 ${h}" aria-hidden="true"><defs>${defs||''}</defs>${inner}</svg>`}
const CV={glow:[128,128],torch:[64,64],fogband:[128,128],cloud:[256,128],beam:[64,256],shaft:[64,256],rays:[768,768]};
function fx(cls,x,y,r,o){o=o||{};const c=cls.split(' ')[0],cv=CV[c];const attrs=`class="p fx ${cv?'cvx ':''}${cls}" data-d="${o.d||0}" ${o.k?`data-k="${o.k}"`:''} style="--x:${x};--y:${y};--r:${r};${o.w?`--w:${o.w};`:''}${o.h?`--h:${o.h};`:''}${o.a!=null?`--a:${o.a};`:''}${o.c?`--c:${o.c};`:''}${o.s||''}"`;
 if(cv)return `<canvas ${attrs} data-cv="${c}" width="${cv[0]}" height="${cv[1]}" aria-hidden="true"></canvas>`;
 return `<i ${attrs}>${o.html||''}</i>`}
const fog=(x,y,w,h,a,d)=>fx('fogband',x,y,0,{w,h,a,d:d||.5});
/* —— 山脊 —— */
function ridge(o){const r=R(o.seed),ph=[r()*6.28,r()*6.28,r()*6.28],f=o.f||1;let d='M-20,1060';
 for(let x=-20;x<=1620;x+=16){const t=x/1600*6.283*f;let v=Math.sin(t+ph[0])*.55+Math.sin(t*2.3+ph[1])*.3+Math.sin(t*5.1+ph[2])*.15;if(o.sharp)v=1-Math.abs(v)*1.6;let y=o.y-v*o.amp;(o.peaks||[]).forEach(p=>{const q=Math.max(0,1-Math.abs(x-p.x)/p.w);y-=p.h*Math.pow(q,1.5)*(.92+.08*Math.sin(x*.37))});d+=` L${x},${y.toFixed(1)}`}
 d+=' L1620,1060Z';const id='r'+(++UID),pk=(o.peaks||[]).reduce((m,p)=>Math.max(m,p.h),0),top=Math.floor(o.y-o.amp-pk-6);
 const solid=o.solid;
 return {top,path:`<path d="${d}" fill="url(#${id})"/>`,defs:`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${top}" x2="0" y2="${o.y+(o.fade||150)}"><stop offset="0" style="stop-color:var(--ink);stop-opacity:${o.a}"/><stop offset="1" style="stop-color:${solid?'var(--ink)':'var(--fog)'};stop-opacity:${solid?o.a:(o.fogA==null?1:o.fogA)}"/></linearGradient>`}}
function ridgeL(d,o,extra,cls,k){const g=ridge(o);return L(d,Math.max(0,g.top),YB,g.path+(extra||''),g.defs,cls,k)}
/* —— 人物 / 物件 —— */
function person(x,y,h,o){o=o||{};const f=o.fill||'var(--ink)',op=o.op==null?1:o.op;let arms='';
 if(o.arms==='up')arms=`<path d="M-.07,-.76 L-.22,-.98 M.07,-.76 L.22,-.98" />`;else if(o.arms==='out')arms=`<path d="M-.07,-.74 L-.26,-.64 M.07,-.74 L.26,-.64"/>`;else if(o.arms==='pray')arms=`<path d="M-.06,-.72 L.0,-.62 L.06,-.72"/>`;else if(o.arms==='point')arms=`<path d="M.07,-.76 L.3,-.86"/>`;
 const staff=o.staff?`<path d="M.2,-1.02 L.2,0" stroke-width=".02"/>`:'';
 return `<g transform="translate(${x},${y}) scale(${h})${o.rot?` rotate(${o.rot})`:''}" fill="${f}" stroke="${f}" stroke-width=".035" stroke-linecap="round" opacity="${op}"><circle cx="0" cy="-.9" r=".068" stroke="none"/><path d="M-.075,-.81 C-.05,-.845 .05,-.845 .075,-.81 L.11,-.5 L.17,0 L-.17,0 L-.11,-.5 Z" stroke="none"/>${arms}${staff}</g>`}
function sitter(x,y,h,f,op){f=f||'var(--ink)';return `<g fill="${f}" opacity="${op==null?1:op}"><circle cx="${x}" cy="${y-h*.66}" r="${h*.1}"/><path d="M${x-h*.2},${y} Q${x-h*.22},${y-h*.5} ${x},${y-h*.55} Q${x+h*.22},${y-h*.5} ${x+h*.2},${y}Z"/></g>`}
function cross(x,y,h,w,f){f=f||'var(--ink)';return `<g fill="${f}"><rect x="${x-w/2}" y="${y-h}" width="${w}" height="${h}"/><rect x="${x-h*.27}" y="${y-h*.78}" width="${h*.54}" height="${w*.9}"/></g>`}
function palm(x,y,h,f){f=f||'var(--ink)';const tx=x+h*.08,ty=y-h;let s=`<path d="M${x-h*.025},${y} Q${x+h*.05},${y-h*.5} ${tx},${ty}" stroke="${f}" stroke-width="${h*.045}" fill="none" stroke-linecap="round"/>`;
 [[-1,-.1],[-.7,.12],[-.4,.25],[0,.3],[.4,.25],[.7,.12],[1,-.1]].forEach(v=>{const dx=v[0]*h*.42,dy=v[1]*h*.2;s+=`<path d="M${tx},${ty} Q${tx+dx*.5},${ty-h*.14-dy} ${tx+dx},${ty+h*.05+dy*-.2+Math.abs(v[0])*h*.12}" stroke="${f}" stroke-width="${h*.028}" fill="none" stroke-linecap="round"/>`});return s}
function olive(x,y,s,seed,f){f=f||'var(--ink)';const r=R(seed||1);let c='';for(let i=0;i<7;i++){c+=`<ellipse cx="${x+(r()-.5)*s*.9}" cy="${y-s*(.85+r()*.35)}" rx="${s*(.28+r()*.18)}" ry="${s*(.14+r()*.1)}"/>`}
 return `<g fill="${f}"><path d="M${x-s*.07},${y} Q${x-s*.12},${y-s*.4} ${x-s*.2},${y-s*.75} L${x-s*.1},${y-s*.8} Q${x},${y-s*.5} ${x+s*.02},${y-s*.62} Q${x+s*.1},${y-s*.4} ${x+s*.09},${y}Z"/>${c}</g>`}
function column(x,y0,y1,w,f,op){f=f||'var(--ink)';return `<g fill="${f}" opacity="${op==null?1:op}"><rect x="${x-w*.5}" y="${y0}" width="${w}" height="${y1-y0}"/><rect x="${x-w*.72}" y="${y0-w*.22}" width="${w*1.44}" height="${w*.22}"/><rect x="${x-w*.62}" y="${y1-w*.2}" width="${w*1.24}" height="${w*.2}"/></g>`}
function city(x0,x1,y,seed,sc,f){f=f||'var(--ink)';const r=R(seed);let s='',x=x0;while(x<x1){const w=(26+r()*52)*sc,h=(36+r()*110)*sc*(1+.5*Math.sin((x-x0)/(x1-x0)*3.14));
  s+=`<rect x="${x}" y="${y-h}" width="${w}" height="${h+10}"/>`;if(r()<.22)s+=`<path d="M${x+w*.1},${y-h} A${w*.4},${w*.4} 0 0 1 ${x+w*.9},${y-h}Z"/>`;
  else if(r()<.3){const tw=w*.5;s+=`<rect x="${x+w*.25}" y="${y-h-26*sc}" width="${tw}" height="${26*sc}"/><path d="M${x+w*.2},${y-h-26*sc} L${x+w*.5},${y-h-48*sc} L${x+w*.8},${y-h-26*sc}Z"/>`}
  else if(r()<.4){for(let k=0;k<3;k++)s+=`<rect x="${x+k*w/3}" y="${y-h-8*sc}" width="${w/5}" height="${9*sc}"/>`}
  x+=w+r()*6}return `<g fill="${f}">${s}</g>`}
function boat(x,y,s,f){f=f||'var(--ink)';return `<g transform="translate(${x},${y}) scale(${s})" fill="${f}"><path d="M-110,-12 L110,-12 Q96,28 46,34 L-64,34 Q-96,26 -110,-12Z"/><rect x="-3" y="-120" width="6" height="110"/><path d="M4,-116 L70,-30 L4,-30Z" opacity=".75"/></g>`}
const dove=`<svg viewBox="-50 -48 100 70"><g fill="#fff"><path d="M-34,6 Q-12,-6 14,-1 Q30,-3 40,-14 Q37,2 28,9 Q10,20 -34,6Z"/><path d="M0,-1 Q-14,-32 -38,-40 Q-22,-14 -12,3Z"/><path d="M6,-3 Q10,-36 32,-46 Q24,-16 14,0Z"/></g></svg>`;
const starSvg=`<svg viewBox="-100 -100 200 200"><path fill="var(--accent)" d="M0,-100 L9,-9 L100,0 L9,9 L0,100 L-9,9 L-100,0 L-9,-9Z"/><path fill="var(--accent)" opacity=".8" transform="rotate(45) scale(.55)" d="M0,-100 L11,-11 L100,0 L11,11 L0,100 L-11,11 L-100,0 L-11,-11Z"/><circle r="9" fill="#fff"/></svg>`;
function stars(seed,n,ymax,xmin,xmax){const r=R(seed);let s='';for(let i=0;i<n;i++){s+=`<circle cx="${((xmin||0)+r()*((xmax||1600)-(xmin||0))).toFixed(0)}" cy="${(r()*ymax).toFixed(0)}" r="${(.8+r()*1.7).toFixed(1)}" fill="#fff" opacity="${(.35+r()*.6).toFixed(2)}"/>`}return s}
function rayLines(seed,y1,a,id){id=id||'rl';const r=R(seed);let s='',x=r()*30;while(x<1600){s+=`<line x1="${x.toFixed(0)}" y1="0" x2="${(x+(r()-.5)*14).toFixed(0)}" y2="${y1}" stroke="url(#${id})" stroke-width="${r()<.2?2:1}" opacity="${(a*(.25+r()*.75)).toFixed(2)}"/>`;x+=18+r()*70}
 return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".3" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`+s}
/* —— 主角山峰（封面） —— */
function peak(cx,top,base,hw,seed){const r=R(seed);const side=(sg)=>{const p=[];for(let i=0;i<=16;i++){const t=i/16,x=cx+sg*hw*Math.pow(1-t,1.18)+(i>0&&i<16?(r()-.5)*hw*.07:0),y=base-(base-top)*Math.pow(t,.82)+(i>0&&i<16?(r()-.5)*14:0);p.push([x,y])}return p};
 const l=side(-1),rr=side(1);let d=`M${l[0][0]},${base+60}`;l.forEach(p=>d+=` L${p[0].toFixed(1)},${p[1].toFixed(1)}`);for(let i=rr.length-2;i>=0;i--)d+=` L${rr[i][0].toFixed(1)},${rr[i][1].toFixed(1)}`;d+=` L${rr[0][0]},${base+60}Z`;
 let face=`M${cx},${top} `;for(let i=15;i>=0;i--)face+=`L${rr[i][0].toFixed(1)},${rr[i][1].toFixed(1)} `;face+=`L${cx+hw*.06},${base} L${cx-hw*.04},${base-(base-top)*.55} L${cx+hw*.03},${base-(base-top)*.82}Z`;
 let snow='';for(let i=0;i<9;i++){const sx=cx+(r()-.5)*hw*.7*(i/9+.15),sy=top+30+r()*(base-top)*.5;snow+=`<path d="M${sx.toFixed(0)},${sy.toFixed(0)} l${(r()*26-8).toFixed(0)},${(40+r()*70).toFixed(0)}" stroke="var(--fog)" stroke-width="${(1+r()*1.5).toFixed(1)}" opacity="${(.25+r()*.4).toFixed(2)}" fill="none"/>`}
 return `<defs><linearGradient id="pk" gradientUnits="userSpaceOnUse" x1="0" y1="${top}" x2="0" y2="${base+40}"><stop offset="0" style="stop-color:var(--ink);stop-opacity:.9"/><stop offset=".62" style="stop-color:var(--ink);stop-opacity:.72"/><stop offset="1" style="stop-color:var(--fog);stop-opacity:1"/></linearGradient></defs><path d="${d}" fill="url(#pk)"/><path d="${face}" fill="var(--fog)" opacity=".38"/>${snow}`}
const ARCH=(cx,w,top,bot)=>`M${cx-w/2},${bot} V${top+w/2} A${w/2},${w/2} 0 0 1 ${cx+w/2},${top+w/2} V${bot}Z`;
const S={};
/* ===== 封面 ===== */
S.hero=()=>[
 fx('glow',800,430,760,{d:0,a:.85,c:'#fff'}),
 L(.04,0,760,rayLines(7,740,.5,'rlh'),'','shimmer'),
 ridgeL(.12,{seed:3,y:610,amp:55,f:1.6,sharp:1,a:.16,fade:260}),
 ridgeL(.22,{seed:5,y:645,amp:40,f:2.2,sharp:1,a:.24,fade:240,peaks:[{x:270,h:90,w:260},{x:1340,h:120,w:300}]}),
 L(.38,120,YB,peak(800,170,760,330,17),'','',  'peak'),
 fog(800,650,2000,300,.9,.5),
 ridgeL(.55,{seed:9,y:730,amp:36,f:1.1,a:.55,fade:200}),
 fog(800,780,2200,260,.95,.7),
 ridgeL(.8,{seed:21,y:840,amp:30,f:1.4,a:.9,fade:120})
];
/* ===== 序 ===== */
S.prologue=()=>[
 fx('glow',800,360,680,{a:.9,c:'#fff'}),
 fx('rays',800,360,1100,{a:.5,k:'rays',s:'--t:240s'}),
 fx('ring',800,360,200,{d:.05,a:.5,k:'ring'}),fx('ring',800,360,340,{d:.05,a:.35,k:'ring'}),fx('ring',800,360,500,{d:.05,a:.22,k:'ring'}),
 fx('glow',800,360,240,{d:.05,a:1,c:'#fff',k:'orb'}),
 ridgeL(.25,{seed:31,y:700,amp:40,f:1.2,a:.3,fade:200}),fog(800,720,2000,260,.8,.3),
 ridgeL(.6,{seed:33,y:790,amp:30,f:1.7,a:.7,fade:150}),
 ridgeL(.9,{seed:35,y:870,amp:22,f:2,a:.95,solid:1})
];
/* ===== 降生 ===== */
S.nativity=()=>{
 let town='';const r=R(77);for(let i=0;i<16;i++){const x=980+i*22+r()*8,w=22+r()*14,h=24+r()*30;town+=`<rect x="${x}" y="${660-h}" width="${w}" height="${h+20}" fill="var(--ink)"/>`;if(r()<.6)town+=`<rect x="${x+w*.3}" y="${660-h*.6}" width="5" height="7" fill="var(--accent)" opacity=".85"/>`}
 const stable=`<g fill="var(--ink)"><rect x="738" y="700" width="8" height="110"/><rect x="854" y="700" width="8" height="110"/><path d="M712,706 L800,646 L888,706Z"/></g>${sitter(776,806,64)}${person(826,808,86)}<rect x="788" y="796" width="40" height="12" rx="4" fill="var(--ink)"/>`;
 let sheep='';[[430,846],[470,852],[520,844],[395,852]].forEach(s=>sheep+=`<ellipse cx="${s[0]}" cy="${s[1]}" rx="17" ry="11" fill="var(--ink)"/>`);
 return [
 L(0,0,520,stars(1,70,500),'','tw tw1'),L(0,0,520,stars(2,60,500),'','tw tw2'),L(0,0,520,stars(3,50,500),'','tw tw3'),
 fx('glow',420,190,300,{d:.08,a:.85,k:'sglow'}),fx('rays',420,190,520,{d:.08,a:.45,k:'srays',s:'--t:90s'}),
 fx('star',420,190,70,{d:.08,k:'star',html:starSvg}),
 ridgeL(.2,{seed:41,y:650,amp:34,f:1.2,a:.55,fade:200}),
 L(.3,500,720,town,'','','town'),
 ridgeL(.5,{seed:43,y:750,amp:40,f:1.1,a:.9,fade:140}),
 fx('glow',800,770,220,{d:.6,a:.8,k:'stglow'}),
 L(.62,610,900,stable+sheep+person(520,848,84,{staff:1})+person(468,850,70),'','','stable'),
 ridgeL(.9,{seed:45,y:858,amp:26,f:1.4,a:1,solid:1})]};
/* ===== 圣殿 ===== */
S.temple=()=>{
 let arches=`<path fill-rule="evenodd" fill="var(--ink)" opacity=".2" d="M0,960 V120 H1600 V960Z `;for(let i=0;i<5;i++)arches+=ARCH(160+i*320,220,260,960)+' ';arches+='"/>';
 let sit='';[540,600,660,940,1000,1060].forEach((x,i)=>sit+=sitter(x,842,78+(i%3)*6));
 return [
 fx('glow',800,380,720,{a:.6,c:'var(--accent)'}),
 L(.1,100,YB,arches),
 fx('shaft',500,500,0,{d:.2,w:260,h:900,a:.55,k:'shaft',s:'--sk:-12deg'}),fx('shaft',830,500,0,{d:.2,w:320,h:900,a:.7,k:'shaft',s:'--sk:-12deg'}),fx('shaft',1150,500,0,{d:.2,w:220,h:900,a:.45,k:'shaft',s:'--sk:-12deg'}),
 L(.38,80,YB,column(300,170,900,56,'var(--ink)',.55)+column(560,170,900,56,'var(--ink)',.55)+column(1040,170,900,56,'var(--ink)',.55)+column(1300,170,900,56,'var(--ink)',.55)),
 L(.5,780,YB,'<rect x="-20" y="800" width="1700" height="400" fill="var(--ink)" opacity=".35"/>'),
 fx('glow',800,730,170,{d:.6,a:.9,k:'bglow'}),
 L(.62,620,900,sit+person(800,846,128)+person(1370,874,96,{op:.9}),'','','boy'),
 L(.9,70,YB,column(70,40,900,90)+column(1530,40,900,90))]};
/* ===== 受洗 ===== */
S.baptism=()=>{
 const bankL='M-20,1060 L-20,650 Q300,655 520,770 Q660,850 740,1060Z',bankR='M1620,1060 L1620,650 Q1300,655 1080,770 Q940,850 860,1060Z';
 let waves='';for(let i=0;i<9;i++){const y=600+i*40;waves+=`<path d="M${520-i*30},${y} q60,-8 120,0 t120,0 t120,0 t120,0 t120,0 t120,0" stroke="var(--fog)" stroke-width="2" fill="none" opacity="${(.18+i*.05).toFixed(2)}"/>`}
 let reeds='';const r=R(5);for(let i=0;i<46;i++){const x=i<23?r()*360:1240+r()*380,h=90+r()*130;reeds+=`<path d="M${x},980 q${(r()-.5)*30},${-h*.6} ${(r()-.5)*50},${-h}" stroke="var(--ink)" stroke-width="${2+r()*2}" fill="none"/>`}
 return [
 fx('glow',800,260,560,{a:.8,c:'#fff'}),
 ridgeL(.12,{seed:51,y:560,amp:30,f:1.5,a:.22,fade:220}),ridgeL(.25,{seed:53,y:612,amp:34,f:1.1,a:.36,fade:200}),
 L(.38,560,YB,`<path d="M728,575 L872,575 L1500,1000 L100,1000Z" fill="var(--fog)" opacity=".75"/>${waves}`),
 fx('beam',800,300,0,{d:.1,w:300,h:700,a:.7,k:'beam'}),
 fx('ripple',800,805,0,{d:.6,w:300,h:80,c:'#fff',s:'--dl:0s'}),fx('ripple',800,805,0,{d:.6,w:300,h:80,c:'#fff',s:'--dl:1.3s'}),fx('ripple',800,805,0,{d:.6,w:300,h:80,c:'#fff',s:'--dl:2.6s'}),
 L(.5,640,YB,`<path d="${bankL}" fill="var(--ink)" opacity=".88"/><path d="${bankR}" fill="var(--ink)" opacity=".88"/>`),
 L(.6,600,900,person(702,812,170,{arms:'up'})+person(822,820,176)+`<ellipse cx="822" cy="826" rx="60" ry="10" fill="var(--fog)" opacity=".5"/>`,'','','fig'),
 fx('glow',800,330,230,{d:.3,a:.9,k:'dglow',c:'#fff'}),
 fx('dove',800,300,60,{d:.3,k:'dove',html:dove}),
 L(.92,700,YB,reeds)]};
/* ===== 旷野 ===== */
S.wilderness=()=>{
 const mesa=(x,w,y,h)=>`<path d="M${x},980 L${x+w*.08},${y} L${x+w*.92},${y} L${x+w},980Z"/>`;
 let stones='';const r=R(8);for(let i=0;i<7;i++)stones+=`<ellipse cx="${640+r()*330}" cy="${888+r()*18}" rx="${14+r()*22}" ry="${8+r()*10}" fill="var(--ink)"/>`;
 return [
 fx('glow',1180,330,520,{a:.95,c:'#fff3d0'}),fx('disc',1180,330,64,{d:.02,c:'var(--accent)',a:1}),
 ridgeL(.1,{seed:61,y:575,amp:26,f:1.8,sharp:1,a:.24,peaks:[{x:300,h:70,w:200}],fade:220}),
 L(.2,470,YB,`<g fill="var(--ink)" opacity=".34">${mesa(130,400,500)}${mesa(1120,380,540)}</g>`),
 fog(800,640,2000,240,.6,.3),
 ridgeL(.4,{seed:63,y:710,amp:46,f:.9,a:.55,fade:180}),
 L(.65,620,900,person(800,806,124,{staff:1}),'','','walker'),
 ridgeL(.6,{seed:65,y:795,amp:34,f:1.2,a:.78,fade:140}),
 fog(800,820,2200,200,.5,.7),
 ridgeL(.88,{seed:67,y:870,amp:22,f:1.6,a:1,solid:1},stones)]};
/* ===== 加利利 ===== */
S.galilee=()=>{
 let waveL='';for(let j=0;j<10;j++){const y=620+j*32;waveL+=`<path d="M-20,${y} q40,-9 80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0 t80,0" stroke="var(--fog)" stroke-width="${1.5+j*.15}" fill="none" opacity="${(.2+j*.04).toFixed(2)}"/>`}
 const net=`<path d="M60,-30 Q90,-110 140,-70 Q120,-30 80,-20" stroke="var(--ink)" stroke-width="2.5" fill="none"/>`;
 return [
 fx('glow',800,540,560,{a:.95,c:'#fff4d8',k:'sunr'}),fx('disc',800,545,44,{d:.02,c:'#fff7e4',a:1}),
 ridgeL(.12,{seed:71,y:565,amp:40,f:1.3,a:.28,fade:230}),ridgeL(.24,{seed:73,y:592,amp:28,f:2.1,a:.42,fade:200}),
 L(.38,590,YB,`<rect x="-20" y="592" width="1700" height="500" fill="url(#sea)"/>`,`<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--fog);stop-opacity:1"/><stop offset="1" style="stop-color:var(--ink);stop-opacity:.55"/></linearGradient>`),
 L(.42,600,YB,waveL,'','shimmer'),
 fx('glitter',800,770,0,{d:.42,w:300,h:340,a:.8}),
 L(.55,640,820,boat(720,770,1.2)+person(690,722,80,{arms:'up'})+person(752,724,72)+`<g transform="translate(720,770) scale(1.2)">${net}</g>`,'','bob','boat1'),
 L(.5,650,800,boat(1060,740,.8),'','bob b2'),
 L(.78,640,YB,person(330,846,196,{arms:'point'}),'','','jesus'),
 ridgeL(.9,{seed:75,y:888,amp:20,f:1,a:1,solid:1})]};
/* ===== 登山宝训 ===== */
S.sermon=()=>{
 const mound='M-20,1060 L-20,770 C300,710 560,610 800,450 C1040,610 1300,710 1620,770 L1620,1060Z';
 let crowd='';const r=R(33);[[640,5],[700,8],[760,11],[820,14]].forEach((row,ri)=>{const y=row[0],half=(y-440)*1.15,n=row[1]+4;for(let i=0;i<n;i++){const x=800-half+(i+.5)*(2*half/n)+(r()-.5)*14;crowd+=sitter(x,y+6,48+r()*14+ri*4,'var(--ink)',.9)}});
 let birds='';const rb=R(4);for(let i=0;i<7;i++){const x=300+rb()*1000,y=140+rb()*220;birds+=`<path d="M${x},${y} q10,-12 20,0 q10,-12 20,0" stroke="var(--ink)" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>`}
 let flowers='';const rf=R(12);for(let i=0;i<22;i++){const x=rf()*1600,h=40+rf()*60;flowers+=`<path d="M${x},980 q4,${-h/2} 0,${-h}" stroke="var(--ink)" stroke-width="3" fill="none"/><circle cx="${x}" cy="${980-h}" r="6" fill="var(--accent)"/>`}
 return [
 fx('glow',800,380,640,{a:.8,c:'#fff8d0'}),
 ridgeL(.12,{seed:81,y:520,amp:34,f:1.2,a:.2,fade:220}),ridgeL(.22,{seed:83,y:574,amp:40,f:.9,a:.3,fade:200}),
 L(.1,120,420,birds,'','drift','birds'),
 L(.42,380,YB,`<path d="${mound}" fill="url(#mg)"/>`,`<linearGradient id="mg" gradientUnits="userSpaceOnUse" x1="0" y1="440" x2="0" y2="980"><stop offset="0" style="stop-color:var(--ink);stop-opacity:.5"/><stop offset="1" style="stop-color:var(--ink);stop-opacity:.82"/></linearGradient>`),
 fx('glow',800,440,230,{d:.5,a:.95,k:'sglow',c:'#fff'}),
 L(.55,380,900,crowd+sitter(800,466,92),'','','crowd'),
 ridgeL(.9,{seed:85,y:900,amp:18,f:1.4,a:1,solid:1},flowers)]};
/* ===== 变像 ===== */
S.transfig=()=>{
 const mt='M-20,1060 L-20,910 L420,770 L650,650 L742,566 L860,566 L952,650 L1180,770 L1620,910 L1620,1060Z';
 return [
 fx('glow',800,380,760,{a:.9,c:'#fff',k:'burst'}),fx('rays',800,380,1500,{a:.55,k:'rays',s:'--t:180s'}),
 fx('glow',800,190,300,{d:.05,a:.55,c:'#fff',w:1000,h:300}),
 L(.4,480,YB,`<path d="${mt}" fill="url(#tm)"/>`,`<linearGradient id="tm" gradientUnits="userSpaceOnUse" x1="0" y1="560" x2="0" y2="1000"><stop offset="0" style="stop-color:var(--ink);stop-opacity:1"/><stop offset="1" style="stop-color:var(--ink);stop-opacity:1"/></linearGradient>`),
 fx('glow',800,470,190,{d:.45,a:1,c:'#fff',k:'jglow'}),
 L(.45,360,620,person(800,568,190,{fill:'#fff'}),'','','jesus'),
 L(.45,420,720,person(668,648,126,{fill:'#fff',op:.88,arms:'out'})+person(932,648,126,{fill:'#fff',op:.88,arms:'out'}),'','','duo'),
 L(.65,720,YB,'<g fill="var(--ink)" stroke="#000" stroke-width="2"><path d="M560,880 q10,-34 46,-26 q26,10 18,30Z"/><circle cx="640" cy="842" r="13"/><path d="M700,890 q14,-40 56,-30 q30,12 20,36Z"/><circle cx="786" cy="852" r="13"/><path d="M1000,890 q14,-40 56,-30 q30,12 20,36Z"/><circle cx="1086" cy="852" r="13"/></g>'),
 ridgeL(.9,{seed:91,y:915,amp:16,f:1.4,a:1,solid:1})]};
/* ===== 进耶路撒冷 ===== */
S.entry=()=>{
 const donkey=`<g transform="translate(800,806)" fill="var(--ink)"><ellipse cx="0" cy="-44" rx="58" ry="26"/><path d="M42,-58 L78,-92 L92,-84 L84,-60 Q70,-40 52,-34Z"/><path d="M80,-90 L86,-112 L94,-88Z"/><rect x="-44" y="-30" width="9" height="32"/><rect x="-24" y="-30" width="9" height="32"/><rect x="20" y="-30" width="9" height="32"/><rect x="38" y="-30" width="9" height="32"/><path d="M-58,-52 q-18,10 -14,34" stroke="var(--ink)" stroke-width="5" fill="none"/>${person(-4,-48,118)}</g>`;
 let crowd='';const r=R(61);for(let i=0;i<9;i++){const side=i%2?1:-1,t=.4+r()*.6;crowd+=person(800+side*(110+t*340),690+t*190,60+t*80,{arms:r()<.5?'up':null,op:.9})}
 let cloaks='';[[760,780],[820,820],[700,860],[900,880],[850,930],[760,920]].forEach(c=>cloaks+=`<ellipse cx="${c[0]}" cy="${c[1]}" rx="${28+(c[1]-770)*.12}" ry="${6+(c[1]-770)*.03}" fill="var(--accent)" opacity=".75"/>`);
 return [
 fx('glow',1250,430,560,{a:.9,c:'#ffe7b0'}),
 L(.2,380,YB,city(380,1560,650,5,1,'var(--ink)').replace('<g fill="var(--ink)">','<g fill="var(--ink)" opacity=".42">')+`<circle cx="1120" cy="450" r="52" fill="var(--accent)" opacity=".95"/><path d="M1000,650 V500 H1240 V650Z" fill="var(--ink)" opacity=".5"/>`),
 fog(900,660,2000,200,.55,.3),
 L(.4,640,YB,`<rect x="-20" y="650" width="1700" height="60" fill="var(--ink)" opacity=".4"/>`),
 L(.5,690,YB,`<path d="M860,700 L740,700 L220,1000 L1380,1000Z" fill="var(--fog)" opacity=".7"/>`+cloaks),
 L(.62,640,920,crowd),
 L(.7,640,920,donkey,'','','rider'),
 L(.9,420,YB,palm(250,990,420)+palm(1400,990,380)+palm(120,990,300)+palm(1520,990,330)),
 ridgeL(.95,{seed:63,y:925,amp:14,f:1.4,a:1,solid:1})]};
/* ===== 晚餐 ===== */
S.supper=()=>{
 let halves='';for(let i=0;i<13;i++){const x=290+i*85,j=i===6;halves+=`<g fill="var(--ink)" opacity=".92"><circle cx="${x}" cy="${j?570:592}" r="${j?30:26}"/><path d="M${x-44},706 C${x-44},${j?632:640} ${x-24},${j?616:622} ${x},${j?614:620} C${x+24},${j?616:622} ${x+44},${j?632:640} ${x+44},706Z"/></g>`}
 return [
 fx('glow',800,170,520,{a:.8,k:'lamp',c:'var(--accent)',s:'animation:flick 3.2s ease-in-out infinite'}),
 L(.1,200,YB,`<g fill="var(--fog)" opacity=".22"><path d="${ARCH(250,170,330,820)}"/><path d="${ARCH(800,170,330,820)}"/><path d="${ARCH(1350,170,330,820)}"/></g><rect x="-20" y="780" width="1700" height="300" fill="var(--ink)" opacity=".5"/>`),
 fx('glow',800,596,150,{d:.35,a:.9,c:'#ffe3a8',k:'halo'}),
 L(.45,520,720,halves),
 L(.52,670,YB,`<path d="M240,704 L1360,704 L1500,800 L100,800 L-20,1060 L1620,1060 L1500,800Z" fill="var(--ink)" opacity=".95"/><path d="M240,704 H1360" stroke="var(--accent)" stroke-width="2" opacity=".5"/>`),
 fx('glow',800,694,120,{d:.55,a:.95,k:'bread',c:'var(--accent)'}),
 L(.55,640,720,`<ellipse cx="755" cy="700" rx="40" ry="11" fill="#d9a85c"/><ellipse cx="755" cy="696" rx="34" ry="7" fill="#f2c883"/><path d="M830,676 h40 q-2,28 -20,30 q-18,-2 -20,-30z" fill="#d9a85c"/><rect x="846" y="706" width="8" height="12" fill="#d9a85c"/>`),
 fx('glow',360,668,70,{d:.55,a:.9,s:'animation:flick 1.6s ease-in-out infinite'}),fx('glow',1240,668,70,{d:.55,a:.9,s:'animation:flick 2.1s ease-in-out infinite'}),
 L(.95,900,YB,'<rect x="-20" y="920" width="1700" height="100" fill="var(--ink)"/>')]};
/* ===== 客西马尼 ===== */
S.gethsemane=()=>{
 const kneel=`<g fill="var(--ink)" stroke="var(--ink)" stroke-linecap="round"><circle cx="800" cy="760" r="17" stroke="none"/><path d="M770,830 L766,790 Q776,762 802,768 Q822,772 826,800 L846,830Z" stroke="none"/><path d="M812,778 L848,764" stroke-width="9"/></g>`;
 let sleepers='';[[400,850],[470,858],[550,852]].forEach(s=>sleepers+=`<g fill="var(--ink)"><ellipse cx="${s[0]}" cy="${s[1]}" rx="34" ry="14"/><circle cx="${s[0]-28}" cy="${s[1]-6}" r="9"/></g>`);
 return [
 L(0,0,560,stars(5,90,540),'','tw tw1'),L(0,0,560,stars(6,70,540),'','tw tw2'),
 fx('glow',1180,170,360,{a:.55,c:'#cfe0ff'}),fx('disc',1180,170,46,{d:.02,c:'#eaf1ff',a:1}),
 ridgeL(.15,{seed:101,y:640,amp:36,f:1.3,a:.5,fade:200}),
 fx('torch',1330,650,42,{d:.2,k:'torch',s:'animation:flick 1.3s ease-in-out infinite'}),fx('torch',1370,664,34,{d:.2,k:'torch',s:'animation:flick 1.7s ease-in-out infinite'}),fx('torch',1290,676,32,{d:.2,k:'torch',s:'animation:flick 1.1s ease-in-out infinite'}),fx('torch',1420,650,30,{d:.2,k:'torch',s:'animation:flick 2s ease-in-out infinite'}),
 L(.3,420,YB,olive(300,780,360,3)+olive(1320,790,330,4)+olive(1500,800,280,9)),
 L(.55,560,YB,olive(120,870,420,7)+olive(1520,870,440,8)),
 fx('glow',800,780,260,{d:.6,a:.45,k:'kglow',c:'#b7c8ff'}),
 L(.65,700,900,sleepers+kneel+'<ellipse cx="860" cy="836" rx="60" ry="20" fill="var(--ink)"/>','','','fig'),
 ridgeL(.92,{seed:103,y:895,amp:14,f:1.4,a:1,solid:1})]};
/* ===== 受审 ===== */
S.trial=()=>{
 let arches=`<path fill-rule="evenodd" fill="var(--ink)" opacity=".4" d="M0,980 V100 H1600 V980Z `;[330,800,1270].forEach(c=>arches+=ARCH(c,300,200,980)+' ');arches+='"/>';
 let crowd='';const r=R(9);for(let i=0;i<26;i++){const x=-20+i*64+r()*30,y=920+r()*30;crowd+=`<circle cx="${x}" cy="${y}" r="${30+r()*14}"/>`;if(r()<.35)crowd+=`<path d="M${x},${y} l${(r()-.5)*40},-90" stroke="var(--ink)" stroke-width="16" stroke-linecap="round"/>`}
 const soldier=x=>person(x,832,230)+`<path d="M${x+46},840 V560" stroke="var(--ink)" stroke-width="5"/><path d="M${x+46},548 l-9,26 h18z" fill="var(--ink)"/>`;
 return [
 L(.1,80,YB,arches),
 fx('glow',330,440,230,{d:.2,a:.85,c:'#ff9a3c',s:'animation:flick 1.4s ease-in-out infinite'}),fx('glow',1270,440,230,{d:.2,a:.85,c:'#ff9a3c',s:'animation:flick 1.9s ease-in-out infinite'}),
 L(.3,100,YB,column(150,140,980,70,'var(--ink)',.7)+column(1450,140,980,70,'var(--ink)',.7)),
 fx('beam',800,520,0,{d:.35,w:360,h:800,a:.4,k:'beam'}),
 L(.42,430,YB,`<path d="M600,620 H1000 L1060,980 H540Z" fill="var(--ink)" opacity=".9"/><rect x="760" y="440" width="80" height="150" fill="var(--ink)"/><rect x="740" y="430" width="120" height="16" fill="var(--ink)"/>${sitter(800,600,120)}`),
 L(.6,600,YB,person(800,838,196,{rot:3})+`<path d="M770,700 q30,26 62,0" stroke="var(--accent)" stroke-width="3" fill="none" opacity=".7"/>`+soldier(430)+soldier(1100),'','','fig'),
 L(.92,820,YB,`<g fill="var(--ink)">${crowd}</g>`,'','','crowd')]};
/* ===== 十字架 ===== */
S.cross=()=>{
 const hill='M-20,1060 L-20,890 C300,870 560,790 700,712 C760,676 840,676 900,712 C1040,790 1300,870 1620,890 L1620,1060Z';
 return [
 fx('glow',800,760,900,{a:.6,c:'var(--accent)',w:2400,h:700,k:'hglow'}),
 fx('glow',800,250,420,{a:.6,c:'#e0543a',k:'corona'}),fx('ring',800,250,118,{a:.9,c:'#ffb199',k:'ringc'}),fx('disc',800,250,92,{d:.02,c:'#000',a:1}),
 ridgeL(.18,{seed:91,y:700,amp:30,f:1.4,a:.6,fade:150}),
 L(.42,560,YB,`<path d="${hill}" fill="var(--ink)"/>`),
 L(.5,330,760,cross(640,712,220,14)+cross(960,712,220,14)+cross(800,684,300,18),'','','crosses'),
 L(.72,740,YB,person(540,900,120)+`<path d="M586,900 V790" stroke="var(--ink)" stroke-width="4"/>`+person(1060,900,120)+sitter(730,930,70)+sitter(800,940,64)+sitter(870,930,70)),
 ridgeL(.94,{seed:93,y:935,amp:12,f:1.4,a:1,solid:1})]};
/* ===== 埋葬 ===== */
S.burial=()=>{
 const rock='M-20,1060 L-20,870 C200,810 420,640 640,540 C760,490 900,490 1020,540 C1240,640 1420,810 1620,870 L1620,1060Z';
 const bundle=`<rect x="590" y="752" width="130" height="26" rx="13" fill="var(--fog)" opacity=".9" transform="rotate(-3 650 765)"/>`;
 return [
 fx('glow',380,650,520,{a:.5,c:'var(--accent)'}),
 L(.15,420,YB,olive(260,820,300,21)+olive(1360,840,280,22)+olive(1520,860,240,23)),
 L(.42,380,YB,`<path d="${rock}" fill="var(--ink)" opacity=".93"/><path d="${ARCH(800,150,640,830)}" fill="#000"/>`),
 L(.5,640,920,`<circle cx="800" cy="728" r="98" fill="var(--ink)" stroke="var(--fog)" stroke-width="4" stroke-opacity=".5"/><path d="M752,690 q30,-16 60,-6" stroke="var(--fog)" stroke-opacity=".3" stroke-width="3" fill="none"/>`,'','','stone'),
 L(.65,600,YB,person(430,896,148,{op:.95})+person(500,900,140)+person(570,896,150)+person(1110,896,150)+bundle+person(600,892,162)+person(716,892,160),'','','fig'),
 ridgeL(.93,{seed:111,y:920,amp:12,f:1.3,a:1,solid:1})]};
/* ===== 复活 ===== */
S.resurrection=()=>{
 const rock='M-20,1060 L-20,870 C200,810 420,640 640,540 C760,490 900,490 1020,540 C1240,640 1420,810 1620,870 L1620,1060Z';
 let flowers='';const rf=R(17);for(let i=0;i<24;i++){const x=rf()*1600,h=30+rf()*50;flowers+=`<path d="M${x},980 q4,${-h/2} 0,${-h}" stroke="var(--ink)" stroke-width="3" fill="none"/><circle cx="${x}" cy="${980-h}" r="5" fill="#fff"/>`}
 return [
 fx('glow',800,450,1000,{a:1,c:'#ffc95e',k:'sunglow'}),fx('rays',800,450,1600,{a:.8,k:'rays',s:'--t:200s'}),
 fx('glow',800,450,360,{a:.95,c:'#ffe9a0',k:'sunglow'}),fx('disc',800,450,112,{d:.02,c:'#fffef6',a:1,k:'sun'}),
 ridgeL(.15,{seed:101,y:700,amp:34,f:1.2,a:.22,fade:160}),ridgeL(.28,{seed:103,y:752,amp:30,f:1.7,a:.4,fade:140}),
 L(.42,380,YB,`<path d="${rock}" fill="var(--ink)" opacity=".95"/><path d="${ARCH(800,150,640,830)}" fill="url(#op)"/>`,`<radialGradient id="op" cx=".5" cy=".6" r=".7"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ffd777"/></radialGradient>`),
 fx('glow',800,740,150,{d:.46,a:1,c:'#fff',k:'oglow'}),
 L(.46,640,900,person(800,830,150,{fill:'#fff',arms:'out'}),'','','risen'),
 L(.54,640,920,`<circle cx="800" cy="728" r="98" fill="var(--ink)" stroke="#fff" stroke-width="3" stroke-opacity=".4"/>`,'','','stone'),
 L(.68,700,YB,sitter(420,930,84)+person(520,930,130,{arms:'up'})+sitter(600,930,80)),
 ridgeL(.94,{seed:111,y:925,amp:12,f:1.3,a:1,solid:1},flowers)]};
/* ===== 升天 ===== */
S.ascension=()=>{
 let dis='';const r=R(3);for(let i=0;i<11;i++){dis+=person(560+i*48+r()*10,826,86+r()*22,{arms:r()<.45?'up':null})}
 return [
 fx('glow',800,320,900,{a:.95,c:'#fff'}),fx('rays',800,260,1500,{a:.38,k:'rays',s:'--t:220s'}),
 fx('cloud',300,260,0,{d:.1,w:760,h:260,a:.85,k:'cL'}),fx('cloud',1320,330,0,{d:.1,w:820,h:280,a:.85,k:'cR'}),
 fx('beam',800,300,0,{d:.2,w:260,h:900,a:.5,c:'#fff',k:'beam'}),
 fx('glow',800,560,260,{d:.2,a:1,c:'#fff',k:'aglow'}),
 L(.2,420,720,person(800,700,140,{fill:'#e8b64a',arms:'up'}),'','','asc'),
 fx('cloud',640,560,0,{d:.3,w:700,h:240,a:.9,k:'cL'}),fx('cloud',1000,600,0,{d:.3,w:700,h:240,a:.9,k:'cR'}),
 ridgeL(.4,{seed:111,y:720,amp:40,f:1,a:.45,fade:170}),
 ridgeL(.7,{seed:113,y:810,amp:24,f:1.4,a:.88,fade:120}),
 L(.78,700,YB,dis,'','','fig'),
 ridgeL(.94,{seed:115,y:880,amp:14,f:1.4,a:1,solid:1})]};
/* ===== 尾声 ===== */
S.epilogue=()=>[
 fx('glow',800,570,720,{a:.9,c:'#fff'}),
 L(.04,0,760,rayLines(21,740,.45,'rle'),'','shimmer'),
 ridgeL(.12,{seed:121,y:600,amp:45,f:1.7,sharp:1,a:.16,fade:250}),
 L(.2,520,700,cross(1230,640,70,5,'var(--ink)').replace('<g ','<g opacity=".45" ')),
 ridgeL(.22,{seed:123,y:650,amp:36,f:2.2,sharp:1,a:.26,fade:220,peaks:[{x:1230,h:50,w:220}]}),
 fog(800,670,2000,260,.9,.4),
 L(.5,660,YB,`<path d="M790,670 L810,670 L1240,1000 L360,1000Z" fill="var(--fog)" opacity=".7"/>`),
 L(.55,700,YB,person(790,780,70,{op:.9})+person(820,784,64,{op:.8}),'','','walker'),
 ridgeL(.7,{seed:125,y:790,amp:30,f:1.2,a:.6,fade:160}),fog(800,820,2200,240,.9,.8),
 ridgeL(.9,{seed:127,y:880,amp:20,f:1.4,a:.92,fade:110})
];
/* ===== 神迹背景 ===== */
S.miracles=()=>[
 fx('glow',800,420,800,{a:.5,c:'var(--accent)'}),fx('rays',800,380,1500,{a:.13,k:'rays'}),
 ridgeL(.2,{seed:141,y:640,amp:50,f:1.1,sharp:1,a:.5,fade:220}),fog(800,700,2000,260,.7,.3),
 ridgeL(.6,{seed:143,y:800,amp:34,f:1.5,a:.9,fade:140}),ridgeL(.9,{seed:145,y:890,amp:20,f:1.8,a:1,solid:1})
];
/* ===== 神迹分幕插图 ===== */
const stroke='stroke="var(--accent)" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"';
const jar=(x,y,s,wine)=>`<g transform="translate(${x},${y}) scale(${s})"><path d="M-30,-60 Q-48,-20 -40,28 Q-32,72 0,74 Q32,72 40,28 Q48,-20 30,-60 L18,-70 L18,-84 L-18,-84 L-18,-70Z" fill="${wine?'#7e1d34':'var(--ink)'}" fill-opacity="${wine?.9:.55}" ${stroke}/></g>`;
const ART={
 jars:`<svg viewBox="0 0 800 500">${[0,1,2,3,4,5].map(i=>jar(130+i*108,340,1.05,i>=2)).join('')}<path d="M690,110 q10,16 10,40 q0,16 -10,16 q-10,0 -10,-16 q0,-24 10,-40z" fill="#b3263e" opacity=".95"/><circle cx="400" cy="100" r="60" fill="none" ${stroke} opacity=".4"/><circle cx="400" cy="100" r="96" fill="none" ${stroke} opacity=".2"/></svg>`,
 storm:`<svg viewBox="0 0 800 500"><path d="M470,40 l-40,100 h40 l-30,90" fill="none" ${stroke} opacity=".8"/>${[0,1,2,3].map(i=>`<path d="M0,${340+i*34} q50,-26 100,0 t100,0 t100,0 t100,0 t100,0 t100,0 t100,0 t100,0" fill="none" ${stroke} opacity="${.25+i*.18}"/>`).join('')}<g class="rock"><g transform="translate(400,320)"><path d="M-120,-14 L120,-14 Q104,40 52,48 L-70,48 Q-104,38 -120,-14Z" fill="var(--ink)" fill-opacity=".7" ${stroke}/><path d="M0,-130 V-14 M6,-124 L74,-34 H6Z" fill="none" ${stroke}/></g></g>${Array.from({length:14},(_,i)=>`<path d="M${60+i*55},${30+(i*37)%90} l-14,40" ${stroke} opacity=".25"/>`).join('')}</svg>`,
 loaves:`<svg viewBox="0 0 800 500"><ellipse cx="400" cy="320" rx="230" ry="60" fill="var(--ink)" fill-opacity=".55" ${stroke}/>${[0,1,2,3,4].map(i=>`<ellipse cx="${270+i*65}" cy="${290+(i%2)*8}" rx="34" ry="24" fill="#d9a85c" fill-opacity=".9" ${stroke}/>`).join('')}${[0,1].map(i=>`<g transform="translate(${360+i*90},${200-i*10}) rotate(${i?-12:10})"><ellipse rx="52" ry="18" fill="var(--accent)" fill-opacity=".8"/><path d="M52,0 l30,-18 v36z" fill="var(--accent)" fill-opacity=".8"/><circle cx="-32" cy="-3" r="3" fill="var(--ink)"/></g>`).join('')}${Array.from({length:12},(_,i)=>`<ellipse cx="${100+i*54}" cy="440" rx="20" ry="11" fill="var(--ink)" fill-opacity=".6" ${stroke} opacity=".8"/>`).join('')}</svg>`,
 heal:`<svg viewBox="0 0 800 500"><circle cx="480" cy="300" r="40" fill="none" ${stroke} class="pulse"/><circle cx="480" cy="300" r="40" fill="none" ${stroke} class="pulse p2"/><g transform="translate(560,440) scale(300)" fill="var(--ink)" fill-opacity=".7" stroke="var(--accent)" stroke-width=".008"><circle cx="0" cy="-.9" r=".068"/><path d="M-.075,-.81 C-.05,-.845 .05,-.845 .075,-.81 L.11,-.5 L.17,0 L-.17,0 L-.11,-.5 Z"/></g><path d="M170,440 Q190,330 250,330 Q300,330 330,300 L470,300" fill="none" ${stroke}/><circle cx="240" cy="290" r="20" fill="var(--ink)" fill-opacity=".7" ${stroke}/><circle cx="480" cy="300" r="9" fill="var(--accent)"/></svg>`,
 lazarus:`<svg viewBox="0 0 800 500"><path d="${ARCH(400,260,70,470)}" fill="var(--ink)" fill-opacity=".8" ${stroke}/><path d="${ARCH(400,200,100,470)}" fill="var(--accent)" fill-opacity=".35"/><g transform="translate(400,470)"><rect x="-44" y="-300" width="88" height="300" rx="40" fill="var(--ink)" fill-opacity=".5" ${stroke}/>${[0,1,2,3,4,5,6,7].map(i=>`<path d="M-44,${-250+i*32} l88,12" ${stroke} opacity=".6"/>`).join('')}<circle cx="0" cy="-300" r="36" fill="var(--ink)" fill-opacity=".5" ${stroke}/></g><ellipse cx="690" cy="440" rx="80" ry="64" fill="var(--ink)" fill-opacity=".7" ${stroke}/></svg>`
};
window.SCENES=S;window.ART=ART;
})();
