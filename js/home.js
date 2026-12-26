/* Larklock home: the first wall of the gallery, the relief cut from the blank on arrival, then lit by a lamp you can move. */
(()=>{
const $=s=>document.querySelector(s),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const hex=h=>[0,2,4].map(i=>parseInt(h.substr(i+1,2),16)/255);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,touch=matchMedia('(hover: none)').matches;
const noise=t=>Math.sin(t*1.7)*.5+Math.sin(t*3.1+1.3)*.3+Math.sin(t*7.3+.4)*.2;

/* the gallery wall: 2880×1360, the hanging point in the middle, the height of the piece, where the light waits (under the brass lamp) */
const P={iw:2880,ih:1360,nx:1440,ny:680,nh:800,lx:1300,ly:60,fl:1};
const hero=$('#hero'),room=$('#room'),glow=$('#glow'),c3=$('#r3'),cv=$('#rl'),orb=$('#orb'),meter=$('#meter'),mt=$('#mt'),mb=$('#mb'),hdr=$('#hdr'),lamp=document.querySelector('.lamp');
let G=null;
function geo(){const W=hero.clientWidth,H=hero.clientHeight,mob=W<900;
  const cover=Math.max(W/P.iw,H/P.ih),want=(mob?.36:.56)*H/(P.fl*P.nh),s=mob?want:clamp(want,cover,cover*1.5);
  const ax=mob?.5:.66,ay=mob?.335:.49;
  const ox=clamp(W*ax-P.nx*s,W-P.iw*s,0),oy=mob?H*ay-P.ny*s:clamp(H*ay-P.ny*s,H-P.ih*s,0);
  room.style.width=P.iw*s+'px';room.style.height=P.ih*s+'px';room.style.transform=`translate(${ox}px,${oy}px)`;
  const cx=ox+P.nx*s,cy=oy+P.ny*s,rh=P.fl*P.nh*s;
  cv.style.left=cx+'px';cv.style.top=cy+'px';cv.style.height=rh+'px';c3.style.left=cx+'px';c3.style.top=cy+'px';c3.style.height=rh*1.3+'px';
  meter.style.left=cx+'px';meter.style.top=(cy+rh*.5+18)+'px';
  G={W,H,cx,cy,rh,fx:ox+P.lx*s,fy:oy+P.ly*s,s};}
addEventListener('resize',geo);geo();

/* the light goes where you point and stays there; press the carving and drag to turn it */
const A=LKTurn.Lamp,L={x:G.cx+A.D[0]*G.rh*.78,y:G.cy+A.D[1]*G.rh*.78,z:0,u:null,v:null},T=LKTurn.Turn(reduce);let on=false,mine=false;
const put=(x,y)=>{L.u=(x-G.cx)/G.rh;L.v=(y-G.cy)/G.rh;mine=true;},loc=e=>{const r=hero.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top];};
hero.addEventListener('pointermove',e=>{if(T.drag)return T.move(e.clientX,e.clientY);if(A.on&&e.pointerType==='mouse'&&!e.target.closest('.lkc'))put(...loc(e));});
hero.addEventListener('pointerdown',e=>{if(e.target.closest('a,button,.lkc'))return;if(e.target===cv&&on){T.down(e.clientX,e.clientY,cv.offsetWidth);cv.setPointerCapture(e.pointerId);hero.classList.add('grab');}else if(A.on&&e.pointerType==='mouse')put(...loc(e));});
const rel=()=>{T.up();hero.classList.remove('grab');};addEventListener('pointerup',rel);addEventListener('pointercancel',rel);
const ctl=LKTurn.Controls({turn:T,get:()=>[(L.x-G.cx)/G.rh/.8,(L.y-G.cy)/G.rh/.8],set:(x,y)=>{L.u=x*.8;L.v=y*.8;mine=true;}});$('#hint').append(ctl);

/* page lamp */
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;lamp.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;lamp.classList.toggle('on',scrollY>innerHeight*.6);},{passive:true});
addEventListener('scroll',()=>{hdr.classList.toggle('solid',scrollY>40);if(scrollY<innerHeight*.6)lamp.classList.remove('on');},{passive:true});

/* reveal */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{rootMargin:'0px 0px -8% 0px'});
document.querySelectorAll('.rv').forEach(el=>io.observe(el));

