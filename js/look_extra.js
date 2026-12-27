/* Hands-on demos that are not PDF pages register here: LKX[code or action] = ctx => ({stop,canvas,reset}) */
(()=>{
const LKX=window.LKX={};
const el=LKX.el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e;};
/* one small form: [{k,t,l,v,...}] => live values object */
LKX.ui=(box,spec,on)=>{const v={},set={};box.innerHTML='';let id=0;
  for(const s of spec){const r=el('div','r');v[s.k]=s.v;const i='u'+(id++)+s.k;
    if(s.t==='seg'){r.append(el('span','lb',s.l));const g=el('div','seg');g.setAttribute('role','group');g.setAttribute('aria-label',s.l);const bs=s.o.map(([k,t])=>{const b=el('button','',t);b.type='button';b.onclick=()=>{set[s.k](k);on(v,s.k);};g.append(b);return [k,b];});set[s.k]=x=>{v[s.k]=x;bs.forEach(([k,b])=>b.setAttribute('aria-pressed',k===x));};set[s.k](s.v);r.append(g);}
    else if(s.t==='btn'){const b=el('button','tb'+(s.hot?' hot':''),s.l);b.type='button';b.onclick=()=>s.f(v,set,b);r.append(b);}
    else if(s.t==='file'){r.append(el('span','lb',s.l));const b=el('label','tb',s.b);b.style.cssText='display:inline-block;cursor:pointer;margin:0';const f=el('input');f.type='file';f.accept='image/*';f.style.cssText='position:absolute;opacity:0;width:1px;height:1px';f.onchange=()=>{const q=f.files[0];if(q){const m=new Image();m.onload=()=>s.f(m);m.src=URL.createObjectURL(q);}f.value='';};b.append(f);r.append(b);}
    else{const l=el('label','',s.l);l.htmlFor=i;r.append(l);const e=el('input');e.type=s.t;e.id=i;for(const a of ['min','max','step'])if(s[a]!=null)e[a]=s[a];if(s.max==null&&s.len)e.maxLength=s.len;e.value=s.v;e.spellcheck=false;e.autocomplete='off';let o=null;if(s.t==='range'){o=el('output');l.append(o);}
      const num=s.t==='range'||s.t==='number',show=()=>{if(o)o.textContent=s.f?s.f(v[s.k]):v[s.k];};e.oninput=()=>{v[s.k]=num?+e.value||0:e.value;show();on(v,s.k);};set[s.k]=x=>{v[s.k]=x;e.value=x;show();};show();r.append(e);}
    box.append(r);}
  v._set=set;return v;};
/* a drawn sheet of paper on the counter; draw(g,w,h) in design units */
LKX.sheet=(c,w,h,draw,k=2)=>{const p=c.page(w,h),cv=el('canvas');cv.width=w*k;cv.height=h*k;cv.setAttribute('role','img');cv.setAttribute('aria-label',c.P.n);p.append(cv);const g=cv.getContext('2d');let q=0;const go=()=>{q=0;if(!c.alive())return;g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,w,h);draw(g,w,h);};
  const api={cv,p,g,again(){if(!q){q=1;requestAnimationFrame(go);}},canvas:()=>cv,at:e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*w,(e.clientY-r.top)/r.height*h];}};
  Promise.all(['600 20px Cinzel','500 20px "Cormorant Garamond"','italic 500 20px "Cormorant Garamond"','500 20px Manrope','700 20px Manrope','20px "Great Vibes"','20px "DM Serif Display"'].map(f=>document.fonts.load(f).catch(()=>0))).then(go);go();return api;};
/* centered text that shrinks to fit */
LKX.txt=(g,t,x,y,s,f,max,al='center',sp=0)=>{g.textAlign=al;g.letterSpacing=sp+'px';let z=s;const F=()=>g.font=f.replace('$',z);F();if(max){const w=g.measureText(t).width;if(w>max){z*=max/w;F();}}g.fillText(t,x,y);g.letterSpacing='0px';return z;};
/* the shop photos, one tap away from any live demo */
LKX.photos=c=>{const P=c.P,n0=P.ph||P.p,w=P.ph?['photo','gal']:['page','look'];if(!n0)return;const v=el('div');v.style.cssText='position:absolute;inset:0;display:none;place-items:center;background:rgba(0,0,0,.72);z-index:8;cursor:pointer';const row=el('div','tools r'),b=el('button','tb',n0>1?`See the ${w[0]}s`:`See the ${w[0]}`),z=el('button','tb','Back to the demo');z.hidden=true;let n=-1;
  const show=()=>{n=(n+1)%n0;v.innerHTML='';const i=new Image();LKS(i,`/media/${w[1]}/${P.c}/${n+1}.webp`);i.alt=`${P.n}, ${w[0]} ${n+1}`;i.style.cssText='max-width:94%;max-height:92%;position:absolute;border-radius:4px;box-shadow:0 20px 60px #000a';v.append(i);if((P.c==='WAL'||P.c==='WBL')&&n>2){/* these close-ups come from the 24 in file */const q=el('div','','24 in version of the same map shown');q.style.cssText='position:absolute;left:50%;top:18px;white-space:nowrap;transform:translateX(-50%);background:#0C1310;color:#F6F1E7;border-radius:99px;padding:9px 18px;font-size:15px;max-width:90%;text-align:center';v.append(q);}v.style.display='grid';z.hidden=false;b.hidden=n0<2;b.textContent='Next '+w[0];if(innerWidth<=1000)c.desk.scrollIntoView({block:'nearest'});};
  const off=()=>{v.style.display='none';z.hidden=true;b.hidden=false;b.textContent=n0>1?`See the ${w[0]}s`:`See the ${w[0]}`;n=-1;};b.onclick=show;z.onclick=off;v.onclick=()=>n0>1?show():off();c.desk.append(v);row.append(b,z);c.ctl.hidden=false;c.ctl.append(row);};
LKX.day=d=>new Date(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8,10),12);
LKX.add=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x;};
LKX.fmt=(d,o={month:'short',day:'numeric'})=>d.toLocaleDateString('en-US',o);
LKX.usd=n=>(n<0?'-$':'$')+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
})();
