/* The spreadsheet window: typing, dragging, explaining, tabs and shelf. Nothing typed here is sent or stored. */
(()=>{
const $=(q,e=document)=>e.querySelector(q),$$=(q,e=document)=>[...e.querySelectorAll(q)];
const C=SHEETS_CALC,D=C.D,P=C.P,M=SHEETS_MODELS,{esc,f0,pc,md,owes,today,COL}=SHEETS_UTIL,FILES=SHEETS_FILES,START=SHEETS_START,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
START.couples.tx=window.SHEETS_TX||[];
const MF=['January','February','March','April','May','June','July','August','September','October','November','December'],NUM={money:1,pct:1,int:1};
const ROOM={debt:'#14243A',mortgage:'#1A2B35',paycheck:'#3A1D15',couples:'#3E2616',funds:'#132E3C',wedding:'#26342A','wedding-planner':'#26342A','guest-list':'#2C342B',seating:'#33291C',annual:'#1A3026',adhd:'#46260C',biweekly:'#23302A',expenses:'#2A2823',inventory:'#0D2D30',content:'#2B2444',christmas:'#10261C'};
const iso=n=>new Date(n*864e5).toISOString().slice(0,10);
const show=(t,v)=>v==null||v===''?'':t==='pct'?(Math.round(v*1e5)/1e3)+'%':t==='money'?(+v).toLocaleString('en-US',{maximumFractionDigits:2}):t==='date'?iso(v):String(v);
const read=(t,x)=>{if(t==='text')return x.slice(0,40);if(t==='date'){const a=x.split('-').map(Number);return a[0]>1900&&a[0]<2200?D(...a):null;}const v=Math.abs(parseFloat(String(x).replace(/[^0-9.]/g,'')))||0;return t==='pct'?Math.min(v,100)/100:t==='int'?Math.min(Math.round(v),5000):Math.min(v,1e8);};
const get=(o,p)=>p.split('.').reduce((a,k)=>a?.[k],o),put=(o,p,v)=>{const a=p.split('.'),l=a.pop();a.reduce((x,k)=>x[k],o)[l]=v;};

const win=$('.win'),cells=$('.cells'),kp=$('.kp'),pl=$('.pl'),tb=$('.tb'),why=$('.why'),res=$('.res'),tabs=$('.tabs'),pic=$('.pic');
const S={},ST={},OPEN={},shown={};let id=null,R=null,cur=null,tw=0,svgNow='',knob=null,used=false,kv=[];
const HINT='Cream cells are yours. Click any number to see where it comes from.';
const say=(t,on)=>{why.textContent=t;why.classList.toggle('on',!!on);};
const nextMonth=()=>{const p=P(today);return C.edate(D(p.y,p.m,1),1);};
/* an empty sheet: the same cells with nothing in them */
function blank(m){const s=structuredClone(START[m]),zero=(k)=>{if(k in s)s[k]=0;};
 ['extra','loan','rate','home','homeNow','pmi','escrow','lump','once','pay','save','open','payA','payB','ownA','ownB','income','total','guests'].forEach(zero);if('who'in s)s.who='';
 if(m==='debt'){s.debts=[0,1,2].map(()=>({n:'',b:0,a:0,m:0}));s.first=nextMonth();}
 if(m==='mortgage'){s.first=nextMonth();s.from=s.first;}
 if(m==='paycheck')s.bills=['Rent','Electric','Phone','Groceries'].map((n,i)=>({n,c:'Other',f:i===3?'Every paycheck':'Monthly',d:1,a:0}));
 if(m==='couples'){s.budget.forEach(b=>b.a=0);s.tx=[];s.a='Partner A';s.b='Partner B';}
 if(m==='funds')s.funds=['Emergency fund','Car repairs','Vacation'].map(n=>({n,g:0,b:0,used:0,start:today,due:today+365}));
 if(m==='wedding'){s.cats.forEach(c=>c.e=0);s.per.forEach(c=>c.a=0);s.date=today+365;}return s;}

function field(p,l,t,opt,v){const a=`data-p="${p}" data-t="${t}" aria-label="${esc(l)}"`;
 if(t==='select')return`<select class="cl" ${a}>${opt.map(o=>`<option${o===v?' selected':''}>${o}</option>`).join('')}</select>`;
 if(t==='month')return`<select class="cl" ${a}>${MF.map((o,i)=>`<option value="${i+1}"${i+1===v?' selected':''}>${o}</option>`).join('')}</select>`;
 if(t==='date')return`<input class="cl" type="date" ${a} value="${v==null?'':iso(v)}">`;
 return`<input class="cl${NUM[t]?' r':''}" ${a}${NUM[t]?' inputmode="decimal"':''} autocomplete="off" spellcheck="false" data-s="${opt||''}" value="${esc(show(t,v))}">`;}
function build(){const s=S[id];cells.innerHTML=M[id].cells(s).map((g,gi)=>{
  if(g.x)return`<h2>${g.h}</h2><div class="ex" data-p="ex"><input class="cl" data-x="n" aria-label="What was it" placeholder="Dinner out" autocomplete="off"><input class="cl r" data-x="a" inputmode="decimal" aria-label="Amount" placeholder="Amount" autocomplete="off"><select class="cl" data-x="by" aria-label="Who paid"><option value="A">${esc(s.a)} paid</option><option value="B">${esc(s.b)} paid</option><option value="J">Joint account paid</option></select><select class="cl" data-x="to" aria-label="Who it was for"><option value="S">For both</option><option value="A">For ${esc(s.a)}</option><option value="B">For ${esc(s.b)}</option></select></div><div class="tools"><button class="bt" data-act="tx" type="button">Add it</button></div>`;
  if(g.r)return`<h2>${g.h}</h2>`+g.r.map(([k,l,t,o])=>`<div class="rw"><label>${esc(l)}</label>${field(k,l,t,o,s[k])}</div>`).join('');
  const rows=s[g.p],few=g.few&&!OPEN[id+gi]?Math.min(g.few,rows.length):rows.length;
  const td=(r,i)=>([k,l,t,,step])=>t==='st'?`<td class="st">${esc(r[k])}</td>`:t==='due'?(r.f==='Monthly'?`<td>${field(`${g.p}.${i}.d`,`${r.n||'New'}: due day`,'int',1,r.d)}</td>`:`<td class="st" style="text-align:right;font-size:12.5px;color:#5D6975">${r.f==='Every paycheck'?'each pay':md(r.date)}</td>`):`<td>${field(`${g.p}.${i}.${k}`,`${r.n||'New'}: ${l}`,t,step,r[k])}</td>`;
  return`<h2>${g.h}</h2><table class="g"><colgroup>${g.c.map(c=>`<col style="width:${c[3]}%">`).join('')}</colgroup><thead><tr>${g.c.map(c=>`<th>${c[1]}</th>`).join('')}</tr></thead><tbody>${rows.slice(0,few).map((r,i)=>`<tr>${g.c.map(td(r,i)).join('')}</tr>`).join('')}</tbody></table><div class="tools">${few<rows.length?`<button class="lk" type="button" data-more="${gi}">Show all ${rows.length}</button>`:''}${g.max&&rows.length<g.max?`<button class="lk" type="button" data-add="${gi}">${g.add}</button>`:''}</div>`;}).join('')
 +'<div class="tools end"><button class="lk" type="button" data-act="blank">Clear and use my numbers</button><button class="lk" type="button" data-act="example">Example</button><button class="lk" type="button" data-act="save">Save a picture</button></div><p class="priv">Your numbers stay in this browser tab. Nothing is sent or stored.</p>';}

const lerp=(a,b,t)=>typeof b==='number'?(typeof a==='number'?a+(b-a)*t:b):Array.isArray(b)?(Array.isArray(a)&&a.length===b.length?b.map((x,i)=>lerp(a[i],x,t)):b):b;
const mix=(a,b,t)=>{const o={};for(const k in b)o[k]=k[0]==='_'?b[k]:lerp(a?.[k],b[k],t);return o;};
function paint(v){const m=M[id],w=pl.clientWidth,h=m.hh||(w<560?250:300);if(!w)return;const g=m.draw(v,w,h,S[id],ST[id]);svgNow=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="Arial,Helvetica,sans-serif">${g.svg}</svg>`;
 let sv=$('.sv',pl);if(!sv){pl.innerHTML='<div class="sv" aria-hidden="true"></div>';sv=$('.sv',pl);knob=null;}sv.innerHTML=svgNow;
 if(g.knob){if(!knob){knob=document.createElement('button');knob.type='button';knob.className='knob'+(used?'':' new');knob.setAttribute('role','slider');pl.appendChild(knob);bind(knob);}
  knob.hidden=false;knob.style.left=g.knob.x+'px';knob.style.top=g.knob.y+'px';knob._to=g.knob.to;knob.setAttribute('aria-label',g.knob.lab);knob.setAttribute('aria-valuetext',g.knob.txt);knob.setAttribute('aria-valuenow',Math.round(m.at(S[id],R,ST[id])));}
 else if(knob)knob.hidden=true;}
const val=k=>typeof k[1]==='object'?k[1].v:0;
function numbers(ks,from,t){ks.forEach((k,i)=>{if(typeof k[1]==='object')$('b',kp.children[i]).textContent=f0(lerp(from[i]||0,k[1].v,t));});}
function update(ms=480,quiet){const m=M[id],s=S[id];R=m.calc(s);const ks=m.k(s,R);
 $('.out h3').textContent=m.title(s);$('.ss').textContent=m.sub(s,R);
 if(kp.children.length!==8)kp.innerHTML=ks.map((_,i)=>`<button type="button" data-k="${i}" aria-pressed="false"><i></i><b></b><small></small></button>`).join('');
 ks.forEach((k,i)=>{const b=kp.children[i],nw=typeof k[1]==='object'?f0(k[1].v):k[1],was=b.dataset.v;b.style.setProperty('--c',COL[k[3]]);$('i',b).textContent=k[0];$('small',b).textContent=k[2];b.dataset.v=nw;if(typeof k[1]!=='object')$('b',b).textContent=k[1];if(was!==undefined&&was!==nw&&!quiet&&!still){b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit');}});
 const to=m.shape?m.shape(s,R,ST[id]):null,from=cur,k0=kv.length?kv:ks.map(val);cancelAnimationFrame(tw);
 const fin=()=>{numbers(ks,k0,1);kv=ks.map(val);if(to){cur=to;paint(to);}};
 if(m.dom)m.dom(pl,s,R);
 if(still||!ms)fin();else{const t0=performance.now(),step=n=>{const q=Math.min(1,Math.max(0,(n-t0)/ms)),e=1-Math.pow(1-q,3);if(q>=1)return fin();numbers(ks,k0,e);if(to){cur=mix(from,to,e);paint(cur);}tw=requestAnimationFrame(step);};tw=requestAnimationFrame(step);}
 const [a,b]=m.res(s,R,ST[id]);res.innerHTML=`${esc(a)}<b>${esc(b)}</b>`;
 const [h,hd,rows]=m.table(s,R,ST[id]),cell=(x,g)=>{const [v,c='',st='']=String(x).split('|');return`<${g}${c?` class="${c}"`:''}${st?` style="${st}"`:''}>${v}</${g}>`;};
 tb.innerHTML=`<h4>${esc(h)}</h4><table><thead><tr>${hd.map(x=>cell(x,'th')).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(x=>cell(x,'td')).join('')}</tr>`).join('')}</tbody></table>`;}

const cellOf=p=>$(`[data-p="${p}"]`,cells);
function sync(k){[].concat(k||[]).forEach(p=>{const e=cellOf(p);if(e)e.value=show(e.dataset.t,get(S[id],p));});}
let live=0;
function bind(b){let on=false;const go=v=>{used=true;b.classList.remove('new');sync(M[id].pull(S[id],v,ST[id]));update(0);};
 b.addEventListener('pointerdown',e=>{on=true;try{b.setPointerCapture(e.pointerId);}catch(_){}e.preventDefault();b.focus({preventScroll:true});say(id==='debt'||id==='mortgage'?'The page finds the extra payment that gets you there and types it into the cell for you.':HINT,1);});
 b.addEventListener('pointermove',e=>{if(!on||live)return;const x=e.clientX;live=requestAnimationFrame(()=>{live=0;if(b._to)go(b._to(x-pl.getBoundingClientRect().left));});});
 const end=()=>{on=false;};b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);
 b.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowDown:-1,ArrowRight:1,ArrowUp:1,PageUp:12,PageDown:-12}[e.key];if(!d)return;e.preventDefault();go(M[id].at(S[id],R,ST[id])+d);});}

