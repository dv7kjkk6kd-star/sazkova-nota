/* Sázková nota: sdílený skript všech stránek. Data jsou jen v data.json v kořeni webu. */
{
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const FINE=matchMedia("(pointer:fine)").matches&&!RM;
const ROOT=document.documentElement.dataset.root||"./";
const PAGE=document.body.dataset.page;
// shortcut: chybějící prvek vrátí prázdný div, takže moduly jiných stránek tiše nic nedělají; při větším webu rozdělit app.js po stránkách
const $=id=>document.getElementById(id)||document.createElement("div");
const has=id=>!!document.getElementById(id);
const RES=[["ceka","Čeká"],["vyhra","Výhra"],["prohra","Prohra"],["vraceno","Vráceno"],["cashout","Cashout"]];
const KEY="sazkova-nota-2026-11";
let T=[],WEEKS=[],D=null,checked=null,first=true;
let st={stake:1000,odds:{},res:{},cash:{},tab:"",hideDone:false,onlyVal:false};
try{const s=JSON.parse(localStorage.getItem(KEY)||"null");if(s&&typeof s==="object")st=Object.assign(st,s)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num=s=>{const x=parseFloat(String(s==null?"":s).replace(/\s/g,"").replace(",","."));return isFinite(x)?x:null};
const kc=n=>Math.round(n).toLocaleString("cs-CZ")+" Kč";
const skc=n=>(n>=0.5?"+":n<=-0.5?"−":"")+kc(Math.abs(n));
const od=n=>n.toFixed(2).replace(".",",");
const pc=n=>Math.round(n*100)+" %";
const vf=v=>(v>=-0.0005?"+":"−")+(Math.round(Math.abs(v)*1000+1e-9)/10).toFixed(1).replace(".",",")+" %";
const plural=n=>n===1?"tip":(n>=2&&n<=4?"tipy":"tipů");
const userOdds=t=>{const x=num(st.odds[t.id]);return x&&x>1?x:null};
const kOf=t=>userOdds(t)||t.odds||t.min;
const stake=()=>{const x=num(st.stake);return x&&x>0?x:0};
const resOf=t=>st.res[t.id]||t.res||"ceka";
const valOf=t=>t.p*kOf(t)-1;
const paid=t=>{const r=resOf(t),k=kOf(t),s=stake();if(r==="vyhra")return s*k;if(r==="vraceno")return s;if(r==="prohra")return 0;if(r==="cashout"){const c=num(st.cash[t.id]);return c==null?null:c}return null};
const byTime=(a,b)=>a.ko.localeCompare(b.ko);
const cd=ms=>{const m=Math.floor(ms/6e4),d=Math.floor(m/1440),h=Math.floor(m%1440/60);return d?d+" d "+h+" h":h?h+" h "+m%60+" min":m+" min"};
const sportOf=t=>t.grp.split(" – ")[0];
// self-check výpočtů: value tipu s p=0,5 a kurzem 2,2 je +10 %, výhra 1000 Kč při kurzu 1,85 vyplatí 1850 Kč
console.assert(Math.abs(.5*2.2-1-.1)<1e-9&&vf(.1)==="+10,0 %"&&vf(-.034)==="−3,4 %"&&kc(1850).replace(/\D/g,"")==="1850","self-check výpočtů selhal");

/* souhrn přes všechny vyhodnocené tipy */
const totals=(L=T)=>{const s=stake();let pr=0,n=0,won=0,lost=0,staked=0;L.forEach(t=>{const q=paid(t);if(q==null)return;pr+=q-s;n++;staked+=s;const r=resOf(t);if(r==="vyhra")won++;if(r==="prohra")lost++});
return {pr,n,won,lost,staked,roi:staked?pr/staked:0,hit:won+lost?won/(won+lost):0}};
const nextOpen=()=>T.filter(t=>resOf(t)==="ceka"&&Date.parse(t.ko)>Date.now()).sort(byTime)[0];
const lastDone=()=>T.filter(t=>t.score||t.badge).sort((a,b)=>b.ko.localeCompare(a.ko));

/* ---------- kawai: shuffle číslic ---------- */
const shuffle=el=>{const fin=el.textContent;if(RM)return;const s0=performance.now(),G="0123456789";
const tick=now=>{const p=Math.min(1,(now-s0)/900),keep=Math.floor(p*fin.length);el.textContent=[...fin].map((c,i)=>i<keep||!/\d/.test(c)?c:G[Math.random()*10|0]).join("");if(p<1)requestAnimationFrame(tick);else el.textContent=fin};requestAnimationFrame(tick)};
/* ---------- fin-agent: countUp ---------- */
const countUp=(el,to,fmt,dur=1100)=>{if(RM){el.textContent=fmt(to);return}const t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/dur),e=1-(1-k)**3;el.textContent=fmt(to*e);if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
const onVisible=(el,cb)=>{const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();cb()}},{threshold:.25});io.observe(el)};

/* ---------- načítání dat: bez cache, každých 5 minut a při návratu na kartu ---------- */
const renders=[];
const fmtT=d=>d.toLocaleString("cs-CZ",{day:"numeric",month:"numeric",hour:"2-digit",minute:"2-digit"});
const load=async()=>{try{const r=await fetch(ROOT+"data.json?t="+Date.now(),{cache:"no-store"});if(!r.ok)throw new Error(r.status);const d=await r.json();
const changed=!D||JSON.stringify(d)!==JSON.stringify(D);D=d;T=d.tips;WEEKS=d.weeks;checked=new Date();
if(changed){renders.forEach(f=>f());first=false}
document.querySelectorAll(".js-wk").forEach(e=>e.textContent=WEEKS[0].name+" · živá data");document.querySelectorAll(".js-live").forEach(e=>e.className="dot js-live")}
catch(e){document.querySelectorAll(".js-live").forEach(e=>e.className="dot off js-live");document.querySelectorAll(".js-wk").forEach(e=>e.textContent="Data se nepodařilo načíst")}
fresh()};
const fresh=()=>{if(!has("fresh"))return;$("fresh").innerHTML=(D?"Data aktualizována "+esc(fmtT(new Date(D.updated)))+". ":"")+(checked?"Zkontrolováno v "+checked.toLocaleTimeString("cs-CZ",{hour:"2-digit",minute:"2-digit"})+", další kontrola za 5 minut. ":"")+'<button type="button" id="reload">Zkontrolovat teď</button>'};
setInterval(load,5*60e3);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)load()});
document.addEventListener("click",e=>{if(e.target.id==="reload")load()});

/* ---------- canvas pomocník: DPR, běží jen když je vidět ---------- */
function loop(canvas,draw,anim=true){const ctx=canvas.getContext("2d");let w=0,h=0,vis=false,raf=0;
const fit=()=>{const d=Math.min(devicePixelRatio||1,2);w=canvas.clientWidth;h=canvas.clientHeight;canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);draw(ctx,w,h,performance.now())};
const frame=t=>{draw(ctx,w,h,t);if(vis&&anim&&!RM)raf=requestAnimationFrame(frame)};
new ResizeObserver(fit).observe(canvas);
new IntersectionObserver(([e])=>{vis=e.isIntersecting;cancelAnimationFrame(raf);if(vis&&anim&&!RM)raf=requestAnimationFrame(frame)}).observe(canvas);
return {redraw:()=>{if(w)draw(ctx,w,h,performance.now())},start:()=>{cancelAnimationFrame(raf);if(vis)raf=requestAnimationFrame(frame)}}}

