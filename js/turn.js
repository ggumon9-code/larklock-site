/* One way to handle every carving on this site.
   Light off (how you arrive): the gallery's own lamp, still, from above and a little to the left. Light on: it falls where you point, and stays there. Turning: press the piece and drag; the light does not move.
   The small ball shows where the lamp is and moves it too, which is how a thumb does it on a phone. */
(()=>{
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2;
const st=document.createElement('style');st.textContent=`
.lkc{display:inline-flex;align-items:center;gap:14px;padding:7px 14px 7px 8px;border-radius:99px;background:rgba(18,11,7,.62);border:1px solid rgba(255,226,180,.26);backdrop-filter:blur(8px);color:#F6EBD9;font:600 15px/1.2 Manrope,system-ui,sans-serif;letter-spacing:0;text-transform:none;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none}
.lkc .dm{position:relative;width:62px;height:62px;flex:none;border:0;padding:0;margin:0;background:none;border-radius:50%;cursor:move;touch-action:none}
.lkc .dm canvas{display:block;width:62px;height:62px;border-radius:50%}
.lkc .sw:focus-visible,.lkc .dm:focus-visible,.lkc .vw button:focus-visible{outline:3px solid #E9C27A;outline-offset:2px}
.lkc .sw{display:flex;align-items:center;gap:10px;border:0;background:none;color:inherit;font:inherit;min-height:48px;padding:0 4px 0 12px;cursor:pointer;letter-spacing:0;text-transform:none}
.lkc .sw i{position:relative;display:block;width:44px;height:26px;border-radius:99px;background:rgba(255,226,180,.2);border:1px solid rgba(255,226,180,.4);transition:background .25s;flex:none;opacity:1!important}.lkc .sw i:after{content:"";position:absolute;left:3px;top:3px;width:18px;height:18px;border-radius:50%;background:#E8D9C0;transition:transform .25s,background .25s}
.lkc .sw[aria-checked=true] i{background:#F0D9B0}.lkc .sw[aria-checked=true] i:after{transform:translateX(18px);background:#23160C}
.lkc .dm{transition:width .3s,opacity .3s,visibility .3s}.lkc:not(.lit) .dm{width:0;opacity:0;visibility:hidden;overflow:hidden;margin-left:-14px}
.lkc .vw{display:flex;gap:4px;border-left:1px solid rgba(255,226,180,.24);padding-left:12px}
.lkc .vw button{border:0;background:none;color:inherit;font:inherit;padding:12px 11px;min-height:44px;border-radius:99px;cursor:pointer;letter-spacing:0;text-transform:none}
.lkc .vw button:hover{background:rgba(255,226,180,.14)}.lkc .vw button[aria-pressed=true]{background:#F0D9B0;color:#23160C}
@media (max-width:760px){.lkc{gap:7px;padding:6px 7px 6px 4px}.lkc:not(.lit) .dm{margin-left:-7px}.lkc.lit .lt{display:none}.lkc .sw{padding-left:9px;gap:8px}.lkc .dm,.lkc .dm canvas{width:54px;height:54px}.lkc .vw{padding-left:8px;gap:0}.lkc .vw button{padding:12px 8px}}`;
document.head.append(st);
/* the piece in your hand: it follows the finger, glides a little, and stays where you leave it */
function Turn(reduce){const q={a:0,b:0,va:0,used:false,to:null,drag:null};
  q.down=(x,y,w)=>{q.drag={x,y,w:Math.max(w,160),t:performance.now()};q.va=0;q.to=null;q.used=true;};
  q.move=(x,y)=>{const d=q.drag;if(!d)return;const n=performance.now(),dt=Math.max(8,n-d.t)/1000,da=(x-d.x)/d.w*2;q.a+=da;q.b=clamp(q.b-(y-d.y)/d.w*1.3,-.55,.55);q.va=q.va*.6+da/dt*.4;d.x=x;d.y=y;d.t=n;};
  q.up=()=>{if(!q.drag)return;if(performance.now()-q.drag.t>70||reduce)q.va=0;q.va=clamp(q.va,-5,5);q.drag=null;};
  q.view=a=>{q.used=true;q.va=0;const k=Math.round((q.a-a)/TAU);q.to=a+k*TAU;if(reduce){q.a=q.to;q.b=0;}};
  q.step=dt=>{if(q.drag)return;
    if(q.to!=null){q.a+=(q.to-q.a)*(1-Math.exp(-dt*7));if(Math.abs(q.to-q.a)<.001){q.a=q.to%TAU;q.to=null;}}
    else{q.a+=q.va*dt;q.va*=Math.exp(-dt*3.2);if(Math.abs(q.va)<.25){const f=Math.round(q.a/Math.PI)*Math.PI;if(Math.abs(q.a-f)<.13){q.a+=(f-q.a)*(1-Math.exp(-dt*6));if(Math.abs(q.a-f)<.001)q.a=f%TAU;}}}
    q.b*=Math.exp(-dt*5);if(Math.abs(q.b)<.001)q.b=0;};
  /* which of the four sides is facing us */
  q.side=()=>{const a=Math.atan2(Math.sin(q.a),Math.cos(q.a)),k=Math.abs(a);return k<.2?0:k>2.9?3:Math.abs(k-.96)<.2?(a>0?1:2):-1;};
  q.busy=()=>!!q.drag||q.to!=null||Math.abs(q.va)>.05;return q;}
/* one switch for the whole site, remembered: k goes 0..1 between the gallery light and the lamp in your hand */
const Lamp={on:false,k:0,D:[-.62,-.80],f:[],/* the gallery light keeps to the side the carving faces, so a turned piece never goes dark */
  at:a=>{const s=Math.sin(a);return Lamp.D[0]+(s>0?1.45:.35)*s;},mix:(a,b)=>a+(b-a)*Lamp.k,
  step(dt,reduce){Lamp.k+=((Lamp.on?1:0)-Lamp.k)*(reduce?1:1-Math.exp(-dt*6));if(Math.abs(Lamp.k-(Lamp.on?1:0))<.002)Lamp.k=Lamp.on?1:0;return Lamp.k;},
  set(v){Lamp.on=v;try{localStorage.setItem('lk-lamp',v?'1':'0');}catch(e){}Lamp.f.forEach(f=>f(v));}};
try{Lamp.on=localStorage.getItem('lk-lamp')==='1';Lamp.k=+Lamp.on;}catch(e){}
/* controls: o.get() -> [x,y] of the lamp, -1..1 from the middle of the piece; o.set(x,y); o.turn = Turn */
function Controls(o){const box=document.createElement('div');box.className='lkc';box.setAttribute('role','group');box.setAttribute('aria-label','Light and turn the carving');
  box.innerHTML='<button type="button" class="sw" role="switch"><i></i><span class="lt">Light</span></button><button type="button" class="dm" aria-label="Move the light. Drag, or use the arrow keys."><canvas width="124" height="124"></canvas></button><div class="vw" role="group" aria-label="Turn the piece"><button type="button">Front</button><button type="button">Left</button><button type="button">Right</button><button type="button">Back</button></div>';
  const dm=box.querySelector('.dm'),cv=dm.firstChild,g=cv.getContext('2d'),B=[...box.querySelectorAll('.vw button')],A=[0,.96,-.96,Math.PI];let key='',sd=-2,held=0;
  const sw=box.querySelector('.sw'),show=()=>{sw.setAttribute('aria-checked',Lamp.on);sw.setAttribute('aria-label','Hold the light yourself');box.classList.toggle('lit',Lamp.on);};sw.onclick=()=>Lamp.set(!Lamp.on);Lamp.f.push(show);show();
  B.forEach((b,i)=>b.onclick=()=>o.turn.view(A[i]));
  const at=e=>{const r=dm.getBoundingClientRect();let x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1;const h=Math.hypot(x,y);if(h>1){x/=h;y/=h;}o.set(x,y);};
  dm.addEventListener('pointerdown',e=>{held=1;dm.setPointerCapture(e.pointerId);at(e);e.stopPropagation();});dm.addEventListener('pointermove',e=>{if(held)at(e);});dm.addEventListener('pointerup',()=>held=0);dm.addEventListener('pointercancel',()=>held=0);
  dm.addEventListener('keydown',e=>{const d={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,-.15],ArrowDown:[0,.15]}[e.key];if(!d)return;e.preventDefault();e.stopPropagation();const [x,y]=o.get();o.set(clamp(x+d[0],-1,1),clamp(y+d[1],-1,1));});
  ['pointerdown','pointermove'].forEach(k=>box.addEventListener(k,e=>e.stopPropagation()));
  box.draw=()=>{let [x,y]=o.get();const h=Math.hypot(x,y);if(h>1){x/=h;y/=h;}const s=o.turn.side();if(s!==sd){sd=s;B.forEach((b,i)=>b.setAttribute('aria-pressed',i===s));}
    const k=x.toFixed(2)+y.toFixed(2);if(k===key)return;key=k;const c=62,r=54,px=c+x*r*.74,py=c+y*r*.74;g.clearRect(0,0,124,124);
    let f=g.createRadialGradient(px,py,2,px,py,r*1.55);f.addColorStop(0,'#F7D9A8');f.addColorStop(.28,'#B97F4B');f.addColorStop(.7,'#4A2A18');f.addColorStop(1,'#1A0D07');g.fillStyle=f;g.beginPath();g.arc(c,c,r,0,TAU);g.fill();
    g.lineWidth=2;g.strokeStyle='rgba(255,226,180,.4)';g.stroke();f=g.createRadialGradient(px,py,0,px,py,20);f.addColorStop(0,'#fff');f.addColorStop(.4,'#FFF0CF');f.addColorStop(1,'rgba(255,220,160,0)');g.fillStyle=f;g.beginPath();g.arc(px,py,20,0,TAU);g.fill();};
  return box;}
window.LKTurn={Turn,Controls,Lamp};
})();
