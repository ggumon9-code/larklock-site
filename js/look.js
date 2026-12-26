(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches;
const GN={games:'Party games',relief:'Reliefs to carve',laser:'Laser files',kids:'For kids',color:'Coloring',wedding:'Weddings',love:'Gifts and love notes',money:'Money',work:'Work and small business',home:'Home and habits',care:'Care and hard days',maker:'Sewing and making',blender:'Blender add-ons'};
const DK={games:['#6B2A4C','#35132A'],relief:['#5B3A24','#231208'],laser:['#5B3A24','#231208'],kids:['#2F6E80','#173E4B'],color:['#7A3D66','#3D1B35'],wedding:['#4D6650','#243527'],love:['#8A3540','#451820'],money:['#27466E','#12233C'],work:['#2F5B5E','#153133'],home:['#2A5C48','#123026'],care:['#4A5268','#23283A'],maker:['#8A5232','#452612'],blender:['#3A3F4A','#17191F']};
const COLS=['#E4572E','#F29E38','#FFD35C','#8DBF5A','#3F9C78','#4FB3BF','#3C78C3','#6C5BB5','#B65BA8','#F08FA8','#F7C9B6','#C98B5E','#7A4A2E','#9AA3AD','#3B3F46','#FFFFFF'];
const BCOV={BL1:'/media/carvable_01.jpg',BL2:'/media/fk_01.jpg',BL3:'/media/sw_03.jpg'};
/* a little of the page filled in, so the first look is a finished one */
const DEMO={K17:{age:'10',date:'Saturday, March 6',time:'2:00 PM',place:'14 Elm Street',rsvp:'Text Anna by March 1'},K18:{date:'Friday, April 9',time:'7:00 PM',place:'Our kitchen table',rsvp:'RSVP to Emily'},I:{'^rok':'2026'},H:{'^rok':'2026'}};
let P,D,n=0,vals={},name='',job=0,zoomed=0,X=null,box=null,pick=null;
const re=()=>P.nm?new RegExp(P.nm[0]):null;
const val=f=>{const r=re();if(r&&f[1]!==1&&r.test(f[0]))return name;if(f[0] in vals)return vals[f[0]];const d=DEMO[P.c];if(d&&f[1]!==1)for(const k in d)if(k[0]==='^'?new RegExp(k).test(f[0]):k===f[0])return d[k];return f[10]||'';};
const src=i=>D?`/media/look/${P.c}/${i+1}.webp`:`/media/gal/${P.c}/${i+1}.webp`;
const say=t=>{$('#msg').textContent=t;};
const cover=p=>BCOV[p.c]||`/media/shop/${p.c}.webp`;
const link=p=>'/shop/'+p.k+'/';
function tip(b,t){$('#tip').innerHTML='<b></b><span></span>';$('#tip').firstChild.textContent=b;$('#tip').lastChild.textContent=t;}

async function open(){
  const [c,nm]=window.LKCODE?[LKCODE,location.hash.slice(1)]:location.hash.slice(1).split('&');P=CAT.find(p=>p.c===c)||CAT.find(p=>p.c==='K17');const me=++job;
  if(X&&X.stop)X.stop();X=null;vals={};n=0;D=null;box=null;pick=null;zoomed=0;say('');$$('.dock').forEach(d=>d.remove());
  const [a,b]=DK[P.g];$('#stage').style.setProperty('--d1',a);$('#stage').style.setProperty('--d2',b);
  $('#dep').textContent=GN[P.g];$('#dep').href='/shop/#d-'+P.g;$('#nm').textContent=P.n;$('#ln').textContent=P.t;
  const u='u' in P?P.u:`https://larklock.etsy.com/listing/${P.e}`;$('#buy').hidden=!u;if(u){$('#buy').href=u;$('#buy').textContent='u' in P?'Get it on Superhive ↗':'Get it on Etsy ↗';}
  related();
  $('#ctl').hidden=true;$('#ctl').innerHTML='';$('#thumbs').innerHTML='';$('#thumbs').hidden=false;$('#desk').innerHTML='';$('#desk').className='desk';$('#nmf').hidden=true;$('#save').hidden=$('#clear').hidden=false;$('#pg').textContent='';
  const make=P.a==='sheet'?null:LKX[P.c]||LKX[P.a];
  if(make){$('#thumbs').hidden=true;$('#desk').classList.add('tall');$('#ctl').hidden=false;const cx={P,desk:$('#desk'),ctl:$('#ctl'),tip,say,reduce,touch,page:newPage,ui:LKX.ui,alive:()=>me===job,note:t=>$('#pg').textContent=t};X=make(cx)||{};LKX.photos(cx);$('#save').hidden=!X.canvas;$('#clear').hidden=!X.reset;return;}
  if(P.p){try{D=await LKP.load(P.c);}catch(e){D=null;}if(me!==job)return;}
  if(!D)return photos();
  if(P.nm){name=nm?decodeURIComponent(nm):/couple/.test(P.nm[0])?'Emma & Jack':{Q6:'The Lake House',N01:'The Game at Our House',R6a:'The Office'}[P.c]||'Emma';$('#nmf').hidden=false;$('#who').value=name;$('#whol').textContent=P.nm[1];n=P.nm[2]-1;}
  else if(P.a==='color')n=Math.min(2,D.p.length-1);else if(P.a==='fill')n=Math.max(0,D.p.findIndex((p,i)=>i&&p.f.length>2));
  D.p.forEach((_,i)=>thumb(src(i),'Page '+(i+1),()=>go(i)));
  $('#pg').textContent=(D.n>D.p.length?`You are looking at ${D.p.length} of ${D.n} pages, in preview size. `:'You are looking at preview pages. ')+'The file itself prints sharp.';
  arrows();show();
}
function related(){const all=CAT.filter(p=>p.g===P.g),k=all.indexOf(P),o=all.slice(k+1).concat(all.slice(0,k)).slice(0,5);$('#rel').innerHTML='';for(const p of o){const l=document.createElement('a');l.href=link(p);l.innerHTML='<img alt="" loading="lazy"><b></b>';LKS(l.firstChild,cover(p));l.lastChild.textContent=p.n;$('#rel').append(l);}}
function thumb(s,t,f){const b=document.createElement('button');b.setAttribute('aria-label',t);b.innerHTML='<img alt="">';LKS(b.firstChild,s);b.onclick=f;$('#thumbs').append(b);}
function arrows(){for(const [k,s,t] of [['l','‹','Previous'],['r','›','Next']]){const b=document.createElement('button');b.className='nx '+k;b.textContent=s;b.setAttribute('aria-label',t);b.onclick=()=>go(n+(k==='l'?-1:1));$('#desk').append(b);}
  const z=document.createElement('button');z.className='zoomout';z.textContent=D?'See the whole page':'See the whole picture';z.hidden=true;z.onclick=()=>zoom(null);$('#desk').append(z);}
const len=()=>D?D.p.length:window.LKPH?LKPH.length:P.ph||1;
function go(i){if(i<0||i>=len()||i===n)return;if(pick)return pick(i);
  const back=i<n,old=$('.page');$$('.leaf').forEach(l=>l.remove());
  if(old&&!reduce&&!zoomed){const l=document.createElement('div');l.className='leaf'+(back?' back':'');const r=old.getBoundingClientRect(),d=$('#desk').getBoundingClientRect(),m=old.querySelector('canvas,img');
    l.style.cssText=`left:${r.left-d.left}px;top:${r.top-d.top}px;width:${r.width}px;height:${r.height}px`;
    if(back){const im=new Image();LKS(im,src(i));l.append(im);}else{const c=document.createElement('canvas');l.append(c);if(m.tagName==='CANVAS'){c.width=m.width;c.height=m.height;c.getContext('2d').drawImage(m,0,0);}else LKP.paint(c,P.c,n,val,{img:m});}
    $('#desk').append(l);n=i;const me=job;if(back){mark();setTimeout(()=>{if(me===job&&n===i)show();l.remove();},600);return;}setTimeout(()=>l.remove(),650);}
  n=i;show();}
function mark(){$$('#thumbs button').forEach((b,i)=>{b.setAttribute('aria-current',i===n);if(i===n){const t=$('#thumbs');t.scrollTo({left:b.offsetLeft-t.clientWidth/2+b.offsetWidth/2,behavior:reduce?'auto':'smooth'});}});const l=$('.nx.l'),r=$('.nx.r');if(l){l.disabled=n===0;r.disabled=n===len()-1;}}
function fit(w,h){const d=$('#desk'),narrow=innerWidth<=1000,mw=d.clientWidth-(narrow?28:148),mh=narrow?1e4:d.clientHeight-44,k=Math.min(mw/w,mh/h);return [w*k,h*k];}
function newPage(w,h){$$('.page').forEach(p=>p.remove());zoomed=0;if($('.zoomout'))$('.zoomout').hidden=true;const p=document.createElement('div');p.className='page';const [a,b]=fit(w,h);p.style.width=a+'px';p.style.height=b+'px';if(D&&n<len()-1)p.innerHTML='<div class="stack b"></div><div class="stack a"></div>';p._r=[w,h];$('#desk').prepend(p);return p;}
const closer=(p,z)=>e=>{if(zoomed)return zoom(null);const r=p.getBoundingClientRect();zoom([(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height],z);};

function show(){mark();box=null;const pg=D.p[n],p=newPage(pg.w,pg.h);$$('.dock').forEach(d=>d.remove());
  if(P.a==='color'&&n>0)return color(p,pg);
  $('#ctl').hidden=true;const im=new Image();LKS(im,src(n));im.alt=`${P.n}, page ${n+1}`;p.append(im);
  pg.f.forEach(f=>{let e;const tickbox=f[1]===1,ml=f[1]===2;
    if(tickbox){e=document.createElement('button');e.className='fl ck';e.setAttribute('role','checkbox');e.setAttribute('aria-label','Tick box');e.innerHTML='<svg viewBox="0 0 100 100"><path d="M16 56 42 84 98 6"/></svg>';e.setAttribute('aria-checked',!!vals[f[0]]);e.style.cssText=`left:${f[2]/100}%;top:${f[3]/100}%;width:${f[4]/100}%;height:${f[5]/100}%;`;e.onclick=()=>{vals[f[0]]=!vals[f[0]];$$('.ck').forEach(x=>x._f[0]===f[0]&&x.setAttribute('aria-checked',!!vals[f[0]]));};}
    else{e=document.createElement(touch?'div':ml?'textarea':'input');e.className='fl'+(ml?' ml':'');e.style.cssText=LKP.css(f,pg);e.spellcheck=false;e.setAttribute('aria-label','Line on this page');
      if(touch){e.tabIndex=0;e.setAttribute('role','button');e.style.justifyContent=['flex-start','center','flex-end'][f[9]];e.onclick=()=>dock(e,f);}
      else{e.autocomplete='off';e.oninput=()=>put(f,e.value);e.onfocus=()=>{p.classList.add('calm');near(f,pg);};e.onkeydown=k=>{if(k.key==='Escape'){e.blur();zoom(null);}if(k.key==='Enter'&&!ml){k.preventDefault();next(e);}};}}
    e._f=f;e.style.setProperty('--k',Math.min(900,(f[3]/14+f[2]/40)|0));p.append(e);});
  fill();const F=pg.f.length;
  if(P.nm&&pg.f.some(f=>re().test(f[0])))tip(touch?'Tap any line to write':'Click any line to write','The name goes everywhere it belongs. The shaded lines are the real fields in the file.');
  else if(F)tip(touch?'Tap a line to write, tap a box to tick':'Click a line to write, click a box to tick',`${F===1?'This page has one real field':`This page has ${F} real fields`}. Type on screen or print it empty.`);
  else tip('Turn the pages','Use the arrows or the row of small pages. Click the page to look closer.');
  if(F&&!reduce){p.classList.add('wave');setTimeout(()=>p.classList.remove('wave'),2000);}
  if(!F){im.style.cursor='zoom-in';im.onclick=closer(p,2);}}
function fill(){$$('.page .fl').forEach(e=>{const f=e._f;if(f[1]===1)return;const v=val(f);if('value' in e&&e.tagName!=='DIV'){if(e.value!==v)e.value=v;}else e.textContent=v;e.style.fontSize=LKP.size(f,v||'Name',D.p[n])/100+'cqw';});}
function put(f,v){const r=re();if(r&&r.test(f[0])){name=v;$('#who').value=v;}else vals[f[0]]=v;fill();}
function next(e){const l=$$('.page .fl').filter(x=>x._f[1]!==1),i=l.indexOf(e);(l[i+1]||l[0]).focus();}
/* come closer to the line you are writing on */
function near(f,pg){const px=LKP.size(f,val(f)||'Name',pg)/1e4*$('.page').offsetWidth,z=Math.max(1,Math.min(2.6,15/px));if(z<1.15){if(zoomed)zoom(null);return;}zoom([(f[2]+Math.min(f[4],3500)/2)/1e4,(f[3]+f[5]/2)/1e4],z);}
function zoom(at,z=2){const p=$('.page');if(!p)return;if(!at){p.style.transform='';zoomed=0;$('.zoomout').hidden=true;return;}
  const d=$('#desk'),w=p.offsetWidth,h=p.offsetHeight,x0=p.offsetLeft,y0=p.offsetTop,cl=(t,o,s,W)=>s*z<=W?(W-s*z)/2-o:Math.min(20-o,Math.max(W-20-s*z-o,t));
  const tx=cl(d.clientWidth/2-(x0+at[0]*w*z),x0,w,d.clientWidth),ty=cl(d.clientHeight*.45-(y0+at[1]*h*z),y0,h,d.clientHeight);p.style.transform=`translate(${tx}px,${ty}px) scale(${z})`;zoomed=1;$('.zoomout').hidden=false;}
$('#desk').addEventListener('scroll',e=>{e.currentTarget.scrollTop=0;e.currentTarget.scrollLeft=0;});
/* phones: one comfortable input at the bottom, the words land on the page */
function dock(e,f){$$('.dock').forEach(d=>d.remove());$$('.fl.on').forEach(x=>x.classList.remove('on'));e.classList.add('on');$('.page').classList.add('calm');near(f,D.p[n]);
  const d=document.createElement('div');d.className='dock';const i=document.createElement(f[1]===2?'textarea':'input');i.value=val(f);i.setAttribute('aria-label','Write on the page');i.enterKeyHint='done';const b=document.createElement('button');b.textContent='Done';
  const end=()=>{d.remove();e.classList.remove('on');zoom(null);};b.onclick=end;i.oninput=()=>put(f,i.value);i.onkeydown=k=>{if(k.key==='Enter'&&f[1]!==2)end();};d.append(i,b);document.body.append(d);i.focus({preventScroll:true});}
$('#who').addEventListener('input',()=>{name=$('#who').value;if(box)box.rename();else fill();});

/* ---- coloring ---- */
const mem={};let pen=0,shown=0;
function color(p,pg){tip(touch?'Tap a shape to color it':'Click a shape to color it','Pick a pencil, then a shape. This is one of the pages in the file.');
  const W=pg.w,H=pg.h,N=W*H,cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.style.cursor='crosshair';cv.setAttribute('aria-label','Coloring page');p.append(cv);
  const g=cv.getContext('2d',{willReadFrequently:true}),me=job,at=n,st=mem[P.c+n]=mem[P.c+n]||{lay:new Uint8ClampedArray(N*3).fill(255),undo:[]};
  let art=null,out,runs=[],raf=0;const seen=new Uint8Array(N),q=new Int32Array(N),base=new Image();
  async function build(){const c=document.createElement('canvas');await LKP.paint(c,P.c,at,val,{img:base});if(me!==job)return;const d=c.getContext('2d').getImageData(0,0,W,H).data,a=new Uint8ClampedArray(N);for(let i=0;i<N;i++)a[i]=(d[i*4]*3+d[i*4+1]*6+d[i*4+2])/10;art=a;out=g.createImageData(W,H);redraw();}
  const px=i=>{const a=art[i]/255,l=st.lay,o=out.data;o[i*4]=l[i*3]*a;o[i*4+1]=l[i*3+1]*a;o[i*4+2]=l[i*3+2]*a;o[i*4+3]=255;};
  const redraw=()=>{for(let i=0;i<N;i++)px(i);g.putImageData(out,0,0);};
  /* flood one white shape, then run the pencil two pixels under the line */
  function region(s){if(art[s]<140)return null;seen.fill(0);let a=0,b=0;q[b++]=s;seen[s]=1;
    const nb=(i,f)=>{const x=i%W;if(x)f(i-1);if(x<W-1)f(i+1);if(i>=W)f(i-W);if(i<N-W)f(i+W);};
    while(a<b)nb(q[a++],j=>{if(!seen[j]&&art[j]>=140){seen[j]=1;q[b++]=j;}});
    const area=b;let from=0;for(let r=0;r<2;r++){const to=b;for(let k=from;k<to;k++)nb(q[k],j=>{if(!seen[j]){seen[j]=1;q[b++]=j;}});from=to;}const o=q.slice(0,b);o.area=area;return o;}
  function pour(r,h,fast){const c=[1,3,5].map(k=>parseInt(h.slice(k,k+2),16)),old=new Uint8Array(r.length*3);for(let k=0;k<r.length;k++){const i=r[k]*3;old[k*3]=st.lay[i];old[k*3+1]=st.lay[i+1];old[k*3+2]=st.lay[i+2];}
    st.undo.push([r,old]);if(st.undo.length>40)st.undo.shift();runs.push({q:r,c,k:0,step:reduce?1e9:Math.max(700,r.length/(fast?10:22)|0)});if(!raf)raf=requestAnimationFrame(step);}
  function step(){raf=0;let x0=W,y0=H,x1=-1,y1=-1;for(const r of runs){const e=Math.min(r.q.length,r.k+r.step);for(;r.k<e;r.k++){const i=r.q[r.k];st.lay[i*3]=r.c[0];st.lay[i*3+1]=r.c[1];st.lay[i*3+2]=r.c[2];px(i);const x=i%W,y=i/W|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}}
    if(x1>=0)g.putImageData(out,0,0,x0,y0,x1-x0+1,y1-y0+1);runs=runs.filter(r=>r.k<r.q.length);if(runs.length)raf=requestAnimationFrame(step);}
  cv.onclick=e=>{if(!art)return;const r=cv.getBoundingClientRect(),x=Math.min(W-1,(e.clientX-r.left)/r.width*W|0),y=Math.min(H-1,(e.clientY-r.top)/r.height*H|0);let s=y*W+x;if(art[s]<140)for(let k=1;k<9;k++){const t=[s-k,s+k,s-k*W,s+k*W].find(j=>j>0&&j<N&&art[j]>=140);if(t){s=t;break;}}const R=region(s);if(R)pour(R,COLS[pen]);};
  const c=$('#ctl');c.hidden=false;c.innerHTML='<div class="pal" role="group" aria-label="Pencils"></div><div class="tools" style="margin-top:16px"><button class="tb hot">Color it for me</button><button class="tb">Undo</button></div>';
  COLS.forEach((h,i)=>{const b=document.createElement('button');b.style.background=h;b.setAttribute('aria-label','Pencil '+(i+1));b.setAttribute('aria-pressed',i===pen);b.onclick=()=>{pen=i;[...c.querySelectorAll('.pal button')].forEach((x,k)=>x.setAttribute('aria-pressed',k===i));};c.querySelector('.pal').append(b);});
  const [auto,undo]=c.querySelectorAll('.tb');
  undo.onclick=()=>{runs=[];const u=st.undo.pop();if(!u)return;const [r,o]=u;for(let k=0;k<r.length;k++){const i=r[k];st.lay[i*3]=o[k*3];st.lay[i*3+1]=o[k*3+1];st.lay[i*3+2]=o[k*3+2];px(i);}g.putImageData(out,0,0);};
  auto.onclick=async()=>{if(!art)return;auto.disabled=true;const done=new Uint8Array(N),pts=[];for(let y=9;y<H-9;y+=9)for(let x=9;x<W-9;x+=9)pts.push(y*W+x);for(let i=pts.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[pts[i],pts[j]]=[pts[j],pts[i]];}
    const blank=s=>st.lay[s*3]+st.lay[s*3+1]+st.lay[s*3+2]===765,bg=region(5*W+5);if(bg){if(blank(5*W+5))pour(bg,['#FDF1D3','#E3F0F7','#F8E6EA','#E8F2E1'][Math.random()*4|0],1);bg.forEach(i=>done[i]=1);}
    let last=-1,m=0;for(const s of pts){if(me!==job||!cv.isConnected||m>220)break;if(done[s]||art[s]<140||!blank(s))continue;const r=region(s);if(!r)continue;r.forEach(i=>done[i]=1);if(r.area<130)continue;let k;do k=Math.random()*12|0;while(k===last);last=k;pour(r,COLS[k],1);m++;await new Promise(f=>setTimeout(f,reduce?0:m<14?110:34));}auto.disabled=false;};
  box={cv,rename(){const f=pg.f.find(f=>re()&&re().test(f[0]));if(f&&art){const y0=f[3]*H/1e4|0,y1=Math.min(H,(f[3]+f[5])*H/1e4|0),x0=Math.max(1,f[2]*W/1e4|0),x1=Math.min(W,(f[2]+f[4])*W/1e4|0);for(let y=y0;y<y1;y++){const e=(y*W+x0-1)*3;for(let x=x0;x<x1;x++){const i=(y*W+x)*3;st.lay[i]=st.lay[e];st.lay[i+1]=st.lay[e+1];st.lay[i+2]=st.lay[e+2];}}st.undo=[];}build();},reset(){runs=[];st.lay.fill(255);st.undo=[];redraw();}};
  base.onload=()=>build().then(()=>{if(!shown&&!reduce){shown=1;setTimeout(()=>auto.isConnected&&!st.undo.length&&auto.click(),500);}});LKS(base,src(n));}

/* ---- photos ---- */
function photos(){$('#save').hidden=$('#clear').hidden=true;const N=P.ph||0,list=window.LKPH||(N?[...Array(N)].map((_,i)=>src(i)):[cover(P)]);
  if(list.length>1)list.forEach((s,i)=>thumb(s,'Photo '+(i+1),()=>pick(i)));else{$('#thumbs').hidden=true;$('#desk').classList.add('tall');}
  arrows();if(list.length<2)$$('.nx').forEach(b=>b.hidden=true);
  pick=i=>{n=i;mark();const im=new Image(),me=job;im.onload=()=>{if(me!==job||n!==i)return;const p=newPage(im.naturalWidth,im.naturalHeight);p.append(im);im.alt=`${P.n}, photo ${i+1}`;im.style.cursor='zoom-in';im.onclick=closer(p,1.9);};LKS(im,list[i]);};
  pick(0);tip('Look closer',`${touch?'Tap':'Click'} the picture where you want to see more.`);}

addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const d=e.key==='ArrowRight'?'.nx.r':e.key==='ArrowLeft'?'.nx.l':0;if(d&&$(d)&&!$(d).disabled&&!$(d).hidden)$(d).click();if(e.key==='Escape'&&zoomed)zoom(null);});
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{const p=$('.page');if(p&&!$('.dock')){const [a,b]=fit(...p._r);p.style.width=a+'px';p.style.height=b+'px';if(zoomed)zoom(null);}},120);});
$('#save').onclick=async()=>{try{let c;if(X&&X.canvas)c=await X.canvas();else if(box)c=box.cv;else{c=document.createElement('canvas');await LKP.paint(c,P.c,n,val);}await lkSave(await lkBlob(c),`larklock-${P.c.toLowerCase()}-${n+1}.png`);say('Saved as a picture.');}catch(e){say(/abort|cancel/i.test(String(e))?'':'This browser would not save the picture.');}};
$('#clear').onclick=()=>{if(X&&X.reset)return X.reset();if(box)return box.reset();vals={};D.p.forEach(p=>p.f.forEach(f=>{if(f[1]!==1&&val(f))vals[f[0]]='';}));if(P.nm){name='';$('#who').value='';}show();};
addEventListener('hashchange',()=>{open();scrollTo(0,0);});open();
})();