/* ---------- částice: konfety a mince (originkit coinburst) ---------- */
const COLS=["#c6ff3d","#2f6bff","#ff4f5a","#ffc65c","#fff"];
function burst(el,coins){if(RM)return;const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,n=coins?22:36;
for(let i=0;i<n;i++){const d=document.createElement("i");d.className=coins?"coin":"conf";if(coins)d.textContent="Kč".slice(0,1);else d.style.background=COLS[i%COLS.length];d.style.left=x-(coins?11:5)+"px";d.style.top=y-(coins?11:7)+"px";document.body.append(d);
const a=coins?-Math.PI/2+(Math.random()-.5)*2.2:Math.random()*6.283,v=coins?220+Math.random()*260:120+Math.random()*220;
d.animate([{transform:"translate(0,0) rotateY(0) rotate(0)",opacity:1},{transform:`translate(${Math.cos(a)*v*.6}px,${Math.sin(a)*v*.55}px) rotateY(540deg) rotate(${Math.random()*90}deg)`,opacity:1,offset:.45},{transform:`translate(${Math.cos(a)*v}px,${Math.sin(a)*v+420}px) rotateY(1080deg) rotate(${Math.random()*360}deg)`,opacity:0}],{duration:1300+Math.random()*700,easing:"cubic-bezier(.2,.7,.3,1)"}).onfinish=()=>d.remove()}}
document.addEventListener("click",e=>{const c=e.target.closest("[data-confetti]");if(c)burst(c,c.dataset.confetti==="coins")});

/* ---------- 21st waterripple: vlna po kliknutí na tlačítko ---------- */
document.addEventListener("pointerdown",e=>{const b=e.target.closest(".btn");if(!b||RM)return;const r=b.getBoundingClientRect(),s=Math.max(r.width,r.height),i=document.createElement("span");
i.className="ripple";i.style.cssText=`width:${s}px;height:${s}px;left:${e.clientX-r.left-s/2}px;top:${e.clientY-r.top-s/2}px`;b.append(i);setTimeout(()=>i.remove(),650)});

/* ---------- kawai: blur-in po písmenkách ---------- */
document.querySelectorAll(".split").forEach(el=>{el.setAttribute("aria-label",el.textContent.replace(/\s+/g," ").trim());let i=0;
const wrap=node=>[...node.childNodes].forEach(ch=>{if(ch.nodeType===3){const fr=document.createDocumentFragment();ch.textContent.split(/(\s+)/).forEach(part=>{if(!part)return;if(/^\s+$/.test(part)){fr.append(" ");return}
const w=document.createElement("span");w.className="w";w.setAttribute("aria-hidden","true");[...part].forEach(c=>{const s=document.createElement("span");s.className="c";s.style.setProperty("--i",i++);s.textContent=c;w.append(s)});fr.append(w)});ch.replaceWith(fr)}else wrap(ch)});
wrap(el);requestAnimationFrame(()=>el.classList.add("go"))});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.1});
document.querySelectorAll(".reveal").forEach(el=>io.observe(el));

