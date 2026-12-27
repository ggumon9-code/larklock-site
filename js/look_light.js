/* Reliefs, coins and depth maps: the piece itself under a lamp that follows the pointer; press and drag turns it. */
(()=>{
const {el}=LKX,hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const flat=(()=>{const c=document.createElement('canvas');c.width=c.height=4;const g=c.getContext('2d');g.fillStyle='#808080';g.fillRect(0,0,4,4);return c.toDataURL();})();
const WOOD=[['walnut','Walnut','#6E4B36'],['oak','Oak','#B98A55'],['maple','Maple','#DDBE92'],['cherry','Cherry','#9A5535']],METAL=[['brass','Brass','#D8A848'],['silver','Silver','#BFC4CB'],['copper','Copper','#C97B52'],['iron','Blackened','#565B63']];
const M={D10:76,D8:76,D9:76,W1:76,K6:76,K7:76,SM:76,WA:57,WB:57,WAL:28,WBL:28},DP={WA:[1.18,24],WB:[1.18,24],WAL:[1.18,48],WBL:[1.18,48]};
const many=(p,n,t)=>[...Array(n)].map((_,i)=>[p+(i+1),t[i]]);
const COINS=[['CNlion','Lion'],['CNmichael','St. Michael'],['CNspartan','Spartan'],['CNshepherd','Shepherd'],['CNodin','Odin'],['CNskull','Skull'],['CNmori','Memento mori'],['CNtree','Tree of life']];
const SETS={OK:many('OK',6,['Santa','Snowman','Stag','Tree','Cardinal','Bells']),CNall:COINS,LXdepth:many('LX',10,['Snowflake','Wheel','Snowflake','Star lace','Sunflower','Lotus','Medallion','Snowflake','Rosette','Snowflake'])};
LKX.light=LKX.LXdepth=c=>{const {P,ctl,reduce,touch}=c,coin=P.g==='laser',set=SETS[P.c],MT=coin?METAL:WOOD;let id=set?set[0][0]:P.c,B=null,raf=0,t0=performance.now(),on=1;
  const wrap=el('div');wrap.style.cssText='position:absolute;inset:0;display:grid;place-items:center;touch-action:pan-y;cursor:grab';
  /* the wall of the gallery: panelled, painted green, a brass picture lamp over the piece (rendered in Blender for this page) */
  const wall=el('div'),glow=el('div');wall.style.cssText='position:absolute;inset:0;pointer-events:none;background:#24352D url(/media/plates/wall_green.webp) center/auto no-repeat';glow.style.cssText='position:absolute;inset:0;pointer-events:none;mix-blend-mode:soft-light';c.desk.append(wall,glow,wrap);if(innerWidth<=1000)c.desk.style.height='min(76svh,600px)';let U=500;
  const A=LKTurn.Lamp,L={x:A.D[0],y:A.D[1],tx:A.D[0],ty:A.D[1]},T=LKTurn.Turn(reduce);let wood=hex(MT[0][2]),want=wood.slice(),cv=null,key='',mine=false,prev=0;
  const hold=(x,y)=>{L.tx=x;L.ty=y;mine=true;},bar=LKTurn.Controls({turn:T,get:()=>[L.x/1.05,L.y/1.05],set:(x,y)=>hold(x*1.05,y*1.05)});
  bar.style.cssText='position:absolute;left:50%;bottom:16px;transform:translateX(-50%);z-index:4;white-space:nowrap';c.desk.append(bar);
  function put(){if(cv)cv.remove();const box=el('canvas');cv=box;box.style.cssText='position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);opacity:0;transition:opacity .5s;pointer-events:none';box.setAttribute('role','img');box.setAttribute('aria-label',P.n+', a live view you can light and turn');wrap.append(box);const k=id;B=Relief3D(box,k==='A3'?'/media/a3_nm.webp':`/media/light/${k}.webp`,{pad:.12,label:coin?'2 IN COIN':'CARVED RELIEF',grain:coin?flat:null});
    B.ready.then(()=>{if(k!==id||!B.w){if(!B.w)c.say('This browser cannot show the live view.');return;}fit();key='';box.style.opacity=1;});}
  function fit(){if(!B||!B.w)return;const w=wrap.clientWidth,h=wrap.clientHeight;U=h/1.55;wall.style.backgroundSize=U*3.6+'px '+U*1.7+'px';const W=B.w*1.24,H=B.h*1.24,s=Math.min((w-28)/B.w,U*1.3/B.w,U*(coin?.8:1)/B.h);cv.style.width=W*s+'px';cv.style.height=H*s+'px';B.s=s;key='';}
  const spec=[];if(set)spec.push({k:'id',t:'seg',l:P.c==='OK'?'Six in the set':`${set.length} in the set`,v:id,o:set});
  spec.push({k:'m',t:'seg',l:coin?'Metal':'Wood',v:MT[0][0],o:MT.map(m=>[m[0],m[1]])},{k:'d',t:'range',l:'Cut depth',min:25,max:100,v:100,f:v=>coin||P.c==='OK'?v+' %':((DP[P.c]||[.75])[0]*v/100).toFixed(2)+` in on a ${(DP[P.c]||[0,12])[1]} in piece`});
  const v=c.ui(ctl,spec,(v,k)=>{if(k==='id'){id=v.id;put();}if(k==='m')want=hex(MT.find(m=>m[0]===v.m)[2]);});
  wrap.onpointermove=e=>{if(T.drag)return T.move(e.clientX,e.clientY);if(A.on&&e.pointerType==='mouse'&&B&&B.w){const r=wrap.getBoundingClientRect(),m=Math.max(B.w,B.h)*B.s*.75;hold((e.clientX-r.left-r.width/2)/m,(e.clientY-r.top-r.height/2)/m);}};
  wrap.onpointerdown=e=>{if(!B||!B.w)return;T.down(e.clientX,e.clientY,B.w*B.s);wrap.setPointerCapture(e.pointerId);wrap.style.cursor='grabbing';};
  wrap.onpointerup=wrap.onpointercancel=()=>{T.up();wrap.style.cursor='grab';};
  function tick(now){raf=requestAnimationFrame(tick);if(!on||!B||!B.w)return;
    const dt=Math.min(.05,(now-(prev||now))/1000);prev=now;T.step(dt);
    A.step(dt,reduce);if(!A.on||!mine){L.tx=A.at(T.a);L.ty=A.D[1];if(!A.on)mine=false;}
    const k=reduce?1:1-Math.exp(-dt*(mine?20:7)),kw=reduce?1:1-Math.exp(-dt*8);L.x+=(L.tx-L.x)*k;L.y+=(L.ty-L.y)*k;for(let i=0;i<3;i++)wood[i]+=(want[i]-wood[i])*kw;bar.draw();
    const W=B.w,H=B.h,m=Math.max(W,H),hm=(M[id]||(id==='A3'?86:coin?m*.045:41))*v.d/100,K=JSON.stringify([L.x.toFixed(3),L.y.toFixed(3),T.a.toFixed(3),T.b.toFixed(3),wood.map(x=>x.toFixed(2)),hm,A.k.toFixed(3),B.ver]);if(K===key)return;key=K;const mp=m*B.s*.75,gx=wrap.clientWidth/2+L.x*mp,gy=wrap.clientHeight/2+L.y*mp;glow.style.background=`radial-gradient(${(U*1.15).toFixed(0)}px at ${gx.toFixed(0)}px ${gy.toFixed(0)}px,rgba(255,226,180,.62),rgba(255,214,160,.2) 45%,rgba(0,0,0,.28) 100%)`;
    const sx=-L.x*U*.05,sy=U*.022-L.y*U*.03;cv.style.filter=touch?`drop-shadow(${sx.toFixed(0)}px ${sy.toFixed(0)}px 14px rgba(3,8,6,.6))`:`drop-shadow(0 3px 4px rgba(3,8,6,.5)) drop-shadow(${sx.toFixed(0)}px ${sy.toFixed(0)}px ${(U*.035).toFixed(0)}px rgba(3,8,6,.62))`;
    B.draw({scale:B.s*Math.min(devicePixelRatio||1,2),hmax:hm,nk:A.mix(coin?1.15:1.5,1.15)*Math.pow(v.d/100,.8),wood:wood.map(x=>x*(coin?1:1.1)),spec:coin?A.mix(1.6,2.1):A.mix(.40,.42),amb:coin?A.mix(.18,.2):A.mix(.15,.24),point:1,P:[W/2+L.x*m*.75,H/2+L.y*m*.75,m*A.mix(coin?.46:.36,coin?.42:.45)],R:m*A.mix(2.1,1.15),gain:coin?A.mix(1.35,1.55):A.mix(2.15,2.1),lc:coin?[1,.96,.88]:[1,.9,.76],fc:(coin?[.16,.18,.22]:[.1,.1,.12]).map(x=>x*A.mix(1.1,1)),fdir:[A.mix(.7,.3),A.mix(-.25,.4),1],yaw:T.a,pitch:T.b});}
  put();raf=requestAnimationFrame(tick);const rs=()=>fit();addEventListener('resize',rs);const io=new IntersectionObserver(e=>on=e[0].isIntersecting);io.observe(wrap);
  const hint=()=>A.on?c.tip(touch?'Drag the little ball to move the light':'Point to light it','The light stays where you leave it. Drag the piece to turn it.'):c.tip('Drag the piece to turn it','Switch the light on to hold the lamp yourself.');hint();A.f.push(hint);
  c.note(coin?'A live view made from the file, much smaller than the one you download.':'A live view made from the model, much smaller than the one you download.');
  return {stop(){A.f.splice(A.f.indexOf(hint),1);cancelAnimationFrame(raf);removeEventListener('resize',rs);io.disconnect();const g=cv&&cv.getContext('webgl');g&&g.getExtension('WEBGL_lose_context')&&g.getExtension('WEBGL_lose_context').loseContext();},reset(){T.view(0);v._set.d(100);mine=false;}};};
})();