function edit(e){const x=e.target,p=x.dataset.p,t=x.dataset.t;if(!p||!t)return;let v=t==='select'?x.value:t==='month'?+x.value:read(t,x.value);if(t==='date'&&v==null)return;if(id==='debt'&&p==='first')v=D(P(v).y,P(v).m,1);put(S[id],p,v);
 if(id==='paycheck'&&(p==='freq'||p==='first'))ST[id].i=undefined;if(p==='guests')ST[id].g=undefined;update();
 if(p==='freq'||(id==='couples'&&(p==='a'||p==='b')&&e.type==='change')){build();cellOf(p)?.focus();}}
cells.addEventListener('input',edit);cells.addEventListener('change',e=>{if(e.target.dataset.t==='text')edit(e);});
cells.addEventListener('focusin',e=>{const x=e.target;if(x.matches('input.cl:not([type=date])'))setTimeout(()=>x.select(),0);});
cells.addEventListener('click',e=>{if(e.target.matches('.g input[type=date]'))try{e.target.showPicker();}catch(_){}});
cells.addEventListener('focusout',e=>{const x=e.target;if(x.dataset.p&&NUM[x.dataset.t])x.value=show(x.dataset.t,get(S[id],x.dataset.p));});
cells.addEventListener('keydown',e=>{const x=e.target;if(!x.matches('input.cl'))return;
 if(e.key==='Enter'){e.preventDefault();if(x.dataset.x){$('[data-act=tx]',cells).click();return;}const a=$$('.cl',cells),i=a.indexOf(x);a[(i+(e.shiftKey?-1:1)+a.length)%a.length].focus();}
 else if((e.key==='ArrowUp'||e.key==='ArrowDown')&&NUM[x.dataset.t]){e.preventDefault();const st=+x.dataset.s||1,v=Math.max(0,get(S[id],x.dataset.p)+(e.key==='ArrowUp'?st:-st));put(S[id],x.dataset.p,Math.round(v*1e5)/1e5);x.value=show(x.dataset.t,get(S[id],x.dataset.p));if(x.dataset.p==='guests')ST[id].g=undefined;update(200);}});