/* ---------- spotlight karty, magnetická tlačítka, tilt, záře za kurzorem ---------- */
const spot=()=>document.querySelectorAll(".card:not([data-sp])").forEach(c=>{c.dataset.sp=1;c.addEventListener("pointermove",e=>{const r=c.getBoundingClientRect();c.style.setProperty("--x",e.clientX-r.left+"px");c.style.setProperty("--y",e.clientY-r.top+"px")})});
spot();
if(FINE){document.querySelectorAll(".mag").forEach(b=>{b.addEventListener("pointermove",e=>{const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.22}px,${(e.clientY-r.top-r.height/2)*.32}px)`});b.addEventListener("pointerleave",()=>b.style.transform="")});
document.querySelectorAll(".tilt").forEach(c=>{c.addEventListener("pointermove",e=>{const r=c.getBoundingClientRect();c.style.setProperty("--ry",((e.clientX-r.left)/r.width-.5)*12+"deg");c.style.setProperty("--rx",(.5-(e.clientY-r.top)/r.height)*12+"deg")});c.addEventListener("pointerleave",()=>{c.style.setProperty("--rx","0deg");c.style.setProperty("--ry","0deg")})});
const g=$("glow");addEventListener("pointermove",e=>{g.style.opacity=1;g.style.transform=`translate(${e.clientX}px,${e.clientY}px)`},{passive:true})}

/* ---------- jeden scroll handler: progress, scroll-fill, kreslení křivky ---------- */
const onScroll=[()=>{const m=document.documentElement.scrollHeight-innerHeight;$("prog").style.width=(m>0?scrollY/m*100:0)+"%"}];
addEventListener("scroll",()=>onScroll.forEach(f=>f()),{passive:true});

/* ---------- menu ☰, šipky ← →, přechody mezi stránkami ---------- */
{const b=document.querySelector(".menu-btn"),nav=document.getElementById("nav");
if(b&&nav){b.addEventListener("click",()=>{const o=nav.classList.toggle("open");b.setAttribute("aria-expanded",o);b.textContent=o?"✕":"☰"});addEventListener("keydown",e=>{if(e.key==="Escape"&&nav.classList.contains("open"))b.click()})}}
addEventListener("keydown",e=>{if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||e.target.closest("input,textarea,select,[contenteditable]"))return;
const a=document.querySelector(e.key==="ArrowRight"?"[data-key=next]":e.key==="ArrowLeft"?"[data-key=prev]":null);if(a)location.href=a.href});
const quiet=vt=>vt&&[vt.ready,vt.finished,vt.updateCallbackDone].forEach(p=>p&&p.catch(()=>{}));
addEventListener("pageswap",e=>quiet(e.viewTransition));addEventListener("pagereveal",e=>quiet(e.viewTransition));

/* ---------- patička: wordmark se rozsvítí pod myší + smazání zápisů ---------- */
document.querySelectorAll(".wordmark").forEach(w=>w.parentElement.addEventListener("pointermove",e=>{const r=w.getBoundingClientRect();w.style.setProperty("--x",e.clientX-r.left+"px");w.style.setProperty("--y",e.clientY-r.top+"px")}));
{let armed=false;const rb=document.getElementById("reset");
if(rb)rb.addEventListener("click",()=>{if(!armed){armed=true;rb.textContent="Opravdu smazat? Klikni znovu";setTimeout(()=>{armed=false;rb.textContent="Smazat moje zápisy"},4000);return}
armed=false;st={stake:1000,odds:{},res:{},cash:{},tab:st.tab,hideDone:false,onlyVal:false};save();rb.textContent="Smazáno";if(has("stake"))$("stake").value=1000;renders.forEach(f=>f());setTimeout(()=>{rb.textContent="Smazat moje zápisy"},2000)})}

/* ---------- intro (21st arc preloader): jen při první návštěvě v relaci, ≤1,1 s, klik/klávesa přeskočí ---------- */
{const el=document.getElementById("intro");
if(el&&document.documentElement.classList.contains("intro")){const n=document.getElementById("introN"),t0=performance.now(),dur=1100;let done=false;
const finish=()=>{if(done)return;done=true;try{sessionStorage.setItem("introSeen","1")}catch(e){}n.textContent="100";el.classList.add("out");setTimeout(()=>{el.remove();document.documentElement.classList.remove("intro")},600)};
(function tick(now){if(done)return;const p=Math.min(1,(now-t0)/dur);n.textContent=Math.round((1-(1-p)**2)*100);p<1?requestAnimationFrame(tick):finish()})(t0);
el.addEventListener("click",finish);addEventListener("keydown",finish,{once:true})}else if(el)el.remove()}

/* ================= HUB ================= */
if(PAGE==="hub"){
/* 21st: shaderové plazma (navy + limetka + modrá), reaguje na myš */
(function plasma(){const c=document.getElementById("plasma");const gl=c&&c.getContext("webgl",{antialias:false,alpha:false});if(!gl)return;
const vs="attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const fs=`precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;
void main(){vec2 uv=(gl_FragCoord.xy-.5*r)/r.y;vec2 p=uv*3.;
for(int i=1;i<7;i++){float f=float(i);p+=vec2(.6/f*sin(f*p.y+t*.22+.3*f)+m.x*.25,.5/f*cos(f*p.x+t*.18+.5*f)+m.y*.25);}
float v=.5+.5*sin(p.x+p.y);vec3 c=mix(vec3(.02,.06,.17),vec3(.12,.3,.85),smoothstep(.25,1.,v));
c=mix(c,vec3(.78,1.,.24),smoothstep(.88,1.,v)*.6);c*=smoothstep(1.6,.1,length(uv*vec2(.7,1.1)));gl_FragColor=vec4(c*.8,1.);}`;
const sh=(ty,src)=>{const s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);return s};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);
if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
const loc=gl.getAttribLocation(pr,"p");gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
const uR=gl.getUniformLocation(pr,"r"),uT=gl.getUniformLocation(pr,"t"),uM=gl.getUniformLocation(pr,"m");
const mo={x:0,y:0,tx:0,ty:0};addEventListener("pointermove",e=>{mo.tx=e.clientX/innerWidth-.5;mo.ty=.5-e.clientY/innerHeight},{passive:true});
let vis=true;new IntersectionObserver(([e])=>{vis=e.isIntersecting;if(vis&&!RM)requestAnimationFrame(f)}).observe(c);
const fit=()=>{c.width=c.clientWidth*.6;c.height=c.clientHeight*.6;gl.viewport(0,0,c.width,c.height)};
new ResizeObserver(()=>{fit();f(performance.now())}).observe(c);
function f(now){mo.x+=(mo.tx-mo.x)*.04;mo.y+=(mo.ty-mo.y)*.04;gl.uniform2f(uR,c.width,c.height);gl.uniform1f(uT,RM?8:now/1000);gl.uniform2f(uM,mo.x,mo.y);gl.drawArrays(gl.TRIANGLES,0,3);if(vis&&!RM)requestAnimationFrame(f)}
fit();requestAnimationFrame(f)})();

/* kawai typewriter s měnícími se slovy */
(function type(){const el=document.getElementById("typed");if(!el)return;const W=["kde je hodnota.","kdy vzít cashout.","proč nedohánět ztrátu.","jak dopadl víkend."];
if(RM){el.textContent=W[0];return}let wi=0,ci=0,del=false;
const f=()=>{const w=W[wi];ci+=del?-1:1;el.textContent=w.slice(0,ci);let d=del?28:55;if(!del&&ci===w.length){del=true;d=1600}else if(del&&ci===0){del=false;wi=(wi+1)%W.length;d=300}setTimeout(f,d)};f()})();

/* 21st scroll-velocity: pásky zrychlí se scrollem */
(function velo(){const tr=[...document.querySelectorAll(".rb .tr")];if(!tr.length||RM)return;const S=tr.map((t,i)=>({t,x:0,dir:i%2?1:-1}));let lastY=scrollY,v=0;
tr.forEach(t=>t.style.animation="none");
(function f(){const dy=scrollY-lastY;lastY=scrollY;v+=(Math.max(-60,Math.min(60,dy))-v)*.1;
for(const o of S){const half=o.t.scrollWidth/2;if(half){o.x+=o.dir*(.8+Math.abs(v)*.5);if(o.x<-half)o.x+=half;if(o.x>0)o.x-=half;o.t.style.transform=`translateX(${o.x}px)`}}requestAnimationFrame(f)})()})();

/* fin-agent: pixelový robot */
const ROBOT_MAP=['.......BB.......','.......BB.......','.......SS.......','...HHHHHHHHHH...','..HHHHHHHHHHHh..','.KHVVVVVVVVVVhK.','.KHVVVVVVVVVVhK.','.KHVVVVVVVVVVhK.','..HVVVVVVVVVVh..','..HHHHHHHHHHHh..','..HHHMmMmMmHHh..','...HHHHHHHHhh...','......NNNN......','...TTTTTTTTTt...','..TTTTTTTTTTTt..','..TTCCCCTTGTTt..','..TTCCCCTTrTTt..','..TTTTTTTTTTTt..','...TTTTTTTTTt...','....LL....LL....','...FFF....FFF...'];
const RC={B:'#ff4f5a',S:'#9aa3ad',H:'#c6ff3d',h:'#8fbf1f',K:'#9aa3ad',V:'#17191d',M:'#2f3a10',m:'#6f8a1a',N:'#9aa3ad',T:'#c6ff3d',t:'#8fbf1f',C:'#57f0ff',G:'#3ddc84',r:'#ff4f5a',L:'#9aa3ad',F:'#5d636b',A:'#8fbf1f'};
const robotSVG=()=>{const px=(x,y,c)=>`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${c}"/>`;let body='',bulb='';
ROBOT_MAP.forEach((row,y)=>[...row].forEach((ch,x)=>{if(ch==='.')return;if(ch==='B')bulb+=px(x,y,RC.B);else body+=px(x,y,RC[ch])}));
const arm=pts=>pts.map(([x,y],i)=>px(x,y,i===pts.length-1?'#5d636b':RC.A)).join('');
const eo=[[4,6],[5,6],[4,7],[5,7],[10,6],[11,6],[10,7],[11,7]].map(([x,y])=>px(x,y,'#57f0ff')).join('')+px(4,6,'#c9fbff')+px(10,6,'#c9fbff');
const ec=[[4,7],[5,7],[10,7],[11,7]].map(([x,y])=>px(x,y,'#57f0ff')).join('');
return `<svg class="robot" viewBox="-0.5 -0.5 17 22" shape-rendering="crispEdges" role="img" aria-label="Pixelový robot, po kliknutí zamává"><g><g class="bulb">${bulb}</g>${body}<g class="arm-l">${arm([[1,14],[0,15],[0,16],[0,17]])}</g><g class="arm-r">${arm([[14,14],[15,15],[15,16],[15,17]])}</g><g class="arm-w" style="display:none">${arm([[14,14],[15,13],[15,12],[15,11]])}</g><g class="eyes"><g class="eo">${eo}</g><g class="ec" style="display:none">${ec}</g></g></g></svg>`};
const wake=svg=>{const q=s=>svg.querySelector(s),eo=q('.eo'),ec=q('.ec'),aw=q('.arm-w'),ar=q('.arm-r');
const blink=()=>{if(!svg.isConnected)return;eo.style.display='none';ec.style.display='';setTimeout(()=>{eo.style.display='';ec.style.display='none'},140);setTimeout(blink,2600+Math.random()*3200)};if(!RM)setTimeout(blink,1500);
svg.addEventListener('click',()=>{if(svg.waving)return;svg.waving=1;let n=0;const f=()=>{const up=n%2===0;aw.style.display=up?'':'none';ar.style.display=up?'none':'';if(++n<6)setTimeout(f,220);else svg.waving=0};f()});
addEventListener('pointermove',e=>{const r=svg.getBoundingClientRect();if(!r.width)return;const dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height*.33),d=Math.hypot(dx,dy)||1;
const mx=d<r.width*.4?0:Math.round(dx/d*1.4),my=d<r.width*.4?0:Math.round(dy/d*1.2);q('.eyes').setAttribute('transform',`translate(${Math.max(-1,Math.min(1,mx))} ${Math.max(-1,Math.min(1,my))})`)},{passive:true})};

/* fin-agent: terminál, agent píše příkaz a naskakují kroky z dat */
let agentPlay=null;
const agent=()=>{const el=document.getElementById("term");if(!el)return;const tot=totals(),open=T.filter(t=>resOf(t)==="ceka"),nx=nextOpen(),last=lastDone().slice(0,3);
const best=open.map(t=>({t,v:valOf(t)})).sort((a,b)=>b.v-a.v)[0];
el.innerHTML=`<div class="welcome"><span class="lbl">nota v3 · ${esc(WEEKS[0].name)}</span><div class="l"><b>Vítej zpět!</b>${robotSVG()}<small>vklad ${kc(stake())} na tip<br>~/sazkova-nota</small></div>
<div class="r"><h4>Poslední výsledky</h4><div>${last.map(t=>`<div class="row"><span>${esc(t.score||"–")}</span><span>${esc(t.short)} ${resOf(t)==="vyhra"?"✓":resOf(t)==="prohra"?"✗":"↩"}</span></div>`).join("")||"<div>zatím nic</div>"}</div>
<h4>Sleduju</h4><div>${nx?esc(nx.short)+" · "+esc(nx.day)+" "+esc(nx.time):"nové tipy přibudou ve čtvrtek nebo v pátek"}</div></div></div>
<div class="tline"><span class="p">&gt;</span> <span class="typed"></span><span class="cursor"></span></div><div class="steps"></div><button type="button" class="replay" id="replay">↻ Přehrát znovu</button>`;
wake(el.querySelector("svg.robot"));
const steps=[{t:`Načítám data.json: ${T.length} ${plural(T.length)} ve ${WEEKS.length} víkendech`,sub:"aktualizováno "+fmtT(new Date(D.updated))},
{t:"Počítám value u otevřených tipů",bar:[open.length+" otevřených",best?"nejvíc "+best.t.short+" "+vf(best.v):"vše vyhodnoceno"]},
{t:`Bilance: <b class="${tot.pr<0?"loss":"gain"}">${skc(tot.pr)}</b> z ${tot.n} vyhodnocených`,sub:`${tot.won} výher, ${tot.lost} proher, úspěšnost ${pc(tot.hit)}`},
{t:"Hotovo. Vklad zůstává stejný.",sub:"žádné dohánění ztrát"}];
const typed=el.querySelector(".typed"),box=el.querySelector(".steps"),cur=el.querySelector(".cursor");let run=0;
agentPlay=()=>{const id=++run;typed.textContent="";box.innerHTML="";cur.style.display="";let i=0;const txt="nota --vikend "+WEEKS[0].id+" --vklad "+Math.round(stake());
const tp=()=>{if(id!==run)return;i=Math.min(txt.length,i+(RM?txt.length:2));typed.textContent=txt.slice(0,i);if(i<txt.length)setTimeout(tp,30);else{cur.style.display="none";setTimeout(()=>nx2(0),350)}};
const nx2=k=>{if(id!==run||k>=steps.length)return;const s=steps[k],d=document.createElement("div");d.className="step";
d.innerHTML=`<div>${s.t}${s.bar?`<div class="pbar"><span class="tr"><i></i></span><em>${esc(s.bar[0])}</em></div><span class="sub">└ ${esc(s.bar[1])}</span>`:""}${s.sub?`<span class="sub">└ ${esc(s.sub)}</span>`:""}</div>`;
box.append(d);requestAnimationFrame(()=>{d.classList.add("on");const b=d.querySelector(".tr i");if(b)setTimeout(()=>b.style.width="100%",60)});setTimeout(()=>{d.classList.add("done");nx2(k+1)},RM?0:(s.bar?1100:650))};tp()};
$("replay").addEventListener("click",()=>agentPlay());
if(first)onVisible(el,()=>agentPlay());else agentPlay()};

/* plovoucí lístek: nejbližší otevřený tip, jinak poslední výsledek */
const slip=()=>{const t=nextOpen()||lastDone()[0]||T[0];if(!t)return;const r=resOf(t),open=r==="ceka";
$("slip").innerHTML=`<div class="lg">${esc(t.grp)} · ${esc(t.day)} ${esc(t.time)}</div><h3>${esc(t.match)}</h3><div class="pick">${esc(t.tip)}</div>
<div class="row"><div><span>Kurz</span><b>${od(kOf(t))}</b></div><div><span>Můj odhad</span><b>${pc(t.p)}</b></div><div><span>Value</span><b>${vf(valOf(t))}</b></div></div>
<span class="st">${open?"Za "+cd(Date.parse(t.ko)-Date.now()):(t.score?"Skončilo "+esc(t.score)+" · ":"")+RES.find(x=>x[0]===r)[1]}</span>`;
$("slip").href="tipy/#t-"+t.id};

renders.push(()=>{const tot=totals(),open=T.filter(t=>resOf(t)==="ceka"),lw=totals(T.filter(t=>t.week===WEEKS[0].id));
const tiles=[["Bilance celkem",tot.pr,v=>skc(v),tot.pr<0?"loss":"gain",`${tot.n} vyhodnocených tipů`],["Úspěšnost",tot.hit*100,v=>Math.round(v)+" %","y",`${tot.won} výher z ${tot.won+tot.lost}`],["Otevřené tipy",open.length,v=>Math.round(v)+"","",open.length?"čekají na výsledek":"nové ve čtvrtek/pátek"],[WEEKS[0].name,lw.pr,v=>skc(v),lw.n?(lw.pr<0?"loss":"gain"):"",lw.n?"při vkladu "+kc(stake()):"zatím nic vyhodnoceno"]];
$("figs").innerHTML=tiles.map(([a,,,c,s],i)=>`<div class="tile"><span>${esc(a)}</span><b class="${c}" id="fg${i}">0</b><small>${esc(s)}</small></div>`).join("");
tiles.forEach(([,v,f],i)=>countUp($("fg"+i),v,f));
const R=lastDone();if(R.length){const it=R.map(t=>esc(t.short)+" "+esc(t.score||t.badge)+" "+(resOf(t)==="vyhra"?"✓":resOf(t)==="prohra"?"✗":"↩")).join("   ★   ");
$("rbA").innerHTML=`<span>${it}</span><span aria-hidden="true">${it}</span>`;const t2="VALUE = ODHAD × KURZ − 1   ★   VKLAD ZŮSTÁVÁ STEJNÝ   ★   ŽÁDNÉ DOHÁNĚNÍ   ★   CASHOUT JEN OD 75 %   ★   ";$("rbB").innerHTML=`<span>${t2}</span><span aria-hidden="true">${t2}</span>`}
$("st-tipy").textContent=open.length?open.length+" "+plural(open.length)+" čeká":"vše vyhodnoceno";
const best=(open.length?open:T).map(t=>valOf(t)).sort((a,b)=>b-a)[0];$("st-hodnota").textContent="nejvyšší value "+vf(best||0);
$("st-sim").textContent=WEEKS[0].name;$("st-vys").textContent="bilance "+skc(tot.pr);
const nt=D.note||"";$("note").textContent=nt;slip();agent()});
}

