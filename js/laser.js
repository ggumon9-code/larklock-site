/* Larklock laser bed: a real board design is engraved line by line on blank maple or slate, with the visitor's name on the ribbon.
   Images are small simulations made from the files in each listing; nothing leaves the browser. */
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,D=window.BOARDS,M='/media/laser/';
const cv=$('.bed canvas'),x=cv.getContext('2d'),inp=$('input[name=fam]'),lst=$('.lst'),bar=$('.prog i'),buy=$('[data-act=buy]');
const st={m:'deer',mat:'maple',name:'The Millers'};
const q=new URLSearchParams(location.hash.slice(1));const SET={LBfull:[4646978396,'Get all 16 boards'],LBfarmhouse:[4646979469,'Get the Farmhouse set of 7'],LBwildlife:[4646978053,'Get the Wildlife set of 5'],LBgarden:[4646976731,'Get the Garden set of 4']}[q.get('set')];if(D[q.get('board')])st.m=q.get('board');if(['maple','slate'].includes(q.get('on')))st.mat=q.get('on');if(q.has('name'))st.name=q.get('name').slice(0,16);
const PAD=40,W=640,cache={};
const img=n=>cache[n]||(cache[n]=new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=M+n+'.webp';}));
const layer=(h,f)=>{const c=document.createElement('canvas');c.width=W;c.height=h;f(c.getContext('2d'));return c;};
let blank=null,base=null,done=null,run=null,job=0,H=0,seen=false;
/* the finished board = simulation + name on the ribbon, cut to the board outline */
function compose(sim,bl,d){H=d.h;base=layer(H,g=>g.drawImage(sim,0,0));
  blank=layer(H,g=>{g.drawImage(bl,0,0,W,1200);g.globalCompositeOperation='destination-in';g.drawImage(sim,0,0);});
  done=layer(H,g=>{g.drawImage(sim,0,0);const n=st.name.trim();if(!n||!d.rb)return;const[cx,cy,w,hh,a]=d.rb;let s=hh*.74;
    const F=()=>g.font=`700 ${s}px "Cormorant Garamond", serif`;F();const tw=g.measureText(n).width,mx=w*.62;if(tw>mx){s*=mx/tw;F();}
    g.translate(cx,cy);g.rotate(a*Math.PI/180);g.textAlign='center';g.textBaseline='alphabetic';
    g.fillStyle=st.mat==='maple'?'rgba(58,28,10,.9)':'rgba(226,224,216,.92)';g.fillText(n,0,s*.24);});}
function sync(){$$('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===st.m));$$('[data-mat]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mat===st.mat));
  buy.href='https://larklock.etsy.com/listing/'+D[st.m].id;buy.textContent=`Get the ${D[st.m].t} board ↗`;if(SET){buy.href='https://larklock.etsy.com/listing/'+SET[0];buy.textContent=SET[1]+' ↗';}
  try{history.replaceState(null,'','#'+new URLSearchParams({board:st.m,on:st.mat,name:st.name}));}catch(_){}}
/* only=true engraves just the ribbon again, as you would on a real machine */
async function burn(only){const id=++job,d=D[st.m];sync();
  let sim,bl;try{[sim,bl]=await Promise.all([img(st.m+'_'+st.mat),img('blank_'+st.mat),document.fonts.load('700 40px "Cormorant Garamond"')]);}catch(_){lst.textContent='This board could not load. Pick another one.';return;}
  if(id!==job)return;compose(sim,bl,d);cv.width=W+PAD*2;cv.height=H+PAD*2;
  let y0=0,y1=H;if(only&&d.rb){const r=d.rb[3]*.8+Math.abs(Math.sin(d.rb[4]*Math.PI/180))*d.rb[2]*.33;y0=d.rb[1]-r;y1=d.rb[1]+r;}
  run={t0:performance.now(),T:only?2200:7000,y0,y1,only};if(reduce||window.__door==='done'){run.t0=-1e9;window.__door='';}if(window.__hold)run.t0=1e12;draw(performance.now());if(!raf)raf=requestAnimationFrame(loop);}