cells.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const g=M[id].cells(S[id]),act=b.dataset.act;
 if(b.dataset.more){OPEN[id+b.dataset.more]=1;build();}
 else if(b.dataset.add){const q=g[b.dataset.add];OPEN[id+b.dataset.add]=1;S[id][q.p].push(structuredClone(q.blank));build();cellOf(`${q.p}.${S[id][q.p].length-1}.n`).focus();update(0);}
 else if(act==='blank'||act==='example'){S[id]=act==='blank'?blank(id):structuredClone(START[id]);ST[id]={};cur=null;build();if(act==='blank'){update(0);$('.cl',cells).focus();say('Empty and ready. Type your numbers in the cream cells.',1);}else{update(0);say(HINT);}}
 else if(act==='tx'){const q=k=>$(`[data-x=${k}]`,cells),a=read('money',q('a').value);if(!a){q('a').focus();say('Type an amount first.',1);return;}const n=q('n').value.trim()||'Dinner out',by=q('by').value,to=q('to').value;S[id].tx.push({n,a,by,to,c:'Dining out'});const nm={A:S[id].a,B:S[id].b,J:'The joint account',S:'both of you'};q('a').value='';q('n').value='';update();say(`${n}, ${f0(a)}: ${nm[by]} paid, for ${nm[to]}. ${Math.abs(R.bal)<.5?'You are even.':owes(S[id],R)+' '+f0(Math.abs(R.bal))+'.'}`,1);}
 else if(act==='save')save(b);});
