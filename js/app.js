(function(){
'use strict';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse=matchMedia('(pointer:coarse)').matches||matchMedia('(hover:none)').matches;
const SCRUB=.7;
const C=window.CHAPTERS,S=window.SCENES,ART=window.ART;
const HERO={top:'#efede8',bot:'#d6d3cd',fog:'#ece9e3',ink:'#34363b',fg:'#26272b',acc:'#c7a76a',card:'#f5f2ec'};
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>Array.from((r||document).querySelectorAll(s));
const main=$('#main'),probe=$('#probe');
const lbl=c=>c.no==='序'?'序 章':c.no==='终'?'终 章':'第 '+c.no+' 章';
const vars=p=>`--ink:${p.ink};--fg:${p.fg};--accent:${p.acc};--fog:${p.fog};--card:${p.card}`;
const chars=el=>{const t=el.textContent;el.textContent='';el.setAttribute('aria-label',t);Array.from(t).forEach(ch=>{const s=document.createElement('span');s.className='c';s.setAttribute('aria-hidden','true');s.textContent=ch===' '?'\u00a0':ch;el.appendChild(s)});return $$('.c',el)};

const segs=el=>{const t=el.textContent;el.textContent='';el.setAttribute('aria-label',t);(t.match(/[^，。；！？：、]+[，。；！？：、]?|[，。；！？：、]/g)||[t]).forEach(x=>{const s=document.createElement('span');s.className='c';s.setAttribute('aria-hidden','true');s.textContent=x;el.appendChild(s)});return $$('.c',el)};
/* ---------- 构建 DOM ---------- */
const secs=[];
(function build(){
  const h=document.createElement('section');h.className='hero';h.id='hero';h.style.cssText=vars(HERO);
  h.innerHTML=`<div class="stage"><div class="scene on show" data-scene="hero"></div></div>
  <div class="hero-pin"><h1 aria-label="耶稣生平"><span class="l" data-k="tl">耶稣</span><span class="r" data-k="tr">生平</span></h1>
  <p class="hero-sub" data-k="fade">The Life of Jesus of Nazareth</p><p class="hero-dates" data-k="fade">约主前 6–4 年　—　约公元 30–33 年</p>
  <div class="cue" data-k="fade"><span>SCROLL</span><i></i></div></div>`;
  main.appendChild(h);secs.push(h);
  C.forEach((c,i)=>{
    const n=i+1,sec=document.createElement('section');sec.className='chapter'+(c.special?' '+c.special:'');sec.id='ch-'+n;sec.dataset.i=n;sec.style.cssText=vars(c.pal);
    let html=`<div class="stage"><div class="scene" data-scene="${c.special||c.key}"></div></div>
    <header class="ch-title"><p class="no"><b>${lbl(c)}</b><span>${String(n).padStart(2,'0')} / ${C.length}</span></p><h2>${c.title}</h2><p class="en">${c.en}</p>
    <p class="meta"><span>${c.where}</span><i></i><span>${c.when}</span></p></header>`;
    if(c.special==='miracles'){
      html+=`<div class="intro-card"><p class="card" data-n="序">${c.intro}</p></div><div class="signs-wrap" style="height:${c.signs.length*92}svh"><div class="signs">`+
      c.signs.map((s,k)=>`<article class="sign"><div class="art" aria-hidden="true">${ART[s.art]}</div><div class="txt"><div class="cnt">${String(k+1).padStart(2,'0')} / ${String(c.signs.length).padStart(2,'0')}</div><h3>${s.name}</h3><p class="loc">${s.where} · ${s.ref0}</p><p class="t">${s.p}</p><blockquote>${s.verse.t}<cite>${s.verse.ref} · 和合本</cite></blockquote></div></article>`).join('')+
      `<div class="sign-dots">${c.signs.map(()=>'<i></i>').join('')}</div></div></div><div style="height:22svh"></div>`;
    }else{
      html+=`<div class="story">`+c.paras.map((p,k)=>`<div class="row"><p class="card" data-n="${String(k+1).padStart(2,'0')}">${p}</p></div>`).join('')+`</div>
      <blockquote class="verse"><span class="qm" aria-hidden="true">“</span><p class="vt">${c.verse.t}</p><cite>${c.verse.ref} · 和合本</cite></blockquote>`;
    }
    sec.innerHTML=html;main.appendChild(sec);secs.push(sec);
  });
  const o=document.createElement('footer');o.className='outro';o.style.cssText=vars(HERO);
  o.innerHTML=`<p>经文引自《和合本》（Chinese Union Version，公有领域）。叙事依据马太、马可、路加、约翰福音及使徒行传，年代为大致推算。</p><p>所有画面均由代码绘制（SVG / CSS / Canvas），未使用任何受版权保护的图片。</p><button id="top" type="button">回到开头</button>`;
  main.appendChild(o);
  $$('.scene').forEach(el=>{el.innerHTML=S[el.dataset.scene]().join('')});
})();
const chapSecs=secs;           // index 0 = 封面
const N=secs.length;
const names=['封面',...C.map(c=>c.title)];

/* ---------- UI：目录 / 圆点 ---------- */
const ui=$('#ui'),dotsEl=$('#dots'),toc=$('#toc'),overlay=$('#overlay'),menu=$('#menu'),label=$('#label');
names.forEach((nm,i)=>{
  const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',nm);b.innerHTML=`<span>${nm}</span>`;b.onclick=()=>goTo(i);dotsEl.appendChild(b);
  const li=document.createElement('li');li.innerHTML=`<button type="button"><b>${String(i).padStart(2,'0')}</b>${nm}<small>${i?C[i-1].where:'开始'}</small></button>`;li.firstChild.onclick=()=>{closeMenu();setTimeout(()=>goTo(i),60)};toc.appendChild(li);
});
function openMenu(){overlay.classList.add('open');overlay.setAttribute('aria-hidden','false');menu.setAttribute('aria-expanded','true');lenis&&lenis.stop();document.documentElement.style.overflow=lenis?'':'hidden'}
function closeMenu(){overlay.classList.remove('open');overlay.setAttribute('aria-hidden','true');menu.setAttribute('aria-expanded','false');lenis&&lenis.start();document.documentElement.style.overflow=''}
menu.onclick=()=>overlay.classList.contains('open')?closeMenu():openMenu();
addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
$('#top').onclick=()=>goTo(0);
let cur=0;
function goTo(i){const el=secs[i];if(!el)return;const dist=Math.abs(i-cur);
  if(lenis)lenis.scrollTo(el,{offset:0,duration:Math.min(3.4,1.3+dist*.2),easing:t=>1-Math.pow(1-t,4)});
  else el.scrollIntoView({behavior:'auto',block:'start'})}

/* ---------- 平滑滚动 ---------- */
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ignoreMobileResize:true});
gsap.config({force3D:true});
gsap.ticker.lagSmoothing(0);
let lenis=null;
if(!reduce&&!coarse&&window.Lenis){
  lenis=new Lenis({lerp:.09,wheelMultiplier:.95,smoothWheel:true,syncTouch:false});
  lenis.on('scroll',ScrollTrigger.update);
  gsap.ticker.add(t=>lenis.raf(t*1000));
  window.__lenis=lenis;
}

