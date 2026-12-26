/* Larklock exhibition v3 — rooms in colour, light you drag, carvings that turn toward you. */
(function(){
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch=matchMedia('(pointer: coarse)').matches;
const root=document.documentElement;
const pieces=[...document.querySelectorAll('.piece')],N=pieces.length;
const names=pieces.map(p=>p.dataset.name),roman=['I','II','III','IV','V'];
const SEG=1.8;document.getElementById('rails').innerHTML=pieces.map((_,i)=>`<div class="rail" id="r${i}" style="height:${i<N-1?SEG*100:100}svh"></div>`).join('');
const idx=document.getElementById('index');idx.innerHTML=pieces.map((_,i)=>`<a href="#r${i}" data-i="${i}"><span>${names[i]}</span><i>${roman[i]}</i></a>`).join('');
const goto=i=>{i=clamp(i,0,N-1);scrollTo({top:(i*SEG+(pieces[i].dataset.cut?.97:0))*innerHeight,behavior:reduce?'auto':'smooth'});};
idx.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();goto(+a.dataset.i);});
document.getElementById('next').addEventListener('click',()=>goto(cur+1));
const links=[...idx.children];
const hex=h=>[0,2,4].map(i=>parseInt(h.substr(i+1,2),16)/255);
const mix3=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
function clamp(v,a,b){return Math.max(a,Math.min(b,v));}
const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;

/* ---------- light ---------- */
const MODES={
 lamp:{point:1,lc:hex('#FFE3BE'),gain:1.35,amb:.13,spec:.28,zf:.40,ease:14,hint:touch?'Drag the light across the carving.':'Move the light across the carving.'},
 candle:{point:1,lc:hex('#FFAE5C'),gain:2.5,amb:.04,spec:.4,zf:.13,ease:6,hint:touch?'Drag the candle. Watch the shadows breathe.':'Carry the candle. Watch the shadows breathe.'},
 sun:{point:0,lc:hex('#FFF1DE'),gain:1.15,amb:.09,spec:.25,hint:'Drag sideways to move the sun from dawn to dusk.'},
 rake:{point:0,lc:hex('#FFF4E6'),gain:1.5,amb:.035,spec:.18,hint:'Raking light, the way restorers read a carving. Drag to turn it.'}
};
const WOOD={Walnut:'#6E4B36',Oak:'#94703F',Cherry:'#8E4A2C',Maple:'#C29E6A'};
let mode='lamp',wood=hex(WOOD.Walnut),woodT=wood.slice(),depth=1,depthT=1;
const L={x:innerWidth*.75,y:innerHeight*.25,z:400,flick:1};
/* the light you set, relative to the carving (0..1), stays where you leave it */
let held=null,touched=false,drag=false,hover=null,gyro=null,lastGyro=-1e9,sweep0=-1e9;
const stage=document.getElementById('stage'),orb=document.getElementById('orb'),chip=document.getElementById('chip');
function relRect(){const o=R.find(o=>o.i===cur);return o?o.el.querySelector('.vis').getBoundingClientRect():null;}
function setHeld(x,y){const r=relRect();if(!r)return;held={u:(x-r.left)/r.width,v:(y-r.top)/r.height,sx:x/innerWidth};if(!touched){touched=true;root.classList.add('touched');}}
let turn=null,orbXY={x:-999,y:-999};
function onDown(e){if(e.target.closest('button,a,.cap,#bar,header,nav'))return;if(!R.find(o=>o.i===cur))return;
  const o=R.find(o=>o.i===cur);
  if(o.b3&&o.b3.ok&&o.b3.w&&(!pieces[cur].dataset.cut||eff[cur]>=.999)&&Math.hypot(e.clientX-orbXY.x,e.clientY-orbXY.y)>(touch?40:30)){const r=o.cv.getBoundingClientRect();
    if(e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom){turn={o,x:e.clientX,y:e.clientY,t:performance.now()};o.rot.drag=true;o.rot.used=true;o.rot.idle=0;
      root.classList.add('grabbing');try{e.target.setPointerCapture(e.pointerId);}catch(_){}return;}}
  drag=true;root.classList.add('grabbing');setHeld(e.clientX,e.clientY);try{e.target.setPointerCapture(e.pointerId);}catch(_){}}
addEventListener('pointerdown',onDown);
addEventListener('pointermove',e=>{if(e.pointerType!=='touch')hover={x:e.clientX,y:e.clientY};
  if(turn){const n=performance.now(),dt=Math.max(8,n-turn.t)/1000,da=(e.clientX-turn.x)*.0095,db=(e.clientY-turn.y)*-.006,q=turn.o.rot;
    q.a+=da;q.b=clamp(q.b+db,-.5,.5);q.va=q.va*.5+da/dt*.5;turn.x=e.clientX;turn.y=e.clientY;turn.t=n;return;}
  if(drag)setHeld(e.clientX,e.clientY);});
const up=()=>{drag=false;if(turn){turn.o.rot.drag=false;turn.o.rot.idle=0;if(performance.now()-turn.t>90)turn.o.rot.va=0;turn=null;}root.classList.remove('grabbing');};addEventListener('pointerup',up);addEventListener('pointercancel',up);
function onGyro(e){if(e.gamma==null)return;gyro={g:e.gamma,b:e.beta};lastGyro=performance.now();}
let gyroAsked=false;
function askGyro(){if(gyroAsked||!touch)return;gyroAsked=true;const D=window.DeviceOrientationEvent;if(!D)return;
  if(typeof D.requestPermission==='function')D.requestPermission().then(r=>{if(r==='granted')addEventListener('deviceorientation',onGyro);}).catch(()=>{});else addEventListener('deviceorientation',onGyro);}

const bar=document.getElementById('bar'),hint=document.getElementById('hint');
const studioBtn=document.getElementById('studio');studioBtn.addEventListener('click',()=>{const o=!bar.classList.contains('open');bar.classList.toggle('open',o);studioBtn.setAttribute('aria-expanded',o);});
function setMode(m){mode=m;root.dataset.light=m;bar.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));hint.textContent=MODES[m].hint;sweep0=performance.now();}
bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;askGyro();
  if(b.dataset.m)setMode(b.dataset.m);
  if(b.dataset.w){woodT=hex(WOOD[b.dataset.w]);document.getElementById('woodname').textContent=b.dataset.w;bar.querySelectorAll('[data-w]').forEach(x=>x.setAttribute('aria-pressed',x===b));}
  if(b.dataset.d){depthT=+b.dataset.d;bar.querySelectorAll('[data-d]').forEach(x=>x.setAttribute('aria-pressed',x===b));}
});
setMode('lamp');

