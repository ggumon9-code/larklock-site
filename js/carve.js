/* Larklock "Carve your name": a walnut name plaque is modelled in the browser as a height map,
   cut by the router (roughing raster, ball-nose finish), oiled and lit by the light you hold.
   The bit check closes the surface with a ball of the chosen radius: ember = wood that bit cannot reach. */
(()=>{
const box=document.getElementById('carve');if(!box)return;
const $=s=>box.querySelector(s),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hex=h=>[0,2,4].map(i=>parseInt(h.substr(i+1,2),16)/255);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const W=1000,H=440,IN=14,PX=W/IN;              /* plaque 14 × 6.2 in, 71 px per inch */
const WOOD={Walnut:'#6E4B36',Oak:'#94703F',Cherry:'#8E4A2C',Maple:'#C29E6A'};
const BITS={off:0,'1/16':1/16,'1/8':1/8,'1/4':1/4};
const st={name:'',bit:'off',wood:'Walnut',depth:.375};
const stage=$('.stage'),cv=$('canvas.rl'),ov=$('canvas.ov'),orb=$('.orb'),meter=$('.meter'),inp=$('input[name=nm]'),note=$('.bitnote');
const src=document.createElement('canvas');src.width=W;src.height=H;const sx=src.getContext('2d',{willReadFrequently:true});
let h=new Float32Array(W*H),mask=new Uint8Array(W*H),inner=new Uint8Array(W*H),ao=new Float32Array(W*H).fill(1);

/* ---------- height map ---------- */
function blur(a,w,hh,r){if(r<1)return a.slice();let b=new Float32Array(a.length),c=a.slice();const n=2*r+1;
  for(let p=0;p<2;p++){for(let y=0;y<hh;y++){let s=0;const o=y*w;for(let x=-r;x<=r;x++)s+=c[o+clamp(x,0,w-1)];
      for(let x=0;x<w;x++){b[o+x]=s/n;s+=c[o+Math.min(w-1,x+r+1)]-c[o+Math.max(0,x-r)];}}
    for(let x=0;x<w;x++){let s=0;for(let y=-r;y<=r;y++)s+=b[clamp(y,0,hh-1)*w+x];
      for(let y=0;y<hh;y++){c[y*w+x]=s/n;s+=b[Math.min(hh-1,y+r+1)*w+x]-b[Math.max(0,y-r)*w+x];}}}
  return c;}
/* chamfer distance (3-4) from the outside of a mask, in px */
function dist(a){const n=W*H,d=new Float32Array(n);for(let i=0;i<n;i++)d[i]=a[i]>.5?1e6:0;
  for(let y=1;y<H;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(!d[i])continue;d[i]=Math.min(d[i],d[i-1]+3,d[i-W]+3,d[i-W-1]+4,d[i-W+1]+4);}
  for(let y=H-2;y>=0;y--)for(let x=W-2;x>0;x--){const i=y*W+x;if(!d[i])continue;d[i]=Math.min(d[i],d[i+1]+3,d[i+W]+3,d[i+W+1]+4,d[i+W-1]+4);}
  for(let i=0;i<n;i++)d[i]/=3;return d;}
function rr(x,y,w,hh,r){sx.beginPath();sx.moveTo(x+r,y);sx.arcTo(x+w,y,x+w,y+hh,r);sx.arcTo(x+w,y+hh,x,y+hh,r);sx.arcTo(x,y+hh,x,y,r);sx.arcTo(x,y,x+w,y,r);sx.closePath();}
function layer(draw){sx.fillStyle='#000';sx.fillRect(0,0,W,H);sx.fillStyle='#fff';sx.strokeStyle='#fff';draw();const d=sx.getImageData(0,0,W,H).data,o=new Float32Array(W*H);for(let i=0;i<o.length;i++)o[i]=d[i*4]/255;return o;}
function build(){
  const name=(st.name||'Larklock').trim()||'Larklock';
  const M=layer(()=>{rr(14,14,W-28,H-28,58);sx.fill();});
  const F=layer(()=>{rr(62,62,W-124,H-124,30);sx.fill();});
  const G=layer(()=>{sx.lineWidth=3;rr(44,44,W-88,H-88,40);sx.stroke();});
  let fs=200;sx.font=`600 ${fs}px Cinzel, serif`;let tw=sx.measureText(name.toUpperCase()).width;fs=Math.min(fs,fs*(W-250)/tw);
  const T=layer(()=>{sx.font=`600 ${fs}px Cinzel, serif`;sx.textAlign='center';sx.textBaseline='alphabetic';sx.fillText(name.toUpperCase(),W/2,H/2+fs*.36);});
  const Mb=blur(M,W,H,5),Fb=blur(F,W,H,5),T1=blur(T,W,H,2),In=blur(M,W,H,9),Gb=blur(G,W,H,1),D=dist(T);
  for(let i=0;i<W*H;i++){
    const rim=.80-.10*(1-Mb[i]);let v=.30*Fb[i]+rim*(1-Fb[i]);
    v-=.09*Gb[i]*(1-Fb[i]);                                      /* bead groove in the frame */
    const t=T1[i]*(.80+.20*Math.pow(Math.min(1,D[i]/6),.6));   /* flat, softly rounded tops that catch the light */v=Math.max(v,.30+.60*t*Fb[i]);
    v*=Math.min(1,Mb[i]*2.2);
    h[i]=v;mask[i]=M[i]>.5?1:0;inner[i]=In[i]>.995?1:0;}
  const hb=blur(h,W,H,9);for(let i=0;i<W*H;i++)ao[i]=clamp(1-2.1*Math.max(0,hb[i]-h[i]),.25,1);
  encode();}
function encode(){const hp=st.depth*PX,nk=1.818,img=sx.createImageData(W,H),d=img.data;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,o=i*4;if(!mask[i]){d[o+3]=255;continue;}
    const dx=(h[y*W+Math.min(W-1,x+1)]-h[y*W+Math.max(0,x-1)])*.5*hp,dy=(h[Math.min(H-1,y+1)*W+x]-h[Math.max(0,y-1)*W+x])*.5*hp;
    d[o]=Math.round(clamp(.5-.5*dx/nk,0,1)*255);d[o+1]=Math.round(clamp(.5+.5*dy/nk,0,1)*255);d[o+2]=Math.max(1,Math.round(h[i]*255));d[o+3]=255;}
  sx.putImageData(img,0,0);}

/* ---------- bit check: closing of the surface with a ball of the bit's radius (half resolution) ---------- */
const w2=W/2,h2=H/2;let SC=null;ov.width=w2;ov.height=h2;const ox=ov.getContext('2d');
function bitCheck(){ox.clearRect(0,0,w2,h2);const b=BITS[st.bit];if(!b){SC=null;note.textContent='Pick a bit to see what it can reach.';strip();return;}
  const hp=st.depth*PX/2,r=b/2*PX/2,R=Math.ceil(r),hs=new Float32Array(w2*h2),c=new Float32Array(w2*h2),S=new Float32Array(w2*h2);
  for(let y=0;y<h2;y++)for(let x=0;x<w2;x++){const i=(y*2)*W+x*2;hs[y*w2+x]=(h[i]+h[i+1]+h[i+W]+h[i+W+1])*.25*hp;}
  const K=[];for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){const q=r*r-dx*dx-dy*dy;if(q>=0)K.push(dx,dy,Math.sqrt(q));}
  for(let y=0;y<h2;y++)for(let x=0;x<w2;x++){let m=-1e9;for(let k=0;k<K.length;k+=3){const X=x+K[k],Y=y+K[k+1];if(X<0||Y<0||X>=w2||Y>=h2)continue;const v=hs[Y*w2+X]+K[k+2];if(v>m)m=v;}c[y*w2+x]=m;}
  for(let y=0;y<h2;y++)for(let x=0;x<w2;x++){let m=1e9;for(let k=0;k<K.length;k+=3){const X=x+K[k],Y=y+K[k+1];if(X<0||Y<0||X>=w2||Y>=h2)continue;const v=c[Y*w2+X]-K[k+2];if(v<m)m=v;}S[y*w2+x]=m;}
  SC={S,hs,hp,r};const img=ox.createImageData(w2,h2),d=img.data;let n=0,tot=0;
  for(let y=0;y<h2;y++)for(let x=0;x<w2;x++){const i=y*w2+x;if(!inner[(y*2)*W+x*2])continue;tot++;const e=S[i]-hs[i];if(e>.35){n++;const a=clamp((e-.35)/1.6,.25,.85);d[i*4]=255;d[i*4+1]=96;d[i*4+2]=28;d[i*4+3]=a*255;}}
  ox.putImageData(img,0,0);strip();
  const pct=tot?n/tot*100:0;
  note.innerHTML=pct<.15?`A ${st.bit}″ ball nose reaches every detail of this plaque.`:`<b>Ember</b> = wood a ${st.bit}″ ball nose can’t reach (${pct<1?pct.toFixed(1):Math.round(pct)}% of the surface). A finer bit takes longer but keeps it.`;}