kp.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=M[id].k(S[id],R)[b.dataset.k];$$('button',kp).forEach(x=>x.setAttribute('aria-pressed',x===b));say(`${k[0]}: ${k[4]}`,1);
 $$('.src',cells).forEach(x=>x.classList.remove('src'));void cells.offsetWidth;const ok=k[5].map(p=>new RegExp('^'+p.replace('.*.','\\.\\d+\\.')+'$'));$$('[data-p]',cells).filter(x=>ok.some(r=>r.test(x.dataset.p))).forEach(x=>(x.matches('.cl')?[x]:$$('.cl',x)).forEach(c=>c.classList.add('src')));});
pl.addEventListener('click',e=>{const j=e.target.closest('.jar');
 if(j){const i=+j.dataset.j,f=R.rows[i],own=S[id].funds.filter(q=>q.n)[i],a=f.pct>=1?0:Math.ceil(Math.min(f.left,f.mo||f.left));used=true;if(!a){say(f.g?`${f.n} is funded. ${f0(f.b)} is ready when you need it.`:`Type a goal for ${f.n} first.`,1);return;}
  own.b=Math.round((+own.b+a)*100)/100;j.classList.remove('drop');void j.offsetWidth;j.classList.add('drop');setTimeout(()=>j.classList.remove('drop'),620);sync(`funds.${S[id].funds.indexOf(own)}.b`);update();const q=R.rows[i];say(`${f0(a)} into ${f.n}. ${q.pct>=1?'That one is funded.':`${pc(q.pct)} funded, ${f0(q.left)} to go.`}`,1);}
 else if(id==='paycheck'&&knob&&!e.target.closest('.knob')){used=true;knob.classList.remove('new');M[id].pull(S[id],knob._to(e.clientX-pl.getBoundingClientRect().left),ST[id]);update(0);}});