/* ================= TIPY ================= */
if(PAGE==="tipy"){
const tabs=()=>[...WEEKS.map(w=>({id:w.id,name:w.name,f:t=>t.week===w.id})),{id:"vse",name:"Vše",f:()=>true}];
const tab=()=>tabs().find(x=>x.id===st.tab)||tabs()[0];
const card=t=>{const r=resOf(t),u=st.odds[t.id];const val=u!=null&&u!==""?esc(u):(t.odds?od(t.odds):"");
return `<article class="card tip s-${r}" id="t-${t.id}"><div class="stub"><span class="d">${esc(t.day)}</span><span class="h">${esc(t.time)}</span><span class="badge" id="b-${t.id}"></span><span id="rs-${t.id}"></span></div>
<div class="main"><div class="lg">${esc(t.grp)}</div><h3>${esc(t.match)}</h3><p class="pick">${esc(t.tip)}</p>
<div class="tx"><p><b>Proč.</b> ${esc(t.why)}</p><p><b>Trading.</b> ${esc(t.trade)}</p></div><p class="src">Zdroj: ${esc(t.src)}</p></div>
<div class="nums"><label class="f" for="k-${t.id}"><span>Kurz</span><input id="k-${t.id}" data-id="${t.id}" data-k="odds" inputmode="decimal" placeholder="doplň" value="${val}"></label>
<div class="f"><span>Min. kurz</span><b>${od(t.min)}</b></div><div class="f"><span>Můj odhad</span><b>${pc(t.p)}</b></div><div class="f"><span>Value</span><b id="v-${t.id}"></b></div>
<div class="f wide"><span>Možná výhra</span><b id="w-${t.id}"></b><small id="n-${t.id}"></small></div>
<label class="f wide" for="r-${t.id}"><span>Výsledek</span><select id="r-${t.id}" data-id="${t.id}" data-k="res">${RES.map(([v,l])=>`<option value="${v}"${v===r?" selected":""}>${l}</option>`).join("")}</select></label>
<label class="f wide" for="c-${t.id}" id="cw-${t.id}"${r==="cashout"?"":" hidden"}><span>Vyplacený cashout (Kč)</span><input id="c-${t.id}" data-id="${t.id}" data-k="cash" inputmode="decimal" value="${esc(st.cash[t.id]||"")}"></label></div></article>`};
const shown=t=>!(st.hideDone&&resOf(t)!=="ceka")&&!(st.onlyVal&&valOf(t)<0.005);
const updCard=t=>{const el=document.getElementById("t-"+t.id);if(!el)return;const k=kOf(t),v=valOf(t);
const vb=$("v-"+t.id);vb.textContent=vf(v);vb.className=v>=0.005?"pos":"neg";$("w-"+t.id).textContent=kc(stake()*k);
const n=$("n-"+t.id),u=userOdds(t);
if(u&&u<t.min){n.textContent="Pod min. kurzem, tip vynech.";n.className="warn"}else if(!u&&!t.odds){n.textContent="Počítám s min. kurzem, dokud ho nedoplníš.";n.className=""}else{n.textContent="";n.className=""}
const r=resOf(t);el.className="card tip s-"+r;$("cw-"+t.id).hidden=r!=="cashout";
$("rs-"+t.id).innerHTML=r==="ceka"?"":`<span class="rs ${r}">${RES.find(x=>x[0]===r)[1]}</span>`;
const b=$("b-"+t.id),left=Date.parse(t.ko)-Date.now();
if(t.score)b.innerHTML='Skončilo<span class="score">'+esc(t.score)+"</span>";else if(t.badge)b.textContent=t.badge;else if(r!=="ceka")b.textContent="";else b.textContent=left<=0?"Začalo, vyplň výsledek":"Za "+cd(left)};
const renderList=()=>{const L=T.filter(tab().f).filter(shown),groups=[...new Set(L.map(t=>t.grp))];
$("list").innerHTML=groups.map(g=>{const it=L.filter(t=>t.grp===g).sort(byTime);return `<h2 class="grp">${esc(g)} <span>${it.length} ${plural(it.length)}</span></h2>`+it.map(card).join("")}).join("")||'<p class="empty">Filtrům neodpovídá žádný tip.</p>';
T.forEach(updCard);spot()};
const renderTabs=()=>{$("tabs").innerHTML=tabs().map(x=>{const n=T.filter(x.f).length;return `<button type="button" class="pill" data-tab="${x.id}" aria-pressed="${x.id===tab().id}">${esc(x.name)}<span>${n} ${plural(n)}</span></button>`}).join("")};
const syncChips=()=>{$("f-open").setAttribute("aria-pressed",!!st.hideDone);$("f-val").setAttribute("aria-pressed",!!st.onlyVal)};
const sum=()=>{const L=T.filter(tab().f),s=stake(),tt=totals(L);let max=0,exp=0;L.forEach(t=>{max+=s*kOf(t);exp+=t.p*kOf(t)*s});const all=L.length*s;
const tl=[["Vsazeno",kc(all),L.length+" "+plural(L.length),""],["Max. výhra",kc(max),"když vyjde všechno",""],["Očekávaná návratnost",kc(exp),vf(all?exp/all-1:0)+" podle odhadů","y"],["Zisk / ztráta",tt.n?skc(tt.pr):"0 Kč","vyhodnoceno "+tt.n+" z "+L.length,tt.n?(tt.pr<0?"loss":"gain"):""]];
$("figs").innerHTML=tl.map(([a,b,c,cl])=>`<div class="tile"><span>${esc(a)}</span><b class="${cl}" data-n>${esc(b)}</b><small>${esc(c)}</small></div>`).join("");
if(first)document.querySelectorAll("#figs [data-n]").forEach(shuffle)};
/* 21st Countdown + kawai Slot Drop: číslice padají jako na automatu */
let cdT=null;const cdPrev={};
const countdown=()=>{const t=nextOpen();if(!t){$("cdlabel").innerHTML="Teď nic nečeká. <b>Nové tipy přibudou ve čtvrtek nebo v pátek.</b>";$("cd").hidden=true;return}
$("cd").hidden=false;$("cdlabel").innerHTML=`Do výkopu tipu <b>${esc(t.match)}</b> (${esc(t.tip)}) zbývá`;
const ms=Math.max(0,Date.parse(t.ko)-Date.now()),s=Math.floor(ms/1000),v={d:Math.floor(s/86400),h:Math.floor(s%86400/3600),m:Math.floor(s%3600/60),s:s%60};
for(const k in v){const txt=String(v[k]).padStart(2,"0");if(cdPrev[k]!==txt){$("cd-"+k).innerHTML=[...txt].map((c,i)=>`<i class="${cdPrev[k]&&cdPrev[k][i]!==c?"drop":""}">${c}</i>`).join("");cdPrev[k]=txt}}};
const setTab=id=>{st.tab=tabs().some(x=>x.id===id)?id:tabs()[0].id;save();renderTabs();renderList();sum()};
renders.push(()=>{if(!tabs().some(x=>x.id===st.tab))st.tab=WEEKS[0].id;const h=location.hash.slice(1);
const hid=h.startsWith("t-")?h.slice(2):null,ht=hid&&T.find(t=>t.id===hid);if(first&&ht){st.tab=ht.week;st.hideDone=false;st.onlyVal=false}else if(first&&tabs().some(x=>x.id===h))st.tab=h;
renderTabs();renderList();sum();syncChips();countdown();clearInterval(cdT);cdT=setInterval(countdown,1000);
if(first&&ht)setTimeout(()=>{const el=document.getElementById(h);if(el){el.scrollIntoView({block:"center",behavior:RM?"auto":"smooth"});el.classList.add("flash");setTimeout(()=>el.classList.remove("flash"),2200)}},400)});
setInterval(()=>T.forEach(updCard),30e3);
$("tabs").addEventListener("click",e=>{const b=e.target.closest("[data-tab]");if(!b)return;try{history.replaceState(null,"","#"+b.dataset.tab)}catch(x){}setTab(b.dataset.tab)});
$("list").addEventListener("input",e=>{const el=e.target,id=el.dataset.id,k=el.dataset.k;if(!id||!k)return;const t=T.find(x=>x.id===id);if(!t)return;
if(k==="odds")st.odds[id]=el.value.trim();else if(k==="res")st.res[id]=el.value;else if(k==="cash")st.cash[id]=el.value.trim();save();updCard(t);sum()});
$("list").addEventListener("change",e=>{if(e.target.dataset.k==="res"&&e.target.value==="vyhra")burst(e.target,true)});
$("stake").value=st.stake;$("stake").addEventListener("input",e=>{st.stake=e.target.value.trim();save();T.forEach(updCard);sum()});
$("f-open").addEventListener("click",()=>{st.hideDone=!st.hideDone;save();syncChips();renderList()});
$("f-val").addEventListener("click",()=>{st.onlyVal=!st.onlyVal;save();syncChips();renderList()});
}