let raf=0,vis=true;new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis&&run&&!raf)raf=requestAnimationFrame(loop);}).observe(cv);
function loop(now){raf=0;if(draw(now)&&vis)raf=requestAnimationFrame(loop);}
function draw(now){const p=clamp((now-run.t0)/run.T,0,1),y=run.y0+(run.y1-run.y0)*p,maple=st.mat==='maple';
  x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);x.translate(PAD,PAD);x.globalCompositeOperation='source-over';
  if(p>=1){x.drawImage(done,0,0);say(1);run.end=1;return false;}
  x.drawImage(run.only?base:blank,0,0);
  if(y>run.y0)x.drawImage(done,0,run.y0,W,y-run.y0,0,run.y0,W,y-run.y0);
  /* fresh lines still glow, only on the board */
  x.globalCompositeOperation='source-atop';let g=x.createLinearGradient(0,y-46,0,y);g.addColorStop(0,'rgba(255,110,30,0)');g.addColorStop(1,maple?'rgba(255,120,36,.55)':'rgba(150,190,255,.35)');x.fillStyle=g;x.fillRect(0,y-46,W,46);
  /* the head sweeps back and forth; its spot lights the wood */
  const sw=(now/520)%2,u=sw<1?sw:2-sw,hx=30+(W-60)*u;g=x.createRadialGradient(hx,y,0,hx,y,210);g.addColorStop(0,'rgba(255,214,150,.75)');g.addColorStop(.25,'rgba(255,160,80,.28)');g.addColorStop(1,'rgba(255,140,60,0)');x.fillStyle=g;x.fillRect(0,y-210,W,420);
  x.globalCompositeOperation='lighter';g=x.createRadialGradient(hx,y,0,hx,y,26);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,220,160,.9)');g.addColorStop(1,'rgba(255,120,40,0)');x.fillStyle=g;x.fillRect(hx-26,y-26,52,52);
  x.globalCompositeOperation='source-over';x.fillStyle='rgba(255,150,80,.55)';x.fillRect(-PAD,y-.6,W+PAD*2,1.2);
  say(p);return true;}
function say(p){bar.style.transform=`scaleX(${p})`;const t=p<1?`${run.only?'Engraving the ribbon':'One pass · line by line'} · ${Math.floor(p*20)*5}%`:`${D[st.m].t} on ${st.mat} · ${(8).toFixed(0)} × ${(8*H/W).toFixed(1)} in`;if(lst.textContent!==t)lst.textContent=t;}
$('#mot').innerHTML=Object.entries(D).slice(0,8).map(([k,v])=>`<button data-m="${k}">${v.t}</button>`).join('');
const LKPAGE=id=>{const p=(window.CAT||[]).find(p=>p.e==id);return p?'/shop/'+p.k+'/':'/shop/#d-laser';};
$('#shelf').innerHTML=Object.entries(D).map(([k,v])=>`<a class="bd" href="${LKPAGE(v.id)}"><div class="ph"><img src="${M+k}_maple.webp" alt="${v.t} cutting board, simulated laser engraving on maple" loading="lazy" width="640" height="${v.h}"></div><b>${v.t}</b><span>Laser file · maple &amp; slate →</span></a>`).join('');
if(!Object.keys(D).slice(0,8).includes(st.m))st.m='deer';
$$('[data-m]').forEach(b=>b.onclick=()=>{st.m=b.dataset.m;burn();show();});$$('[data-mat]').forEach(b=>b.onclick=()=>{st.mat=b.dataset.mat;burn();show();});
$('[data-act=again]').onclick=()=>{burn();show();};
function show(){if(innerWidth<=1000)$('.bed').scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});}
inp.value=st.name;let deb;inp.addEventListener('input',()=>{st.name=inp.value.slice(0,16);clearTimeout(deb);deb=setTimeout(()=>burn(!!(run&&run.end)),500);});
inp.addEventListener('keydown',e=>{if(e.key==='Enter'){clearTimeout(deb);burn(!!(run&&run.end));inp.blur();show();}});
$('[data-act=save]').onclick=()=>{if(!done)return;const o=document.createElement('canvas');o.width=W+160;o.height=H+190;const g=o.getContext('2d');g.fillStyle='#1B130D';g.fillRect(0,0,o.width,o.height);g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=36;g.shadowOffsetY=18;g.drawImage(done,80,60);g.shadowColor='transparent';
  g.fillStyle='rgba(242,231,213,.8)';g.textAlign='center';g.font='500 15px "JetBrains Mono", monospace';g.fillText('SIMULATED ENGRAVING · LARKLOCK.COM',o.width/2,o.height-44);
  lkBlob(o).then(b=>lkSave(b,`larklock-${st.m}-${st.mat}.png`)).catch(()=>{lst.textContent='The image was not saved.';});};
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{rootMargin:'0px 0px -6% 0px'});$$('.rv').forEach(el=>io.observe(el));
burn();
})();
