/* What each live sheet shows: its cream cells, the eight numbers, the chart and the table. The sums come from sheets_calc.js. */
(()=>{
const C=SHEETS_CALC,D=C.D,P=C.P,n0=new Date(),today=D(n0.getFullYear(),n0.getMonth()+1,n0.getDate());
const MO=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const f0=x=>{const s=Math.round(x).toLocaleString('en-US');return s==='-0'?'0':s;},f2=x=>(+x).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}),pc=x=>Math.round(x*100)+'%';
const my=n=>n==null?'':MO[P(n).m-1]+' '+P(n).y,md=n=>MO[P(n).m-1]+' '+P(n).d,mdy=n=>md(n)+', '+P(n).y;
const COL={navy:'#23395B',green:'#23795A',red:'#B5432C',ochre:'#A06A12',sea:'#2F5D7C'};
const INKS=['#C8553D','#E3A857','#3E6A8A','#8FB8A8','#7A6A9B','#23395B','#6F9BB5','#B98B5E','#4F8F76','#A85A7B','#5B6B7A','#D6B98C'];
const CUR=['cur','Currency label','select',['USD','EUR','GBP','CAD','AUD']];
const line=p=>p.map((q,i)=>(i?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1)).join('');
const nice=m=>{const e=Math.pow(10,Math.floor(Math.log10(m||1))),q=m/e;return(q<=1.5?.5:q<=3?1:q<=7?2:2.5)*e;};
const BOX={l:42,r:14,t:34,b:30};
function yaxis(w,h,max,min=0){const m=BOX;let o='';const s=nice(max-min);for(let v=Math.ceil(min/s)*s;v<=max;v+=s){const y=h-m.b-(v-min)/(max-min)*(h-m.t-m.b);o+=`<line x1="${m.l}" x2="${w-m.r}" y1="${y}" y2="${y}" stroke="${Math.abs(v)<1e-9?'#8795A3':'#E3E8ED'}"/><text x="${m.l-8}" y="${y+4}" text-anchor="end" font-size="11.5" fill="#5D6975">${Math.abs(v)>=1000?(v/1000).toLocaleString('en-US')+'k':Math.round(v)}</text>`;}return o;}
const flag=(w,x,y,t,c)=>{const tw=t.length*7.4+20,lx=Math.max(2,Math.min(w-tw-2,x-tw/2));return`<rect x="${lx}" y="${y}" width="${tw}" height="24" rx="3" fill="${c}"/><text x="${lx+tw/2}" y="${y+16.5}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">${esc(t)}</text>`;};
const tick=(x,h,t,a='middle')=>`<text x="${x}" y="${h-8}" font-size="11.5" fill="#5D6975" text-anchor="${a}">${t}</text>`;
const ask=(w,h,t)=>`<text x="${w/2}" y="${h/2}" text-anchor="middle" font-family="Georgia,serif" font-size="${w<560?15:20}" fill="#4C5966">${t}</text>`;
const post=(x,y1,y2,c)=>`<line x1="${x}" x2="${x}" y1="${y1}" y2="${y2}" stroke="${c}" stroke-width="2.5"/>`;
const pad=(a,n,v=0)=>Array.from({length:n},(_,i)=>i<a.length?a[i]:v);
const find=(ok,hi,step)=>{let lo=0;if(ok(0))return 0;while(hi-lo>1){const c=(lo+hi)>>1;ok(c*step)?hi=c:lo=c;}return hi*step;};
const owes=(s,r)=>Math.abs(r.bal)<.5?'all even':r.bal>0?`${s.b} pays ${s.a}`:`${s.a} pays ${s.b}`;