/* ================= HODNOTA ================= */
if(PAGE==="hodnota"){
let peaks=[];
/* originkit Wire Terrain: každý vrchol je jeden tip, výška je jeho value; myš terén naklání */
const mo={x:0,tx:0};addEventListener("pointermove",e=>{mo.tx=e.clientX/innerWidth-.5},{passive:true});
const terrain=loop(document.getElementById("terrain"),(ctx,w,h,t)=>{ctx.clearRect(0,0,w,h);if(!w)return;mo.x+=(mo.tx-mo.x)*.05;
const P=peaks.length?peaks:[0],rows=26,cols=70,sp=t*.00004;
for(let r=0;r<rows;r++){const z=r/(rows-1),y0=h*.12+z*z*h*.98,sc=.35+z*.9;ctx.beginPath();
for(let c=0;c<=cols;c++){const x=c/cols;let y=0;P.forEach((v,i)=>{const px=(i+.5)/P.length,d=(x-px)*P.length*1.6,dz=(z-.45)*3;y+=Math.max(v,-.05)*2.2*Math.exp(-d*d-dz*dz)});
y+=.035*Math.sin(x*14+z*9+sp*40)+.02*Math.sin(x*31-sp*60);const X=w/2+(x-.5+mo.x*.12*(1-z))*w*sc,Y=y0-y*h*.55*sc;c?ctx.lineTo(X,Y):ctx.moveTo(X,Y)}
ctx.strokeStyle=`rgba(${r%5?"47,107,255":"11,138,80"},${.12+z*.6})`;ctx.lineWidth=.6+z*.9;ctx.stroke()}});
let wk="";
const draw=()=>{const W=wk||WEEKS[0].id,L=T.filter(t=>t.week===W),open=L.filter(t=>resOf(t)==="ceka"),S=(open.length?open:L).map(t=>({t,v:valOf(t)})).sort((a,b)=>b.v-a.v),m=Math.max(.12,...S.map(x=>Math.abs(x.v)));
$("ch-p").textContent=open.length?"Otevřené tipy, seřazené od nejvyšší value":"Vše vyhodnoceno, ukazuji value v době sázky";
$("bars").innerHTML=S.map((x,i)=>{const w=Math.abs(x.v)/m*50,pos=x.v>=0,cls=pos?(i===0&&x.v>.03?"best":""):"neg";
return `<a class="bar" href="../tipy/#t-${x.t.id}" title="Otevřít lístek: ${esc(x.t.match)}"><span class="lb">${esc(x.t.short)}</span><span class="trk"><i class="${cls}" style="left:${pos?50:50-w}%;width:${Math.max(w,.6)}%"></i></span><span class="vl">${vf(x.v)}</span></a>`}).join("");
peaks=S.map(x=>x.v);terrain.redraw();
/* fin-agent měřák: kladná / nulová / záporná value */
const g=S.filter(x=>x.v>=.005).length,r=S.filter(x=>x.v<=-.005).length,n=S.length-g-r,tot=S.length||1;
$("meter").innerHTML=`<i class="g" style="width:${g/tot*100}%"></i><i class="n" style="width:${n/tot*100}%"></i><i class="r" style="width:${r/tot*100}%"></i>`;
$("mleg").innerHTML=`<span>● ${g} s kladnou value</span><span>${n} kolem nuly</span><span>${r} se zápornou</span>`;
$("mtxt").textContent=g>r?"Víc tipů hraje s výhodou":g<r?"Víc tipů je pod férovým kurzem":"Vyrovnané";
$("wsel").innerHTML=WEEKS.map(w=>`<button type="button" aria-pressed="${w.id===W}" data-w="${w.id}">${esc(w.name)}</button>`).join("")};
$("wsel").addEventListener("click",e=>{const b=e.target.closest("[data-w]");if(b){wk=b.dataset.w;draw()}});
renders.push(draw);
/* kalkulačka value */
const calc=()=>{const k=num($("ck").value),p=+$("cp").value/100,s=+document.querySelector("#cs [aria-pressed=true]").dataset.s;$("cpv").textContent=Math.round(p*100)+" %";
if(!k||k<=1){$("cout").innerHTML="";$("cver").textContent="Zadej kurz větší než 1.";$("cver").className="verdict no";return}
const v=p*k-1;$("cout").innerHTML=`<div><span>Value</span><b class="${v>=0?"gain":"loss"}">${vf(v)}</b></div><div><span>Min. kurz (1/p)</span><b>${od(1/p)}</b></div><div><span>Čekaný zisk</span><b class="${v>=0?"gain":"loss"}">${skc(v*s)}</b></div>`;
$("cver").textContent=v>=0.005?`Hraj: při ${Math.round(p*100)} % je férový kurz ${od(1/p)}, ty dostáváš ${od(k)}.`:`Vynech: kurz ${od(k)} je pod férovým ${od(1/p)}.`;$("cver").className="verdict "+(v>=0.005?"ok":"no")};
["ck","cp"].forEach(id=>$(id).addEventListener("input",calc));
$("cs").addEventListener("click",e=>{const b=e.target.closest("[data-s]");if(!b)return;$("cs").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));calc()});
calc();
}