/* ---------- reliefs ---------- */
const R=[];
pieces.forEach((el,i)=>{if(!el.dataset.src)return;const cv=el.querySelector('canvas.rl');const r=Relight(cv,el.dataset.src);
  const c3=el.querySelector('canvas.r3'),b3=c3&&window.Relief3D?Relief3D(c3,el.dataset.src,{pad:.15,label:el.dataset.stamp||'WALNUT · HAND FINISHED'}):null;
  R.push({i,el,cv,r,c3,b3,rot:{a:0,b:0,va:0,drag:false,idle:0,used:false,demo:-1},key:'',k3:'',hmax:+el.dataset.hmax,wipe:!!el.dataset.wipe,shKey:''});});

/* ---------- shavings floating around the carvings ---------- */
const SH=[{x:-1.24,y:-.44,s:.15,r:24,z:1},{x:1.3,y:.34,s:.19,r:70,z:1},{x:1.06,y:-.66,s:.10,r:-50,z:-1},{x:-1.08,y:.58,s:.12,r:-18,z:-1},{x:.12,y:-1.13,s:.075,r:120,z:-1},{x:-1.42,y:.12,s:.09,r:200,z:-1}];
const flakes=[];
pieces.forEach((el,i)=>{if(!el.dataset.shav)return;const vis=el.querySelector('.tilt');
  SH.forEach((d,k)=>{const im=new Image();im.className='shav '+(d.z>0?'front':'back');im.alt='';im.src=`/media/shav/s${((k+i*2)%6)+1}${d.z>0?'b':''}.png`;
    im.onerror=()=>im.remove();im.style.cssText=`left:${50+d.x*50}%;top:${50+d.y*50}%;width:${d.s*100*1.6}%`;vis.appendChild(im);flakes.push({i,im,d,ph:k*1.7+i});});});

const urls=['/media/d9_nm.webp','/media/a3_nm.webp','/media/laser_santa_file.webp','/media/card_d9.jpg','/media/card_a3.jpg','/media/card_laser_SF.jpg'];
let got=0,loaded=false,grow=0;


/* anatomy of the carving: gold leader lines to the details, drawn once the piece hangs in its room */
for(const o of R){const raw=o.el.dataset.notes;if(!raw)continue;let N_;try{N_=JSON.parse(raw);}catch(e){continue;}
  const tl=o.el.querySelector('.tilt');if(!tl)continue;const box=document.createElement('div');box.className='notes';box.setAttribute('aria-hidden','true');
  const side=o.el.dataset.notesSide==='left'?-1:1,n=N_.length,srt=N_.map((q,k)=>({q,k})).sort((a,b)=>a.q[1]-b.q[1]);
  let svg='<svg viewBox="0 0 100 100" preserveAspectRatio="none">';let html='';
  srt.forEach((e,j)=>{const [u,v,h,d]=e.q,ly=8+j*Math.min(17,84/Math.max(1,n-1)),lx=side>0?112:-12,ex=side>0?104:-4;
    svg+=`<path pathLength="1" style="--d:${(j*.18).toFixed(2)}s" d="M${(u*100).toFixed(1)} ${(v*100).toFixed(1)} L${ex} ${ly.toFixed(1)} L${lx} ${ly.toFixed(1)}"/><circle cx="${(u*100).toFixed(1)}" cy="${(v*100).toFixed(1)}" r=".9" style="--d:${(j*.18).toFixed(2)}s"/>`;
    html+=`<div class="nl ${side>0?'r':'l'}" style="top:${ly.toFixed(1)}%;--d:${(j*.18+.5).toFixed(2)}s"><b>${h}</b><span>${d}</span></div>`;});
  box.innerHTML=svg+'</svg>'+html;tl.appendChild(box);o.notes=box;}
/* intro: dust in the lamp beam condenses into the height map of the first carving */
const intro=(()=>{const pre=document.getElementById('pre'),cv=document.getElementById('cloud');
  let skip=reduce||!cv;try{if(sessionStorage.getItem('lk_intro'))skip=true;}catch(e){}
  if(skip){if(cv)cv.remove();pre.classList.add('quick');return Promise.resolve();}
  pre.classList.add('cloud');
  return new Promise(res=>{const hi=new Image(),mi=new Image();let n=0;const go=()=>{if(++n<2)return;
    const ph=innerWidth<760,GW=ph?84:128,GH=Math.round(GW*1370/1024),oc=document.createElement('canvas');oc.width=GW;oc.height=GH;const ox=oc.getContext('2d',{willReadFrequently:true});
    ox.drawImage(hi,0,0,GW,GH);const H=ox.getImageData(0,0,GW,GH).data;ox.clearRect(0,0,GW,GH);ox.drawImage(mi,0,0,GW,GH);const Mk=ox.getImageData(0,0,GW,GH).data;
    const h=(x,y)=>H[4*(clamp(y,0,GH-1)*GW+clamp(x,0,GW-1))]/255,pts=[];
    for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){if(Mk[4*(y*GW+x)]<128)continue;const hv=h(x,y),sh=clamp(.5+(h(x-1,y)-h(x+1,y))*5.5+(h(x,y-1)-h(x,y+1))*4+hv*.35,0,1.25);
      const a=Math.random()*6.283,r=(.35+Math.random())*Math.max(innerWidth,innerHeight)*.75;
      pts.push({u:x/GW+(Math.random()-.5)/GW,v:y/GH+(Math.random()-.5)/GH,h:hv,s:sh,sx:innerWidth*.5+Math.cos(a)*r,sy:innerHeight*.45+Math.sin(a)*r*.6,d:Math.random()*.55+(y/GH)*.35});}
    const dpr=Math.min(devicePixelRatio||1,2),c=cv.getContext('2d');cv.width=innerWidth*dpr;cv.height=innerHeight*dpr;c.scale(dpr,dpr);
    const RH=Math.min(innerHeight*(ph?.44:.62),innerWidth*(ph?1.1:.5)),RW=RH*1024/1370,cx=innerWidth*.5,cy=innerHeight*(ph?.4:.45);
    let T0=performance.now(),fast=0,done=false;const hurry=()=>{fast=1;};addEventListener('wheel',hurry,{once:true,passive:true});addEventListener('touchstart',hurry,{once:true,passive:true});addEventListener('keydown',hurry,{once:true});addEventListener('pointerdown',hurry,{once:true});
    const draw=now=>{let T=(now-T0)/1000;if(fast&&T<2.3){T0-=(2.3-T)*1000;T=2.3;}
      c.clearRect(0,0,innerWidth,innerHeight);c.globalCompositeOperation='lighter';
      const yaw=(1-sm(.6,2.6,T))*.55,cy_=Math.cos(yaw),sy_=Math.sin(yaw),fade=1-sm(2.9,3.5,T);
      for(const q of pts){let k=clamp((T-q.d)/1.5,0,1);k=1-Math.pow(1-k,3);
        const tx=cx+(q.u-.5)*RW*cy_+q.h*RW*.22*sy_,ty=cy+(q.v-.5)*RH-q.h*RH*.03,sw=Math.sin(k*Math.PI)*40;
        const x=q.sx+(tx-q.sx)*k+sw*Math.cos(q.d*20),y=q.sy+(ty-q.sy)*k+sw*Math.sin(q.d*20),b=(.25+.75*k)*q.s*fade;if(b<.02)continue;
        c.fillStyle=`rgba(255,${(196+30*q.s)|0},${(140+40*q.s)|0},${Math.min(1,b).toFixed(3)})`;const z=ph?1.5:1.7;c.fillRect(x,y,z,z);}
      c.globalCompositeOperation='source-over';
      if(T>2.9&&!done){done=true;try{sessionStorage.setItem('lk_intro','1');}catch(e){}res();}
      if(T<3.6)requestAnimationFrame(draw);else cv.remove();};
    requestAnimationFrame(draw);};
    hi.onload=mi.onload=go;hi.onerror=mi.onerror=()=>{cv.remove();res();};hi.src='/media/g/d9_h.jpg';mi.src='/media/g/d9_m.png';});
})();
urls.forEach(u=>{const im=new Image();im.onload=im.onerror=()=>{got++;grow=got/urls.length;document.getElementById('mm').textContent=(14*grow).toFixed(1);
  if(got===urls.length){intro.then(()=>{loaded=true;sweep0=performance.now()+300;setTimeout(()=>document.getElementById('pre').classList.add('done'),150);});}};im.src=u;});

