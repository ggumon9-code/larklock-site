/* The gallery: one wall, every relief. Walk along it with the wheel, the arrows or a swipe; the lamp over the piece you reach comes on. */
(()=>{
const $=s=>document.querySelector(s),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(hover:none)').matches;
const view=$('#view'),stage=$('#stage'),track=$('#track'),wall=$('.wall'),floor=$('.floor'),bays=[...document.querySelectorAll('.bay')],N=bays.length,WOOD=[110,75,54].map(v=>v/255*1.1);
const FILE={A3:'/media/a3_nm.webp',OK:'/media/light/OK3.webp'},HM={A3:86,OK:41,WA:57,WB:57},T=LKTurn.Turn(reduce);
let W,H,U,B,cx,cy,mob,p=0,to=0,z=0,zt=0,prev=0,mine=false,A=LKTurn.Lamp,L={x:A.D[0],y:A.D[1],tx:A.D[0],ty:A.D[1]},intro=!reduce&&!location.hash&&!sessionStorage.getItem('lk_gal'),t0=performance.now();
const P=bays.map((el,i)=>({el,i,c:el.dataset.c,on:el.querySelector('.on'),fl:el.querySelector('.fl'),lab:el.querySelector('.lab'),lit:0,key:'',R:null,cv:null,s:1}));
{const k=P.findIndex(q=>'#'+q.c===location.hash);if(k>=0)p=to=k;}
if(intro)p=Math.min(3.2,N-1);else $('#in').remove();
function load(q){if(q.R)return;const cv=q.cv=document.createElement('canvas');cv.setAttribute('role','img');cv.setAttribute('aria-label',q.el.getAttribute('aria-label')+', carved relief you can light and turn');q.el.querySelector('.hang').append(cv);
  q.R=Relief3D(cv,FILE[q.c]||`/media/light/${q.c}.webp`,{pad:.12,label:'CARVED RELIEF'});q.R.ready.then(()=>{if(q.R.w){fit(q);cv.style.opacity=1;}});}
function fit(q){if(!q.R||!q.R.w)return;const r=q.R,s=q.s=Math.min((W-28)/r.w,U*1.26/r.w,U*(q.c==='OK'?.78:1)/r.h);q.cv.style.width=r.w*1.24*s+'px';q.cv.style.height=r.h*1.24*s+'px';q.key='';}
function geo(){W=innerWidth;H=innerHeight;mob=W<=760;U=Math.min((H*(mob?.84:.9)-44)/1.87,mob?W*.98:W*.5);B=U*2.2;cx=W/2;const free=H-44-1.92*U-H*(mob?.16:.1);cy=44+.7*U+Math.max(0,free)*.4;
  const M=3;wall.style.cssText=`left:${-(M+.5)*B}px;width:${(N+2*M)*B}px;top:${cy-1.6*U}px;height:${2.8*U}px;background-size:${B}px 100%`;floor.style.cssText=`left:${-(M+.5)*B}px;width:${(N+2*M)*B}px;top:${cy+1.2*U}px;height:${Math.max(U,H-cy-1.2*U+4)}px;background-size:${B}px 100%`;
  P.forEach(q=>{q.el.style.left=q.i*B+'px';q.on.style.cssText+=`;left:${-B}px;width:${2*B}px;top:${cy-1.6*U}px;height:${2.8*U}px`;q.fl.style.cssText+=`;left:${-B}px;width:${2*B}px;top:${floor.style.top};height:${floor.style.height}`;q.el.querySelector('.hang').style.cssText=`position:absolute;top:${cy}px`;q.lab.style.top=cy+U*.5+Math.min(30,U*.065)+'px';fit(q);});}
addEventListener('resize',geo);geo();
/* walking */
const cnt=$('#cnt');cnt.innerHTML=P.map(q=>`<button type="button" aria-label="${q.el.getAttribute('aria-label')}"></button>`).join('');const dots=[...cnt.children];dots.forEach((b,i)=>b.onclick=()=>go(i));
function go(i){i=clamp(i,0,N-1);if(intro)end();if(i!==to){T.view(0);mine=false;zt=0;}to=i;mark();}
function mark(){dots.forEach((b,i)=>b.setAttribute('aria-current',i===to));$('#prev').disabled=!to;$('#nx').disabled=to===N-1;$('#tip').textContent=`${to+1} of ${N}`;[to,to+1,to-1].forEach(i=>P[i]&&load(P[i]));}
function end(){intro=false;try{sessionStorage.setItem('lk_gal','1');}catch(e){}const n=$('#in');if(n){n.classList.add('off');setTimeout(()=>n.remove(),1500);}}
$('#prev').onclick=()=>go(to-1);$('#nx').onclick=()=>go(to+1);
let wa=0,wt=0;addEventListener('wheel',e=>{e.preventDefault();const n=performance.now();if(n-wt<620)return;if(n-wt>900)wa*=.5;wa+=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;if(Math.abs(wa)>50){go(to+Math.sign(wa));wa=0;wt=n;}},{passive:false});
addEventListener('keydown',e=>{if(e.defaultPrevented)return;if(e.key==='ArrowRight'||e.key==='PageDown')go(to+1);else if(e.key==='ArrowLeft'||e.key==='PageUp')go(to-1);else if(e.key==='Home')go(0);else if(e.key==='End')go(N-1);else if(e.key==='Escape')zt=0;});
P.forEach(q=>q.lab.addEventListener('focusin',()=>{view.scrollLeft=0;go(q.i);}));view.addEventListener('scroll',()=>{view.scrollLeft=view.scrollTop=0;});
/* the hand: on the piece it turns, on the wall it walks */
let dn=null;const cur=()=>P[to],over=e=>{const c=cur().cv;if(!c||!cur().R.w)return false;const r=c.getBoundingClientRect(),m=.11;return e.clientX>r.left+r.width*m&&e.clientX<r.right-r.width*m&&e.clientY>r.top+r.height*m&&e.clientY<r.bottom-r.height*m;};
const aim=e=>{const c=cur().cv;if(!c)return;const r=c.getBoundingClientRect(),m=Math.max(r.width,r.height)/1.24*.75;L.tx=clamp((e.clientX-r.left-r.width/2)/m,-2,2);L.ty=clamp((e.clientY-r.top-r.height/2)/m,-1.6,1.6);mine=true;};
view.addEventListener('pointerdown',e=>{if(e.target.closest('a,button')||intro)return;dn={x:e.clientX,y:e.clientY,p,turn:over(e),mv:0,t:performance.now()};if(dn.turn)T.down(e.clientX,e.clientY,cur().cv.getBoundingClientRect().width/1.24);view.setPointerCapture(e.pointerId);view.classList.add('grab');});
view.addEventListener('pointermove',e=>{if(!dn){if(A.on&&e.pointerType==='mouse'&&Math.abs(p-to)<.3)aim(e);return;}dn.mv=Math.max(dn.mv,Math.hypot(e.clientX-dn.x,e.clientY-dn.y));if(dn.turn)T.move(e.clientX,e.clientY);else if(zt<.5)p=clamp(dn.p-(e.clientX-dn.x)/B,-.3,N-.7);});
const up=e=>{if(!dn)return;const d=dn;dn=null;view.classList.remove('grab');T.up();if(d.turn){if(d.mv<6&&performance.now()-d.t<400)zt=zt?0:1;}else if(d.mv<6){const i=Math.round(p+(e.clientX-cx)/B);if(zt)zt=0;else if(i!==to)go(i);}else{const v=e.clientX-d.x;go(Math.abs(v)>Math.min(60,B*.12)?d.p-v/B>d.p?Math.ceil(d.p-v/B-.02):Math.floor(d.p-v/B+.02):to);}};
view.addEventListener('pointerup',up);view.addEventListener('pointercancel',up);
{const how=$('.how'),f=()=>how.textContent=(A.on?'Point to light a piece. ':'')+'Drag a piece to turn it.'+(mob?' Open it to zoom in.':' Click it to step closer.')+(A.on?'':' Switch the light on to hold the lamp.');f();A.f.push(f);}
const hold=(x,y)=>{L.tx=x;L.ty=y;mine=true;},bar=LKTurn.Controls({turn:T,get:()=>[L.x/1.05,L.y/1.05],set:(x,y)=>hold(x*1.05,y*1.05)});$('#ctl').append(bar);
window.__gal={all:0,P,go,state:()=>({p,to,z,intro})};
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-(prev||now))/1000);prev=now;
  if(intro){const t=(now-t0)/1000,ok=P[0].R&&P[0].R.w;if(t>.9)$('#in').classList.add('go');const u=clamp((t-1.1)/3.4,0,1),e=u*u*(3-2*u);p=Math.min(3.2,N-1)*(1-e);if(t>2.9)$('#in').classList.add('off');if(u>=1&&(ok||t>9))end();}
  else if(!dn||dn.turn){p+=(to-p)*(reduce?1:1-Math.exp(-dt*4.2));if(Math.abs(p-to)<.0005)p=to;}
  z+=(zt-z)*(reduce?1:1-Math.exp(-dt*5));if(Math.abs(z-zt)<.001)z=zt;
  const Z=1+z*(mob?.0:Math.min(.9,H*.86/U-1)),my=cy+(H*.47-cy)*(mob?0:z);stage.style.transform=`translate(${cx*(1-Z)}px,${my-cy*Z}px) scale(${Z})`;track.style.transform=`translate3d(${(cx-p*B).toFixed(2)}px,0,0)`;
  T.step(dt);A.step(dt,reduce);if(!A.on||!mine){L.tx=A.at(T.a);L.ty=A.D[1];if(!A.on)mine=false;}
  const k=reduce?1:1-Math.exp(-dt*(mine?18:7));L.x+=(L.tx-L.x)*k;L.y+=(L.ty-L.y)*k;bar.draw();
  for(const q of P){const d=__gal.all?0:Math.abs(p-q.i),lt=clamp(1.25-d*1.9,0,1),l=q.lit=lt*lt*(3-2*lt),near=d<(W/B)*.5+.6;
    q.el.style.visibility=near?'':'hidden';if(!near)continue;const o=l.toFixed(3);if(q.o!==o){q.o=o;q.on.style.opacity=q.fl.style.opacity=o;}
    const lo=((l>.5?(l-.5)*2:0)*(1-z*(mob?0:1))*(intro?0:1)).toFixed(3);if(q.lo!==lo){q.lo=lo;q.lab.style.opacity=lo;q.lab.style.pointerEvents=lo>.5?'auto':'none';}
    const R=q.R;if(!R){if(d<1.7&&!intro)load(q);continue;}if(!R.w)continue;
    const me=q.i===to,a=me?T.a:0,b=me?T.b:0,x=me?L.x:A.D[0],y=me?L.y:A.D[1],w=R.w,h=R.h,m=Math.max(w,h),K=[x.toFixed(3),y.toFixed(3),a.toFixed(3),b.toFixed(3),l.toFixed(2),z.toFixed(2),A.k.toFixed(3),R.ver].join();if(K===q.key)continue;q.key=K;
    q.cv.style.filter=`drop-shadow(${(-x*U*.05*l).toFixed(0)}px ${(U*.02-y*U*.03*l).toFixed(0)}px ${(U*.03).toFixed(0)}px rgba(3,8,6,.62))`;
    R.draw({scale:q.s*(1+.7*z)*Math.min((devicePixelRatio||1)*1.1,2),hmax:HM[q.c]||76,nk:A.mix(1.5,1.15),wood:WOOD,spec:A.mix(.40,.42),amb:.12+.03*l,point:1,P:[w/2+x*m*.75,h/2+y*m*.75,m*A.mix(.36,.45)],R:m*A.mix(2.1,1.15),gain:.32+A.mix(1.7,1.12)*l,lc:[1,.9,.76],fc:[.05+.05*l,.06+.04*l,.055+.065*l].map(v=>v*A.mix(1.1,1)),fdir:[A.mix(.7,.3),A.mix(-.25,.4),1],yaw:a,pitch:b});}}
mark();if(intro)[0,1,2,3].forEach(i=>P[i]&&load(P[i]));requestAnimationFrame(frame);
setTimeout(()=>{let i=0;const f=()=>{while(i<N&&P[i].R)i++;if(i<N){load(P[i]);P[i].R.ready.then(()=>setTimeout(f,400));}};f();},6000);

})();
