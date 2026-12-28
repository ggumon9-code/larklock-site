(()=>{
const $=s=>document.querySelector(s),reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,small=matchMedia('(max-width:980px)').matches;
const BY=Object.fromEntries(CAT.map(p=>[p.c,p]));
const G=[['games','Party games','For the table, the couch and the office'],['relief','Reliefs to carve','Models for a CNC router or a 3D printer'],['laser','Laser files','Boards, coins, coasters and ornaments'],['kids','For kids','First letters, routines and small wonders'],['color','Coloring','Pages for quiet afternoons'],['wedding','Weddings','From the first budget to the last dance'],['love','Gifts and love notes','Small things that say it well'],['money','Money','Spreadsheets and trackers that do the sums'],['work','Work and small business','For shops, hosts, nurses and job hunters'],['home','Home and habits','Planners for the ordinary week'],['care','Care and hard days','Calm pages for heavy subjects'],['maker','Sewing and making','Patterns and labels made to your size'],['blender','Blender add-ons','Tools for people who build in 3D']];
const DO={sheet:'Try the numbers',burn:'Burn a name into it',name:'Type a name',fill:'Fill it in',color:'Color a page',look:'Look inside',photo:'See the photos',light:'Turn it around',make:'Make one now',blender:'Try the idea',play:'Play a round',calc:'Try the numbers'};
const SETS={LBfull:1,LBfarmhouse:1,LBwildlife:1,LBgarden:1},href=p=>p.a==='sheet'?`/sheets/#${p.s}`:p.a==='burn'?`/laser/#board=${p.s}${p.c in SETS?'&set='+p.c:''}${name?'&name='+encodeURIComponent(name):''}`:`/shop/${p.k}/${p.nm&&name?'#'+encodeURIComponent(name):''}`;
let name='';
const n0=CAT.length;$('#lead').textContent=`${n0} things we make, and most of them open right here: write a name, fill in a page, color a picture, burn a board.`;

/* ---- pages with the name ---- */
const imgs={};
async function drawTile(cv,c,nm,W){ if(c.startsWith('LB')){return drawBoard(cv,BY[c].s,nm,W);}
  const p=BY[c],n=p.nm[2]-1,re=new RegExp(p.nm[0]),key=c+n,d=await LKP.load(c),im=imgs[key]=imgs[key]||await LKP.img(`/media/look/${c}/${n+1}.webp`);
  await LKP.paint(cv,c,n,f=>f[1]!==1&&re.test(f[0])?(nm||''):f[1]!==1&&f[10]?f[10]:'',{img:im,w:W});}
async function drawBoard(cv,m,nm,W){const b=BOARDS[m],im=imgs[m]=imgs[m]||await LKP.img(`/media/laser/${m}_maple.webp`);await document.fonts.load('700 40px "Cormorant Garamond"');
  const k=W/640;cv.width=W;cv.height=Math.round(b.h*k);const g=cv.getContext('2d');g.drawImage(im,0,0,W,cv.height);if(!nm)return;const[x,y,w,h,r]=b.rb;g.save();g.scale(k,k);g.translate(x,y);g.rotate(r*Math.PI/180);let s=h*.98;const F=()=>g.font=`700 ${s}px "Cormorant Garamond", serif`;F();const tw=g.measureText(nm).width;if(tw>w*.62){s*=w*.62/tw;F();}g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(58,26,10,.88)';g.fillText(nm,0,h*.03);g.restore();}
const FAN=small?[['K20',250,-120,0,-9],['LBwolf',190,20,14,2],['I',330,120,130,7],['K17',215,165,-60,10]]:[['K17',292,-268,-46,-11],['K19',300,250,-66,10],['LBwolf',226,238,96,15],['I',420,-190,170,-5],['K20',352,6,-18,2]];
const live=[];
for(const[c,w,x,y,r]of FAN){const a=document.createElement('a');a.className='sheet'+(c[0]==='L'?' board':'');a.style.cssText=`width:${w}px;--x:${x}px;--y:${y}px;--r:${r}deg`;a.setAttribute('aria-label',BY[c].n);const cv=document.createElement('canvas');a.append(cv);$('#fan').append(a);live.push({c,a,cv,w:Math.round(w*Math.min(devicePixelRatio||1,2)),vis:1});}
const rb=$('#ribbon');
for(const c of NAMED){const p=BY[c];if(!p)continue;const a=document.createElement('a');a.className='nt';a.innerHTML=`<div class="pg"><canvas></canvas></div><b></b><span></span>`;a.querySelector('b').textContent=p.n;a.querySelector('span').textContent=DO[p.a]==='Type a name'?p.t:DO[p.a];rb.append(a);live.push({c,a,cv:a.querySelector('canvas'),w:440,vis:0,rib:1});}
const io=new IntersectionObserver(es=>es.forEach(e=>{const l=live.find(l=>l.a===e.target);l.vis=e.isIntersecting;if(l.vis)queue(l);}),{rootMargin:'200px'});live.filter(l=>l.rib).forEach(l=>io.observe(l.a));
let q=new Set,busy=0;const queue=l=>{q.add(l);if(!busy)pump();};
async function pump(){busy=1;while(q.size){const l=q.values().next().value;q.delete(l);if(l.done===name+'|')continue;const n=name;try{await drawTile(l.cv,l.c,n,l.w);l.done=n+'|';if(l.rib){const r=l.cv.width/l.cv.height;l.cv.style.width=r>1?'86%':'auto';l.cv.style.height=r>1?'auto':'88%';}}catch(e){l.a.hidden=true;}await new Promise(requestAnimationFrame);}busy=0;}
function setName(n){name=n.trim().slice(0,14);$('#who2').textContent=name||'you';live.forEach(l=>{l.a.href=href(BY[l.c]);if(l.vis)queue(l);});document.querySelectorAll('.it[data-nm]').forEach(a=>a.href=href(BY[a.dataset.nm]));}
const who=$('#who');let auto=1;
who.addEventListener('input',()=>{auto=0;setName(who.value);});who.addEventListener('focus',()=>{if(auto){auto=0;who.value='';}});
$('#nm').addEventListener('submit',e=>{e.preventDefault();who.blur();$('#madeto').scrollIntoView({behavior:reduce?'auto':'smooth'});});
(async()=>{setName('');await new Promise(r=>setTimeout(r,150));while(busy)await new Promise(r=>setTimeout(r,40));$('#fan').classList.add('in');
  if(reduce){who.value='Emma';setName('Emma');return;}await new Promise(r=>setTimeout(r,700));for(const n of['Emma']){for(let i=1;i<=n.length;i++){if(!auto)return;who.value=n.slice(0,i);setName(who.value);await new Promise(r=>setTimeout(r,170));}}})();

/* ---- shelves ---- */
const sh=$('#shelves'),chips=$('#chips');let dep='',LIM=small?6:10;const openD=new Set;
const cov=p=>p.g==='blender'?{BL1:'/media/carvable_01.jpg',BL2:'/media/fk_01.jpg',BL3:'/media/sw_03.jpg'}[p.c]:`/media/shop/${p.c}.webp`;
const secs=G.map(([k,t,s])=>{const items=CAT.filter(p=>p.g===k),el=document.createElement('section');el.className='dep';el.id='d-'+k;
  el.innerHTML=`<div class="hd"><div><h2>${t}</h2><p>${s}</p></div></div><div class="grid"></div><p class="more"><button></button></p>`;const gr=el.querySelector('.grid');
  const cards=items.map(p=>{const a=document.createElement('a');a.className='it';a.href=href(p);if(p.nm||p.a==='burn')a.dataset.nm=p.c;a.innerHTML=`<div class="ph"><img loading="lazy" decoding="async" width="640" height="480" alt=""></div><span class="do d-${p.a}">${DO[p.a]}</span><h3></h3><p></p>`;LKS(a.querySelector('img'),cov(p));a.querySelector('h3').textContent=p.n;a.querySelector('p').textContent=p.t;gr.append(a);return{a,p,x:(p.n+' '+p.t+' '+t+' '+DO[p.a]+' '+k).toLowerCase()};});
  el.querySelector('button').onclick=()=>{openD.add(k);draw();cards[LIM]&&cards[LIM].a.focus({preventScroll:true});};sh.append(el);return{k,t,el,cards,n:items.length};});
/* the shelves, all in sight: a tile for each one, and the same list behind the button that stays with you */
const FACE={games:'G01',relief:'W1',laser:'LBdeer',kids:'K04',color:'K15',wedding:'W06',love:'V02',money:'N02',work:'K02',home:'R1M',care:'K01',maker:'Q8',blender:'BL1'},pick=$('#pick');
const fold=o=>{chips.hidden=!o;pick.setAttribute('aria-expanded',o);};
const choose=k=>{dep=k;$('#q').value='';draw();fold(false);history.replaceState(null,'',k?'#d-'+k:location.pathname+location.search);$('#all').scrollIntoView({behavior:reduce?'auto':'smooth'});};
const mk=(k,t,n,items)=>{const b=document.createElement('button');b.className='chip';b.type='button';b.dataset.k=k;b.innerHTML=`${t}<i>${n}</i>`;b.onclick=()=>{choose(k);pick.focus({preventScroll:true});};chips.append(b);
  const g=document.createElement('button');g.className='gt';g.type='button';g.dataset.k=k;g.innerHTML=(k?'<span class="ph"><img alt="" width="640" height="480"></span>':`<span class="ph every">${n}</span>`)+`<b>${t}</b><small>${k?n+(n===1?' file':k==='blender'?' add-ons':' files'):'All shelves together'}</small>`;if(k)LKS(g.querySelector('img'),cov(BY[FACE[k]]&&BY[FACE[k]].g===k?BY[FACE[k]]:items[0]));g.onclick=()=>choose(k);$('#gg').append(g);};
secs.forEach(s=>mk(s.k,s.t,s.n,s.cards.map(c=>c.p)));mk('','Everything',n0);
pick.onclick=()=>fold(chips.hidden);addEventListener('keydown',e=>{if(e.key==='Escape'&&!chips.hidden){fold(false);pick.focus();}});document.addEventListener('pointerdown',e=>{if(!chips.hidden&&!e.target.closest('.find'))fold(false);});
const SYN={xmas:'christmas',halloween:'halloween',stl:'relief',cnc:'relief',excel:'numbers',spreadsheet:'numbers',sheets:'numbers',hen:'hen',nurse:'nurse',print:''};
/* 'print' is a shelf of shelves: everything on paper */
const PR=['kids','color','wedding','love','money','work','home','care','maker'],inD=k=>!dep||dep===k||(dep==='print'&&PR.includes(k));
function draw(){const w=$('#q').value.trim().toLowerCase().split(/\s+/).filter(Boolean).map(t=>t.length>3?t.replace(/s$/,''):t);let tot=0;
  secs.forEach(s=>{const all=dep===s.k||openD.has(s.k)||w.length;let n=0;s.cards.forEach(c=>{const ok=inD(s.k)&&w.every(t=>c.x.includes(t)||(SYN[t]&&c.x.includes(SYN[t])));if(ok)n++;c.i=ok?n:0;});s.cards.forEach(c=>{c.a.hidden=!c.i||(!all&&n>LIM+2&&c.i>LIM);});tot+=n;s.el.hidden=!n;const b=s.el.querySelector('.more');b.hidden=all||n<=LIM+2;b.firstChild.textContent=`Show all ${n} in ${s.t}`;});
  $('#none').hidden=!!tot;document.querySelectorAll('.chip,.gt').forEach(b=>b.setAttribute('aria-pressed',!w.length&&b.dataset.k===dep));{const c=secs.find(q=>q.k===dep);pick.children[1].textContent=w.length?'Search results':c?c.t:dep==='print'?'Printables and planners':'Everything';pick.children[2].textContent=w.length?tot:c?c.n:dep==='print'?tot:n0;}}
$('#q').addEventListener('input',()=>{dep='';draw();const y=$('#all').offsetTop;if(scrollY>y+300)scrollTo(0,y);});$('#clr').onclick=()=>{$('#q').value='';dep='';draw();};
const h=location.hash.match(/^#d-(\w+)/);if(h)dep=h[1];const sq=new URLSearchParams(location.search).get('q');if(sq&&!h)$('#q').value=sq.slice(0,60);draw();addEventListener('hashchange',()=>{const m=location.hash.match(/^#d-(\w+)/);if(m){dep=m[1];$('#q').value='';draw();$('#all').scrollIntoView();}});if(h||sq)requestAnimationFrame(()=>$('#all').scrollIntoView());
})();
