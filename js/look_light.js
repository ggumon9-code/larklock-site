/* Reliefs, coins and depth maps: the piece itself under a lamp that follows the pointer; press and drag turns it. */
(()=>{
const {el}=LKX,hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
const flat=(()=>{const c=document.createElement('canvas');c.width=c.height=4;const g=c.getContext('2d');g.fillStyle='#808080';g.fillRect(0,0,4,4);return c.toDataURL();})();
const WOOD=[['walnut','Walnut','#6E4B36'],['oak','Oak','#B98A55'],['maple','Maple','#DDBE92'],['cherry','Cherry','#9A5535']],METAL=[['brass','Brass','#D8A848'],['silver','Silver','#BFC4CB'],['copper','Copper','#C97B52'],['iron','Blackened','#565B63']];
const M={D10:76,D8:76,D9:76,W1:76,K6:76,K7:76};
const many=(p,n,t)=>[...Array(n)].map((_,i)=>[p+(i+1),t[i]]);
const COINS=[['CNlion','Lion'],['CNmichael','St. Michael'],['CNspartan','Spartan'],['CNshepherd','Shepherd'],['CNodin','Odin'],['CNskull','Skull'],['CNmori','Memento mori'],['CNtree','Tree of life']];
const SETS={OK:many('OK',6,['Santa','Snowman','Stag','Tree','Cardinal','Bells']),CNall:COINS,LXdepth:many('LX',10,['Snowflake','Wheel','Snowflake','Star lace','Sunflower','Lotus','Medallion','Snowflake','Rosette','Snowflake'])};
LKX.light=LKX.LXdepth=c=>{const {P,ctl,reduce,touch}=c,coin=P.g==='laser',set=SETS[P.c],MT=coin?METAL:WOOD;let id=set?set[0][0]:P.c,B=null,raf=0,t0=performance.now(),on=1;
  const wrap=el('div');wrap.style.cssText='position:absolute;inset:0;display:grid;place-items:center;touch-action:pan-y;cursor:grab';c.desk.append(wrap);if(innerWidth<=1000)c.desk.style.height='min(72svh,560px)';
  const L={x:-.5,y:-.55,tx:-.5,ty:-.55,held:0},R={a:0,b:0,ta:0,tb:0};let wood=hex(MT[0][2]),want=wood.slice(),drag=null,last=0,cv=null,key='';
  function put(){if(cv)cv.remove();const box=el('canvas');cv=box;box.style.cssText='display:block;opacity:0;transition:opacity .5s;pointer-events:none';box.setAttribute('role','img');box.setAttribute('aria-label',P.n+', a live view you can light and turn');wrap.append(box);const k=id;B=Relief3D(box,k==='A3'?'/media/a3_nm.webp':`/media/light/${k}.webp`,{pad:.12,label:coin?'2 IN COIN':'CARVED RELIEF',grain:coin?flat:null});
    B.ready.then(()=>{if(k!==id||!B.w){if(!B.w)c.say('This browser cannot show the live view.');return;}fit();key='';box.style.opacity=1;});}
  function fit(){if(!B||!B.w)return;const w=wrap.clientWidth-20,h=wrap.clientHeight-20,W=B.w*1.24,H=B.h*1.24,s=Math.min(w/W,h/H);cv.style.width=W*s+'px';cv.style.height=H*s+'px';B.s=s;key='';}
  const spec=[];if(set)spec.push({k:'id',t:'seg',l:P.c==='OK'?'Six in the set':`${set.length} in the set`,v:id,o:set});
  spec.push({k:'m',t:'seg',l:coin?'Metal':'Wood',v:MT[0][0],o:MT.map(m=>[m[0],m[1]])},{k:'l',t:'range',l:'Move the lamp',min:-180,max:180,v:-45,f:()=>''},{k:'r',t:'range',l:'Turn it',min:-54,max:54,v:0,f:v=>v?Math.abs(v)+'° '+(v<0?'left':'right'):''},{k:'d',t:'range',l:'Cut depth',min:25,max:100,v:100,f:v=>coin||P.c==='OK'?v+' %':(.75*v/100).toFixed(2)+' in on a 12 in piece'});
  const v=c.ui(ctl,spec,(v,k)=>{if(k==='id'){id=v.id;put();}if(k==='m')want=hex(MT.find(m=>m[0]===v.m)[2]);if(k==='l'){L.held=1;const a=v.l*Math.PI/180;L.tx=Math.sin(a)*.72;L.ty=-Math.cos(a)*.72;last=1e15;}if(k==='r'){L.tx=LS*v.r/57.3*1.15;L.ty=-.5;R.ta=v.r*Math.PI/180;R.tb=0;last=1e15;}});
  const LS=1;const pos=e=>{const r=wrap.getBoundingClientRect();return [(e.clientX-r.left)/r.width*2-1,(e.clientY-r.top)/r.height*2-1];};
  wrap.onpointermove=e=>{if(drag){R.ta=Math.max(-.94,Math.min(.94,drag.a+(e.clientX-drag.x)*.008));R.tb=Math.max(-.5,Math.min(.5,drag.b+(touch?0:(e.clientY-drag.y)*.006)));v._set.r(Math.round(R.ta*57.3));L.tx=LS*R.ta*1.15;L.ty=-.5;}else if(e.pointerType==='mouse'){const [x,y]=pos(e);L.tx=x*.95;L.ty=y*.95;}last=performance.now();};
  wrap.onpointerdown=e=>{drag={x:e.clientX,y:e.clientY,a:R.ta,b:R.tb};wrap.setPointerCapture(e.pointerId);wrap.style.cursor='grabbing';last=performance.now();};
  wrap.onpointerup=wrap.onpointercancel=()=>{drag=null;wrap.style.cursor='grab';};
  wrap.onpointerleave=()=>{if(!drag){last=performance.now();}};
  function tick(now){raf=requestAnimationFrame(tick);if(!on||!B||!B.w)return;
    if(!drag&&now-last>2200&&last<1e14&&!reduce){const t=(now-t0)/1000;L.tx=Math.sin(t*.7)*.75;L.ty=-.45-.2*Math.cos(t*.9);if(!last)R.ta=Math.sin(t*.55)*.34;}
    const k=reduce?1:.13;L.x+=(L.tx-L.x)*k;L.y+=(L.ty-L.y)*k;R.a+=(R.ta-R.a)*k;R.b+=(R.tb-R.b)*k;for(let i=0;i<3;i++)wood[i]+=(want[i]-wood[i])*k;
    const W=B.w,H=B.h,m=Math.max(W,H),hm=(M[id]||(id==='A3'?86:coin?m*.045:41))*v.d/100,K=JSON.stringify([L.x.toFixed(3),L.y.toFixed(3),R.a.toFixed(3),R.b.toFixed(3),wood.map(x=>x.toFixed(2)),hm]);if(K===key)return;key=K;
    B.draw({scale:B.s*Math.min(devicePixelRatio||1,2),hmax:hm,nk:1.15*Math.pow(v.d/100,.8),wood:wood.map(x=>x*(coin?1:1.1)),spec:coin?2.1:.75,amb:coin?.2:.24,point:1,P:[W/2+L.x*m*.75,H/2+L.y*m*.75,m*(coin?.42:.45)],R:m*1.15,gain:coin?1.55:2.1,lc:coin?[1,.96,.88]:[1,.9,.76],fc:coin?[.16,.18,.22]:[.1,.1,.12],fdir:[.3,.4,1],yaw:R.a,pitch:R.b});}
  put();raf=requestAnimationFrame(tick);const rs=()=>fit();addEventListener('resize',rs);const io=new IntersectionObserver(e=>on=e[0].isIntersecting);io.observe(wrap);
  c.tip(touch?'Drag to turn it':'Move the mouse: the lamp follows',touch?'The two sliders move the lamp and the piece.':'Press and drag to turn the piece in your hand.');
  c.note(coin?'A live view made from the file, much smaller than the one you download.':'A live view made from the model, much smaller than the one you download.');
  return {stop(){cancelAnimationFrame(raf);removeEventListener('resize',rs);io.disconnect();const g=cv&&cv.getContext('webgl');g&&g.getExtension('WEBGL_lose_context')&&g.getExtension('WEBGL_lose_context').loseContext();},reset(){R.ta=R.tb=0;v._set.r(0);v._set.d(100);last=performance.now()-2300;}};};
})();