/* ---------- 尺度：1 个画布单位对应的像素 ---------- */
let UPX=1;const U=()=>UPX;
function measure(){const lh=probe.offsetHeight||innerHeight;UPX=Math.max(innerWidth/1600,lh/900)}
measure();ScrollTrigger.addEventListener('refreshInit',measure);

/* ---------- 视差与场景动画 ---------- */
const SELFY=new Set(['star','sglow','srays','dove','dglow','crosses','sun','sunglow','asc','aglow']);
const AV=(i,el)=>parseFloat(el.style.getPropertyValue('--a'))||1;
const k=s=>`[data-k="${s}"]`;
const ANIM={
 prologue:(tl,q)=>{tl.fromTo(q(k('orb')),{scale:.3},{scale:1.5,duration:.7},.1).fromTo(q(k('ring')),{scale:.4,opacity:0},{scale:1.4,opacity:AV,stagger:.06,duration:.6},.12);},
 nativity:(tl,q)=>{const g=q(`${k('star')},${k('sglow')},${k('srays')}`);tl.fromTo(g,{x:0,y:0},{x:()=>380*U(),y:()=>70*U(),duration:.7},.12).fromTo(q(k('star')),{scale:.8},{scale:1.7,duration:.7},.12).fromTo(q(k('stglow')),{opacity:.15},{opacity:AV,duration:.4},.3)},
 temple:(tl,q)=>{tl.fromTo(q(k('shaft')),{x:()=>-90*U()},{x:()=>90*U(),duration:1},0).fromTo(q(k('bglow')),{scale:.6},{scale:1.25,duration:.6},.1)},
 baptism:(tl,q)=>{const g=q(`${k('dove')},${k('dglow')}`);tl.fromTo(g,{y:()=>-260*U(),opacity:0},{y:()=>170*U(),opacity:(i,el)=>el.dataset.k==='dove'?1:AV(i,el),duration:.5},.18).fromTo(q(k('dove')),{scale:.7},{scale:1.25,duration:.5},.18).fromTo(q(k('beam')),{opacity:0,scaleY:.2,transformOrigin:'50% 0%'},{opacity:AV,scaleY:1,duration:.35},.2)},
 wilderness:(tl,q)=>{tl.fromTo(q(k('walker')),{x:()=>-150*U()},{x:()=>150*U(),duration:.9},.08)},
 galilee:(tl,q)=>{tl.fromTo(q(k('jesus')),{x:()=>-50*U()},{x:()=>30*U(),duration:1},0).fromTo(q(k('sunr')),{scale:.85},{scale:1.15,duration:1},0)},
 sermon:(tl,q)=>{tl.fromTo(q(k('birds')),{x:()=>-170*U()},{x:()=>280*U(),duration:1},0).fromTo(q(k('sglow')),{scale:.5},{scale:1.3,duration:.5},.12)},
 transfig:(tl,q)=>{tl.fromTo(q(k('burst')),{scale:.15,opacity:0},{scale:1.4,opacity:AV,duration:.4},.15).fromTo(q(k('jglow')),{scale:.2},{scale:1.5,duration:.35},.25).fromTo(q(k('duo')),{opacity:0},{opacity:1,duration:.2},.4).fromTo(q(k('rays')),{opacity:0},{opacity:AV,duration:.3},.2)},
 entry:(tl,q)=>{tl.fromTo(q(k('rider')),{x:()=>-460*U()},{x:()=>70*U(),duration:.75},.1)},
 supper:(tl,q)=>{tl.fromTo(q(k('bread')),{scale:.3,opacity:0},{scale:1.1,opacity:AV,duration:.3},.2).fromTo(q(k('halo')),{scale:.5},{scale:1.2,duration:.45},.15)},
 gethsemane:(tl,q)=>{tl.fromTo(q(k('torch')),{opacity:0},{opacity:1,duration:.35,stagger:.04},.35).fromTo(q(k('kglow')),{scale:.8},{scale:1.3,duration:.6},.1)},
 trial:(tl,q)=>{tl.fromTo(q(k('beam')),{opacity:.05},{opacity:AV,duration:.4},.1)},
 cross:(tl,q)=>{tl.fromTo(q(k('crosses')),{y:()=>300*U()},{y:0,duration:.42},.08).fromTo(q(k('corona')),{scale:.6,opacity:.25},{scale:1.5,opacity:AV,duration:.5},.1).fromTo(q(k('ringc')),{scale:.85},{scale:1.2,duration:.7},.1).fromTo(q(k('hglow')),{opacity:.15},{opacity:AV,duration:.5},.1)},
 burial:(tl,q)=>{tl.fromTo(q(k('stone')),{x:()=>230*U(),rotation:-260},{x:0,rotation:0,duration:.5},.15)},
 resurrection:(tl,q)=>{tl.fromTo(q(`${k('sun')},${k('sunglow')},${k('rays')}`),{y:()=>340*U()},{y:0,duration:.5},.1).fromTo(q(k('stone')),{x:0,rotation:0},{x:()=>400*U(),rotation:280,duration:.3},.48).fromTo(q(k('oglow')),{opacity:0,scale:.4},{opacity:AV,scale:1.1,duration:.18},.55).fromTo(q(k('risen')),{opacity:0},{opacity:1,duration:.15},.62)},
 ascension:(tl,q)=>{tl.fromTo(q(`${k('asc')},${k('aglow')}`),{y:0},{y:()=>-560*U(),duration:.5},.35).to(q(k('asc')),{opacity:0,duration:.1},.78).fromTo(q(k('cL')),{x:0},{x:()=>-320*U(),duration:.8},.15).fromTo(q(k('cR')),{x:0},{x:()=>320*U(),duration:.8},.15).fromTo(q(k('beam')),{opacity:0},{opacity:AV,duration:.3},.3)},
 epilogue:(tl,q)=>{tl.fromTo(q(k('walker')),{y:0,opacity:1},{y:()=>-50*U(),opacity:.45,duration:.7},.2)}
};
/* 把相邻、景深相近的图层合并成少量“视差组”：每个场景只动 3–6 个合成层 */
function groupScene(scene){
  const kids=Array.from(scene.children),bucket=d=>d<=0?-1:d<=.3?0:d<=.65?1:2;
  let run=[],rb=null;const runs=[];
  kids.forEach(el=>{const b=bucket(+el.dataset.d||0);if(b!==rb||b<0){run=[];rb=b;runs.push({b,els:run})}run.push(el)});
  runs.forEach(r=>{if(r.b<0)return;const g=document.createElement('div');g.className='grp';
    g.dataset.d=(r.els.reduce((m,e)=>m+(+e.dataset.d||0),0)/r.els.length).toFixed(2);r.els[0].before(g);r.els.forEach(e=>g.appendChild(e))});
}
function parallax(sec,scene,start,end){
  const gs=$$('.grp',scene);if(!gs.length)return;
  const tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:sec,start,end,scrub:SCRUB,invalidateOnRefresh:true}});
  gs.forEach(g=>{const d=+g.dataset.d;tl.fromTo(g,{y:()=>d*70*U()},{y:()=>-d*70*U(),duration:1},0)});
}
function spinRays(sec,scene){const rs=$$('.rays',scene);if(!rs.length||coarse)return;gsap.fromTo(rs,{rotation:-25},{rotation:55,ease:'none',scrollTrigger:{trigger:sec,start:'top bottom',end:'bottom top',scrub:SCRUB}})}
const sceneST=[];
secs.forEach((sec,i)=>{
  const scene=$('.scene',sec);const key=scene.dataset.scene;
  groupScene(scene);
  // 仅在视口附近时绘制场景；淡入淡出交给合成器上的 CSS transition
  ScrollTrigger.create({trigger:sec,start:'top bottom+=70%',end:'bottom top-=70%',onToggle:s=>scene.classList.toggle('on',s.isActive)});
  sceneST.push([scene,ScrollTrigger.create({trigger:sec,start:i===0?'top bottom':'top 72%',end:i===N-1?'bottom top-=99999':'bottom 28%',onToggle:s=>scene.classList.toggle('show',s.isActive)})]);
  if(reduce)return;
  parallax(sec,scene,i===0?'top top':'top bottom','bottom top');spinRays(sec,scene);
  const fn=ANIM[key];
  if(fn){const tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:sec,start:'top bottom',end:'bottom top',scrub:SCRUB,invalidateOnRefresh:true}});fn(tl,s=>$$(s,scene))}
});