async function save(b){const m=M[id],s=S[id],ks=m.k(s,R),W=1400,c=document.createElement('canvas'),g=c.getContext('2d');let ch=null,hh=0;
 if(m.shape){ch=new Image();ch.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svgNow);try{await ch.decode();hh=Math.min(620,(W-120)*ch.height/ch.width);}catch(_){ch=null;}}
 c.width=W;c.height=530+hh+(m.dom?R.rows.length*34+20:0);g.fillStyle='#fff';g.fillRect(0,0,W,c.height);g.fillStyle='#23395B';g.font='46px Georgia';g.fillText(m.title(s),60,92);g.font='21px Arial';g.fillStyle='#2F5D7C';g.fillText(m.sub(s,R),60,130);g.fillStyle='#D9A548';g.fillRect(60,148,W-120,3);
 ks.forEach((k,i)=>{const w=(W-120)/4,x=60+w*(i%4),y=176+(i>>2)*142;g.strokeStyle='#DDE3EA';g.strokeRect(x+.5,y+.5,w,126);g.fillStyle=COL[k[3]];g.fillRect(x,y,w,5);g.font='bold 16px Arial';g.fillStyle='#4C5966';g.fillText(k[0].toUpperCase(),x+16,y+34,w-30);g.font='38px Georgia';g.fillStyle=COL[k[3]];g.fillText(typeof k[1]==='object'?f0(k[1].v):k[1],x+16,y+78,w-30);g.font='italic 16px Arial';g.fillStyle='#5D6975';g.fillText(k[2],x+16,y+106,w-30);});
 if(ch)g.drawImage(ch,(W-hh*ch.width/ch.height)/2,480,hh*ch.width/ch.height,hh);
 if(m.dom)R.rows.forEach((f,i)=>{const y=486+i*34;g.fillStyle='#E8EEF2';g.fillRect(420,y,800,20);g.fillStyle=f.pct>=1?'#23795A':'#3E6A8A';g.fillRect(420,y,800*f.pct,20);g.fillStyle='#1F2A36';g.font='18px Arial';g.fillText(f.n,60,y+17,340);g.fillText(pc(f.pct),1240,y+17);});
 g.font='16px Arial';g.fillStyle='#5D6975';g.fillText('Made with '+FILES.find(f=>f.id===id).t+' · larklock.com',60,c.height-22);
 try{await lkSave(await lkBlob(c),`larklock-${id}.png`);b.textContent='Saved';}catch(_){b.textContent='Not saved';}setTimeout(()=>b.textContent='Save a picture',1800);}

/* ---------- tabs and shelf ---------- */
function look(i){const f=FILES.find(q=>q.id===id),t=i<0?null:f.tabs[i];win.classList.toggle('look',i>=0);$$('button',tabs).forEach(b=>b.setAttribute('aria-selected',+b.dataset.i===i));
 if(t){pic.innerHTML=`<p><span>${esc(t[0])} tab, with example entries</span><span>${i+1} of ${f.tabs.length}</span></p><div class="sc"><img src="/media/sheets/${t[1]}" width="${t[2]}" height="${t[3]}" alt="${esc(f.t)} spreadsheet, ${esc(t[0])} tab with example entries"></div>`;say(M[id]?'A picture of this tab in the file. “Live” takes you back to the cells.':`${f.t}. ${f.s}.`);new Image().src='/media/sheets/'+f.tabs[(i+1)%f.tabs.length][1];}
 else{say(HINT);update(0,1);}}
