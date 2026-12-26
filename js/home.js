/* Larklock home: the chapel niche from room I, the relief cut from the blank on arrival, then lit by the candle you can take. */
(()=>{
const $=s=>document.querySelector(s),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const hex=h=>[0,2,4].map(i=>parseInt(h.substr(i+1,2),16)/255);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,touch=matchMedia('(hover: none)').matches;
const noise=t=>Math.sin(t*1.7)*.5+Math.sin(t*3.1+1.3)*.3+Math.sin(t*7.3+.4)*.2;

/* plate: 1280×720, niche centre, niche height, candle flame */
const P={iw:1280,ih:720,nx:833,ny:292,nh:390,lx:1043,ly:338,fl:.62};
const hero=$('#hero'),room=$('#room'),vid=room.querySelector('video'),cv=$('#rl'),orb=$('#orb'),meter=$('#meter'),mt=$('#mt'),mb=$('#mb'),hdr=$('#hdr'),lamp=document.querySelector('.lamp');
let G=null;
function geo(){const W=hero.clientWidth,H=hero.clientHeight,mob=W<900;
  const cover=Math.max(W/P.iw,H/P.ih),want=(mob?.36:.56)*H/(P.fl*P.nh),s=mob?cover*1.25:clamp(want,cover,cover*1.5);
  const ax=mob?.5:.66,ay=mob?.25:.47;
  const ox=clamp(W*ax-P.nx*s,W-P.iw*s,0),oy=clamp(H*ay-P.ny*s,H-P.ih*s,0);
  room.style.width=P.iw*s+'px';room.style.height=P.ih*s+'px';room.style.transform=`translate(${ox}px,${oy}px)`;
  const cx=ox+P.nx*s,cy=oy+P.ny*s,rh=P.fl*P.nh*s;
  cv.style.left=cx+'px';cv.style.top=cy+'px';cv.style.height=rh+'px';
  meter.style.left=cx+'px';meter.style.top=(cy+rh*.5+18)+'px';
  G={W,H,cx,cy,rh,fx:ox+P.lx*s,fy:oy+P.ly*s,s};}
addEventListener('resize',geo);geo();

/* light: rests on the candle flame, follows the pointer, goes home after a pause */
const L={x:G.fx,y:G.fy,tx:G.fx,ty:G.fy,z:0,flick:1,held:false,last:-1e9};
const setT=(x,y)=>{const r=hero.getBoundingClientRect();L.tx=x-r.left;L.ty=y-r.top;L.last=performance.now();};
hero.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||L.held)setT(e.clientX,e.clientY);});
hero.addEventListener('pointerdown',e=>{if(e.target.closest('a,button'))return;L.held=true;setT(e.clientX,e.clientY);});
addEventListener('pointerup',()=>{L.held=false;});
hero.addEventListener('pointerleave',()=>{L.last=-1e9;});

/* page lamp */
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;lamp.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;lamp.classList.toggle('on',scrollY>innerHeight*.6);},{passive:true});
addEventListener('scroll',()=>{hdr.classList.toggle('solid',scrollY>40);if(scrollY<innerHeight*.6)lamp.classList.remove('on');},{passive:true});

/* reveal */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{rootMargin:'0px 0px -8% 0px'});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));

/* relief */
const R=Relight(cv,'/media/d9_nm.webp'),wood=hex('#6E4B36'),lc=hex('#FFE3BE');
let t0=0,key='',vis=true;
new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis)vid.play().catch(()=>{});else vid.pause();}).observe(hero);
R.ready.then(()=>{t0=performance.now()+(window.__hold?1e9:reduce||window.__door==='done'?-1e6:500);vid.play().catch(()=>{});});
vid.addEventListener('playing',()=>{vid.style.opacity=1;});vid.style.opacity=0;vid.style.transition='opacity .6s';
const CUT=4.6;
function frame(now){requestAnimationFrame(frame);if(!vis||!R.w||!t0)return;const t=now/1000;
  const ct=clamp((now-t0)/1000/CUT,0,1),cutU=ct<.62?ct/.62*2:ct<.84?2:-1,oilU=clamp((ct-.62)/.22,0,1);
  /* meter text */
  if(ct<.62)mt.textContent='Cutting · ⅛ in ball nose · '+Math.round(ct/.62*100)+'%';
  else if(ct<.84)mt.textContent='Oiling · walnut';
  else{mt.textContent='R · 09 · Holy Family · 9 × 12 in';meter.classList.add('done');}
  mb.style.transform=`scaleX(${clamp(ct/.84,0,1).toFixed(3)})`;
  /* light */
  const home=now-L.last>2600&&!L.held,done=ct>=.84;
  if(home||!done){L.tx=G.fx;L.ty=G.fy-G.rh*.04;}
  const k=1-Math.exp(-(1/60)*(home?3.2:12));L.x+=(L.tx-L.x)*k;L.y+=(L.ty-L.y)*k;
  const atFlame=Math.hypot(L.x-G.fx,L.y-G.fy)<G.rh*.12;
  L.flick=atFlame&&!reduce?.9+.1*(.5+.5*noise(t*6)):1;
  orb.classList.toggle('on',done&&!atFlame);orb.style.transform=`translate(${L.x.toFixed(1)}px,${L.y.toFixed(1)}px)`;
  L.z=G.rh*(atFlame?.62:.72);
  const r={left:G.cx-cv.offsetWidth/2,top:G.cy-G.rh/2,width:cv.offsetWidth,height:G.rh},sx=R.w/r.width;
  const s={cut:cutU,oil:oilU,scale:G.rh*Math.min((devicePixelRatio||1)*1.4,2)/R.h*(cutU>=0&&cutU<2?.62:1),hmax:54,nk:1.818,wood,spec:.28,amb:.13,lc,
    point:1,P:[(L.x-r.left)*sx,(L.y-r.top)*sx,L.z*sx],R:L.z*sx*2.1,gain:1.35*L.flick};
  const kk=[cutU.toFixed(4),oilU.toFixed(3),s.P.map(v=>v.toFixed(1)).join(),s.gain.toFixed(3),s.scale.toFixed(2)].join('|');
  if(kk!==key){key=kk;R.draw(s);
    const th=.026*G.rh,f=th/Math.max(L.z-th,30);let dx=(G.cx-L.x)*f,dy=(G.cy-L.y)*f;const m=Math.hypot(dx,dy);if(m>60){dx*=60/m;dy*=60/m;}
    cv.style.filter=`drop-shadow(${dx.toFixed(1)}px ${dy.toFixed(1)}px ${(6+m*.5).toFixed(1)}px rgba(0,0,0,.6))`;}
}
requestAnimationFrame(frame);
window.__home={state:()=>({ready:!!R.w,t0,G})};
})();
