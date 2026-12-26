/* Larklock doors, the reliefs: DUST, the sibling of ISKRY. The photo you clicked falls into wood dust, the dust turns in a tall whirl of candle light,
   settles into the carving in real depth (the height map we sell), and the carving becomes walnut in its niche. */
(function(){
const {MODES,prog,tex,load,still,mob,M}=LKD,{clamp,sm,io,mix}=LKD.m,{sheets,FP,put,mul,rx,ry,path,PRJ,quad,start,wipe}=LKD.h;
const VD=`attribute vec4 a;attribute vec2 e;${PRJ}uniform sampler2D Y,P;uniform vec2 Pa,at,bs;uniform vec4 rc;uniform mat3 rot;uniform vec3 pos,L;uniform float t,hz,ps,cool,fall,fr;varying vec4 c;
vec2 cov(vec2 u,vec2 im,vec2 bx){float s=max(bx.x/im.x,bx.y/im.y);return .5+(u-.5)*bx/(im*s);}
/* dust in candle light: walnut in the shade, honey, then cream */
vec3 dust(float x){return mix(mix(vec3(.070,.030,.012),vec3(.62,.30,.105),smoothstep(0.,.55,x)),vec3(1.,.83,.56),smoothstep(.45,1.05,x));}
void main(){vec2 u=a.xy,r=a.zw;vec4 k=texture2DLod(Y,u,0.);
  /* where it starts: a grain of the photo */
  vec2 s=rc.xy+e*rc.zw;float d=distance(s,at)/R.y;vec3 ph=texture2DLod(P,.5+(cov(e,Pa,rc.zw)-.5)/1.07,0.).rgb;
  float go=clamp((t-.03-d*.30-.05*r.x)/(1.10+.32*r.y),0.,1.),g=go*go*(3.-2.*go);
  vec3 T=rot*vec3((u-.5)*bs,-(k.b-.35)*hz)+pos;
  /* on the way: a tall whirl, narrow at the foot, three bands climbing it */
  float q1=fract(r.x*91.7),q2=fract(r.y*57.3),q3=fract((r.x+r.y)*37.1),S=min(R.y,R.x*1.25);
  float y=q1,ra=S*(.055+.50*pow(y,1.5)+.05*sin(y*9.-t*5.))*(.72+.42*q2*q2)*smoothstep(0.,.42,go);
  float an=floor(q3*3.)*2.0944+(fract(q3*3.)-.5)*(.55+1.5*q2)+y*5.2-t*(3.3+1.5*(1.-y));
  vec2 cn=mix(at,pos.xy,smoothstep(0.,.55,go));float sway=sin(y*4.+t*2.6)*S*.035;
  float py=(.47-y)*R.y*1.02*smoothstep(0.,.5,go);vec3 sw=vec3(cn.x+cos(an)*ra+sway,mix(cn.y,R.y*.5,smoothstep(.1,.5,go))+py+sin(an)*ra*.30,sin(an)*ra*.95);
  vec3 q=mix(mix(vec3(s,0.),T,g),sw,pow(sin(g*3.14159),1.15)*.95);
  /* when the wood closes, what is left over drifts down */
  float fly=step(.93,r.x),ex=fall*fly;q+=vec3((r.y-.5)*R.y*.22+sin(t*3.+r.y*40.)*R.y*.015,R.y*(.10*ex+(.35+.55*r.y)*ex),-R.y*.30*r.y)*ex;
  float lt=smoothstep(.02,.18,go),form=smoothstep(.70,1.,go);
  vec2 m=k.rg*2.-1.;vec3 n=normalize(rot*vec3(m.x*1.2,-m.y*1.2,-sqrt(max(1.-dot(m,m),.06))));float df=max(dot(n,L),0.),rim=pow(1.-max(-n.z,0.),2.);
  float wh=.10+.62*pow(max(.5+.5*(cos(an)*L.x*1.1-sin(an)*.75),0.),1.8)+.22*r.y,bl=.13+1.0*pow(df,1.25)*mix(.35,1.,k.a)+.16*rim+.05*r.y;
  c.rgb=mix(ph*.95,dust(mix(wh,bl,form))*mix(.80,.92,form),lt);
  float ms=mix(1.,smoothstep(.02,.06,k.b),smoothstep(.45,.85,go)),dead=(1.-fly)*smoothstep(0.,.85,cool)+fly*max(smoothstep(.55,1.,fall),smoothstep(.2,.9,cool)*(1.-smoothstep(.02,.10,ex*(.35+.55*r.y))));c.a=ms*(1.-dead);c.rgb*=c.a;c.a*=mix(1.,.55*form,lt);
  gl_Position=prj(q-vec3(0.,0.,hz*.035));float z=clamp(f/max(q.z+f,f*.08),.3,4.);gl_PointSize=clamp(ps*mix(fr,mix(1.2+1.4*r.y,1.75,form),lt)*z,1.,13.);if(c.a+c.r+c.g<.01)gl_Position=vec4(2.,2.,2.,1.);}`;
MODES.DUST={T:3.5,mesh:1,scal:1,mid:.9,arrive:'done',
 async prep(){const[D,Z,X,Y]=await Promise.all([load(still('studio','3')),load(still('studio','4')),load(M+'grain_walnut.jpg'),load(M+'door/d9_pot.webp')]);return{D,Z,X,Y};},
 init(gl){if(!gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS))throw new Error('vtf');return{pr:null,p:prog(gl,VD,FP),s:sheets(gl,mob()?84:120,mob()?112:160),bg:quad(gl)};},
 setup(S){const{gl,X,assets:a,rect:q}=S;start(S);tex(gl,0,S.photo);tex(gl,1,a.D);tex(gl,2,a.X,'wrap');tex(gl,3,a.Y,true);tex(gl,4,a.Z);S.bo=put(S,'relief');
  const n=mob()?60000:125000,nx=Math.round(Math.sqrt(n*S.bo.w/S.bo.h)),ny=Math.round(n/nx),N=nx*ny,v=new Float32Array(N*6),px=Math.round(Math.sqrt(N*q.width/q.height)),py=Math.ceil(N/px);
  /* a shuffled pairing, so the photo does not simply slide into the carving */
  const gcd=(a,b)=>b?gcd(b,a%b):a;let st=Math.floor(N*.38);while(gcd(st,N)>1)st++;
  for(let i=0;i<N;i++){const x=i%nx,y=(i/nx)|0,j=(i*st)%N;v.set([(x+.5+(Math.random()-.5)*.8)/nx,(y+.5+(Math.random()-.5)*.8)/ny,Math.random(),Math.random(),(j%px+.5)/px,(((j/px)|0)+.5)/py],i*6);}
  S.n=N;S.fr=q.width/px*1.5;X.b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,X.b);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);},
 draw(S,t){const{gl,X,W,H,rect:q,bo:b}=S,F=1.25*H;wipe(gl);if(t>=3.44){X.bg(S,{D:4,k:1});return;}
  const h1=Math.min(H*.90,W*.90*b.h/b.w),k=io(2.34,3.12,t),h=mix(h1,b.h,k),w=h*b.w/b.h,pos=[mix(W/2,b.x,k),mix(H*.5,b.y,k),0];
  const c=path([[0,1.15,-.20],[1.05,1.0,-.18],[1.85,.26,.06],[2.35,-.20,.04],[3.12,0,0]],Math.min(t,3.12)),rot=mul(rx(c[1]),ry(c[0]));
  X.bg(S,{lum:sm(.04,.34,t),c0:[.050,.088,.070],c1:[.012,.021,.017],ce:[.5,.52],k:sm(2.30,3.0,t)});
  const cool=sm(1.86,2.36,t),hz=mix(w*.42,w*.15,io(1.8,2.6,t)),la=mix(-2.8,-2.25,sm(1.3,3.0,t)),L=[Math.cos(la)*.80,-.46,mix(-.52,-.38,sm(2.0,2.6,t))],l=Math.hypot(...L);
  if(t>1.30){gl.enable(gl.DEPTH_TEST);const lp=L.map((v,i)=>pos[i]+v/l*F*.75);X.s.on({R:[W,H],f:F,Y:3,X:2,C:3,lp,lp2:[W*2.2,H*1.2,-F*.6],fog:mix(1.05,.62,sm(2.5,3.2,t))});
   /* the carving hides what lies behind it, long before it is wood */
   if(t<1.88)gl.colorMask(false,false,false,false);
   X.s.one({ce:[0,0,1,1],sz:[w,h],pos:pos.map((v,i)=>v+rot[6+i]*.35*hz),mn:0,rot,hz,al:t<1.88?1:cool});gl.colorMask(true,true,true,true);}
  if(t<3.15){gl[t>1.30?'enable':'disable'](gl.DEPTH_TEST);gl.depthMask(false);gl.useProgram(X.p.p);gl.bindBuffer(gl.ARRAY_BUFFER,X.b);const a=gl.getAttribLocation(X.p.p,'a'),e=gl.getAttribLocation(X.p.p,'e');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,4,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(e);gl.vertexAttribPointer(e,2,gl.FLOAT,false,24,16);
   X.p.set({R:[W,H],f:F,Y:3,P:0,Pa:[S.photo.naturalWidth,S.photo.naturalHeight],at:S.at,bs:[w,h],rc:[q.left,q.top,q.width,q.height],rot,pos,L:L.map(v=>v/l),t,hz,ps:S.z,fr:S.fr,cool,fall:clamp((t-1.86)/1.3,0,1)});gl.drawArrays(gl.POINTS,0,S.n);
   gl.disableVertexAttribArray(e);gl.disableVertexAttribArray(a);gl.depthMask(true);}
  const g=sm(3.02,3.42,t);if(g>0)X.bg(S,{D:4,k:g});}};
LKD.shaders.unshift([VD,FP]);LKD.use({studio:'DUST'});
})();