/* ---------- 封面动画 ---------- */
(function hero(){
  if(reduce)return;const h=secs[0];
  const portrait=()=>matchMedia('(orientation:portrait),(max-width:700px)').matches;
  const tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:h,start:'top top',end:'bottom top',scrub:SCRUB,invalidateOnRefresh:true}});
  tl.to($('[data-k=tl]',h),{x:()=>portrait()?0:-innerWidth*.16,y:()=>portrait()?-innerHeight*.1:0,opacity:0,duration:.65},.04)
    .to($('[data-k=tr]',h),{x:()=>portrait()?0:innerWidth*.16,y:()=>portrait()?innerHeight*.08:0,opacity:0,duration:.65},.04)
    .to($$('[data-k=fade]',h),{opacity:0,duration:.25},0)
    .fromTo($('[data-k=peak]',h),{scale:1,transformOrigin:'50% 100%'},{scale:1.2,duration:1},0);
})();

/* ---------- 文字显现 ---------- */
if(!reduce){
  secs.slice(1).forEach(sec=>{
    const t=$('.ch-title',sec),h2=$('h2',t),cs=chars(h2);
    const tl=gsap.timeline({scrollTrigger:{trigger:t,start:'top 62%',toggleActions:'play none none reverse'}});
    tl.from($('.no',t),{opacity:0,y:20,duration:.9,ease:'power2.out'},0).from(cs,{yPercent:80,opacity:0,stagger:.07,duration:1.3,ease:'power3.out'},.1)
      .from($('.en',t),{opacity:0,y:14,duration:1,ease:'power2.out'},.55).from($('.meta',t),{opacity:0,y:14,duration:1,ease:'power2.out'},.75);
    $$('.card',sec).forEach(c=>gsap.from(c,{y:56,opacity:0,duration:1.15,ease:'power3.out',scrollTrigger:{trigger:c,start:'top 90%',toggleActions:'play none none reverse'}}));
    const vt=$('.vt',sec);
    if(vt){const vc=segs(vt);gsap.fromTo(vc,{opacity:.14},{opacity:1,stagger:.6,duration:1,ease:'none',scrollTrigger:{trigger:vt,start:'top 84%',end:'bottom 50%',scrub:SCRUB}});
      gsap.from($('cite',sec),{opacity:0,y:16,duration:1,scrollTrigger:{trigger:$('cite',sec),start:'top 92%',toggleActions:'play none none reverse'}})}
  });
  // 神迹分幕
  const ms=$('.miracles'),wrap=$('.signs-wrap',ms),panels=$$('.sign',ms),dots=$$('.sign-dots i',ms),n=panels.length,seg=1/n;
  gsap.set(panels,{autoAlpha:0});gsap.set(panels[0],{autoAlpha:1});
  const tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:wrap,start:'top top',end:'bottom bottom',scrub:true,onUpdate:s=>{const ix=Math.min(n-1,Math.floor(s.progress*n+.001));dots.forEach((d,j)=>d.classList.toggle('on',j===ix))}}});
  panels.forEach((p,i)=>{
    if(i>0)tl.fromTo(p,{autoAlpha:0,y:60},{autoAlpha:1,y:0,duration:seg*.24},i*seg-seg*.1);
    if(i<n-1)tl.to(p,{autoAlpha:0,y:-60,duration:seg*.2},(i+1)*seg-seg*.18);
  });
  tl.set({},{},1);dots[0]&&dots[0].classList.add('on');
}else{
  $('.signs-wrap').classList.add('static');$('.signs-wrap').style.height='auto';
}

