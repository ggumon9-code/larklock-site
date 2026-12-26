/* Larklock party table: type the guest of honour's name once, pick the occasion, deal six of the thirty bingo cards.
   They are cards 01-06 of the real PDF, same words, same places; tap squares, a full line is a bingo. Nothing leaves the browser. */
(()=>{
const box=document.getElementById('table');if(!box)return;
const $=s=>box.querySelector(s),$$=s=>[...box.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const OCC={
 bach:{t:'Bachelorette',s:'party',g:'Games',sub:'24 games and 30 different bingo cards',lab:'BACHELORETTE BINGO',title:'Bachelorette bingo',lab2:'for the bride-to-be',who:'Bride-to-be',img:'/media/lk/G01_L.webp',id:'4630926769',
   c:{bg:'#FFF8FA',ink:'#2F2230',acc:'#C9A86A',dark:'#5C1E48',main:'#C8457F',soft:'#FBE3EE',line:'#E8C3D4',mute:'#9B8592',cbg:'#5C1E48',cfg:'#FFF3F7',cs:'#F59BC4',cl:'#E9CE97'}},
 baby:{t:'Baby Shower',s:'little',g:'Games',sub:'20 games and 30 different gift bingo cards',lab:'GIFT BINGO',title:'Baby shower bingo',lab2:'for mom-to-be',who:'Mom-to-be',img:'/media/lk/G02_L.webp',id:'4630928867',
   c:{bg:'#FBF8F2',ink:'#343832',acc:'#D0A86E',dark:'#4E6555',main:'#7E9C84',soft:'#E4EBE0',line:'#D3DDCF',mute:'#8E938B',cbg:'#DCE5D8',cfg:'#3F5547',cs:'#B98A55',cl:'#7E9C84'}},
 bridal:{t:'Bridal',s:'shower',g:'Games',sub:'17 games and 30 different gift bingo cards',lab:'GIFT BINGO',title:'Bridal shower bingo',lab2:'for the bride-to-be',who:'Bride-to-be',img:'/media/lk/G03.webp',id:'4631282264',
   c:{bg:'#F7F9FB',ink:'#26323F',acc:'#C6A46A',dark:'#2F4A66',main:'#6788AA',soft:'#E2EAF2',line:'#CCD8E4',mute:'#8A96A3',cbg:'#2F4A66',cfg:'#F8F4EC',cs:'#E8CFA0',cl:'#C9D7E6'}},
 nye:{t:"New Year’s Eve",s:'party',g:'Games',sub:'15 games and 30 different bingo cards',lab:'NEW YEAR’S EVE BINGO',title:'New Year’s Eve bingo',lab2:'player',who:'Host',img:'/media/lk/G05_L.webp',id:'4631278153',
   c:{bg:'#FAF8F3',ink:'#1E2230',acc:'#C9A14A',dark:'#1B2340',main:'#3A4A7A',soft:'#E6E8F0',line:'#D4D7E3',mute:'#8A8FA0',cbg:'#141A33',cfg:'#F7F1E1',cs:'#E2BE6A',cl:'#B9C0DA'}},
 retire:{t:'Retirement',s:'party',g:'Games',sub:'16 games and 30 different bingo cards',lab:'RETIREMENT BINGO',title:'Retirement party bingo',lab2:'in honour of',who:'Retiree',img:'/media/lk/G04.webp',id:'4631284024',
   c:{bg:'#F8F7F2',ink:'#22302E',acc:'#C59A4C',dark:'#1F4D4A',main:'#3E7C74',soft:'#DDEBE7',line:'#C9DCD7',mute:'#85918E',cbg:'#1F4D4A',cfg:'#F7F2E6',cs:'#E6C27A',cl:'#BFD9D3'}}};
const st={occ:'bridal',name:'Emma',dealt:false};
const felt=$('.felt'),bg=$('.felt .bgimg'),cover=$('.cover'),inp=$('input[name=guest]'),status=$('.tstatus'),buy=$('[data-act=buy]'),fx=$('canvas.confetti');
const N=6,cards=[];
const esc=t=>t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* the cards */
const BW=300,BH=420;                     /* cards are laid out once at 5 x 7 and only scaled, so every size reads the same */
for(let k=0;k<N;k++){const el=document.createElement('div');el.className='pcard';el.tabIndex=0;el.setAttribute('role','group');el.setAttribute('aria-label',`Bingo card ${k+1}. Press Enter to pick it up`);
  el.innerHTML='<div class="in"><div class="back"><i></i></div><div class="face"></div></div>';felt.appendChild(el);cards.push(el);
  el.addEventListener('click',e=>{if(!st.dealt)return;const cell=e.target.closest('.sq');if(el.classList.contains('focus')){if(cell)mark(el,cell);return;}focus(el);});
  el.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target===el&&st.dealt&&!el.classList.contains('focus')){e.preventDefault();focus(el);}});}