function open(x,scroll){const f=FILES.find(q=>q.id===x);if(!f)return;cancelAnimationFrame(tw);id=x;cur=null;kv=[];kp.innerHTML='';pl.innerHTML='';knob=null;document.documentElement.style.setProperty('--room',ROOM[x]);win.style.setProperty('--head',/wedding|guest|seat/.test(x)?'#4E6852':'#23395B');
 $$('.pick button').forEach(b=>{const on=b.dataset.id===x,p=b.parentNode;b.setAttribute('aria-pressed',on);if(on)p.scrollLeft=b.offsetLeft-p.offsetLeft-(p.clientWidth-b.offsetWidth)/2;});$('.fn').textContent=f.file;$('.get').href='https://larklock.etsy.com/listing/'+f.etsy;$('.get').setAttribute('aria-label',`Get this file: ${f.t}, on Etsy`);{const p=(window.CAT||[]).find(p=>p.e==f.etsy);$('.abt').href=p?'/shop/'+p.k+'/':'/shop/#d-money';}$('.incl').textContent=`The file has ${f.tabs.length} tabs and works in Excel and Google Sheets.`;
 const L=!!M[x];tabs.innerHTML=(L?'<button role="tab" type="button" data-i="-1">Live</button>':'')+f.tabs.map((t,i)=>`<button role="tab" type="button" data-i="${i}">${esc(t[0])}</button>`).join('');tabs.scrollLeft=0;
 if(L){S[x]??=structuredClone(START[x]);ST[x]??={};$('.ch h4').innerHTML=`${esc(M[x].ct[0])}<span>${esc(M[x].ct[1])}</span>`;build();look(-1);intro();}
 else{res.innerHTML=`${f.tabs.length} tabs<b>${esc(f.t)}</b>`;look(Math.max(0,f.tabs.findIndex(t=>t[0]!=='Start')));}
 if(scroll)$('#desk').scrollIntoView({behavior:still?'auto':'smooth'});}
/* first look: the finish line walks in from "no extra" to the example's extra, using the real sums */
function intro(){if(still||shown[id]||!['debt','mortgage'].includes(id))return;shown[id]=1;const m=M[id],z={...S[id],extra:0,lump:0,once:0},r=m.calc(z);cur=m.shape(z,r,ST[id]);kv=m.k(z,r).map(val);update(1500,1);}
tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(b)look(+b.dataset.i);});
tabs.addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(!d)return;const a=$$('button',tabs),n=a[(a.indexOf(document.activeElement)+d+a.length)%a.length];n.focus();n.click();});
$('.pick').innerHTML=FILES.filter(f=>M[f.id]).map(f=>`<button type="button" data-id="${f.id}">${f.t}</button>`).join('')+'<a href="#shelf">All 16 sheets ↓</a>';
$('.pick').addEventListener('click',e=>{const b=e.target.closest('button');if(b){history.replaceState(null,'','#'+b.dataset.id);open(b.dataset.id);}});
$('.cards').innerHTML=FILES.map(f=>`<button class="card" type="button" data-id="${f.id}"><span class="ph"><img src="/media/sheets/${f.id}_cover.webp" alt="" loading="lazy" width="760" height="570"></span><b>${esc(f.t)}</b><span class="d">${esc(f.s)}</span><span class="tg${M[f.id]?'':' lk2'}">${M[f.id]?'Try it live':`Look inside, ${f.tabs.length} tabs`} →</span></button>`).join('');
$('.cards').addEventListener('click',e=>{const b=e.target.closest('.card');if(b){history.replaceState(null,'','#'+b.dataset.id);open(b.dataset.id,1);}});
let rw=0;new ResizeObserver(()=>{if(pl.clientWidth!==rw){rw=pl.clientWidth;if(M[id]?.shape&&cur)paint(cur);}}).observe(pl);
const route=()=>{const h=location.hash.slice(1);return FILES.some(f=>f.id===h)?h:null;};addEventListener('hashchange',()=>{const h=route();if(h&&h!==id)open(h,1);});
open(route()||'debt');window.__sheets={S,open,look};
})();