/* ================= SIMULACE ================= */
if(PAGE==="simulace"){
let sim=null,drops=[],bins=[],B=24;
const pool=()=>{const only=$("sonly").checked;return T.filter(t=>t.week===WEEKS[0].id&&!(only&&valOf(t)<0.005))};
/* originkit Plinth Tally: 1 000 mincí padá do sloupků histogramu */
const plinth=loop(document.getElementById("plinth"),(ctx,w,h,t)=>{ctx.clearRect(0,0,w,h);if(!sim||!w)return;const {res,lo,span}=sim,pad=16,bw=(w-pad*2)/B,base=h-30,mx=Math.max(...sim.bins);
const k=Math.min(1,(t-sim.t0)/(RM?1:1800)),n=Math.floor(k*res.length);
for(let i=0;i<B;i++)bins[i]=0;for(let j=0;j<n;j++)bins[sim.bi[j]]++;
for(let i=0;i<B;i++){const x0=lo+(i+.5)/B*span,bh=bins[i]/mx*(h-70);ctx.fillStyle=x0>=0?"#c6ff3d":"#ff8a8f";ctx.beginPath();ctx.roundRect(pad+i*bw+1,base-bh,bw-2,bh,3);ctx.fill()}
// padající mince nad sloupky
ctx.fillStyle="#ffc65c";for(let j=n;j<Math.min(res.length,n+40);j++){const i=sim.bi[j],x=pad+(i+.5)*bw,y=((j-n)/40)*(base-60);ctx.beginPath();ctx.arc(x+Math.sin(j)*3,y+10,3.2,0,6.283);ctx.fill()}
const zx=pad+(0-lo)/span*(w-pad*2);if(zx>pad&&zx<w-pad){ctx.strokeStyle="#fff";ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(zx,10);ctx.lineTo(zx,base);ctx.stroke();ctx.setLineDash([])}
ctx.fillStyle="rgba(255,255,255,.85)";ctx.font="12px 'JetBrains Mono',monospace";ctx.textAlign="left";ctx.fillText(kc(lo),pad,h-10);ctx.textAlign="right";ctx.fillText(kc(lo+span),w-pad,h-10);ctx.textAlign="center";if(zx>pad+70&&zx<w-pad-70)ctx.fillText("0 Kč",zx,h-10)});
const play=(L,s,bias)=>{let p=0;L.forEach(t=>{p+=Math.random()<Math.max(0,t.p-bias)?s*(kOf(t)-1):-s});return p};
const run=()=>{const L=pool(),s=stake()||1000,bias=+$("bias").value/100;$("biasv").textContent=$("bias").value;
if(!L.length){$("simbig").textContent="–";$("simnote").textContent="V tomhle víkendu není žádný tip s kladnou value.";return}
$("simnote").textContent=`${L.length} ${plural(L.length)} z víkendu ${WEEKS[0].name}, vklad ${kc(s)} na tip.`;
const res=[];for(let n=0;n<1000;n++)res.push(play(L,s,bias));const sorted=[...res].sort((a,b)=>a-b),lo=sorted[0],span=(sorted[999]-lo)||1;
const bi=res.map(v=>Math.min(B-1,Math.floor((v-lo)/span*B))),bc=Array(B).fill(0);bi.forEach(i=>bc[i]++);
sim={res,lo,span,bi,bins:bc,t0:performance.now()};plinth.start();setTimeout(()=>plinth.redraw(),RM?0:1900);
const plus=res.filter(v=>v>0).length/10,avg=res.reduce((a,b)=>a+b,0)/1000;$("simbig").textContent=Math.round(plus)+" %";shuffle($("simbig"));
[["sav",avg],["smed",sorted[500]],["sp5",sorted[50]]].forEach(([id,v])=>$(id).textContent=skc(v));
if(plus>=50&&!first)burst($("sim"),false);season()};
/* fin-agent: sezóna s ovládáním, SVG graf dvou čar s tooltipem */
let H=20;
const season=()=>{const L=pool(),s=stake()||1000,bias=+$("bias").value/100,svg=document.getElementById("chart");if(!svg||!L.length){if(svg)svg.innerHTML="";return}
const N=400,paths=[];for(let n=0;n<N;n++){let c=0;const p=[0];for(let k=0;k<H;k++){c+=play(L,s,bias);p.push(c)}paths.push(p)}
const q=(k,f)=>{const a=paths.map(p=>p[k]).sort((x,y)=>x-y);return a[Math.floor(f*(N-1))]};
const med=[],low=[],hi=[];for(let k=0;k<=H;k++){med.push(q(k,.5));low.push(q(k,.05));hi.push(q(k,.95))}
const W=svg.clientWidth||600,Hh=svg.clientHeight||340,pl=70,pr=16,pt=16,pb=30,mn=Math.min(...low),mx2=Math.max(...hi),X=k=>pl+k/H*(W-pl-pr),Y=v=>pt+(mx2-v)/((mx2-mn)||1)*(Hh-pt-pb);
const line=a=>a.map((v,k)=>(k?"L":"M")+X(k).toFixed(1)+","+Y(v).toFixed(1)).join("");
const area=line(hi)+[...low].reverse().map((v,i)=>"L"+X(H-i).toFixed(1)+","+Y(v).toFixed(1)).join("")+"Z";
const ticks=[mn,0,mx2].filter((v,i,a)=>v>=mn&&v<=mx2&&a.indexOf(v)===i);
svg.setAttribute("viewBox",`0 0 ${W} ${Hh}`);
svg.innerHTML=`<path d="${area}" fill="rgba(47,107,255,.22)"/>${ticks.map(v=>`<line x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="rgba(255,255,255,${v===0?.5:.12})" ${v===0?'stroke-dasharray="4 4"':""}/><text x="${pl-8}" y="${Y(v)+4}" fill="#a3b1c7" font-size="11" text-anchor="end" font-family="JetBrains Mono,monospace">${esc(skc(v))}</text>`).join("")}
<path d="${line(low)}" fill="none" stroke="#ff8a8f" stroke-width="2.5"/><path d="${line(med)}" fill="none" stroke="#c6ff3d" stroke-width="3"/>
<circle cx="${X(H)}" cy="${Y(med[H])}" r="5" fill="#c6ff3d"/><circle cx="${X(H)}" cy="${Y(low[H])}" r="4" fill="#ff8a8f"/>
<text x="${pl}" y="${Hh-8}" fill="#a3b1c7" font-size="11" font-family="JetBrains Mono,monospace">víkend 0</text><text x="${W-pr}" y="${Hh-8}" fill="#a3b1c7" font-size="11" text-anchor="end" font-family="JetBrains Mono,monospace">víkend ${H}</text>
<line id="hx" y1="${pt}" y2="${Hh-pb}" stroke="rgba(255,255,255,.4)" opacity="0"/><rect x="${pl}" y="0" width="${W-pl-pr}" height="${Hh}" fill="transparent" id="hov"/>`;
const pop=$("pop"),hx=document.getElementById("hx");
document.getElementById("hov").addEventListener("pointermove",e=>{const r=svg.getBoundingClientRect(),k=Math.max(0,Math.min(H,Math.round((e.clientX-r.left-pl)/(r.width-pl-pr)*H)));
hx.setAttribute("x1",X(k));hx.setAttribute("x2",X(k));hx.setAttribute("opacity",1);pop.style.left=X(k)/W*r.width+"px";pop.style.top=Y(med[k])/Hh*r.height+"px";pop.style.opacity=1;
pop.innerHTML=`Víkend ${k}<br><span style="color:#0b8a50">medián ${esc(skc(med[k]))}</span><br><span style="color:#d7141a">horších 5 % ${esc(skc(low[k]))}</span>`});
document.getElementById("hov").addEventListener("pointerleave",()=>{pop.style.opacity=0;hx.setAttribute("opacity",0)});
$("sfin").textContent=skc(med[H]);$("slow").textContent=skc(low[H]);$("sneg").textContent=pc(paths.filter(p=>p[H]<0).length/N)};
$("seas").addEventListener("click",e=>{const b=e.target.closest("[data-h]");if(!b)return;H=+b.dataset.h;$("seas").querySelectorAll("button").forEach(x=>x.setAttribute("aria-pressed",x===b));season()});
$("sim").addEventListener("click",run);$("bias").addEventListener("input",run);$("sonly").addEventListener("change",run);
let rt=0;new ResizeObserver(()=>{clearTimeout(rt);rt=setTimeout(season,200)}).observe($("chartbox"));
renders.push(run);
}

