/* One real PDF page on screen: small preview image + the file's own form fields, in the file's own positions. */
/* pictures: one by one from ../media */
(()=>{const got={},key=p=>{const m=p.match(/media\/(shop|gal|look|light|make)\/([^/.]+)/);return m&&(m[1]==='shop'||m[1]==='light'?m[1]+'/'+m[2]:m[1]==='make'?'make':'p/'+m[2]);};
const pack=n=>got[n]=got[n]||new Promise((ok,no)=>{const s=document.createElement('script');s.src=`pack/${String(n).padStart(2,'0')}.js`;s.onload=ok;s.onerror=()=>{delete got[n];no(Error('pack '+n));};document.head.append(s);});
const need=p=>{const k=window.LKPK&&key(p),n=k&&LKPK[k];return n?pack(n).then(()=>LKB[p.split('media/')[1]]||p):Promise.resolve(p);};
let io;const go=(el,p)=>{const w=el._w=p;need(p).then(u=>{if(el._w===w)el.src=u;},()=>el.onerror&&el.onerror());};
window.LKS=(el,p)=>{if(!window.LKPK||!key(p)){el.src=p;return;}if(el.loading==='lazy'){io=io||new IntersectionObserver(E=>E.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);go(e.target,e.target._p);}}),{rootMargin:'500px'});el._p=p;io.observe(el);}else go(el,p);};
LKS.need=need;LKS.pack=c=>window.LKPK&&LKPK['p/'+c]?pack(LKPK['p/'+c]):null;})();
(()=>{
const FT={s:'Arial,Helvetica,sans-serif',m:'"Courier New",Courier,monospace',r:'"Times New Roman",Times,serif',O:'LarklockOutline,Arial',P:'LarklockPigpen,monospace'};
const font=f=>{const k=f==='Out'?'O':f==='Pig'?'P':f.startsWith('Co')?'m':f.startsWith('Ti')?'r':'s';return{fam:FT[k],b:/Bo|BI/.test(f),i:/It|Ob|BI/.test(f),k};};
const wait={};
const load=c=>(window.LKL&&LKL[c])?Promise.resolve(LKL[c]):wait[c]=wait[c]||LKS.pack(c)?.then(()=>LKL[c]||Promise.reject(Error(c)))||new Promise((ok,no)=>{const s=document.createElement('script');s.src=`/media/look/${c}/d.js`;s.onload=()=>LKL[c]?ok(LKL[c]):no(Error(c));s.onerror=()=>{delete wait[c];no(Error(c));};document.head.append(s);});
const mc=document.createElement('canvas').getContext('2d');
const tw=(t,px,F)=>{mc.font=`${F.i?'italic ':''}${F.b?'700 ':''}${px}px ${F.fam}`;return mc.measureText(t).width;};
/* text size as Acrobat does it: fixed size, or fitted to the box when the file says auto. Units: 1/10000 of page width. */
const size=(f,t,pg)=>{const F=font(f[8]),h=f[5]*pg.h/pg.w;if(f[6])return f[6];let s=h*(F.k==='O'?.86:.72);const w=tw(t||'M',100,F)/100;return Math.min(s,f[4]*.96/Math.max(w,.2));};
const css=(f,pg)=>{const F=font(f[8]);return`left:${f[2]/100}%;top:${f[3]/100}%;width:${f[4]/100}%;height:${f[5]/100}%;color:#${f[7]};font-family:${F.fam.replace(/"/g,"'")};${F.b?'font-weight:700;':''}${F.i?'font-style:italic;':''}text-align:${['left','center','right'][f[9]]||'left'};`;};
/* draw a finished page to a canvas (saving, and the small tiles) */
const img=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;LKS(i,src);});
async function paint(cv,c,n,vals,o={}){const d=await load(c),pg=d.p[n],im=o.img||await img(`/media/look/${c}/${n+1}.webp`);
  const W=o.w||pg.w,k=W/1e4,H=Math.round(W*pg.h/pg.w);cv.width=W;cv.height=H;const g=cv.getContext('2d');g.drawImage(im,0,0,W,H);
  if(pg.f.some(f=>/Out|Pig/.test(f[8]||'')))await Promise.all([document.fonts.load('40px LarklockOutline'),document.fonts.load('40px LarklockPigpen')]);
  for(const f of pg.f){const v=vals(f);if(!v)continue;const y0=f[3]*H/1e4,h=f[5]*H/1e4,x=f[2]*k,w=f[4]*k;
    if(f[1]===1){tick(g,x,y0,w,h);continue;}
    const F=font(f[8]),s=size(f,v,pg)*k;g.save();g.beginPath();g.rect(x,y0-h*.25,w,h*1.5);g.clip();g.fillStyle='#'+f[7];g.font=`${F.i?'italic ':''}${F.b?'700 ':''}${s}px ${F.fam}`;g.textAlign=['left','center','right'][f[9]]||'left';
    const px=f[9]===1?x+w/2:f[9]===2?x+w-2*k*10:x+k*30;
    if(f[1]===2){g.textBaseline='top';let yy=y0+s*.3;for(const para of v.split('\n')){let ln='';for(const wd of para.split(' ')){if(ln&&g.measureText(ln+' '+wd).width>w-k*60){g.fillText(ln,px,yy);yy+=s*1.2;ln=wd;}else ln=ln?ln+' '+wd:wd;}g.fillText(ln,px,yy);yy+=s*1.2;}}
    else{g.textBaseline='alphabetic';const m=g.measureText('Hg');g.fillText(v,px,y0+h/2+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);}g.restore();}
  return cv;}
function tick(g,x,y,w,h){g.save();g.strokeStyle='#1d3f8f';g.lineWidth=Math.max(1.4,w*.15);g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(x+w*.16,y+h*.55);g.lineTo(x+w*.42,y+h*.82);g.lineTo(x+w*.98,y+h*.04);g.stroke();g.restore();}
const ff=document.createElement('style');ff.textContent='@font-face{font-family:LarklockOutline;src:url(/media/fonts/outline.woff2) format("woff2")}@font-face{font-family:LarklockPigpen;src:url(/media/fonts/pigpen.woff2) format("woff2")}';document.head.append(ff);
window.LKP={load,paint,css,size,font,img};
})();