/* ---------- laser coaster ---------- */
const bc=document.getElementById('burn');let burnFile=null,burnDone=null,lastBurn=-1;
{const img=new Image();img.src='/media/laser_santa_file.webp';img.onload=()=>{const W=img.width,H=img.height;bc.width=W;bc.height=H;const x=bc.getContext('2d');x.drawImage(img,0,0);
  const src=x.getImageData(0,0,W,H),burn=x.createImageData(W,H),d=src.data,o=burn.data,maple=[242,208,158],char=[74,38,16];
  for(let i=0;i<d.length;i+=4){const g=d[i]/255,t=Math.pow(1-g,1.15)*.92,grain=.96+.04*Math.sin((i/4%W)*.08+Math.sin(Math.floor(i/4/W)*.01)*4);for(let k=0;k<3;k++)o[i+k]=(maple[k]*(1-t)+char[k]*t)*grain;o[i+3]=255;}
  burnFile=src;burnDone=burn;lastBurn=-1;drawBurn(1);};}
function drawBurn(f){if(!burnFile||Math.abs(f-lastBurn)<0.002)return;lastBurn=f;const x=bc.getContext('2d'),W=bc.width,H=bc.height,s=f*W;
  x.putImageData(burnFile,0,0);x.putImageData(burnDone,0,0,s,0,W-s,H);
  if(f>0.003&&f<0.997){x.save();x.strokeStyle='#FFB070';x.lineWidth=4;x.shadowColor='#FF7A2A';x.shadowBlur=30;x.beginPath();x.moveTo(s,0);x.lineTo(s,H);x.stroke();x.restore();}}

/* ---------- sparks: dust in the light + the flood line ---------- */
const dc=document.getElementById('dust'),dx=dc.getContext('2d');let motes=[],sparks=[];const trail=[];let wasEmber=0;
function sizeDust(){dc.width=innerWidth;dc.height=innerHeight;motes=Array.from({length:reduce?0:60},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:.8+Math.random()*2.4,v:.06+Math.random()*.2,a:.25+Math.random()*.5}));}
sizeDust();addEventListener('resize',sizeDust);

const bg={wall:document.getElementById('wall'),flood:document.getElementById('flood'),edge:document.getElementById('edge'),pool:document.getElementById('pool'),win:document.getElementById('win'),dim:document.getElementById('dim'),bulb:document.getElementById('bulb'),flame:document.getElementById('flame')};
const words=pieces.map(p=>p.querySelector('.word'));
const autoT=pieces.map(()=>0),eff=pieces.map(()=>0);let lastScroll=-1e9;addEventListener('scroll',()=>lastScroll=performance.now(),{passive:true});
const pours=pieces.map(p=>{const t=p.querySelector('.tilt');if(!t||!p.dataset.cut)return null;const d=document.createElement('i');d.className='pourpt';t.appendChild(d);return d;});
let pourT=0;const drops=[];
/* headlines assemble from shuffled letters, like type being set */
const titles=pieces.map(p=>{const h=p.querySelector('.cap h2');if(h)h.dataset.t=h.textContent;return h;});let scr=null;
function scramble(i){const h=titles[i];if(!h||reduce)return;if(scr&&scr.h!==h){scr.h.classList.remove('rv');}scr={h,t0:performance.now()};h.classList.add('rv');h.style.setProperty('--rv','-0.2');}
const bits=pieces.map(p=>p.querySelector('.bit')),labs=pieces.map(p=>p.querySelector('.stagelab'));
const shavSmall=[1,2,3,4,5,6].map(k=>{const im=new Image();im.src=`/media/shav/s${k}.png`;return im;});
let chips=[];
/* the finished piece goes home: a room photographed in Flow, the carving set into its niche */
const rooms=pieces.map(el=>{if(!el.dataset.room)return null;const d=document.createElement('div');d.className='plate room';d.style.backgroundImage=`url(${el.dataset.room})`;if(el.dataset.roompos)d.style.backgroundPosition=el.dataset.roompos;bg.wall.parentNode.insertBefore(d,bg.win);return d;});
const night=document.createElement('div');night.className='night';bg.wall.parentNode.insertBefore(night,bg.win);
const plates=pieces.map(el=>{if(!el.dataset.plate)return null;const d=document.createElement('div');d.className='plate';d.style.backgroundImage=`url(${el.dataset.plate})`;if(el.dataset.video&&!reduce){const v=document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;v.autoplay=true;v.preload='auto';v.setAttribute('aria-hidden','true');v.src=el.dataset.video;v.style.cssText='position:absolute;left:0;top:0;opacity:0;transition:opacity 1.2s';v.addEventListener('playing',()=>v.style.opacity=1);d.appendChild(v);d.vid=v;}
  bg.wall.parentNode.insertBefore(d,bg.win);const n=el.dataset.niche.split(',').map(Number);return {d,nx:n[0],ny:n[1],nh:n[2],lx:n[3],ly:n[4],iw:n[5]||1376,ih:n[6]||768,fl:+(el.dataset.fill||.9),g:null};});