/* ---------- 色温 / 雾 / 粒子 / 进度 ---------- */
const rgb=h=>{h=h.replace('#','');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]};
const PAL=[HERO,...C.map(c=>c.pal)].map(p=>({top:rgb(p.top),bot:rgb(p.bot),fog:rgb(p.fog),acc:rgb(p.acc),fg:rgb(p.fg)}));
const MODES=['dust',...C.map(c=>c.mode)];
const MP={dust:{n:.55,vx:6,vy:-5,size:3.2,a:.55,tw:.4},motes:{n:.8,vx:4,vy:-16,size:3.6,a:.75,tw:.6},stars:{n:.75,vx:0,vy:-2,size:3,a:.95,tw:.9},mist:{n:.5,vx:10,vy:-9,size:3,a:.6,tw:.3},
 sand:{n:.9,vx:90,vy:6,size:2.4,a:.55,tw:.1},sparkle:{n:.7,vx:8,vy:-4,size:2.8,a:.9,tw:.9},petals:{n:.5,vx:18,vy:26,size:4.2,a:.7,tw:.2},embers:{n:.75,vx:8,vy:-34,size:3,a:.9,tw:.7},
 ash:{n:.7,vx:-8,vy:20,size:3,a:.5,tw:.2},sparks:{n:1,vx:10,vy:-70,size:3.8,a:1,tw:.5}};