/* ---------- cross-section under the finger: the design, what the bit leaves, and the ball itself ---------- */
const sc=$('canvas.xs'),sg=sc.getContext('2d');
function strip(){const cw=sc.clientWidth,ch=sc.clientHeight;if(!cw)return;const dpr=Math.min(2,devicePixelRatio||1);if(sc.width!==Math.round(cw*dpr)){sc.width=Math.round(cw*dpr);sc.height=Math.round(ch*dpr);}
  sg.setTransform(dpr,0,0,dpr,0,0);sg.clearRect(0,0,cw,ch);
  const y=Math.round(clamp(row,.05,.95)*(H-1)),hp=st.depth*PX,sxp=cw/W,base=ch-10,sy=(ch-26)/hp;
  const Y=x=>base-h[y*W+x]*hp*sy;
  if(SC){const y2=Math.min(h2-1,y>>1);sg.beginPath();sg.moveTo(0,base);for(let x=0;x<W;x+=2){sg.lineTo(x*sxp,inner[y*W+x]?base-SC.S[y2*w2+(x>>1)]*2*sy:base);}sg.lineTo(cw,base);sg.closePath();sg.fillStyle='rgba(255,96,28,.55)';sg.fill();}
  sg.beginPath();sg.moveTo(0,base);for(let x=0;x<W;x++){if(!mask[y*W+x]){sg.lineTo(x*sxp,base);continue;}sg.lineTo(x*sxp,Y(x));}sg.lineTo(cw,base);sg.closePath();
  sg.fillStyle='#5a3c29';sg.fill();sg.strokeStyle='#F0CE94';sg.lineWidth=1.2;sg.stroke();
  if(SC){const xc=Math.round(clamp(col,0,1)*(W-1)),x2=xc>>1,y2=Math.min(h2-1,y>>1),r=SC.r*2;   /* ball resting on what it leaves */
    let cy=-1e9;for(let d=-Math.ceil(r);d<=Math.ceil(r);d++){const X=xc+d;if(X<0||X>=W)continue;const q=r*r-d*d;if(q<0)continue;cy=Math.max(cy,h[y*W+X]*hp+Math.sqrt(q));}
    sg.beginPath();sg.arc(xc*sxp,base-cy*sy,r*sy,0,Math.PI*2);sg.strokeStyle='#FFF4DD';sg.lineWidth=1.4;sg.stroke();
    sg.beginPath();sg.moveTo(xc*sxp,base-cy*sy-r*sy);sg.lineTo(xc*sxp,4);sg.strokeStyle='rgba(255,244,221,.5)';sg.stroke();}
  sg.fillStyle='rgba(240,206,148,.8)';sg.font='500 10px "JetBrains Mono", monospace';sg.fillText(SC?`SECTION · ${st.bit}″ BALL TO SCALE`:'SECTION UNDER YOUR FINGER',8,14);}