function plateGeo(i){const P=plates[i],el=pieces[i],vis=el.querySelector('.vis'),cv=el.querySelector('canvas.rl');const W=innerWidth,H=innerHeight,cs=getComputedStyle(vis);
  const vx=parseFloat(cs.left),vy=parseFloat(cs.top),rh=cv.offsetHeight||H*.6;
  const cover=Math.max(W/P.iw,H/P.ih),km=W<760?.8:1,s=Math.max(cover,Math.min(rh*km/(P.fl*P.nh),cover*1.35)),k=Math.min(W<760?.8:1.1,P.fl*P.nh*s/rh);
  const ox=clamp(vx-P.nx*s,W-P.iw*s,0),oy=clamp(vy-P.ny*s,H-P.ih*s,0);
  P.d.style.backgroundSize=`${(P.iw*s).toFixed(0)}px ${(P.ih*s).toFixed(0)}px`;P.d.style.backgroundPosition=`${ox.toFixed(0)}px ${oy.toFixed(0)}px`;if(P.d.vid){const v=P.d.vid.style;v.width=(P.iw*s).toFixed(0)+'px';v.height=(P.ih*s).toFixed(0)+'px';v.left=ox.toFixed(0)+'px';v.top=oy.toFixed(0)+'px';}
  P.g={dx:ox+P.nx*s-vx,dy:oy+P.ny*s-vy,k,lx:ox+P.lx*s,ly:oy+P.ly*s,W,H};}
const instOf=i=>plates[i]?sm(.94,1,eff[i]):0;
const R3=pieces.map(()=>false);
let p=0,last=performance.now(),cur=-1,sunU=.3,rakeT=.5,tilt={x:0,y:0};
const noise=t=>Math.sin(t*1.7)*.5+Math.sin(t*3.1+1.3)*.3+Math.sin(t*7.3+.4)*.2;
const col=(i,day)=>pieces[clamp(i,0,N-1)].dataset[day?'cl':'c'];