function face(k){const o=OCC[st.occ],it=window.PARTY_CARDS[st.occ][k],nm=esc(st.name);let cells='';
  for(let i=0;i<25;i++){const ctr=i===12,alt=(i%5+Math.floor(i/5))%2?'':' alt';cells+=ctr?`<span class="sq free on" data-i="12"><i>✦</i>FREE</span>`:`<button type="button" tabindex="-1" aria-pressed="false" class="sq${alt}" data-i="${i}">${esc(it[i<12?i:i-1])}</button>`;}
  return `<span class="lab">${o.lab}</span><b class="tt">${o.title}</b><span class="for">${o.lab2}<u>${nm}</u></span><span class="hd">${[...'BINGO'].map(c=>`<b>${c}</b>`).join('')}</span><span class="grid">${cells}</span><span class="no">CARD 0${k+1}</span><span class="no lk">LARKLOCK</span>`;}
function say(d){status.textContent=d?`Cards 01 to 06 of the 30 in the set. No two are alike, and ${st.name?`“${st.name}” is`:'the name is'} on every one. Pick one up and play.`:'Type a name, then deal.';}
function paint(){const o=OCC[st.occ],c=o.c,nm=esc(st.name);
  for(const[k,v]of Object.entries(c))box.style.setProperty('--'+k,v);
  bg.style.backgroundImage=`url("${o.img}")`;
  cover.innerHTML=`<span class="stars"></span><span class="pr">PRINTABLE AND FILLABLE</span><b>${esc(o.t)}<em>${o.s}</em>${o.g}</b><span class="sub">${o.sub}</span><span class="nm">${o.lab2} <u>${nm}</u></span><span class="pill">PRINT OR PLAY ON PHONES</span>`;
  cards.forEach((el,k)=>{el.querySelector('.face').innerHTML=face(k);});
  buy.href=`https://larklock.etsy.com/listing/${o.id}`;buy.textContent=`Get the ${o.t} set on Etsy ↗`;
  $$('[data-occ]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.occ===st.occ));
  say(st.dealt);}
function layout(){const W=felt.clientWidth,H=felt.clientHeight,mob=W<560,cw=mob?Math.min(W*.29,H*.225/1.4):Math.min(W*.172,H*.44/1.4);
  cover.style.width=(mob?Math.min(W*.42,H*.40/1.4):Math.min(250,W*.29))+'px';
  cards.forEach((el,k)=>{let x,y,r,z=cw/BW;
    if(el.classList.contains('focus')){z=Math.min((H-(mob?70:56))/BH,(W-16)/BW,2);x=W/2;y=(H-(mob?46:0))/2;r=0;}
    else if(!st.dealt){x=W*(mob?.5:.22);y=H*(mob?.27:.5);r=(k-2.5)*1.2;}
    else if(mob){const col=k%3,row=Math.floor(k/3);x=W*(.19+.31*col);y=H*(row?.82:.585);r=(col-1)*2.5+(row?1.2:-1.2);}
    else{const col=k%3,row=Math.floor(k/3);x=W*(.50+.185*col);y=H*(row?.745:.265);r=(col-1)*2.4+(row?-1.4:1.4);}
    el.style.transform=`translate(${x}px,${y}px) rotate(${r}deg) scale(${z}) translate(-50%,-50%)`;});
  cover.style.transform=`translate(-50%,-50%) translate(${W*(mob?.5:.22)}px,${H*(mob?.235:.5)}px) rotate(-2.5deg)`;}
function dealCards(){if(st.dealt){st.dealt=false;cards.forEach(el=>{el.classList.remove('up','focus');});layout();setTimeout(dealCards,reduce?0:450);return;}
  st.dealt=true;paint();cards.forEach((el,k)=>{el.style.transitionDelay=reduce?'0s':(k*.12)+'s';});layout();
  cards.forEach((el,k)=>setTimeout(()=>el.classList.add('up'),reduce?0:700+k*120));
  setTimeout(()=>cards.forEach(el=>el.style.transitionDelay='0s'),reduce?0:1600);}
function focus(el){const was=el&&el.classList.contains('focus');cards.forEach(c=>{c.classList.remove('focus');c.querySelectorAll('button.sq').forEach(q=>q.tabIndex=-1);});
  felt.classList.toggle('focusing',!was);backb.hidden=!!was;if(!was){el.classList.add('focus');el.querySelectorAll('button.sq').forEach(q=>q.tabIndex=0);status.textContent='Tap five in a row to win.';}else say(true);layout();}
const backb=$('.backb');backb.onclick=()=>{const f=cards.find(c=>c.classList.contains('focus'));if(f){focus(f);f.focus({preventScroll:true});}};
felt.addEventListener('click',e=>{if(e.target===felt||e.target===bg)if(felt.classList.contains('focusing'))focus(cards.find(c=>c.classList.contains('focus')));});
addEventListener('keydown',e=>{if(e.key==='Escape'&&felt.classList.contains('focusing'))focus(cards.find(c=>c.classList.contains('focus')));});
function mark(el,cell){if(cell.classList.contains('free'))return;cell.setAttribute('aria-pressed',cell.classList.toggle('on'));
  const on=[...el.querySelectorAll('.sq')].map(s=>s.classList.contains('on')),L=[];
  for(let i=0;i<5;i++){L.push([0,1,2,3,4].map(j=>i*5+j));L.push([0,1,2,3,4].map(j=>j*5+i));}L.push([0,6,12,18,24]);L.push([4,8,12,16,20]);
  const win=L.find(l=>l.every(i=>on[i]));el.classList.toggle('won',!!win);
  if(win&&!el.dataset.won){el.dataset.won=1;win.forEach(i=>el.querySelector(`.sq[data-i="${i}"]`).classList.add('line'));status.textContent='Bingo! The set has 30 different cards, so 30 guests can play and nobody shares one.';confetti();}
  if(!win){delete el.dataset.won;el.querySelectorAll('.line').forEach(s=>s.classList.remove('line'));}}

/* confetti in the set's colours */
function confetti(){if(reduce)return;const r=felt.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);fx.width=r.width*dpr;fx.height=r.height*dpr;const g=fx.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
  const c=OCC[st.occ].c,cols=[c.main,c.cs,c.cl,c.dark,'#ffffff'],P=[];for(let i=0;i<140;i++)P.push({x:r.width/2,y:r.height*.45,vx:(Math.random()-.5)*11,vy:-Math.random()*11-3,a:Math.random()*6,va:(Math.random()-.5)*.4,s:4+Math.random()*6,c:cols[i%cols.length]});
  let n=0;(function step(){g.clearRect(0,0,r.width,r.height);for(const p of P){p.vy+=.32;p.vx*=.985;p.x+=p.vx;p.y+=p.vy;p.a+=p.va;g.save();g.translate(p.x,p.y);g.rotate(p.a);g.fillStyle=p.c;g.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);g.restore();}
    if(++n<150)requestAnimationFrame(step);else g.clearRect(0,0,r.width,r.height);})();}