/* ================= VÝSLEDKY ================= */
if(PAGE==="vysledky"){
const done=()=>T.filter(t=>paid(t)!=null).sort(byTime);
let hitV=0;
/* originkit Data Pixel Arc: oblouk z pixelů, rozsvítí se podle úspěšnosti */
const arc=loop(document.getElementById("arc"),(ctx,w,h,t)=>{ctx.clearRect(0,0,w,h);if(!w)return;const cx=w/2,cy=h*.86,R=Math.min(w/2,h)*.88,rings=6,seg=34;
const shown=Math.min(hitV,(t-(arc.t0||t))/1400*hitV||hitV);
for(let r=0;r<rings;r++)for(let i=0;i<seg;i++){const f=i/(seg-1),a=Math.PI+f*Math.PI,rr=R-r*R*.075,on=f<=shown;
ctx.fillStyle=on?(r%2?"#0b8a50":"#2f6bff"):"rgba(11,31,74,.1)";const s=R*.05;ctx.fillRect(cx+Math.cos(a)*rr-s/2,cy+Math.sin(a)*rr-s/2,s*.86,s*.86)}});
renders.push(()=>{const tt=totals(),L=done();
const tiles=[["Bilance",tt.pr,v=>skc(v),tt.pr<0?"loss":"gain",`při vkladu ${kc(stake())} na tip`],["Výhry : prohry",0,()=>tt.won+" : "+tt.lost,"y",`${tt.n-tt.won-tt.lost} vráceno/cashout`],["Vsazeno",tt.staked,v=>kc(v),"",`${tt.n} vyhodnocených tipů`],["ROI",tt.roi*100,v=>(v>=0?"+":"−")+Math.abs(v).toFixed(1).replace(".",",")+" %",tt.roi<0?"loss":"gain","zisk / vsazeno"]];
$("figs").innerHTML=tiles.map(([a,,,c,s],i)=>`<div class="tile"><span>${esc(a)}</span><b class="${c}" id="fg${i}"></b><small>${esc(s)}</small></div>`).join("");
tiles.forEach(([,v,f],i)=>countUp($("fg"+i),v,f));
hitV=tt.hit;arc.t0=performance.now();arc.start();$("arcv").textContent=pc(tt.hit);
$("arctx").innerHTML=`Z ${tt.won+tt.lost} rozhodnutých tipů vyšlo <b>${tt.won}</b>. Průměrný můj odhad u nich byl <b>${pc(L.filter(t=>["vyhra","prohra"].includes(resOf(t))).reduce((a,t,_,A)=>a+t.p/A.length,0))}</b>, takže úspěšnost ${tt.hit>=.5?"odpovídá odhadům nebo je nad nimi":"je zatím pod odhady"}. Na pár víkendech je to hlavně náhoda.`;
/* křivka bilance tip po tipu, kreslí se se scrollem (21st svg-follow-scroll) */
const s=stake(),pts=[0];L.forEach(t=>pts.push(pts[pts.length-1]+paid(t)-s));const svg=document.getElementById("curve"),W=800,Hh=280,mn=Math.min(0,...pts),mx=Math.max(0,...pts),X=i=>40+i/(pts.length-1||1)*(W-60),Y=v=>14+(mx-v)/((mx-mn)||1)*(Hh-40);
svg.setAttribute("viewBox",`0 0 ${W} ${Hh}`);const d=pts.map((v,i)=>(i?"L":"M")+X(i).toFixed(1)+","+Y(v).toFixed(1)).join("");
svg.innerHTML=`<line x1="40" x2="${W-20}" y1="${Y(0)}" y2="${Y(0)}" stroke="rgba(11,31,74,.3)" stroke-dasharray="4 4"/><text x="34" y="${Y(0)+4}" font-size="12" text-anchor="end" fill="#55627a" font-family="JetBrains Mono,monospace">0</text><path class="ln" d="${d}"/>`+
pts.slice(1).map((v,i)=>{const t=L[i],r=resOf(t);return `<circle cx="${X(i+1)}" cy="${Y(v)}" r="5" fill="${r==="vyhra"?"#0b8a50":r==="prohra"?"#d7141a":"#ffc65c"}"><title>${esc(t.day+" "+t.short+": "+(t.score||"")+" · bilance "+skc(v))}</title></circle>`}).join("")+
`<text x="${X(pts.length-1)}" y="${Y(pts[pts.length-1])-12}" font-size="14" text-anchor="end" fill="#0b1f4a" font-family="JetBrains Mono,monospace" font-weight="700">${esc(skc(pts[pts.length-1]))}</text>`;
const ln=svg.querySelector(".ln");ln.style.setProperty("--len",Math.ceil(ln.getTotalLength()));drawCurve();
/* filtrovatelná tabulka */
$("fw").innerHTML='<option value="">Všechny víkendy</option>'+WEEKS.map(w=>`<option value="${w.id}">${esc(w.name)}</option>`).join("");
$("fs").innerHTML='<option value="">Všechny sporty</option>'+[...new Set(T.map(sportOf))].map(s=>`<option>${esc(s)}</option>`).join("");
table();feedStart()});
const drawCurve=()=>{const el=$("curvebox");if(RM){el.style.setProperty("--draw",1);return}const r=el.getBoundingClientRect();el.style.setProperty("--draw",Math.max(0,Math.min(1,(innerHeight*.9-r.top)/(r.height+innerHeight*.3))).toFixed(3))};
onScroll.push(drawCurve);
const table=()=>{const w=$("fw").value,sp=$("fs").value,r=$("fr").value,s=stake();
const L=T.filter(t=>(!w||t.week===w)&&(!sp||sportOf(t)===sp)&&(!r||resOf(t)===r)).sort((a,b)=>b.ko.localeCompare(a.ko));
$("tb").innerHTML=L.map(t=>{const q=paid(t),rr=resOf(t);return `<tr><td>${esc(t.day)}</td><td>${esc(t.match)}<br><small style="color:var(--muted)">${esc(t.tip)}</small></td><td class="r">${od(kOf(t))}</td><td>${t.score?esc(t.score):"–"}</td><td><span class="rs ${rr}">${RES.find(x=>x[0]===rr)[1]}</span></td><td class="r ${q==null?"":q-s<0?"loss":"gain"}">${q==null?"–":skc(q-s)}</td></tr>`}).join("")||'<tr><td colspan="6">Žádný tip neodpovídá filtrům.</td></tr>';
$("tcount").textContent=L.length+" "+plural(L.length)};
["fw","fs","fr"].forEach(id=>$(id).addEventListener("change",table));
/* fin-agent živý feed: každé 2,5 s naskočí nahoru další výsledek, jen když je feed vidět */
let fi=0,ft=null,fvis=false;
const push=()=>{const R=lastDone();if(!R.length)return;const t=R[fi++%R.length],r=resOf(t),s=stake(),q=paid(t),li=document.createElement("li");
li.innerHTML=`<b class="ty ${r}">${RES.find(x=>x[0]===r)[1].toUpperCase()}</b><span class="nm">${esc(t.short)} ${esc(t.score||t.badge||"")}</span><b class="${q==null?"":q-s<0?"loss":"gain"}">${q==null?"":skc(q-s)}</b>`;
const ul=$("feed");ul.prepend(li);while(ul.children.length>9)ul.lastChild.remove()};
const feedStart=()=>{const ul=document.getElementById("feed");if(!ul||ul.dataset.on)return;ul.dataset.on=1;for(let i=0;i<5;i++)push();
new IntersectionObserver(([e])=>{fvis=e.isIntersecting;clearInterval(ft);if(fvis&&!RM)ft=setInterval(push,2500)}).observe(ul)};
}

/* ================= PRAVIDLA ================= */
if(PAGE==="pravidla"){
/* 21st scroll-fill headline */
const el=document.querySelector(".fill");if(el){const f=()=>{const r=el.getBoundingClientRect(),p=Math.max(0,Math.min(1,(innerHeight*.9-r.top)/(innerHeight*.55)));el.style.setProperty("--p",(RM?100:p*100)+"%")};onScroll.push(f);f()}
renders.push(()=>{const tt=totals();$("rtot").textContent=skc(tt.pr);$("rtot").className=tt.pr<0?"loss":"gain"});
}

load();
}