/* relief */
const R=Relight(cv,'/media/d9_nm.webp'),B=Relief3D(c3,'/media/d9_nm.webp',{pad:.15,label:'R · 09 · HOLY FAMILY · WALNUT'}),wood=hex('#6E4B36'),lc=hex('#FFE3BE');
let t0=0,key='',vis=true,b3=false,was3=false,prev=0;
new IntersectionObserver(es=>{vis=es[0].isIntersecting;}).observe(hero);
R.ready.then(()=>{t0=performance.now()+(window.__hold?1e9:reduce||window.__door==='done'?-1e6:500);B.ready.then(()=>{b3=B.ok&&B.w;});});
const CUT=4.6;
function frame(now){requestAnimationFrame(frame);if(!vis||!R.w||!t0)return;const t=now/1000;
  const ct=clamp((now-t0)/1000/CUT,0,1),cutU=ct<.62?ct/.62*2:ct<.84?2:-1,oilU=clamp((ct-.62)/.22,0,1);
  /* meter text */
  if(ct<.62)mt.textContent='Cutting · ⅛ in ball nose · '+Math.round(ct/.62*100)+'%';
  else if(ct<.84)mt.textContent='Oiling · walnut';
  else{mt.textContent='R · 09 · Holy Family · 9 × 12 in';meter.classList.add('done');}
  mb.style.transform=`scaleX(${clamp(ct/.84,0,1).toFixed(3)})`;
  /* light */
  const dt=Math.min(.05,(now-(prev||now))/1000),done=ct>=.84;prev=now;if(done&&b3&&!on){on=true;$('#hint').classList.add('on');}
  T.step(dt);A.step(dt,reduce);if(!A.on)mine=false;const wait=!mine||!done,tx=G.cx+(wait?A.at(T.a)*.78:L.u)*G.rh,ty=G.cy+(wait?A.D[1]*.78:L.v)*G.rh;
  const k=reduce?1:1-Math.exp(-dt*(wait?7:18));L.x+=(tx-L.x)*k;L.y+=(ty-L.y)*k;if(on)ctl.draw();
  orb.classList.toggle('on',done);orb.style.transform=`translate(${L.x.toFixed(1)}px,${L.y.toFixed(1)}px)`;
  {const s=G.s,ox=G.cx-P.nx*s,oy=G.cy-P.ny*s;glow.style.background=`radial-gradient(${(G.rh*1.25).toFixed(0)}px at ${(L.x-ox).toFixed(0)}px ${(L.y-oy).toFixed(0)}px,rgba(255,232,196,.95),rgba(255,214,160,.35) 45%,rgba(20,10,5,.55) 100%)`;}
  L.z=G.rh*A.mix(.5,.6);
  const r={left:G.cx-cv.offsetWidth/2,top:G.cy-G.rh/2,width:cv.offsetWidth,height:G.rh},sx=R.w/r.width;
  const s={cut:cutU,oil:oilU,scale:G.rh*Math.min((devicePixelRatio||1)*1.4,2)/R.h*(cutU>=0&&cutU<2?.62:1),hmax:54,nk:1.818,wood,spec:A.mix(.22,.28),amb:A.mix(.15,.13),lc,
    point:1,P:[(L.x-r.left)*sx,(L.y-r.top)*sx,L.z*sx],R:L.z*sx*A.mix(3.6,2.1),gain:A.mix(1.6,1.45)};
  const t3=on&&(T.busy()||Math.abs(Math.sin(T.a/2))>.002||Math.abs(T.b)>.002);
  const kk=[T.a.toFixed(4),T.b.toFixed(4),cutU.toFixed(4),oilU.toFixed(3),s.P.map(v=>v.toFixed(1)).join(),B.ver,s.gain.toFixed(3),A.k.toFixed(3),s.scale.toFixed(2)].join('|');
  if(kk!==key){key=kk;if(t3){s.yaw=T.a;s.pitch=T.b;s.scale=G.rh*Math.min((devicePixelRatio||1)*1.2,2)/R.h;B.draw(s);}else R.draw(s);
    const th=.026*G.rh,f=th/Math.max(L.z-th,30);let dx=(G.cx-L.x)*f,dy=(G.cy-L.y)*f;const m=Math.hypot(dx,dy);if(m>60){dx*=60/m;dy*=60/m;}
    cv.style.filter=`drop-shadow(${dx.toFixed(1)}px ${dy.toFixed(1)}px ${(6+m*.5).toFixed(1)}px rgba(0,0,0,.6))`;c3.style.filter=cv.style.filter;}
  if(t3!==was3){was3=t3;c3.style.opacity=t3?1:0;cv.style.opacity=t3?0:1;}
}
requestAnimationFrame(frame);
window.__home={state:()=>({ready:!!R.w,t0,G})};
})();