/* controls */
let deb;inp.addEventListener('input',()=>{st.name=inp.value.slice(0,18);clearTimeout(deb);deb=setTimeout(()=>{paint();save();},180);});
$$('[data-occ]').forEach(b=>b.onclick=()=>{st.occ=b.dataset.occ;paint();save();if(st.dealt){st.dealt=false;unfocus();cards.forEach(el=>el.classList.remove('up'));layout();setTimeout(dealCards,reduce?0:500);}});
$('[data-act=deal]').onclick=()=>{unfocus();dealCards();if(innerWidth<900)felt.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});};
function unfocus(){felt.classList.remove('focusing');backb.hidden=true;cards.forEach(el=>el.classList.remove('focus'));}
$('[data-act=free]').onclick=async e=>{const b=e.currentTarget,o=OCC[st.occ],t=b.textContent;b.disabled=true;b.textContent='Making your card…';
  try{await lkSave(await window.freeCard(st.occ,st.name,o),`larklock-${st.occ}-bingo-card.pdf`);
    status.textContent=st.name?`Card 01 is yours, with “${st.name}” on it. Print it at 100%.`:'Card 01 is yours. Print it at 100%.';}
  catch(_){status.textContent='The card could not be made here. Try again in another browser.';}b.disabled=false;b.textContent=t;};
$('[data-act=share]').onclick=async e=>{save();if(window.lkPreview){e.target.textContent='Works on the live site';return;}const u=location.href;try{if(navigator.share&&matchMedia('(hover: none)').matches)await navigator.share({title:'Party games',url:u});else{await navigator.clipboard.writeText(u);e.target.textContent='Link copied';setTimeout(()=>e.target.textContent='Send this table to a friend',1800);}}catch(_){}};
function save(){try{history.replaceState(null,'','#table&'+new URLSearchParams({occ:st.occ,guest:st.name}));}catch(_){}}
(()=>{const q=new URLSearchParams(location.hash.replace(/^#table&?/,''));if(OCC[q.get('occ')])st.occ=q.get('occ');if(q.has('guest'))st.name=q.get('guest').slice(0,18);})();
if(location.hash.startsWith('#table&'))addEventListener('load',()=>box.scrollIntoView({behavior:'instant'}));
inp.value=st.name;paint();layout();addEventListener('resize',layout);
/* the table deals itself the first time it is seen */
let seen=false;new IntersectionObserver(es=>{if(es[0].isIntersecting&&!seen){seen=true;setTimeout(()=>{if(!st.dealt)dealCards();},reduce?0:500);}},{threshold:.45}).observe(felt);
window.__party={dealNow(){seen=true;if(st.dealt)return;const q=cards.flatMap(el=>[el,el.querySelector('.in')]);q.forEach(e=>e.style.transition='none');st.dealt=true;paint();layout();cards.forEach(el=>el.classList.add('up'));felt.offsetWidth;requestAnimationFrame(()=>q.forEach(e=>e.style.transition=''));},state:()=>({...st})};
})();
