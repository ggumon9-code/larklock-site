/* Larklock doors, party and printables.
   party: the invitation becomes a deck, six cards land on the table · printables: the planner opens and its last spread is the next page */
(function(){
const {MODES,HEAD,VS,prog,tex,load,still,cover,mob,M}=LKD,{clamp,sm,io,out,mix}=LKD.m;
/* where things stand in the stills (measured on them), css px of the still */
const AT={w:{W:1440,H:810,relief:[679.41,166.77,356.45,476.47],board:[283.64,148.98,372.7,660]},m:{W:390,H:844,relief:[81.57,130.82,226.86,303.83],board:[56.78,84,276.42,489.52]}};
const CARDS={"w":[[680.3,514.4,248.0,410.0,-0.0436],[920,369.7,147.2,206.1,-0.0175],[1078.4,369.7,147.2,206.1,0.0244],[1236.7,369.7,147.2,206.1,0.0663],[920,665.4,147.2,206.1,-0.0663],[1078.4,665.4,147.2,206.1,-0.0244],[1236.7,665.4,147.2,206.1,0.0175]],"m":[[195.0,217.1,147.0,293.0,-0.0436],[86.5,435.9,100.4,140.6,-0.0646],[195.0,435.9,100.4,140.6,-0.0209],[303.5,435.9,100.4,140.6,0.0227],[86.5,582.8,100.4,140.6,-0.0227],[195.0,582.8,100.4,140.6,0.0209],[303.5,582.8,100.4,140.6,0.0646]]};

/* ---------- sheets of paper: cards and pages ---------- */
const VM=`attribute vec2 p;uniform vec2 R,size;uniform vec3 pos,g0;uniform mat3 rot,g;uniform float phi,k,org,f;varying vec2 uv;varying vec3 N,W;
void main(){float u=p.x-org,K=abs(k)<.001?.001:k;float x=(sin(phi+K*u)-sin(phi))/K,z=(cos(phi)-cos(phi+K*u))/K,ps=phi+K*u;
  vec3 q=rot*(vec3(x*size.x,(p.y-.5)*size.y,z*size.x))+pos;N=g*(rot*vec3(-sin(ps),0.,cos(ps)));q=g*(q-g0)+g0;W=q;uv=p;
  float w=max(q.z+f,1.)/f;vec2 s=q.xy-.5*R;w=(q.z+f)/f;gl_Position=vec4(s.x*2./R.x,-s.y*2./R.y,(q.z/f)*.5*w,w);}`;
const FM=`precision highp float;varying vec2 uv;varying vec3 N,W;uniform sampler2D A,B;uniform vec2 ac,ax,ay,bc,bx,by,size;uniform vec4 flat_;uniform float rad,shade,alpha,mode;
void main(){vec2 q=abs((uv-.5)*size)-size*.5+rad;float d=length(max(q,0.))+min(max(q.x,q.y),0.)-rad;
  if(mode>1.5){float s=smoothstep(rad*.9,-rad*.9,d+rad*.9)*alpha;gl_FragColor=vec4(0.,0.,0.,s);return;}
  float al=rad>0.?smoothstep(.6,-.6,d):1.;if(al<.02)discard;bool fr=gl_FrontFacing;vec2 u=uv-.5;
  vec3 c=fr?texture2D(A,ac+ax*u.x+ay*u.y).rgb:texture2D(B,bc+bx*u.x+by*u.y).rgb;c=mix(c,flat_.rgb,flat_.a);
  vec3 n=normalize(N);if(n.z>0.)n=-n;vec3 L=normalize(vec3(-.45,-.65,-.75));float df=max(dot(n,L),0.),sp=pow(max(dot(n,normalize(L+vec3(0.,0.,-1.))),0.),28.);
  float base=.8025;c*=mix(1.,.52+.48*df/base*.98,shade);c+=vec3(1.,.96,.9)*sp*.10*shade*step(df,.79);
  gl_FragColor=vec4(c*al*alpha,al*alpha);}`;
const FBG=HEAD+`uniform vec3 c0,c1;uniform float k,lum;void main(){vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec2 q=(px-.5*R)/R.y;vec3 c=mix(c0,c1,smoothstep(0.,.95,length(q)));c=mix(c,dest(px,1.),k);float a=max(lum,k);gl_FragColor=vec4(c*a,a);}`;
const mul=(a,b)=>{const r=[];for(let c=0;c<3;c++)for(let i=0;i<3;i++)r[c*3+i]=a[i]*b[c*3]+a[3+i]*b[c*3+1]+a[6+i]*b[c*3+2];return r;};
const rx=a=>[1,0,0,0,Math.cos(a),Math.sin(a),0,-Math.sin(a),Math.cos(a)],ry=a=>[Math.cos(a),0,-Math.sin(a),0,1,0,Math.sin(a),0,Math.cos(a)],rz=a=>[Math.cos(a),Math.sin(a),0,-Math.sin(a),Math.cos(a),0,0,0,1],I3=[1,0,0,0,1,0,0,0,1];
function mesh(gl){const n=28,v=[],ix=[];for(let i=0;i<=n;i++)v.push(i/n,0,i/n,1);for(let i=0;i<n;i++){const a=i*2;ix.push(a,a+1,a+2,a+2,a+1,a+3);}
  return{pr:null,m:prog(gl,VM,FM),bg:prog(gl,VS,FBG),n:ix.length,v:gl.createBuffer(),i:gl.createBuffer(),q:gl.createBuffer(),V:new Float32Array(v),IX:new Uint16Array(ix)};}
function setup(S){const{gl,X,assets:a}=S;gl.bindBuffer(gl.ARRAY_BUFFER,X.v);gl.bufferData(gl.ARRAY_BUFFER,X.V,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,X.i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,X.IX,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER,X.q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.bindAttribLocation(X.m.p,0,'p');gl.enableVertexAttribArray(0);
  X.lm=gl.getAttribLocation(X.m.p,'p');X.lb=gl.getAttribLocation(X.bg.p,'p');gl.enableVertexAttribArray(X.lm);gl.enableVertexAttribArray(X.lb);
  tex(gl,0,S.photo);tex(gl,1,a.D);tex(gl,2,a.X,true);if(a.Y)tex(gl,3,a.Y);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthFunc(gl.LEQUAL);
  S.sheet=o=>{X.m.set(Object.assign({flat_:[0,0,0,0],alpha:1,shade:1,rad:0,mode:0,phi:0,k:0,org:.5,rot:I3},o));gl.drawElements(gl.TRIANGLES,X.n,gl.UNSIGNED_SHORT,0);};
  S.back=u=>{gl.disable(gl.DEPTH_TEST);gl.useProgram(X.bg.p);gl.bindBuffer(gl.ARRAY_BUFFER,X.q);gl.vertexAttribPointer(X.lb,2,gl.FLOAT,false,0,0);X.bg.set(Object.assign({R:[gl.drawingBufferWidth,gl.drawingBufferHeight],D:1,Da:[a.D.naturalWidth,a.D.naturalHeight]},u));gl.drawArrays(gl.TRIANGLES,0,3);
    gl.useProgram(X.m.p);gl.bindBuffer(gl.ARRAY_BUFFER,X.v);gl.vertexAttribPointer(X.lm,2,gl.FLOAT,false,0,0);X.m.set({R:[S.W,S.H],f:1.25*S.H,g:I3,g0:[S.W/2,S.H/2,0]});};
  /* uv frames: atlas cell, the photo cropped like the card, a piece of the next page */
  S.cell=(x,y,w,h,flip)=>({c:[x+w/2,y+h/2],x:[flip?-w:w,0],y:[0,h]});
  const c=cover(a.D.naturalWidth,a.D.naturalHeight,S.W,S.H),dw=a.D.naturalWidth*c.s,dh=a.D.naturalHeight*c.s;S.cv=c;
  S.scr=(cx,cy,w,h,an,flip)=>{const C=Math.cos(an),s=Math.sin(an),f=flip?-1:1;return{c:[(cx-c.x)/dw,(cy-c.y)/dh],x:[f*w*C/dw,f*w*s/dh],y:[-h*s/dw,h*C/dh]};};
  S.pic=(w,h,flip)=>{const p=S.photo,s=Math.max(w/p.naturalWidth,h/p.naturalHeight)*1.07;return{c:[.5,.5],x:[(flip?-1:1)*w/(p.naturalWidth*s),0],y:[0,h/(p.naturalHeight*s)]};};}
const face=(pre,u)=>({[pre+'c']:u.c,[pre+'x']:u.x,[pre+'y']:u.y});
const rnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};

/* ---------- party: the invitation becomes a deck ---------- */
MODES['3party']={T:2.75,mesh:1,mid:1.0,async prep(){const[D,X,Y]=await Promise.all([load(still('party','1')),load(M+'door/deck.webp'),load(M+'door/table2'+(mob()?'_m':'_w')+'.webp')]);return{D,X,Y};},init:mesh,
 setup(S){setup(S);},
 draw(S,t){const{gl,W,H,rect:r}=S,F=1.25*H,meta=CARDS[mob()?'m':'w'];gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
  S.back({D:3,k:sm(1.25,1.75,t),lum:sm(.04,.40,t),c0:[.34,.10,.25],c1:[.13,.035,.10]});gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);
  const cell=(k,back,fl)=>S.cell(k/5,back?.5:0,.2,.5,fl),cs=mob()?.24:.30;
  /* the picked card: flies up, turns over, becomes the top of the deck */
  const k=io(0,.48,t),ch=H*.50,cw=ch*5/7;
  if(t<.62){const w=mix(r.width,cw,k),h=mix(r.height,ch,k),a=io(.06,.52,t)*Math.PI,s=mix(1,1.04,Math.sin(k*3.14));
   S.sheet({A:0,B:2,...face('a',S.pic(w,h)),...face('b',cell(1,1,1)),size:[w*s,h*s],pos:[mix(r.left+r.width/2,W/2,k),mix(r.top+r.height/2,H/2,k),-Math.sin(k*3.14)*F*.12],rot:mul(ry(a),rz(.0)),k:Math.sin(k*3.14)*.5,rad:mix(4,10,k)});}
  /* a whirl of cards, out of the deck and past you */
  const N=mob()?44:64;for(let i=0;i<N;i++){const t0=.46+i*.0135*(64/N),u=(t-t0)/1.12;if(u<=0||u>=1)continue;
   const e=u*u*(1.6-.6*u),an=i*2.39996+u*2.6+t*.4,R0=(.02+rnd(i)*.10+(.42+.55*rnd(i+50))*Math.pow(u,.75))*Math.min(H,W*1.25),z=mix(.10,-.90,Math.pow(e,1.15))*F,h=H*cs*(.8+.35*rnd(i+9)),w=h*5/7;
   const spin=u*(5+6*rnd(i+3))*(i%2?1:-1),q=i%5;
   S.sheet({A:2,B:2,...face('a',cell(q,0)),...face('b',cell(q,1,1)),size:[w,h],pos:[W/2+Math.cos(an)*R0,H/2+Math.sin(an)*R0*.86,z],rot:mul(rz(an+1.2*u),mul(ry(spin+(i%2?0:3.1)),rx(.6*Math.sin(i+u*5)))),k:.55*Math.sin(u*6+i),rad:h*.035,alpha:sm(0,.05,u)*(1-sm(.93,1,u))});}
  /* confetti */
  const cc=[[.96,.61,.77],[.91,.81,.59],[1,1,1],[.78,.27,.5],[.40,.53,.67]];if(t>.46)for(let i=0;i<110;i++){const u=(t-.46-rnd(i+7)*.12)/2.1;if(u<=0||u>=1)continue;const an=rnd(i)*6.283,v=(.25+.75*rnd(i+20))*H*.95*(1-Math.exp(-u*5)),s=H*(.006+.010*rnd(i+4));
   S.sheet({size:[s*2,s],pos:[W/2+Math.cos(an)*v*1.25,H/2+Math.sin(an)*v*.8+H*.75*u*u,-F*.35*rnd(i+31)*Math.min(1,u*3)],rot:mul(rz(an),mul(rx(t*(6+9*rnd(i+2))),ry(t*5+i))),flat_:[...cc[i%5],1],A:2,B:2,...face('a',cell(0,0)),...face('b',cell(0,1)),alpha:1-sm(.55,1,u)});}
  /* the cover and six cards come down on the table, exactly where the page has them */
  gl.disable(gl.DEPTH_TEST);const q0=AT[mob()?'m':'w'],L=meta||[],c=cover(q0.W,q0.H,W,H);L.forEach((m,i)=>{const t0=1.18+i*.105,u=clamp((t-t0)/.86,0,1);if(u<=0)return;const X=c.x+m[0]*c.s,Y=c.y+m[1]*c.s,w=m[2]*c.s,h=m[3]*c.s,e=1-Math.pow(1-u,3),up=Math.sin(Math.min(1,u*1.02)*Math.PI)*.5+(1-e)*.6;
   const sx=W/2+(i%2?-1:1)*W*.10,sy=H*.52,x=mix(sx,X,e),y=mix(sy,Y,e)-Math.sin(e*Math.PI)*H*.07,z=-F*.42*(1-e)-F*.06*Math.sin(e*Math.PI),a=mix((i%2?2.2:-2.2),m[4],e),fl=(1-io(.05,.86,u))*Math.PI*(i?1:1);
   const lift=1-e,sp=w*.10+lift*w*.5;S.sheet({mode:2,size:[w+sp*2,h+sp*2],pos:[x+lift*w*.25+w*.02,y+lift*h*.35+h*.035,0],rot:rz(a),rad:sp*1.1,alpha:.36*(1-lift*.6)*sm(0,.25,u)});
   S.sheet({A:1,B:2,...face('a',S.scr(X,Y,w,h,m[4])),...face('b',cell(2,1,1)),size:[w,h],pos:[x,y,z],rot:mul(rz(a),mul(ry(fl),rx(-.5*Math.sin(u*Math.PI)))),k:.7*Math.sin(u*Math.PI),rad:Math.max(2,w*.018),shade:1-sm(.85,1,u)*1});});
  }};

/* ---------- printables: leaf through to the next page ---------- */
MODES['3print']={T:2.5,mesh:1,mid:1.0,async prep(){const[D,X]=await Promise.all([load(still('print','')),load(M+'door/pages.webp')]);return{D,X};},init:mesh,setup(S){setup(S);},
 draw(S,t){const{gl,W,H,rect:r}=S,F=1.25*H,mo=mob();gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
  S.back({D:1,k:0,lum:sm(.04,.36,t),c0:[.957,.933,.894],c1:[.80,.765,.70]});gl.enable(gl.DEPTH_TEST);
  const k=io(0,.50,t),z=io(.95,2.45,t),PW=mo?W:W/2,ph0=mo?Math.min(H*.62,W*.80/.8):H*.74,pw0=ph0*(mo?.72:.80);
  const pw=mix(mix(r.width,pw0,k),PW,z),ph=mix(mix(r.height,ph0,k),H,z),op=io(.42,.95,t);           /* closed: the cover sits in the middle; open: the spine does */
  const sx0=mix(r.left,W/2-pw0/2,k),spine=mix(mix(sx0,mo?W*.10:W/2,op),mo?0:W/2,z),cy=mix(mix(r.top+r.height/2,H*.5,k),H/2,z);
  const tilt=.50*sm(.05,.55,t)*(1-io(1.3,2.35,t)),yaw=-.10*sm(.1,.6,t)*(1-io(1.2,2.3,t));gl.useProgram(S.X.m.p);S.X.m.set({g:mul(rx(-tilt),rz(yaw)),g0:[W/2,H/2,0]});
  const N=9,T0=i=>i?.62+i*.105:.40,D=i=>i?.62:.60;
  /* soft shadow under the book */
  gl.disable(gl.DEPTH_TEST);const le=mo?0:op,sw=pw*(1+le),sp=ph*.09;S.sheet({mode:2,size:[sw+sp*2,ph+sp*2],pos:[spine+pw-sw/2,cy+ph*.035,8],rad:sp*1.2,alpha:.42*sm(.05,.4,t)*(1-z)});gl.enable(gl.DEPTH_TEST);
  const pg=(i,fl)=>S.cell((i%4)/4+.0006,Math.floor(i/4)*.3125+.0006,.25-.0012,.3125-.0012,fl),dR=mo?S.scr(W/2,H/2,W,H,0):S.scr(W*.75,H/2,W/2,H,0),dL=S.scr(W*.25,H/2,W/2,H,0,1);
  const gutter=1-z;
  /* the page you are going to is already lying under the leaves */
  S.sheet({A:1,B:1,...face('a',dR),...face('b',dR),size:[pw,ph],pos:[spine,cy,2*gutter+.01],org:0,shade:.0});
  for(let i=N-1;i>=0;i--){const u=clamp((t-T0(i))/D(i),0,1),e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2,a=e*Math.PI,b=Math.sin(e*Math.PI);
   if(mo&&u>=1)continue;if(i<N-1&&t>=T0(i+1)+D(i+1))continue;const zi=mix(-(N-i)*1.1,-(i+1)*1.1,e)*Math.max(gutter,.15);
   /* turning towards the reader: the free edge lags behind the spine */
   const last=i===N-1&&u>=1;const front=i?pg((i*2-1)%12):S.pic(pw,ph),back=i===N-1?dL:pg((i*2)%12,1);
   S.sheet({A:i?2:0,B:i===N-1?1:2,...face('a',front),...face('b',back),size:[pw,ph],pos:[spine,cy,last?0:zi],org:0,phi:-a-b*.75,k:b*1.25,shade:(i===N-1&&u>=1)?0:1-(i===N-1?sm(.9,1,u):0)});}
  }};
})();