const lerp=(a,b,t)=>a+(b-a)*t,sm=t=>t*t*(3-2*t),cl=t=>Math.max(0,Math.min(1,t));
const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const css=c=>`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`;
const bg=$('#bg'),bgx=bg.getContext('2d'),fogCv=$$('#fogs canvas'),prog=$('#progress i'),themeMeta=$('meta[name=theme-color]');
let tops=[],docH=1,lastKey='',curIdx=-1;
function paintBg(top,bot){const g=bgx.createLinearGradient(0,0,0,128);g.addColorStop(0,css(top));g.addColorStop(1,css(bot));bgx.fillStyle=g;bgx.fillRect(0,0,2,128)}
function paintFog(f){const rg=`${f[0]|0},${f[1]|0},${f[2]|0}`;fogCv.forEach(c=>{const x=c.getContext('2d'),w=c.width,h=c.height;x.clearRect(0,0,w,h);[[.28,.58,.38,.5,.5],[.72,.42,.34,.46,.42],[.5,.7,.26,.4,.36]].forEach(b=>{x.save();x.translate(b[0]*w,b[1]*h);x.scale(b[2]*w*1.4,b[3]*h*1.4);const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,`rgba(${rg},${b[4]})`);g.addColorStop(1,`rgba(${rg},0)`);x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore()})})}
/* 场景里的光晕/光芒/云雾：一次性画进小尺寸 canvas，由 GPU 放大（比大面积 CSS 渐变层省内存和重绘） */
const pcx=document.createElement('canvas');pcx.width=pcx.height=1;const pc=pcx.getContext('2d',{willReadFrequently:true});
function toRGB(str){pc.clearRect(0,0,1,1);pc.fillStyle='#808080';pc.fillStyle=str;pc.fillRect(0,0,1,1);const d=pc.getImageData(0,0,1,1).data;return d[0]+','+d[1]+','+d[2]}
function paintCv(el){
  const cs=getComputedStyle(el),t=el.dataset.cv,x=el.getContext('2d'),w=el.width,h=el.height;
  let raw=(t==='fogband'?cs.getPropertyValue('--fog'):cs.getPropertyValue('--c'))||cs.getPropertyValue('--accent');raw=raw.trim();if(!raw||raw.indexOf('var(')>=0)raw=cs.getPropertyValue('--accent').trim()||'#fff';
  const c=toRGB(raw),rgba=a=>`rgba(${c},${a})`;x.clearRect(0,0,w,h);
  const blob=(cx,cy,rx,ry,stop,col)=>{x.save();x.translate(cx,cy);x.scale(rx,ry);const g=x.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col||rgba(1));g.addColorStop(stop,(col||rgba(1)).replace(/[\d.]+\)$/,'0)'));g.addColorStop(1,(col||rgba(1)).replace(/[\d.]+\)$/,'0)'));x.fillStyle=g;x.fillRect(-1,-1,2,2);x.restore()};
  if(t==='glow'||t==='fogband'){blob(w/2,h/2,w/2,h/2,1)}
  else if(t==='torch'){const g=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(255,226,168,1)');g.addColorStop(.45,'rgba(255,138,42,1)');g.addColorStop(1,'rgba(255,138,42,0)');x.fillStyle=g;x.fillRect(0,0,w,h)}
  else if(t==='cloud'){const W='rgba(255,255,255,1)';blob(w*.26,h*.62,w*.26,h*.38,.72,W);blob(w*.52,h*.44,w*.26,h*.44,.74,W);blob(w*.78,h*.64,w*.22,h*.36,.72,W)}
  else if(t==='beam'||t==='shaft'){const i=t==='beam'?.41:.28,g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,rgba(1));g.addColorStop(t==='beam'?.92:.95,rgba(0));g.addColorStop(1,rgba(0));x.fillStyle=g;x.beginPath();x.moveTo(w*i,0);x.lineTo(w*(1-i),0);x.lineTo(w,h);x.lineTo(0,h);x.closePath();x.fill()}
  else if(t==='rays'){const r=w/2;x.translate(r,r);x.fillStyle=rgba(1);const wedge=(a0,wd)=>{x.beginPath();x.moveTo(0,0);x.arc(0,0,r,a0*Math.PI/180,(a0+wd)*Math.PI/180);x.closePath();x.fill()};
    for(let a=0;a<360;a+=6)wedge(a,.9);for(let a=2;a<360;a+=17)wedge(a,1.8);
    x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-in';const g=x.createRadialGradient(r,r,0,r,r,r);g.addColorStop(0,'#000');g.addColorStop(.06,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,w,w);x.globalCompositeOperation='source-over'}
}
function paintAll(){$$('canvas.cvx').forEach(paintCv);if(coarse){$('#vignette').style.display='none';return}(function(){const v=$('#vignette'),x=v.getContext('2d'),g=x.createRadialGradient(64,59,0,64,59,92);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.52,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.2)');x.fillStyle=g;x.fillRect(0,0,128,128)})()}
function calc(){tops=secs.map(s=>s.getBoundingClientRect().top+scrollY);docH=document.documentElement.scrollHeight}
ScrollTrigger.addEventListener('refresh',calc);
// 粒子
const cv=$('#fx'),ctx=cv.getContext('2d');let cw=0,ch=0,dpr=1;
function sizeCv(force){const w=innerWidth,h=innerHeight;if(!force&&w===cw&&Math.abs(h-ch)<140)return;cw=w;ch=h;dpr=coarse?.5:1;/* 粒子是柔光小点：低分辨率位图+GPU放大，填充量降到1/4 */cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)}
sizeCv(true);addEventListener('resize',()=>sizeCv(false));
const NP=coarse?36:(innerWidth<700?60:120);const P=Array.from({length:NP},()=>({x:Math.random(),y:Math.random(),r1:Math.random(),r2:Math.random(),r3:Math.random(),r4:Math.random(),ph:Math.random()*6.28}));
const sp=document.createElement('canvas');sp.width=sp.height=64;let spKey='';
function mkSprite(c){const key=(c[0]>>3)+','+(c[1]>>3)+','+(c[2]>>3);if(key===spKey)return;spKey=key;const g=sp.getContext('2d'),rgbs=`${c[0]|0},${c[1]|0},${c[2]|0}`;g.clearRect(0,0,64,64);const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.16,`rgba(${rgbs},.95)`);gr.addColorStop(.5,`rgba(${rgbs},.26)`);gr.addColorStop(1,`rgba(${rgbs},0)`);g.fillStyle=gr;g.fillRect(0,0,64,64)}
let state={a:0,b:0,t:0},mode=MP.dust,accC=PAL[0].acc,time=0,last=performance.now();
function updateState(){
  const vh=innerHeight,y=window.scrollY,yc=y+vh*.5,w=vh*.4;let idx=0;
  for(let j=0;j<tops.length;j++)if(tops[j]<=yc)idx=j;
  let a=idx,b=idx,t=0;
  if(idx<N-1&&yc>tops[idx+1]-w){a=idx;b=idx+1;t=(yc-(tops[idx+1]-w))/(2*w)}
  else if(idx>0&&yc<tops[idx]+w){a=idx-1;b=idx;t=(yc-(tops[idx]-w))/(2*w)}
  t=sm(cl(t));state={a,b,t};
  const key=a+'_'+b+'_'+Math.round(t*200);
  if(key!==lastKey){lastKey=key;
    const A=PAL[a],B=PAL[b],top=mix(A.top,B.top,t),bot=mix(A.bot,B.bot,t);
    paintBg(top,bot);paintFog(mix(A.fog,B.fog,t));
    ui.style.setProperty('--navfg',css(mix(A.fg,B.fg,t)));accC=mix(A.acc,B.acc,t);
    const ma=MP[MODES[a]],mb=MP[MODES[b]];mode={};for(const q in ma)mode[q]=lerp(ma[q],mb[q],t);
    if(themeMeta)themeMeta.setAttribute('content',css(top));
  }
  const ci=t>.5?b:a;
  if(ci!==curIdx){curIdx=ci;cur=ci;$$('button',dotsEl).forEach((d,j)=>d.classList.toggle('on',j===ci));$$('button',toc).forEach((d,j)=>d.classList.toggle('on',j===ci));
    label.innerHTML=`<b>${String(ci).padStart(2,'0')}</b><span>${names[ci]}</span>`}
  prog.style.transform=`scaleX(${cl(y/Math.max(1,docH-vh)).toFixed(4)})`;
}
let lastDraw=0,lastSY=0;
function draw(now){
  updateState();
  if(document.hidden)return;
  if(coarse&&now-lastDraw<30)return;
  lastDraw=now;
  const sy=window.scrollY,fast=Math.abs(sy-lastSY)>44;lastSY=sy;
  if(coarse&&fast){last=now;return}            /* 触屏快速滑动时暂停粒子重绘，把帧预算让给滚动 */
  const dt=reduce?0:Math.min(.07,(now-last)/1000);last=now;time+=dt;
  mkSprite(accC);ctx.clearRect(0,0,cw,ch);
  const cnt=mode.n*NP;
  for(let i=0;i<NP;i++){
    const p=P[i];const vis=cl((cnt-i)/6);if(vis<=0)continue;
    p.x+=((mode.vx*(.4+p.r1)+Math.sin(time*.5+p.ph)*5)*dt)/cw;p.y+=(mode.vy*(.4+p.r2)*dt)/ch;
    if(p.x>1.03)p.x=-.03;else if(p.x<-.03)p.x=1.03;if(p.y>1.03){p.y=-.03;p.x=Math.random()}else if(p.y<-.03){p.y=1.03;p.x=Math.random()}
    const tw=1-mode.tw+mode.tw*(.5+.5*Math.sin(time*(.8+p.r3*2.4)+p.ph));
    ctx.globalAlpha=mode.a*tw*vis*(.45+.55*p.r4);const s=mode.size*(.7+p.r4*1.1)*5;ctx.drawImage(sp,p.x*cw-s/2,p.y*ch-s/2,s,s);
  }
  ctx.globalAlpha=1;
}
gsap.ticker.add((t)=>draw(performance.now()));

/* ---------- 启动 ---------- */
function start(){
  measure();paintAll();calc();ScrollTrigger.refresh();calc();sceneST.forEach(([sc,st])=>sc.classList.toggle('show',st.isActive));
  const m=location.hash.match(/#ch-(\d+)/);if(m&&secs[+m[1]]){const el=secs[+m[1]];if(lenis)lenis.scrollTo(el,{immediate:true});else el.scrollIntoView()}
  setTimeout(()=>{$('#intro').classList.add('done');
    if(!reduce)gsap.from($$('.hero h1 span'),{opacity:0,y:30,duration:2,stagger:.25,ease:'power3.out',delay:.1});
  },reduce?100:900);
}
const ready=document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve();
Promise.race([ready,new Promise(r=>setTimeout(r,1500))]).then(()=>{requestAnimationFrame(start)});
window.addEventListener('load',()=>{ScrollTrigger.refresh()});
})();