const M={
debt:{
 cells:()=>[{h:'Your plan',r:[['who','Name','text'],['first','First payment month','date'],['extra','Extra on top of minimums','money',25],['method','Method','select',['Snowball','Avalanche']],CUR]},
  {h:'Your debts',p:'debts',max:12,add:'Add a debt',c:[['n','Debt','text',34],['b','Balance','money',25,100],['a','APR','pct',21,.005],['m','Minimum','money',20,5]],blank:{n:'',b:0,a:0,m:0}}],
 calc:s=>C.debt({...s,first:s.first??today}),
 title:s=>'Debt-free plan'+(s.who?' · '+s.who:''),
 sub:(s,r)=>`${s.method} method · ${f0(r.budget)} ${s.cur} a month (${f0(r.minimums)} minimums + ${f0(s.extra)} extra)`,
 k:(s,r)=>[['Debt-free',r.done&&r.count?my(r.date):r.count?'15 years +':'—',!r.count?'add a debt first':r.done?`${r.months} months from the start`:'raise the extra or a minimum','green','The month when the last balance on this plan reaches zero. It moves when any cream cell changes.',['extra','first','debts.*.b','debts.*.a','debts.*.m']],
  ['Total owed',{v:r.start},`${r.count} ${r.count===1?'debt':'debts'}`,'navy','All the balances you typed, added up.',['debts.*.b']],
  ['Interest on this plan',{v:r.interest},r.minInterest==null?'minimums only: never paid off':`minimums only: ${f0(r.minInterest)}`,'red','Every month each balance grows by its APR divided by 12. This is all of that growth until the debt-free month.',['debts.*.b','debts.*.a','extra']],
  ['Interest saved',r.saved==null?'—':{v:r.saved},r.sooner==null?'a minimum is below its interest':`and ${r.sooner} months sooner`,'ochre','What minimum payments alone would cost in interest, less the interest on this plan.',['extra','debts.*.m']],
  ['First debt gone',r.order[0]?.date?my(r.order[0].date):'—',r.order[0]?r.order[0].n:'','green','The first debt this method clears. Its payment then moves on to the next one.',['method','extra']],
  ['Method',s.method,s.method==='Snowball'?'smallest balance first':'highest rate first','sea','Snowball clears the smallest balance first. Avalanche clears the highest rate first. The file always works out both.',['method']],
  ['Monthly budget',{v:r.budget},'the same every month','navy','All minimums plus your extra. It stays the same, so each cleared debt frees money for the next.',['debts.*.m','extra']],
  ['Interest this month',{v:r.thisMonth},'if nothing were paid','ochre','Each balance times its APR, divided by 12.',['debts.*.b','debts.*.a']]],
 res:(s,r)=>['Debt-free',!r.count?'—':r.done?my(r.date):'15 years +'],
 ct:['Total owed, month by month','Drag the green finish line to the month you want.'],
 shape:(s,r)=>{const m=r.minMonths==null?180:Math.min(180,r.minMonths),N=182;return{b:r.order.map((o,j)=>({i:o.i,v:pad(r.rows.map(x=>x[j]),N)})).sort((a,b)=>a.i-b.i).map(o=>o.v),mn:pad(r.minRows,N,r.minMonths==null?r.minRows[r.minRows.length-1]:0),X:Math.max(m,r.months,6)+3,f:r.months,y:Math.max(r.start,...r.minRows)*1.06||1000,_o:r.order.map(o=>o.i),_r:r};},
 draw:(v,w,h,s)=>{const m=BOX,x=q=>m.l+q/v.X*(w-m.l-m.r),y=q=>h-m.b-q/v.y*(h-m.t-m.b),L=Math.min(181,Math.ceil(v.X)),r=v._r,st=s.first??today;let base=pad([],182),o='',tk='';
  for(const i of [...v._o].reverse()){const row=v.b[i];if(!row)continue;const up=base.map((b,k)=>b+row[k]),a=[],z=[];for(let k=0;k<=L;k++){a.push([x(k),y(up[k])]);z.unshift([x(k),y(base[k])]);if(up[k]<.5&&k>v.f)break;}o+=`<path d="${line(a)}${line(z).replace('M','L')}Z" fill="${INKS[i%12]}" stroke="#fff" stroke-width="1.5"/>`;base=up;}
  const mp=[];for(let k=0;k<=L;k++){mp.push([x(k),y(v.mn[k])]);if(v.mn[k]<=0)break;}const e=mp[mp.length-1],step=(v.X>110?24:v.X>40?12:6)*(w<560?2:1);for(let k=0;k<v.X-2;k+=step)tk+=tick(x(k),h,my(C.edate(st,k)),k?'middle':'start');
  const mt=`Minimums only: ${r.minMonths==null?'never':my(C.edate(st,r.minMonths-1))}`;
  return{svg:yaxis(w,h,v.y)+o+(r.count?'':ask(w,h,'Type a balance and a minimum to draw your line'))+(r.count?`<path d="${line(mp)}" fill="none" stroke="#7A8794" stroke-width="2" stroke-dasharray="5 5"/><text x="${Math.min(e[0],w-m.r)}" y="${Math.min(e[1],y(0))-(r.minMonths==null?12:56)}" text-anchor="end" font-size="12.5" fill="#4C5966">${mt}</text>`:'')+tk+(r.count?post(x(v.f),m.t-8,y(0),COL.green)+flag(w,x(v.f),2,r.done?'Debt-free '+my(r.date):'Not in 15 years',r.done?COL.green:COL.red):''),
   knob:r.count?{x:x(v.f),y:y(0),lab:'Debt-free month',txt:`${my(r.date)}, ${f0(s.extra)} extra a month`,to:px=>(px-m.l)/(w-m.l-m.r)*v.X}:null};},
 pull:(s,q)=>{const tot=s.debts.reduce((a,d)=>a+(+d.b||0),0),t=Math.max(1,Math.round(q));s.extra=find(e=>C.debt({...s,extra:e,first:s.first??today}).months<=t,Math.ceil(tot*1.1/5)+1,5);return'extra';},
 at:(s,r)=>r.months,
 table:(s,r)=>['Payoff order on this plan',['Debt','Balance','APR|hm','Paid off','Interest'],r.order.map(o=>[`<i style="background:${INKS[o.i%12]}"></i>${esc(o.n)}`,f0(o.b),(o.a*100).toFixed(1)+'%|hm',o.date?my(o.date):'—',f0(o.interest)])]},

mortgage:{
 cells:()=>[{h:'Your loan',r:[['loan','Loan amount','money',5000],['rate','Interest rate (yearly)','pct',.00125],['years','Term in years','int',5],['first','First payment date','date'],['home','Home value at purchase','money',5000],['homeNow','Home value today','money',5000],['pmi','PMI per month','money',5],['escrow','Taxes and insurance per month','money',10],CUR]},
  {h:'Extra payments',r:[['extra','Extra every month','money',25],['from','…starting from','date'],['lump','Extra once a year','money',100],['lumpMonth','…in the month of','month'],['once','One-time extra','money',500],['onceDate','…paid in','date']]}],
 calc:s=>C.mortgage({...s,first:s.first??today,years:Math.min(40,s.years),today}),
 title:()=>'Mortgage payoff',
 sub:s=>`${f0(s.loan)} at ${(s.rate*100).toFixed(2)}% for ${Math.min(40,s.years)} years · first payment ${my(s.first)} · amounts in ${s.cur}`,
 k:(s,r)=>[['Monthly payment',{v:r.monthly||0},`P&I ${f0(r.pay||0)} + taxes, insurance${s.pmi?', PMI':''}`,'navy','Principal and interest from your loan, rate and term, plus taxes, insurance and PMI while it lasts.',['loan','rate','years','pmi','escrow']],
  ['Debt-free',r.date?my(r.date):'—',r.baseDate?`instead of ${my(r.baseDate)}`:'type a loan amount','green','The month of the last payment once your extra payments are counted.',['extra','lump','once','rate','years']],
  ['Interest saved',{v:r.saved},`total interest ${f0(r.interest)}`,'green','Interest without any extra payments, less the interest with them.',['extra','lump','once']],
  ['Time saved',r.date?`${Math.floor(r.diff/12)} y ${r.diff%12} m`:'—',`${r.diff} fewer payments`,'ochre','How many payments you never have to make.',['extra','lump','once']],
  ['Balance today',{v:r.balance},s.loan?`${pc(1-r.balance/s.loan)} of the loan paid off`:'','red','What is left after every payment due up to today.',['loan','rate','first']],
  ['Equity today',{v:r.equity},`${pc(r.equityPct)} of the home is yours`,'sea','Home value today less the balance today.',['homeNow','loan']],
  ['PMI ends',r.pmiEnd?my(r.pmiEnd):'no PMI',r.pmiAsk?`can ask to drop it ${my(r.pmiAsk)}`:'','ochre','PMI stops when the balance reaches 78% of the home value at purchase. You can ask at 80%.',['pmi','home','extra']],
  ['Extra paid so far',{v:r.extraSoFar},`of ${f0(r.extraAll)} planned in total`,'navy','Every extra payment dated up to today.',['extra','from','lump','once']]],
 res:(s,r)=>['Debt-free',r.date?my(r.date):'—'],
 ct:['Balance with your extra payments, and without','Drag the green finish line to an earlier year.'],
 shape:(s,r)=>({a:pad([s.loan,...r.rows.map(x=>x.after)],482),b:pad([s.loan,...r.base],482),X:Math.max(12,r.base.length)*1.02,f:r.rows.length,y:s.loan*1.05||1000,_r:r}),
 draw:(v,w,h,s)=>{const m=BOX,x=q=>m.l+q/v.X*(w-m.l-m.r),y=q=>h-m.b-q/v.y*(h-m.t-m.b),A=[],B=[],r=v._r,n=r.base.length,st0=s.first??today;for(let k=0;k<v.f&&k<482;k+=3)A.push([x(k),y(v.a[k])]);A.push([x(v.f),y(0)]);for(let k=0;k<n;k+=3)B.push([x(k),y(v.b[k])]);B.push([x(n),y(0)]);
  let tk='';const st=v.X>240?60:v.X>120?24:12;for(let k=0;k<v.X-6;k+=st)tk+=tick(x(k),h,P(C.edate(st0,k)).y,k?'middle':'start');
  const gx=x(v.f),gy=y(v.b[Math.min(481,Math.round(v.f))]*.44),big=w<560?19:25;
  return{svg:`<defs><linearGradient id="gm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2F5D7C"/><stop offset="1" stop-color="#23795A"/></linearGradient></defs>`+yaxis(w,h,v.y)+(r.date?'':ask(w,h,'Type a loan amount, a rate and a term'))+(r.date?`<path d="${line(B)}${line([...A].reverse()).replace('M','L')}Z" fill="#F6E3B8"/><path d="${line(A)}L${x(0)} ${y(0)}Z" fill="url(#gm)"/><path d="${line(B)}" fill="none" stroke="#7A8794" stroke-width="2" stroke-dasharray="5 5"/>`:'')+tk+(r.date?post(x(v.f),m.t-8,y(0),COL.green)+flag(w,x(v.f),2,'Debt-free '+my(r.date),COL.green):'')+(r.saved>1&&(n-v.f)/v.X*w>150?`<text x="${gx+14}" y="${gy}" font-family="Georgia,serif" font-size="${big}" fill="#7A4C05">${f0(r.saved)}</text><text x="${gx+14}" y="${gy+17}" font-size="12" fill="#6B4A12">interest you skip</text>`:''),
   knob:r.date?{x:x(v.f),y:y(0),lab:'Debt-free month',txt:`${my(r.date)}, ${f0(s.extra)} extra a month`,to:px=>(px-m.l)/(w-m.l-m.r)*v.X}:null};},
 pull:(s,q)=>{const t=Math.max(6,Math.round(q));s.extra=find(e=>C.mortgage({...s,extra:e,today}).rows.length<=t,Math.ceil(s.loan/10)+1,10);return'extra';},
 at:(s,r)=>r.rows.length,
 table:(s,r)=>['The next twelve payments',['Date','Payment','Extra','Interest|hm','Principal','Balance'],r.next.map(q=>[my(q.date),f2(q.pay),f0(q.extra),f2(q.int)+'|hm',f2(q.pr),'<b>'+f0(q.after)+'</b>'])]},

paycheck:{
 cells:s=>[{h:'Your pay',r:[['who','Name','text'],['freq','How often you are paid','select',['Every week','Every 2 weeks','Twice a month','Once a month']],...(/week/.test(s.freq)?[['first','First payday of the year','date']]:[['dayA','Payday of the month','int',1],...(s.freq==='Twice a month'?[['dayB','Second payday of the month','int',1]]:[])]),['pay','Take-home pay per paycheck','money',50],['save','Save from every paycheck','money',25],['early','Pay bills this many days early','int',1],['open','Balance before the first payday','money',50],CUR]},
  {h:'Your bills',p:'bills',max:40,few:8,add:'Add a bill',c:[['n','Bill','text',44],['d','Due day','due',26],['a','Amount','money',30,10]],blank:{n:'',c:'Other',f:'Monthly',d:1,a:0}}],
 calc:s=>C.paycheck({...s,year:P(s.first??today).y,first:s.first??today,dayA:Math.min(31,Math.max(1,s.dayA)),dayB:Math.min(31,Math.max(1,s.dayB)),today}),
 title:s=>'Paycheck budget'+(s.who?' · '+s.who:''),
 sub:(s,r)=>`Paid ${s.freq.toLowerCase()} · ${r.rows.length} paydays in ${P(s.first??today).y} · amounts in ${s.cur}`,
 k:(s,r)=>[['Take-home this year',{v:r.take},`from ${r.rows.length} paychecks`,'navy','Take-home pay times the number of paydays in the year.',['pay','freq','first']],
  ['Bills this year',{v:r.bills},`about ${f0(r.bills/12)} a month`,'red','Every bill on every due date of the year.',['bills.*.a','bills.*.d']],
  ['Saved this year',{v:r.saved},r.take?`${pc(r.saved/r.take)} of take-home`:'','green','What you save from every paycheck, all year.',['save']],
  ['Left over this year',{v:r.left},'after bills and saving','ochre','Take-home less bills less saving.',['pay','save','bills.*.a']],
  ['Next payday',r.next?md(r.next.date):'—',r.next?`paycheck #${r.next.k}`:'','sea','The first payday from today on.',['freq','first']],
  ['Left after its bills',r.next?{v:r.next.left}:'—',r.next?`${f0(r.next.bills)} in bills due`:'','sea','That paycheck, less the bills it has to pay and your saving.',['pay','early','bills.*.d']],
  ['Lowest balance',r.low?{v:r.low.bal}:'—',r.low?`after the ${md(r.low.date)} paycheck`:'',r.low&&r.low.bal<0?'red':'ochre','The tightest moment of the year. Below zero means a bill lands before the money does.',['open','save','early']],
  ['Extra paychecks',String(r.extras.length),r.extras.length?`${f0(r.extras.length*s.pay)} in pay`:'none this year','navy','Months that bring one paycheck more than usual.',['freq','first']]],
 res:(s,r,st)=>{const q=r.rows[Math.max(0,Math.min(r.rows.length-1,st.i??r.ni))];return q?['After '+md(q.date),f0(q.bal)]:['Balance','—'];},
 ct:['Balance after each paycheck','Slide along the year. Each paycheck lists the bills it pays.'],
 shape:(s,r)=>{const b=r.rows.map(q=>q.bal);return{b:pad(b,53,b[b.length-1]||0),y:Math.max(100,...b)*1.12,z:Math.min(0,...b)*1.15,_r:r};},
 draw:(v,w,h,s,st)=>{const m=BOX,r=v._r,n=r.rows.length;if(!n)return{svg:''};const bw=(w-m.l-m.r)/n,x=i=>m.l+bw*(i+.5),y=q=>h-m.b-(q-v.z)/(v.y-v.z)*(h-m.t-m.b),i=st.i=Math.max(0,Math.min(n-1,st.i??r.ni));let o='',lm=0;
  r.rows.forEach((q,k)=>{const b=v.b[k],y0=y(0),yb=y(b);o+=`<rect x="${x(k)-bw*.4}" width="${bw*.8}" y="${Math.min(y0,yb)}" height="${Math.max(1,Math.abs(yb-y0))}" rx="2" fill="${b<0?COL.red:q.extra?'#D9A548':'#3E6A8A'}" opacity="${k===i?1:.6}"/>`;if(q.m!==lm&&(w>560||q.m%2))o+=tick(x(k),h,MO[q.m-1]);lm=q.m;});const q=r.rows[i];
  return{svg:yaxis(w,h,v.y,v.z)+o+post(x(i),26,y(Math.max(0,v.b[i])),COL.green)+flag(w,x(i),2,`${md(q.date)}: ${f0(q.bal)} in the account`,q.bal<0?COL.red:COL.green),knob:{x:x(i),y:y(0),lab:'Payday',txt:`${md(q.date)}, balance ${f0(q.bal)}`,to:px=>(px-m.l)/bw-.5}};},
 pull:(s,q,st)=>{st.i=Math.round(q);return null;},at:(s,r,st)=>st.i,
 table:(s,r,st)=>{const q=r.rows[Math.max(0,Math.min(r.rows.length-1,st.i??r.ni))];if(!q)return['Paycheck view',['Bill','Amount'],[]];return[`Paycheck #${q.k}, ${mdy(q.date)}${q.extra?' · extra paycheck':''}`,['Bills this paycheck pays','Category|hm','Amount'],[...q.items.map(b=>[esc(b.n),esc(b.c)+'|hm',f0(b.a)]),['<b>Take-home</b>','|hm',f0(q.pay)],['<b>Bills and saving</b>','|hm',f0(q.bills+q.save)],['<b>Left over</b>','|hm',`<span class="${q.left<0?'neg':''}">${f0(q.left)}</span>`]]];}},

couples:{
 cells:s=>{const a=s.a||'partner 1',b=s.b||'partner 2';return[{h:'The two of you',r:[['a','First name, partner 1','text'],['b','First name, partner 2','text'],['payA','Monthly take-home, '+a,'money',100],['payB','Monthly take-home, '+b,'money',100],['split','How you split shared costs','select',['By income','50 / 50','Custom']],['custom','Custom share, '+a,'pct',.01],['ownA','Personal money, '+a,'money',25],['ownB','Personal money, '+b,'money',25],CUR]},
  {h:'Add an expense',x:1},{h:'Shared budget',p:'budget',max:20,few:5,add:'Add a category',c:[['n','Category','text',60],['a','Monthly budget','money',40,10]],blank:{n:'',a:0}}];},
 calc:s=>C.couples(s),
 title:s=>`Our budget · ${s.a} & ${s.b}`,
 sub:(s,r)=>`One example month · shared costs ${pc(r.sh)} / ${pc(1-r.sh)} · amounts in ${s.cur}`,
 k:(s,r)=>[['Shared spending',{v:r.shared},`of ${f0(r.budget)} budgeted`,'navy','Everything marked Shared this month, whoever paid.',['ex']],
  ['Left in the budget',{v:r.left},r.left<0?'over budget':'still to spend this month',r.left<0?'red':'green','The shared budget less shared spending.',['budget.*.a']],
  [`${s.a}’s fair share`,{v:r.fairA},`${pc(r.sh)} of shared + own personal`,'sea',`${s.a}’s share of shared costs, plus personal spending.`,['payA','payB','split']],
  [`${s.b}’s fair share`,{v:r.fairB},`${pc(1-r.sh)} of shared + own personal`,'ochre',`${s.b}’s share of shared costs, plus personal spending.`,['payA','payB','split']],
  ['To settle up',{v:Math.abs(r.bal)},owes(s,r),'red','What each of you paid, set against the fair share. One payment makes it even.',['ex','split','payA','payB']],
  [`${s.a} → joint account`,{v:r.inA},`each month, ${pc(r.sh)} of the budget`,'sea','The share of the shared budget to move into the joint account.',['budget.*.a','split']],
  [`${s.b} → joint account`,{v:r.inB},`each month, ${pc(1-r.sh)} of the budget`,'ochre','The share of the shared budget to move into the joint account.',['budget.*.a','split']],
  ['Personal spending',{v:r.ownA+r.ownB},`${s.a} ${f0(r.ownA)} · ${s.b} ${f0(r.ownB)}`,'navy','Money you each spend as you like. It is never shared.',['ownA','ownB']]],
 res:(s,r)=>['To settle up',Math.abs(r.bal)<.5?'All even':`${owes(s,r)} ${f0(Math.abs(r.bal))}`],
 ct:['The split','Drag the line between you to try your own split.'],hh:236,
 shape:(s,r)=>({s:r.sh,b:r.bal,A:r.inA,B:r.inB,_r:r}),
 draw:(v,w,h,s)=>{const x=w*v.s,H=112,r=v._r,A=esc(s.a),B=esc(s.b),fs=w<500?24:30,nm=(t,X,an,c,am)=>`<text x="${X}" y="40" text-anchor="${an}" font-size="14" font-weight="700" fill="${c}">${t}</text><text x="${X}" y="74" text-anchor="${an}" font-family="Georgia,serif" font-size="${fs}" fill="${c}">${am}</text>`,amt=Math.abs(v.b),dir=v.b>0?-1:1,c=w/2,len=Math.min(w*.26,40+amt*.35)*dir;
  return{svg:`<rect width="${Math.max(0,x-2)}" height="${H}" rx="4" fill="#2F5D7C"/><rect x="${x+2}" width="${Math.max(0,w-x-2)}" height="${H}" rx="4" fill="#E3A857"/>${x>120?nm(`${A} ${pc(v.s)}`,16,'start','#fff',f0(v.A)):''}${w-x>120?nm(`${B} ${pc(1-v.s)}`,w-16,'end','#3A2505',f0(v.B)):''}${x>200?'<text x="16" y="96" font-size="12.5" fill="#fff">into the joint account</text>':''}${w-x>200?`<text x="${w-16}" y="96" text-anchor="end" font-size="12.5" fill="#3A2505">into the joint account</text>`:''}
   <circle cx="34" cy="184" r="26" fill="#2F5D7C"/><text x="34" y="189" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">${esc((s.a||'1').slice(0,1))}</text><circle cx="${w-34}" cy="184" r="26" fill="#E3A857"/><text x="${w-34}" y="189" text-anchor="middle" font-size="15" font-weight="700" fill="#3A2505">${esc((s.b||'2').slice(0,1))}</text><line x1="72" x2="${w-72}" y1="184" y2="184" stroke="#DDE3EA" stroke-width="2"/>${amt<.5?`<text x="${c}" y="170" text-anchor="middle" font-family="Georgia,serif" font-size="22" fill="${COL.green}">All even</text>`:`<path d="M${c-len} 184H${c+len}m${-dir*11} -8l${dir*11} 8l${-dir*11} 8" fill="none" stroke="${COL.red}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><text x="${c}" y="168" text-anchor="middle" font-family="Georgia,serif" font-size="22" fill="${COL.red}">${f0(amt)}</text><text x="${c}" y="214" text-anchor="middle" font-size="13.5" fill="#4C5966">${esc(owes(s,r))}</text>`}`,
   knob:{x,y:H/2,lab:`${s.a}’s share`,txt:pc(r.sh),to:px=>px/w*100}};},
 pull:(s,q)=>{s.split='Custom';s.custom=Math.max(0,Math.min(100,Math.round(q)))/100;return['split','custom'];},at:(s,r)=>r.sh*100,
 table:(s,r)=>['Budget this month',['Category','Budget','Spent','Left','Used'],r.rows.map(b=>[esc(b.n),f0(b.b),f0(b.s),`<span class="${b.b-b.s<0?'neg':''}">${f0(b.b-b.s)}</span>`,b.b?`${pc(b.s/b.b)}|bar2|--w:${Math.min(100,b.s/b.b*100)}%;--bc:${b.s>b.b?'#F2C3B5':'#C9DBE7'}`:'—'])]},

funds:{
 cells:()=>[{h:'Your settings',r:[['who','Name','text'],['income','Monthly take-home pay','money',100],CUR]},
  {h:'Your funds',p:'funds',max:40,few:7,add:'Add a fund',c:[['n','Fund','text',36],['g','Goal','money',18,100],['b','Balance','money',19,25],['due','Due','date',27]],blank:{n:'',g:0,b:0,used:0,start:today,due:today+365}}],
 calc:s=>C.funds({...s,today}),
 title:s=>'Sinking funds'+(s.who?' · '+s.who:''),
 sub:(s,r)=>`${r.rows.length} funds · ${r.funded} fully funded · amounts in ${s.cur}`,
 k:(s,r)=>[['Saved in funds',{v:r.saved},`of ${f0(r.goals)} in goals`,'navy','The balances of all your funds, added up.',['funds.*.b']],
  ['Funded',pc(r.pct),'of all goals together','green','Saved, divided by all goals.',['funds.*.g','funds.*.b']],
  ['Put away this month',{v:r.month},r.share==null?'to stay on schedule':`${pc(r.share)} of take-home pay`,'red','For each fund: what is left to save, divided by the months until it is due.',['funds.*.g','funds.*.due','income']],
  ['Left to save',{v:r.left},'across all funds','ochre','Goals less balances, fund by fund.',['funds.*.g','funds.*.b']],
  ['Funds on track',String(r.on),'saving at the right pace','green','Funds that have saved as much as they should have by today.',['funds.*.b','funds.*.due']],
  ['Funds behind',String(r.behind),'need a bigger deposit','ochre','Funds below the pace their due date asks for.',['funds.*.b','funds.*.due']],
  ['Past due',String(r.past),'date passed, goal not met','red','Funds whose date has gone by before the goal was met.',['funds.*.due']],
  ['Used from funds',{v:r.used},'bills paid without debt','navy','Withdrawals from the Transactions tab. In this copy they stay at the example value.',[]]],
 res:(s,r)=>['Put away this month',f0(r.month)],
 ct:['Your jars','Tap a jar to drop in this month’s amount.'],
 dom:(el,s,r)=>{if(el.querySelectorAll('.jar').length!==r.rows.length)el.innerHTML='<div class="jars">'+r.rows.map((f,i)=>`<button class="jar" type="button" data-j="${i}"><span class="co"></span><span class="ld"></span><span class="gl"><span class="lq" style="--l:0"></span></span><b></b><small></small></button>`).join('')+'</div>';
  el.querySelectorAll('.jar').forEach((j,i)=>{const f=r.rows[i],q=x=>j.querySelector(x);j.className='jar'+(f.pct>=1?' full':f.st==='Behind'||f.st==='Past due'?' bh':'')+(j.classList.contains('drop')?' drop':'');q('b').textContent=f.n;q('small').textContent=f.pct>=1?'Funded':f.mo?`${f0(f.mo)} a month`:'Set a goal';j.setAttribute('aria-label',`${f.n}: ${pc(f.pct)} funded${f.pct>=1?'':', add '+f0(f.mo||0)}`);void q('.lq').offsetWidth;q('.lq').style.setProperty('--l',f.pct);});},
 table:(s,r)=>['Every fund',['Fund','Goal','Balance','Funded|hm','Per month','Status'],r.rows.map(f=>[esc(f.n),f0(f.g),f0(f.b),`${pc(f.pct)}|bar2 hm|--w:${f.pct*100}%`,f0(f.mo||0),`<span class="pill ${f.st==='Funded'?'c':f.st==='On track'?'a':f.st==='Past due'?'d':'b'}">${f.st}</span>`])]},

wedding:{
 cells:()=>[{h:'Your wedding',r:[['who','Couple','text'],['date','Wedding date','date'],['total','Total budget','money',500],['guests','Expected guests','int',5],CUR]},
  {h:'Cost per guest',p:'per',c:[['n','Each guest adds','st',60],['a','Amount','money',40,1]]},
  {h:'Your categories',p:'cats',few:5,c:[['n','Category','st',46],['p','Split','pct',22,.01],['e','Expected','money',32,50]]}],
 calc:s=>C.wedding({...s,date:s.date??today,today}),
 title:s=>s.who||'Our wedding',
 sub:(s,r)=>`${mdy(s.date??today)} · ${r.days} days to go · amounts in ${s.cur}`,
 k:(s,r)=>[['Total budget',{v:s.total},'planned','navy','The one number you set. The Plan tab splits it into fifteen categories.',['total']],
  ['Expected cost',{v:r.exp},'estimates + booked prices','sea','Every category added up.',['cats.*.e']],
  ['Under / over budget',{v:r.diff},r.diff<0?'over budget':'still free to spend',r.diff<0?'red':'green','Total budget less expected cost.',['total','cats.*.e']],
  ['Cost per guest',{v:r.cpg},`${f0(s.guests)} guests`,'green','Expected cost divided by guests.',['guests','cats.*.e']],
  ['Each guest adds',f2(r.per),'on the Guests tab','ochre','Catering, bar, cake, favor, stationery and rentals for one more person.',['per.*.a']],
  ['Fixed costs',{v:r.fixed},'for any guest count','navy','Expected cost less the part that grows with every guest.',['guests','per.*.a']],
  ['Split in total',pc(r.split),Math.abs(r.split-1)<.005?'adds up to 100%':'should add up to 100%',Math.abs(r.split-1)<.005?'green':'red','The shares of all fifteen categories.',['cats.*.p']],
  ['Days to go',{v:r.days},`${f0(r.days/7)} weeks`,'ochre','From today to the wedding date.',['date']]],
 res:(s,r,st)=>{const n=Math.round(st.g??s.guests);return[`With ${n} guests`,f0(r.at(n))];},
 ct:['What a different guest count would cost','Drag along the guest list.'],
 shape:(s,r,st)=>{const mx=Math.max(60,s.guests*2);return{X:mx,g:Math.max(0,Math.min(mx,st.g??s.guests)),f:r.fixed,p:r.per,t:s.total,y:Math.max(r.fixed+r.per*mx,s.total)*1.08||1000,_r:r};},
 draw:(v,w,h)=>{const m=BOX,x=q=>m.l+q/v.X*(w-m.l-m.r),y=q=>h-m.b-q/v.y*(h-m.t-m.b),c=v.f+v.p*v.g,n=Math.round(v.g),cn=v.f+v.p*n,ov=cn>v.t+.5,cc=ov?COL.red:COL.green;let tk='';const st=nice(v.X);for(let k=0;k<=v.X;k+=st)tk+=tick(x(k),h,Math.round(k));
  return{svg:yaxis(w,h,v.y)+`<path d="M${x(0)} ${y(v.f)}H${x(v.g)}V${y(0)}H${x(0)}Z" fill="#DCE5DC"/><path d="M${x(0)} ${y(v.f)}L${x(v.g)} ${y(c)}V${y(v.f)}Z" fill="${ov?'#D98C74':'#7E9B80'}"/><path d="M${x(0)} ${y(v.f)}L${x(v.X)} ${y(v.f+v.p*v.X)}" stroke="#5D7A60" stroke-width="2" fill="none"/><line x1="${x(0)}" x2="${x(v.X)}" y1="${y(v.t)}" y2="${y(v.t)}" stroke="#23395B" stroke-width="2" stroke-dasharray="6 5"/><text x="${x(0)+12}" y="${y(v.t)-8}" font-size="12.5" font-weight="700" fill="#23395B">${v.t>0?`Your budget ${f0(v.t)}`:``}</text><text x="${x(0)+12}" y="${y(v.f/2)}" font-size="12.5" fill="#3F5542">${v.f>0?`Fixed costs ${f0(v.f)}`:``}</text>${tk}`+post(x(v.g),m.t-8,y(0),cc)+`<circle cx="${x(v.g)}" cy="${y(c)}" r="5" fill="#fff" stroke="${cc}" stroke-width="3"/>`+flag(w,x(v.g),2,`${n} guests: ${f0(cn)}${ov?`, ${f0(cn-v.t)} over`:''}`,cc),
   knob:{x:x(v.g),y:y(0),lab:'Guest count',txt:`${n} guests, ${f0(cn)}`,to:px=>(px-m.l)/(w-m.l-m.r)*v.X}};},
 pull:(s,q,st)=>{st.g=Math.max(0,Math.min(Math.max(60,s.guests*2),Math.round(q)));return null;},at:(s,r,st)=>st.g??s.guests,
 table:(s,r)=>['Plan by category',['Category','Budget','Expected','Under / over','Used'],r.rows.map(c=>[esc(c.n),f0(c.b),f0(c.e),`<span class="${c.b-c.e<-.5?'neg':''}">${f0(c.b-c.e)}</span>`,c.used==null?'—':`${pc(c.used)}|bar2|--w:${Math.min(100,c.used*100)}%;--bc:${c.used>1.0001?'#F2C3B5':'#CFDDD0'}`])]}
};
window.SHEETS_MODELS=M;window.SHEETS_UTIL={esc,f0,f2,pc,md,owes,today,COL};
})();
