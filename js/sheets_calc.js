/* The sums behind the live sheets. Each function follows the formulas in the file that is sold, step by step.
   Dates are day numbers (UTC days). No page code in here, so the same functions are checked against the real workbooks. */
(root=>{
const DAY=864e5,D=(y,m,d)=>Math.floor(Date.UTC(y,m-1,d)/DAY),P=n=>{const d=new Date(n*DAY);return{y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate()};};
const dim=(y,m)=>new Date(Date.UTC(y,m,0)).getUTCDate();
const edate=(n,k)=>{const p=P(n),t=p.y*12+p.m-1+k,y=Math.floor(t/12),m=t-y*12+1;return D(y,m,Math.min(p.d,dim(y,m)));};
const sum=a=>a.reduce((s,x)=>s+x,0),N=x=>+x||0;
const pmt=(r,n,v)=>r?v*r/(1-Math.pow(1+r,-n)):v/n;

/* Debt planner: Debts, Snowball, Avalanche and Compare tabs */
function debtPlan(ds,extra,first,method){
  const key=method==='Avalanche'?d=>-Math.round(d.a*1e4)/1e4*1e9+d.b:d=>d.b;
  const o=ds.map((d,i)=>({...d,i})).sort((p,q)=>key(p)-key(q)||p.i-q.i),budget=sum(ds.map(d=>d.m))+extra;
  let bal=o.map(d=>d.b),T=sum(bal);const start=T,rows=[bal.slice()],paid=o.map(()=>0),off=o.map(d=>d.b===0?0:null);let interest=0,n=0;
  while(T>=.01&&n<180){n++;const g=bal.map((b,j)=>b*(1+o[j].a/12)),mn=g.map((x,j)=>Math.min(o[j].m,x));let pool=Math.max(0,budget-sum(mn));let pay=0;
    bal=g.map((x,j)=>{const e=Math.max(0,Math.min(x-mn[j],pool));pool-=e;const p=mn[j]+e;pay+=p;paid[j]+=p;const r=x-p<.005?0:x-p;if(r===0&&off[j]===null)off[j]=n;return r;});
    const t=sum(bal);interest+=pay+t-T;T=t;rows.push(bal.slice());}
  return{order:o.map((d,j)=>({...d,off:off[j],date:off[j]?edate(first,off[j]-1):null,interest:paid[j]+bal[j]-d.b})),rows,months:n,done:T<.01,date:n?edate(first,n-1):null,interest,start,budget};}
function debt(s){const ds=s.debts.filter(d=>d.n&&N(d.b)>0).map(d=>({n:d.n,b:N(d.b),a:N(d.a),m:N(d.m)}));
  const mi=ds.map(d=>{const r=d.a/12;if(d.m<=d.b*r)return null;return Math.ceil((r?-Math.log(1-d.b*r/d.m)/Math.log(1+r):d.b/d.m)-1e-9);});
  const never=mi.some(x=>x===null),minMonths=never?null:Math.max(0,...mi),minInterest=never?null:sum(mi.map((k,i)=>Math.max(0,ds[i].m*k-ds[i].b)));
  const p=debtPlan(ds,N(s.extra),s.first,s.method),minimums=sum(ds.map(d=>d.m));
  /* the dashed line: each debt on its minimum only */
  const cap=never?180:Math.min(480,minMonths);let b=ds.map(d=>d.b);const minRows=[sum(b)];for(let k=0;k<cap;k++){b=b.map((x,i)=>{const g=x*(1+ds[i].a/12);return Math.max(0,g-Math.min(ds[i].m,g));});minRows.push(sum(b));}
  return{...p,minimums,minMonths,minInterest,minRows,thisMonth:sum(ds.map(d=>d.b*d.a/12)),count:ds.length,saved:never?null:minInterest-p.interest,sooner:never?null:minMonths-p.months};}

/* Mortgage payoff: Start and Schedule tabs */
function mortgage(s){const L=N(s.loan),r=N(s.rate)/12,n=Math.round(N(s.years)*12),pay=pmt(r,n,L),hv=N(s.home);let b=L,i=0,rows=[],sI=0,sE=0,pmi=0;
  if(L>0&&n>0)while(b>.005&&i<480&&(i===0||b>.005)){const date=edate(s.first,i),int=b*r,p=Math.min(pay,b+int);let ex=(date>=N(s.from)?N(s.extra):0)+(P(date).m===N(s.lumpMonth)?N(s.lump):0)+(s.once&&P(date).y===P(s.onceDate).y&&P(date).m===P(s.onceDate).m?N(s.once):0);
    ex=Math.min(Math.max(0,b-(p-int)),ex);const pr=p-int+ex,a=Math.max(0,b-pr),pm=b>.78*hv?N(s.pmi):0;rows.push({date,before:b,pay:p,extra:ex,int,pr,after:a,pmi:pm});sI+=int;sE+=ex;pmi+=pm;b=a;i++;}
  let q=L,base=[],bI=0;for(let k=0;k<480&&q>.005&&L>0&&n>0;k++){const int=q*r;bI+=int;q=Math.max(0,q-(Math.min(pay,q+int)-int));base.push(q);}
  const past=rows.filter(x=>x.date<=s.today),today=past.length?past[past.length-1].after:L,now=N(s.homeNow)||hv,k78=rows.filter(x=>x.after>.78*hv).length,k80=rows.filter(x=>x.after>.8*hv).length;
  const diff=base.length-rows.length;
  return{pay,rows,base,interest:sI,saved:bI-sI,diff,date:rows.length?rows[rows.length-1].date:null,baseDate:base.length?edate(s.first,base.length-1):null,balance:today,monthly:pay+N(s.escrow)+(today>.78*hv?N(s.pmi):0),equity:now-today,equityPct:now?1-today/now:0,
    pmiEnd:N(s.pmi)?(rows[k78]||{}).date:null,pmiAsk:N(s.pmi)?(rows[k80]||{}).date:null,extraSoFar:sum(past.map(x=>x.extra)),extraAll:sE,next:rows.filter(x=>x.date>s.today).slice(0,12)};}

/* Paycheck budget: Paychecks, Bills and Bill Map tabs */
function paycheck(s){const Y=N(s.year),f=s.freq,buf=N(s.early);
  const day=k=>f==='Every week'||f==='Every 2 weeks'?s.first+(f==='Every week'?7:14)*(k-1):f==='Twice a month'?(m=>{const y=Y+Math.floor((m-1)/12),mm=(m-1)%12+1;return D(y,mm,Math.min((k-1)%2?s.dayB:s.dayA,dim(y,mm)));})(Math.floor((k-1)/2)+1):(()=>{const y=Y+Math.floor((k-1)/12),mm=(k-1)%12+1;return D(y,mm,Math.min(s.dayA,dim(y,mm)));})();
  const cap=f==='Twice a month'?24:f==='Once a month'?12:53,rows=[],seen={};let bal=N(s.open);
  for(let k=1;k<=cap;k++){const c=day(k);if(P(c).y!==Y)break;const a=c+buf,z=day(k+1)+buf,A=P(a),Z=P(z-1),items=[];
    for(const b of s.bills){if(!b.n||!N(b.a))continue;let t=0;const inw=d=>d>=a&&d<z?1:0;
      if(b.f==='Every paycheck')t=1;
      else if(b.f==='Monthly'){if(b.d>=1&&b.d<=31)t=inw(D(A.y,A.m,Math.min(b.d,dim(A.y,A.m))))+(A.m!==Z.m?inw(D(Z.y,Z.m,Math.min(b.d,dim(Z.y,Z.m)))):0);}
      else if(b.f==='Yearly'){const q=P(b.date);t=inw(D(A.y,q.m,q.d))+(A.y!==Z.y?inw(D(Z.y,q.m,q.d)):0);}
      else t=inw(b.date);
      if(t)items.push({n:b.n,a:b.a*t,c:b.c});}
    const m=P(c).m;seen[m]=(seen[m]||0)+1;const bills=sum(items.map(x=>x.a)),left=N(s.pay)-bills-N(s.save);bal+=left;
    rows.push({k,date:c,pay:N(s.pay),bills,save:N(s.save),left,bal,items,m,extra:seen[m]>(f==='Every week'?4:f==='Every 2 weeks'?2:99)});}
  const T=x=>sum(rows.map(r=>r[x])),low=rows.reduce((p,r)=>!p||r.bal<p.bal?r:p,null),i=Math.max(0,Math.min(rows.filter(r=>r.date<s.today).length,rows.length-1));
  return{rows,take:T('pay'),bills:T('bills'),saved:T('save'),left:T('left'),low,next:rows[i],ni:i,extras:rows.filter(r=>r.extra),months:Array.from({length:12},(_,m)=>sum(rows.filter(r=>r.m===m+1).map(r=>r.left)))};}

/* Couples budget: one month of Transactions, Budget and Settle Up */
function couples(s){const A=N(s.payA),B=N(s.payB),sh=s.split==='50 / 50'?.5:s.split==='Custom'?Math.min(1,Math.max(0,N(s.custom))):A+B===0?.5:A/(A+B);
  let bal=0,shared=0,ownA=0,ownB=0;const cat={};
  for(const t of s.tx){const a=N(t.a);bal+=(t.by==='A'?a:0)+(t.by==='J'?sh*a:0)-(t.to==='S'?sh*a:t.to==='A'?a:0);if(t.to==='S')shared+=a;if(t.to==='A')ownA+=a;if(t.to==='B')ownB+=a;const c=t.to==='S'?t.c:'Personal';cat[c]=(cat[c]||0)+a;}
  const budget=sum(s.budget.map(b=>N(b.a)));
  return{sh,shared,budget,left:budget-shared,fairA:sh*shared+ownA,fairB:(1-sh)*shared+ownB,bal,inA:sh*budget,inB:(1-sh)*budget,ownA,ownB,rows:[...s.budget.map(b=>({n:b.n,b:N(b.a),s:cat[b.n]||0})),{n:'Personal',b:N(s.ownA)+N(s.ownB),s:ownA+ownB}]};}

/* Sinking funds: Funds tab */
function funds(s){const t=s.today,p=P(t),rows=s.funds.filter(f=>f.n).map(f=>{const g=N(f.g),bal=N(f.b),used=N(f.used),left=g?Math.max(0,g-bal):0,q=P(f.due),mo=!g||!f.due?null:left===0?0:f.due<t?left:left/Math.max(1,(q.y-p.y)*12+q.m-p.m);
  const st=!g?'Set a goal':bal>=g?'Funded':!f.due?'Set a date':f.due<t?'Past due':!f.start||f.start>=t?'On track':bal+used>=.95*g*(t-f.start)/Math.max(1,f.due-f.start)?'On track':'Behind';return{...f,g,b:bal,left,mo,st,pct:g?Math.min(1,Math.max(0,bal/g)):0};});
  const goals=sum(rows.map(r=>r.g)),saved=sum(rows.map(r=>r.b)),month=sum(rows.map(r=>N(r.mo)));const c=x=>rows.filter(r=>r.st===x).length;
  return{rows,goals,saved,month,pct:goals?Math.min(saved,goals)/goals:0,left:sum(rows.map(r=>r.left)),share:N(s.income)?month/s.income:null,on:c('On track'),behind:c('Behind'),past:c('Past due'),funded:c('Funded'),used:sum(rows.map(r=>N(r.used)))};}

/* Wedding budget: Plan and Guests tabs */
function wedding(s){const T=N(s.total),G=N(s.guests),rows=s.cats.map(c=>({n:c.n,b:T*c.p,e:N(c.e),used:T*c.p?N(c.e)/(T*c.p):null})),exp=sum(rows.map(r=>r.e)),per=sum(s.per.map(x=>N(x.a))),fixed=Math.max(0,exp-per*G),at=n=>fixed+per*n;
  return{rows,exp,per,fixed,at,diff:T-exp,cpg:G?exp/G:0,days:Math.max(0,s.date-s.today),split:sum(s.cats.map(c=>c.p)),most:per?Math.floor((T-fixed)/per+1e-9):null};}

root.SHEETS_CALC={D,P,edate,debt,mortgage,paycheck,couples,funds,wedding};
})(typeof window==='undefined'?module.exports:window);