function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;const t=now/1000;
  const raw=scrollY/innerHeight;let ib=Math.min(N-1,Math.floor(raw/SEG)),sl=raw-ib*SEG;
  const target=ib>=N-1?N-1:(sl<1?ib:ib+(sl-1)/(SEG-1));
  p=reduce?target:p+(target-p)*(1-Math.exp(-dt*6));if(Math.abs(target-p)<1e-4)p=target;
  pieces.forEach((el,i)=>{const cs=i<ib?1:i>ib?0:clamp(sl/.95,0,1);
    if(i===Math.round(p)&&Math.abs(p-i)<.04&&now-lastScroll>900&&loaded&&eff[i]<1&&!reduce&&!window.__noauto)autoT[i]=Math.min(1,Math.max(autoT[i],eff[i])+dt/8);
    if(i<ib)autoT[i]=1;
    const tg=reduce?1:Math.max(cs,autoT[i]);eff[i]+=(tg-eff[i])*(1-Math.exp(-dt*5));if(Math.abs(tg-eff[i])<1e-4)eff[i]=tg;});
  const near=clamp(Math.round(p),0,N-1);
  if(near!==cur){cur=near;scramble(near);links.forEach((a,i)=>a.classList.toggle('on',i===near));sweep0=now;root.dataset.room=cur;}
  const day=root.dataset.mode==='light',M=MODES[mode];
  const settled=Math.abs(p-cur)<.04,gact=gyro&&now-lastGyro<1500;
  const rel=R.find(o=>o.i===cur);
  {const can=rel&&rel.b3&&rel.b3.ok&&rel.b3.w&&(!pieces[cur].dataset.cut||eff[cur]>=.999)&&M.point;
   const hs=can?(touch?'Turn the carving with a finger. Drag the lamp to move the light.':'Grab the carving to turn it. Drag the lamp to move the light.'):M.hint;if(hint.textContent!==hs)hint.textContent=hs;}
  const instCur=Math.abs(p-cur)<.3?instOf(cur):0;root.classList.toggle('installed',instCur>.5||!!rooms[cur]);
  bar.classList.toggle('off',!(rel&&settled&&loaded));
  for(let k=0;k<3;k++)wood[k]+=(woodT[k]-wood[k])*(1-Math.exp(-dt*5));
  depth+=(depthT-depth)*(1-Math.exp(-dt*4));

  /* the room colour floods in with a line of light */
  const base=clamp(Math.floor(p),0,N-1),fr=clamp(p-base,0,1),fe=ease(fr);
  bg.wall.style.background=col(base,day);bg.flood.style.background=col(base+1,day);
  const yTop=innerHeight*(1-fe);
  if(fr>.001&&fr<.999){const pts=[];for(let k=0;k<=24;k++){const x=k/24*100,y=yTop+Math.sin(k*.9+t*2.2)*14*Math.sin(Math.PI*fr)+Math.sin(k*.37-t*1.3)*9*Math.sin(Math.PI*fr);pts.push(`${x.toFixed(1)}% ${y.toFixed(1)}px`);}
    bg.flood.style.clipPath=`polygon(${pts.join(',')},100% 100%,0% 100%)`;bg.flood.style.opacity=1;
    bg.edge.style.opacity=Math.sin(Math.PI*fr).toFixed(3);bg.edge.style.transform=`translate3d(0,${(yTop-60).toFixed(1)}px,0)`;
    if(false)for(let k=0;k<3;k++)sparks.push({x:Math.random()*innerWidth,y:yTop+(Math.random()-.5)*20,vx:(Math.random()-.5)*.6,vy:-(.6+Math.random()*2.2),life:1,r:.8+Math.random()*1.8});
  }else{bg.flood.style.opacity=0;bg.edge.style.opacity=0;}
  night.style.opacity=(fr>.001&&fr<.999?Math.pow(Math.sin(Math.PI*fr),.55)*.96:0).toFixed(3);bg.flood.style.display='none';bg.edge.style.display='none';

  /* where is the light? */
  const vmin=Math.min(innerWidth,innerHeight);
  const ref=rel?rel.cv.getBoundingClientRect():pieces[cur].querySelector('.vis').getBoundingClientRect();
  const cx=ref.left+ref.width/2,cy=ref.top+ref.height/2;
  const sweepK=(now-sweep0)/1600,sweeping=!reduce&&!touched&&sweepK>=0&&sweepK<1&&settled&&!(pieces[cur].dataset.cut&&eff[cur]<1);
  const vr=rel?rel.el.querySelector('.vis').getBoundingClientRect():ref;
  let az=0,el=0;
  if(M.point){
    const z=M.zf*vmin;let tx,ty;
    const cutting=rel&&pieces[cur].dataset.cut&&eff[cur]<.86;
    if(cutting&&!held){tx=cx-ref.width*.55;ty=cy-ref.height*.75;}
    else if(instCur>.3&&!held&&plates[cur]&&plates[cur].g){tx=plates[cur].g.lx;ty=Math.max(plates[cur].g.ly+ref.height*.04,innerWidth<760?120:100);}
    else if(sweeping){const a=(160-ease(sweepK)*140)*Math.PI/180;tx=cx+Math.cos(a)*ref.width*.62;ty=cy-Math.sin(a)*ref.height*.42;
      if(held&&sweepK>.7){const k2=sm(.7,1,sweepK);tx+=(ref.left+held.u*ref.width-tx)*k2;ty+=(ref.top+held.v*ref.height-ty)*k2;}}
    else if(held&&(settled||drag)){tx=vr.left+held.u*vr.width;ty=vr.top+held.v*vr.height;}
    else if(gact&&settled){tx=cx+clamp(gyro.g/35,-1,1)*ref.width*.7;ty=cy+clamp((gyro.b-45)/30,-1,1)*ref.height*.6;}
    else{const d=p-cur;let a,rad;
      if(mode==='candle'){a=(205+(reduce?0:Math.sin(t*.35)*40)-d*150)*Math.PI/180;rad=ref.height*(.42+.08*Math.sin(t*.23));}
      else{a=(128-d*150+(reduce?0:Math.sin(t/2.6)*36))*Math.PI/180;rad=ref.height*.55;}
      tx=cx+Math.cos(a)*rad;ty=cy-Math.sin(a)*rad;}
    let ember=0;if(!held&&!reduce&&fr>.03&&fr<.97){ember=Math.sin(Math.PI*fr);ty-=ember*innerHeight*.2;}
    const k=1-Math.exp(-dt*(drag?45:held?18:ember>.05?9:M.ease));L.x+=(tx-L.x)*k;L.y+=(ty-L.y)*k;
    if(ember>.02){trail.push([L.x,L.y]);if(trail.length>28)trail.shift();wasEmber=1;}else{if(trail.length)trail.splice(0,2);if(wasEmber){wasEmber=0;for(let q=0;q<22;q++){const a=Math.random()*6.283,v=.6+Math.random()*2.6;sparks.push({x:L.x,y:L.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,life:1,r:.7+Math.random()*1.5});}}}L.z+=(z-L.z)*(1-Math.exp(-dt*4));
    L.flick=mode==='candle'&&!reduce?.80+.20*(.5+.5*noise(t*6)):1;
    const jx=mode==='candle'&&!reduce?noise(t*9+2)*2.5:0,jy=mode==='candle'&&!reduce?noise(t*8+5)*1.5:0;
    bg.bulb.style.transform=`translate3d(${(L.x+jx).toFixed(1)}px,${(L.y+jy).toFixed(1)}px,0)`;
    if(mode==='candle')bg.flame.style.transform=`translate(-50%,-78%) scale(${(.9+.15*L.flick).toFixed(3)},${(.85+.25*L.flick).toFixed(3)}) rotate(${(noise(t*5)*6).toFixed(1)}deg)`;
    const pr=mode==='candle'?vmin*.5:vmin*.8;
    bg.pool.style.setProperty('--px',L.x.toFixed(0)+'px');bg.pool.style.setProperty('--py',L.y.toFixed(0)+'px');bg.pool.style.setProperty('--pr',pr.toFixed(0)+'px');
    bg.pool.style.setProperty('--pc',mode==='candle'?`rgba(255,150,70,${(.34*L.flick).toFixed(3)})`:(day?'rgba(255,246,228,.85)':'rgba(255,205,150,.40)'));
    bg.win.style.opacity=0;
  }else{
    let u;const hx=held?clamp(held.sx,0,1):null;
    if(mode==='sun'){
      if(sweeping)u=.08+ease(sweepK)*(hx!=null?hx-.08:.42);else if(hx!=null)u=clamp(hx,.02,.98);else if(gact)u=clamp(.5+gyro.g/60,.02,.98);else u=reduce?.3:(t/16)%1;
      sunU+=(u-sunU)*(Math.abs(u-sunU)>.5?1:1-Math.exp(-dt*5));u=sunU;
      az=(180-u*180)*Math.PI/180;el=(5+Math.sin(Math.PI*u)*50)*Math.PI/180;
      const warm=1-Math.sin(Math.PI*u);
      M.lcNow=mix3(hex('#FFF3E4'),hex('#FF8A4C'),Math.pow(warm,1.6));M.gainNow=M.gain*(.35+.65*Math.pow(Math.sin(Math.PI*u),.5));
      const wx=innerWidth*(.85-u*.7),wy=innerHeight*(.62-Math.sin(Math.PI*u)*.34);
      bg.win.style.transform=`translate3d(${(wx-innerWidth*.17).toFixed(0)}px,${(wy-innerHeight*.2).toFixed(0)}px,0) skewX(${((u-.5)*-50).toFixed(1)}deg) scaleY(${(.55+.45*Math.sin(Math.PI*u)).toFixed(3)})`;
      bg.win.style.opacity=(.9*Math.pow(Math.sin(Math.PI*u),.6)).toFixed(2);
      const c=M.lcNow.map(v=>Math.round(v*255)),cw=mix3(M.lcNow,[1,.74,.48],.55).map(v=>Math.round(v*255));bg.win.style.setProperty('--wc',`rgba(${cw},${day?.34:.18})`);
      bg.pool.style.setProperty('--px',(50-Math.cos(az)*30).toFixed(0)+'%');bg.pool.style.setProperty('--py','40%');bg.pool.style.setProperty('--pr',(vmin*1.1).toFixed(0)+'px');
      bg.pool.style.setProperty('--pc',`rgba(${c},${((day?.5:.24)*M.gainNow/M.gain).toFixed(3)})`);
    }else{
      if(sweeping)u=ease(sweepK)*(hx!=null?hx:.5);else if(hx!=null)u=hx;else if(gact)u=clamp(.5+gyro.g/60,0,1);else u=reduce?.15:.5-.5*Math.cos(t*.45);
      rakeT+=(u-rakeT)*(1-Math.exp(-dt*5));u=rakeT;
      az=(172-u*164)*Math.PI/180;el=7*Math.PI/180;M.gainNow=M.gain;M.lcNow=M.lc;
      bg.win.style.opacity=0;
      bg.pool.style.setProperty('--px',(50-Math.cos(az)*48).toFixed(0)+'%');bg.pool.style.setProperty('--py','50%');bg.pool.style.setProperty('--pr',(vmin*.9).toFixed(0)+'px');
      bg.pool.style.setProperty('--pc',day?'rgba(255,248,236,.6)':'rgba(255,236,210,.22)');
    }
  }
  bg.dim.style.opacity=(mode==='candle'?(day?.35:.55):mode==='rake'?(day?.25:.35):0);
  /* the drag handle rides on the light */
  const showOrb=!!rel&&settled&&loaded;
  orb.style.opacity=showOrb?1:0;
  const ox=M.point?L.x:ref.left+(held?clamp(held.sx,0,1):(mode==='sun'?sunU:rakeT))*ref.width,oy=M.point?L.y:ref.top-26;
  orb.style.transform=`translate3d(${ox.toFixed(1)}px,${oy.toFixed(1)}px,0)`;orbXY={x:ox,y:oy};
  chip.style.transform=`translate3d(${(ox+34).toFixed(1)}px,${(oy-12).toFixed(1)}px,0)`;

  /* the carving turns toward you */
  const hv=hover||{x:innerWidth/2,y:innerHeight/2};
  const tgx=reduce?0:clamp((hv.x-innerWidth*.6)/innerWidth,-.5,.5)*16,tgy=reduce?0:clamp((hv.y-innerHeight/2)/innerHeight,-.5,.5)*-12;
  tilt.x+=(tgx-tilt.x)*(1-Math.exp(-dt*4));tilt.y+=(tgy-tilt.y)*(1-Math.exp(-dt*4));

  /* the pieces */
  pieces.forEach((el,i)=>{const d=p-i,ad=Math.abs(d);const live=ad<1.15;el.classList.toggle('live',live);
    if(rooms[i])rooms[i].style.opacity=(live?1-sm(.04,.34,ad):0).toFixed(3);
    const P=plates[i];let I=0;if(P){if(!P.g||P.g.W!==innerWidth||P.g.H!==innerHeight)plateGeo(i);I=instOf(i);P.d.style.opacity=(live?I*(1-sm(.04,.3,ad)):0).toFixed(3);if(P.d.vid){const want=live&&I>.01;if(want&&P.d.vid.paused)P.d.vid.play().catch(()=>{});else if(!want&&!P.d.vid.paused)P.d.vid.pause();}}
    if(i===cur&&I>.02&&chips.length)chips=chips.filter(c=>{c.life-=.06;return c.life>0;});
    if(!live)return;
    const vis=el.querySelector('.vis'),tl=el.querySelector('.tilt'),cap=el.querySelector('.cap');
    const sc=1+d*0.22,op=1-sm(.2,.55,ad);
    vis.style.opacity=op.toFixed(3);const gx=P&&P.g?P.g.dx*I:0,gy=(P&&P.g?P.g.dy*I:0)-d*innerHeight*.1,gk=P&&P.g?1+(P.g.k-1)*I:1;
    vis.style.transform=`translate(-50%,-50%) translate3d(${gx.toFixed(1)}px,${gy.toFixed(1)}px,0) scale(${(sc*gk).toFixed(4)})`;
    const lie=el.dataset.cut?1-sm(.84,.91,eff[i]):0,tk=1-I*.8;
    if(tl)tl.style.transform=`perspective(1700px) translate3d(0,${(lie*6).toFixed(2)}vh,0) rotateY(${(tilt.x*tk*(1-lie*.6)+(R3[i]&&eff[i]>=.999?0:d*-38)).toFixed(2)}deg) rotateX(${(tilt.y*tk+d*14+lie*50).toFixed(2)}deg) scale(${(1-lie*.08).toFixed(4)})`;
    const bit=bits[i];
    if(bit){const ct=eff[i],cutv=ct/.62*2;
      if(ct>0.002&&ct<.62){const rough=cutv<1,c=rough?cutv:cutv-1,rows=rough?18:84,cr=c*rows,row=Math.floor(cr),fx=cr-row,x=row%2===0?fx:1-fx,y=(row+.5)/rows;
        bit.style.opacity=1;bit.style.left=(x*100).toFixed(2)+'%';bit.style.top=(y*100).toFixed(2)+'%';
        bit.style.transform=`translate(-50%,-100%) translate(${(Math.sin(t*90)*.6).toFixed(2)}px,0) rotateX(-90deg)`;
        if(Math.abs(ct-(bit._last||0))>1e-4&&!reduce){const r=bit.getBoundingClientRect(),tx=r.left+r.width/2,ty=r.bottom;
          const fl=el.querySelector('canvas.rl').getBoundingClientRect();for(let k=0;k<(rough?6:3);k++){const sd=Math.random()<.5?-1:1;chips.push({x:tx,y:ty,vx:sd*(2+Math.random()*6),vy:-1.5-Math.random()*3.5,g:.3,a:Math.random()*6.28,va:(Math.random()-.5)*.6,s:(rough?.16:.09)+Math.random()*.14,floor:fl.bottom-fl.height*(.02+Math.random()*.1),rest:0,im:shavSmall[(Math.random()*6)|0],life:1});}}
        bit._last=ct;
      }else bit.style.opacity=0;
      const lb=labs[i];if(lb)lb.textContent=ct<=0.002?'Blank · walnut 1¾ in':ct<.62*.5?'Roughing · ¼ in end mill':ct<.62?'Finishing · ⅛ in ball nose · 0.3 mm stepover':ct<.84?'Danish oil · poured, then wiped':ct<.94?'':(R3[i]!==undefined&&R.find(o=>o.i===i&&o.b3)&&!R.find(o=>o.i===i).rot.used?'⟲ Grab the carving and turn it':P?'In place · under the picture lamp':'');}
    cap.style.opacity=(loaded?1-sm(.1,.4,ad):0).toFixed(3);cap.style.transform=(innerWidth>760?'translateY(-50%) ':'')+`translate3d(0,${(d*-60).toFixed(1)}px,0)`;
    cap.style.pointerEvents=ad<.3?'auto':'none';
    const w=words[i];if(w){w.style.opacity=((1-sm(.15,.6,ad))*(1-I)).toFixed(3);w.style.transform=`translate(-50%,-50%) translate3d(${(d*-34-tilt.x*.6).toFixed(2)}vw,${(tilt.y*.4).toFixed(2)}vh,0)`;}
    if(el.dataset.k==='laser'){let f=ad<.6?1-eff[i]:sm(-.05,-.8,d);
      if(ad<.04&&hover){const r=bc.getBoundingClientRect();if(hover.y>r.top&&hover.y<r.bottom&&hover.x>r.left-40&&hover.x<r.right+40)f=clamp((hover.x-r.left)/r.width,0,1);}
      drawBurn(f);}
  });
  for(const f of flakes){const d=p-f.i;if(Math.abs(d)>1.15)continue;const z=f.d.z>0?1.8:.7;f.im.style.opacity=(1-instOf(f.i)).toFixed(3);
    f.im.style.transform=`translate(-50%,-50%) translate3d(${(-tilt.x*z*2+Math.sin(t*.6+f.ph)*6).toFixed(1)}px,${(tilt.y*z*2-d*z*90+Math.sin(t*.8+f.ph*1.3)*9).toFixed(1)}px,${(f.d.z*40).toFixed(0)}px) rotate(${(f.d.r+Math.sin(t*.4+f.ph)*12).toFixed(1)}deg)`;}
  for(const o of R){const d=p-o.i,ad=Math.abs(d);if(ad>.62||!o.r.w)continue;
    const r=o.cv.getBoundingClientRect(),sx=o.r.w/r.width;
    let hm=o.hmax*depth;if(o.i===0&&!loaded)hm=o.hmax*grow;
    const nk=1.818*Math.pow(Math.max(depth,.2),.75)*(o.i===0&&!loaded?Math.max(grow,.05):1);
    const ct=o.el.dataset.cut?eff[o.i]:1,cutU=ct<.62?ct/.62*2:ct<.84?2:-1,oilU=clamp((ct-.62)/.22,0,1);
    const s={cut:cutU,oil:oilU,scale:o.cv.offsetHeight*Math.min((devicePixelRatio||1)*1.4,2)/o.r.h*(cutU>=0&&cutU<2?.62:1),hmax:hm,nk,wood,spec:M.spec*(day?.8:1),amb:M.amb+(day?.14:0),lc:M.point?M.lc:M.lcNow};
    let offx,offy,soft,dark;const th=.026*r.height*depth;
    if(M.point){let lx=L.x,ly=L.y;
      if(o.i!==cur){const qx=r.left+r.width/2,qy=r.top+r.height/2,a=(128-d*150)*Math.PI/180;lx=qx+Math.cos(a)*r.height*.55;ly=qy-Math.sin(a)*r.height*.55;}
      s.point=1;s.P=[(lx-r.left)*sx,(ly-r.top)*sx,L.z*sx];s.R=L.z*sx*(mode==='candle'?2.6:1.9);s.gain=M.gain*L.flick;
      const qx=r.left+r.width/2,qy=r.top+r.height/2,f=th/Math.max(L.z-th,30);
      offx=(qx-lx)*f;offy=(qy-ly)*f;soft=6+Math.hypot(offx,offy)*.5;dark=mode==='candle'?.8:.6;
    }else{s.point=0;s.P=[Math.cos(az)*Math.cos(el),-Math.sin(az)*Math.cos(el),Math.sin(el)];s.gain=M.gainNow;
      if(mode==='sun'){s.fc=day?[.16,.17,.19]:[.07,.08,.11];s.fdir=[0,.4,1];}
      const f=th/Math.tan(el);offx=-Math.cos(az)*f;offy=Math.sin(az)*f;soft=4+Math.hypot(offx,offy)*.35;dark=.55*(M.gainNow/M.gain);}
    const m=Math.hypot(offx,offy);if(m>160){offx*=160/m;offy*=160/m;}
    if(o.wipe){s.wipe=1-eff[o.i];if(eff[o.i]>=1&&ad<.04&&hover&&!touch)s.wipe=clamp((hover.x-r.left)/r.width,0,1);}
    const key=JSON.stringify([s.cut.toFixed(4),s.oil.toFixed(3),s.P.map(v=>+v.toFixed(2)),s.gain.toFixed(3),hm.toFixed(2),s.amb,wood.map(v=>v.toFixed(3)),s.wipe!=null&&s.wipe.toFixed(3),s.lc.map(v=>v.toFixed(3))]);
    const q=o.rot,fin=ct>=.999;
    if(o.b3&&o.b3.ok&&o.b3.w){
      if(!q.drag){q.a+=q.va*dt;q.va*=Math.exp(-dt*2.4);q.idle+=dt;
        if(fin&&q.demo<0&&ad<.02&&!reduce&&loaded&&!q.used){q.demo=0;}
        if(q.demo>=0&&q.demo<1&&!q.used){q.demo=Math.min(1,q.demo+dt/2.4);q.a=Math.sin(q.demo*Math.PI*2)*.62*(1-q.demo*.3);q.idle=0;}
        if(q.idle>2.6&&Math.abs(q.va)<.4){const tg=Math.round(q.a/6.2832)*6.2832;q.a+=(tg-q.a)*(1-Math.exp(-dt*2.2));q.b*=Math.exp(-dt*2.2);if(Math.abs(q.a-tg)<.0015&&Math.abs(q.b)<.0015){q.a=0;q.b=0;}}}
      const yaw=q.a+(fin&&o.i!==cur||fin&&ad>.02?-d*1.15:0),pitch=q.b;
      R3[o.i]=fin;
      const on3=fin&&(Math.abs(Math.sin(yaw/2))>.002||Math.abs(pitch)>.002||q.drag);
      if(on3){const k3=key+yaw.toFixed(4)+pitch.toFixed(4);if(k3!==o.k3){o.k3=k3;s.yaw=yaw;s.pitch=pitch;s.scale*=ad>.02||q.drag||Math.abs(q.va)>.25||(q.demo>=0&&q.demo<1)?.5:.85;o.b3.draw(s);}o.key='';}
      else if(key!==o.key){o.key=key;o.r.draw(s);}
      if(on3!==o.on3){o.on3=on3;o.c3.style.opacity=on3?1:0;o.cv.style.opacity=on3?0:1;}
    }else if(key!==o.key){o.key=key;o.r.draw(s);}
    const q2=v=>Math.round(v/2)*2,shk=`drop-shadow(${q2(offx)}px ${q2(offy)}px ${q2(soft)}px rgba(${day?'45,28,14':'0,0,0'},${(Math.round((day?.5:.9)*clamp(dark,0,1)*20)/20).toFixed(2)}))`;
    if(shk!==o.shKey){o.shKey=shk;o.cv.style.filter=shk;if(o.c3)o.c3.style.filter=shk;}
  }

  for(const o of R)if(o.notes){const on=o.i===cur&&Math.abs(p-cur)<.02&&instOf(o.i)>.9&&Math.abs(o.rot.a)<.04&&Math.abs(o.rot.b)<.04&&!o.rot.drag&&innerWidth>=900;if(on!==o.notes.classList.contains('on'))o.notes.classList.toggle('on',on);if(on&&o.notes.offsetWidth){const sc=o.notes.getBoundingClientRect().width/o.notes.offsetWidth;if(sc>0)o.notes.style.setProperty('--inv',(1/sc).toFixed(3));}}
  /* dust in the light, sparks on the flood line */
  dx.clearRect(0,0,dc.width,dc.height);
  const lx=M.point?L.x:innerWidth*(.5-Math.cos(az)*.3),ly=M.point?L.y:innerHeight*.4,sig=M.point?(mode==='candle'?170:300):600;
  for(const m of motes){m.y-=m.v;m.x+=Math.sin((t/4)+m.r)*.12;if(m.y<-10){m.y=innerHeight+10;m.x=Math.random()*innerWidth;}
    const dd=(m.x-lx)**2+(m.y-ly)**2,lit=.06+.94*Math.exp(-dd/(2*sig*sig));const a=m.a*lit*(day?.5:1);if(a<.02)continue;
    const g=dx.createRadialGradient(m.x,m.y,0,m.x,m.y,m.r*3);g.addColorStop(0,`rgba(255,226,180,${a.toFixed(3)})`);g.addColorStop(1,'rgba(255,226,180,0)');dx.fillStyle=g;dx.fillRect(m.x-m.r*3,m.y-m.r*3,m.r*6,m.r*6);}
  dx.globalCompositeOperation='lighter';
  for(let q=0;q<trail.length;q++){const a=(q+1)/trail.length,x=trail[q][0],y=trail[q][1],rr=3+11*a;const g=dx.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,`rgba(255,222,165,${(.55*a).toFixed(3)})`);g.addColorStop(1,'rgba(255,170,90,0)');dx.fillStyle=g;dx.fillRect(x-rr,y-rr,rr*2,rr*2);}
  for(let k=sparks.length-1;k>=0;k--){const s=sparks[k];s.x+=s.vx;s.y+=s.vy;s.vy*=.985;s.life-=dt*.7;if(s.life<=0){sparks.splice(k,1);continue;}
    dx.fillStyle=`rgba(255,${(170+60*s.life)|0},110,${(s.life*.9).toFixed(3)})`;dx.beginPath();dx.arc(s.x,s.y,s.r*s.life+.3,0,6.283);dx.fill();}
  dx.globalCompositeOperation='source-over';if(sparks.length>400)sparks.splice(0,sparks.length-400);
  for(let k=chips.length-1;k>=0;k--){const c=chips[k];if(!c.rest){c.vy+=c.g;c.x+=c.vx;c.y+=c.vy;c.a+=c.va;if(c.floor&&c.y>c.floor&&c.vy>0){c.rest=1;c.y=c.floor;}}c.life-=dt*(c.rest?.07:.25)+(Math.abs(p-cur)>.05?.05:0);if(c.life<=0||c.y>innerHeight+40){chips.splice(k,1);continue;}
    const im=c.im;if(!im.naturalWidth)continue;const w=im.naturalWidth*c.s*.12*(innerWidth<760?.7:1),h=im.naturalHeight*c.s*.12*(innerWidth<760?.7:1);
    dx.save();dx.globalAlpha=Math.min(1,c.life*2);dx.translate(c.x,c.y);dx.rotate(c.a);dx.drawImage(im,-w/2,-h/2,w,h);dx.restore();}
  if(chips.length>700)chips.splice(0,chips.length-700);
  if(scr){const e=(now-scr.t0-250)/1300;scr.h.style.setProperty('--rv',Math.min(1.3,Math.max(-.2,e*1.5-.2)).toFixed(3));if(e>1){scr.h.classList.remove('rv');scr=null;}}
  /* Danish oil poured from above: a glossy stream that lands where the oil front is */
  {const pi=cur,pe=pours[pi],ct=eff[pi];let on=false;
   if(pe&&ct>.62&&ct<.84&&Math.abs(p-pi)<.06){const u=(ct-.62)/.22,ux=clamp(u*1.25-.12,.05,.95),uy=.5+.34*Math.sin(u*Math.PI*4.5);
     pe.style.left=(ux*100).toFixed(2)+'%';pe.style.top=(uy*100).toFixed(2)+'%';const r=pe.getBoundingClientRect();
     const ix=r.left,iy=r.top;on=true;pourT=Math.min(1,pourT+dt*4);
     const fall=Math.min(1,(ct-.62)/.015),top=-30,len=(iy-top)*fall,sx=ix-14,w0=(innerWidth<760?11:17);
     const seg=28,pts=[];for(let k=0;k<=seg;k++){const f=k/seg,y=top+len*f,wob=Math.sin(t*7+f*9)*1.6*f+Math.sin(t*13+f*21)*.7;pts.push([sx+(ix-sx)*f*f+wob,y,w0*(1-.62*Math.sqrt(f))*(1+.06*Math.sin(t*11+f*30))]);}
     const layer=(cw,col,dxo)=>{dx.fillStyle=col;dx.beginPath();for(let k=0;k<=seg;k++){const q=pts[k];dx.lineTo(q[0]+q[2]*(dxo-cw/2),q[1]);}for(let k=seg;k>=0;k--){const q=pts[k];dx.lineTo(q[0]+q[2]*(dxo+cw/2),q[1]);}dx.closePath();dx.fill();};
     dx.save();dx.globalAlpha=pourT;
     dx.shadowColor='rgba(110,52,8,.45)';dx.shadowBlur=14;layer(1,'rgba(118,58,12,.82)',0);dx.shadowBlur=0;
     layer(.78,'rgba(176,98,24,.85)',.02);layer(.5,'rgba(226,150,52,.8)',-.06);layer(.16,'rgba(255,240,205,.95)',-.24);layer(.07,'rgba(255,226,170,.7)',.3);
     if(fall>=1){const pw=w0*2.6,ph=pw*.36;dx.fillStyle='rgba(150,78,16,.75)';dx.beginPath();dx.ellipse(ix,iy,pw,ph,0,0,6.283);dx.fill();dx.fillStyle='rgba(255,224,160,.55)';dx.beginPath();dx.ellipse(ix-pw*.25,iy-ph*.3,pw*.45,ph*.28,0,0,6.283);dx.fill();
       const g=dx.createRadialGradient(ix,iy,0,ix,iy,40);g.addColorStop(0,'rgba(255,210,130,.55)');g.addColorStop(1,'rgba(255,180,90,0)');dx.fillStyle=g;dx.fillRect(ix-40,iy-40,80,80);
       dx.strokeStyle='rgba(255,226,170,.5)';dx.lineWidth=1.2;for(let k=0;k<2;k++){const rr=((t*1.6+k*.5)%1);dx.globalAlpha=pourT*(1-rr)*.8;dx.beginPath();dx.ellipse(ix,iy,6+rr*26,(6+rr*26)*.38,0,0,6.283);dx.stroke();}
       if(!reduce&&Math.random()<.5)drops.push({x:ix,y:iy,vx:(Math.random()-.5)*3.2,vy:-1.2-Math.random()*2.4,l:1,r:1+Math.random()*1.8});}
     dx.restore();}
   if(!on)pourT=Math.max(0,pourT-dt*3);
   for(let k=drops.length-1;k>=0;k--){const d=drops[k];d.vy+=.25;d.x+=d.vx;d.y+=d.vy;d.l-=dt*2.2;if(d.l<=0){drops.splice(k,1);continue;}
     dx.fillStyle=`rgba(232,160,60,${(d.l*.9).toFixed(3)})`;dx.beginPath();dx.arc(d.x,d.y,d.r,0,6.283);dx.fill();}
   if(drops.length>120)drops.splice(0,drops.length-120);}
}
requestAnimationFrame(frame);
window.__ex={turn:(i,a,b,va)=>{const o=R.find(o=>o.i===i);o.rot.a=a;o.rot.b=b||0;o.rot.va=va||0;o.rot.used=true;o.rot.idle=va?0:-1e9;},state:()=>({p:+p.toFixed(3),cur,loaded,mode,held,L:{x:L.x|0,y:L.y|0}}),go:i=>scrollTo({top:i*innerHeight,behavior:'instant'}),peek:v=>{scrollTo({top:v*innerHeight,behavior:'instant'});p=v;},
  mode:setMode,ptr:(x,y)=>{hover={x,y};setHeld(x,y);},nosweep:()=>{sweep0=-1e9;},wood:w=>bar.querySelector(`[data-w=${w}]`).click(),depth:v=>bar.querySelector(`[data-d="${v}"]`).click()};
})();