addEventListener('resize',strip);

/* ---------- relief ---------- */
let R=null,t0=0,key='',vis=false,started=false,typed=false;
const L={x:0,y:0,tx:0,ty:0,last:-1e9};
let firstCut=true;
function carve(){build();if(R&&R.w)R.update(src);t0=performance.now()+(reduce?-1e6:150)-(firstCut?0:CUT*1000*.4);firstCut=false;meter.classList.remove('done');ov.style.opacity=0;
  clearTimeout(carve.bt);carve.bt=setTimeout(()=>{bitCheck();ov.style.opacity=1;},reduce?0:Math.max(300,t0+CUT*1000*.86-performance.now()));save();}
function save(){const q=new URLSearchParams({carve:st.name||'',bit:st.bit,wood:st.wood,depth:st.depth});try{history.replaceState(null,'','#'+q);}catch(_){}}
function load(){const q=new URLSearchParams(location.hash.slice(1));if(!q.has('bit'))return false;st.name=(q.get('carve')||'').slice(0,14);
  if(BITS[q.get('bit')]!=null)st.bit=q.get('bit');if(WOOD[q.get('wood')])st.wood=q.get('wood');const d=+q.get('depth');if([.25,.375,.5].includes(d))st.depth=d;return true;}
const fromHash=load();inp.value=st.name;if(fromHash)addEventListener('load',()=>box.scrollIntoView({behavior:'instant'}));   /* a shared link opens at the plaque */
function sync(){box.querySelectorAll('[data-bit]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.bit===st.bit));
  box.querySelectorAll('[data-wood]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.wood===st.wood));
  box.querySelectorAll('[data-depth]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.depth===st.depth));}
sync();
let deb;inp.addEventListener('input',()=>{typed=true;st.name=inp.value.replace(/[^\p{L}\p{N} &'.-]/gu,'').slice(0,14);clearTimeout(deb);deb=setTimeout(carve,550);});
inp.addEventListener('keydown',e=>{if(e.key==='Enter'){clearTimeout(deb);carve();}});
box.querySelectorAll('[data-bit]').forEach(b=>b.onclick=()=>{st.bit=b.dataset.bit;sync();save();bitCheck();ov.style.opacity=1;});
box.querySelectorAll('[data-wood]').forEach(b=>b.onclick=()=>{st.wood=b.dataset.wood;sync();save();key='';});
box.querySelectorAll('[data-depth]').forEach(b=>b.onclick=()=>{st.depth=+b.dataset.depth;sync();encode();R.update(src);key='';bitCheck();save();});
$('[data-act=save]').onclick=()=>{key='';frame(performance.now(),true);const o=document.createElement('canvas');o.width=cv.width;o.height=cv.height+Math.round(cv.height*.09);const g=o.getContext('2d');g.fillStyle='#120C08';g.fillRect(0,0,o.width,o.height);g.drawImage(cv,0,0);
  g.fillStyle='rgba(240,206,148,.85)';g.font=`500 ${Math.round(o.height*.032)}px "JetBrains Mono", monospace`;g.textAlign='center';g.fillText('CARVED IN YOUR BROWSER · BLENDER.LARKLOCK.COM',o.width/2,o.height-o.height*.035);
  lkBlob(o).then(b=>lkSave(b,`larklock-${(st.name||'larklock').toLowerCase().replace(/\s+/g,'-')}.png`)).catch(()=>{});};
$('[data-act=share]').onclick=async e=>{save();if(window.lkPreview){e.target.textContent='Works on the live site';return;}const u=location.href;try{if(navigator.share&&matchMedia('(hover: none)').matches)await navigator.share({title:'Carved in walnut',url:u});else{await navigator.clipboard.writeText(u);e.target.textContent='Link copied';setTimeout(()=>e.target.textContent='Share link',1800);}}catch(_){}};

/* pointer light */
let row=.5,col=.5;const setT=e=>{const r=stage.getBoundingClientRect();L.tx=e.clientX-r.left;L.ty=e.clientY-r.top;L.last=performance.now();row=clamp(L.ty/r.height,0,1);col=clamp(L.tx/r.width,0,1);strip();};
stage.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons)setT(e);});
stage.addEventListener('pointerdown',e=>{setT(e);});stage.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){row=.5;strip();}});

/* start when near the screen; the page types the first name itself */
async function start(){if(started)return;started=true;
  try{await document.fonts.load('600 200px Cinzel');}catch(_){}
  build();R=Relight(cv,src);await R.ready;t0=performance.now()+1e9;requestAnimationFrame(frame);   /* the blank waits on the bench */
  if(fromHash||typed||reduce){carve();return;}
  const demo='Larklock';st.name='';for(let k=1;k<=demo.length;k++){if(typed)return;await new Promise(r=>setTimeout(r,110));inp.value=demo.slice(0,k);}
  if(!typed){st.name=demo;carve();}}
new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis&&!started&&es[0].intersectionRatio>0)start();},{rootMargin:'300px 0px'}).observe(stage);

const CUT=3.6;const WDX=0,WD=()=>hex(WOOD[st.wood]),lc=hex('#FFE3BE');
function frame(now,force){if(!force)requestAnimationFrame(frame);if((!vis&&!force)||!R||!R.w||!t0)return;
  const r=stage.getBoundingClientRect(),cw=cv.offsetWidth,chh=cv.offsetHeight;
  const ct=clamp((now-t0)/1000/CUT,0,1),cutU=ct<.62?ct/.62*2:ct<.84?2:-1,oilU=clamp((ct-.62)/.22,0,1);
  meter.textContent=!ct?'Blank on the bench · '+st.wood.toLowerCase():ct<.62?`Roughing · ¼″ flat · ${Math.round(ct/.62*100)}%`:ct<.84?`Finishing · ${st.bit==='off'?'⅛':st.bit}″ ball nose · oil`:`${(st.name||'Larklock')} · ${IN} × ${(IN*H/W).toFixed(1)} in · ${st.depth}″ deep · ${st.wood.toLowerCase()}`;
  meter.classList.toggle('done',ct>=.84);
  const idle=now-L.last>2600;if(idle||!L.tx){const a=now/1000*.35;L.tx=cw*(.40+.26*Math.cos(a));L.ty=chh*(.12+.08*Math.sin(a*1.3));}
  const k=1-Math.exp(-(1/60)*(idle?2.5:12));L.x+=(L.tx-L.x)*k;L.y+=(L.ty-L.y)*k;
  orb.style.transform=`translate(${L.x.toFixed(1)}px,${L.y.toFixed(1)}px)`;
  const s2=R.w/cw,z=chh*.85,s={cut:cutU,oil:oilU,scale:Math.min(1,chh*Math.min((devicePixelRatio||1)*1.3,2)/R.h)*(cutU>=0&&cutU<2?.7:1),hmax:st.depth*PX,nk:1.818,wood:WD(),spec:.3,amb:.2,gdir:1,stain:.62,lc,
    point:1,P:[L.x*s2,L.y*s2,z*s2],R:z*s2*3.4,gain:1.6};
  const kk=[cutU.toFixed(4),oilU.toFixed(3),s.P.map(v=>v.toFixed(1)).join(),st.wood,st.depth,s.scale.toFixed(2)].join('|');
  if(kk!==key||force){key=kk;R.draw(s);}}
})();
