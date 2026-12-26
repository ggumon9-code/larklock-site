/* Larklock doors, the laser: SPARKS. The photo you clicked breaks into sparks, the sparks gather into a stag, the stag cools into maple.
   Shared helpers for the relief scenes are handed on as LKD.h. */
(function(){
const {MODES,HEAD,VS,prog,tex,load,still,cover,mob,M}=LKD,{clamp,sm,io,out,mix}=LKD.m;
const AT={w:{W:1440,H:810,relief:[679.41,166.77,356.45,476.47],board:[304.35,169.69,331.28,618.58]},m:{W:390,H:844,relief:[81.57,130.82,226.86,303.83],board:[72.14,99.36,245.7,458.8]}};
const put=(S,a)=>{const q=AT[mob()?'m':'w'],c=cover(q.W,q.H,S.W,S.H),[x,y,w,h]=q[a];return{x:c.x+(x+w/2)*c.s,y:c.y+(y+h/2)*c.s,w:w*c.s,h:h*c.s};};
const mul=(a,b)=>{const r=[];for(let c=0;c<3;c++)for(let i=0;i<3;i++)r[c*3+i]=a[i]*b[c*3]+a[3+i]*b[c*3+1]+a[6+i]*b[c*3+2];return r;};
const rx=a=>[1,0,0,0,Math.cos(a),Math.sin(a),0,-Math.sin(a),Math.cos(a)],ry=a=>[Math.cos(a),0,-Math.sin(a),0,1,0,Math.sin(a),0,Math.cos(a)],rz=a=>[Math.cos(a),Math.sin(a),0,-Math.sin(a),Math.cos(a),0,0,0,1];
const rnd=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
/* smooth path through keys [t, a, b, c...] that never stops in between */
const path=(K,t)=>{let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],h=b[0]-a[0],x=clamp((t-a[0])/h,0,1),r=[];
  for(let c=1;c<a.length;c++){const s=(j,k)=>(K[k][c]-K[j][c])/(K[k][0]-K[j][0]),tn=j=>{if(j===0||j===K.length-1)return 0;const p=s(j-1,j),q=s(j,j+1);return p*q<=0?0:2*p*q/(p+q);};
    const m0=tn(i)*h,m1=tn(i+1)*h,x2=x*x,x3=x2*x;r.push((2*x3-3*x2+1)*a[c]+(x3-2*x2+x)*m0+(3*x2-2*x3)*b[c]+(x3-x2)*m1);}return r;};
/* everything lives in css px, z away from you, focal length f */
const PRJ=`uniform vec2 R;uniform float f;vec4 prj(vec3 q){float w=(q.z+f)/f;vec2 s=(q.xy-.5*R);return vec4(s.x*2./R.x,-s.y*2./R.y,w*1.0067-.0401,w);}`;
const WAL=`vec3 wal(float g){return mix(vec3(.050,.021,.010),vec3(.36,.175,.083),smoothstep(.22,.86,g));}
`;
const FB=HEAD+`uniform vec3 c0,c1;uniform vec2 ce;uniform float k,lum,kd,kr;void main(){vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);vec2 q=(px-ce*R)/R.y;float r=length(q);vec3 c=mix(c0,c1,smoothstep(0.,.95,r));float m=k*smoothstep(kr,kr*.35,r);if(m>0.)c=mix(c,dest(px,kd),m);float a=max(lum,m);gl_FragColor=vec4(c*a,a);}`;
function quad(gl){const b=gl.createBuffer(),P=prog(gl,VS,FB),l=gl.getAttribLocation(P.p,'p');let up=false;
  return(S,u)=>{gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.useProgram(P.p);gl.bindBuffer(gl.ARRAY_BUFFER,b);if(!up){gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);up=true;}
    gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);const D=S.assets.D;
    P.set(Object.assign({R:[gl.drawingBufferWidth,gl.drawingBufferHeight],Da:[D.naturalWidth,D.naturalHeight],D:1,c0:[0,0,0],c1:[0,0,0],ce:[.5,.5],k:0,lum:0,kd:1,kr:99},u));gl.drawArrays(gl.TRIANGLES,0,3);};}
const start=S=>{const{gl}=S;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthFunc(gl.LEQUAL);};
const wipe=gl=>{gl.depthMask(true);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);};

/* ================= relief sheets, used by SPARKS ================= */
const VR=`attribute vec2 p;${PRJ}uniform sampler2D Y;uniform vec4 ce;uniform mat3 rot;uniform vec3 pos;uniform vec2 sz;uniform float hz,bk,mn;varying vec2 u;varying vec3 W;
void main(){vec4 k=texture2DLod(Y,ce.xy+p*ce.zw,1.);u=p;vec3 q=vec3((p-.5)*sz,bk>0.?bk*sz.x*.075:-max(k.b,mn)*hz);W=rot*q+pos;gl_Position=prj(W);}`;
const FR=`precision highp float;${WAL}varying vec2 u;varying vec3 W;uniform sampler2D Y,X,C;uniform vec4 ce;uniform mat3 rot;uniform vec3 lp,lp2;uniform float bk,sd,al,yd,col,cut,fog,f,hot,met;
void main(){vec4 k=texture2D(Y,ce.xy+u*ce.zw);float ms=smoothstep(.02,.05,k.b);if(col>.5)ms=smoothstep(.35,.6,k.a);if(ms<.02||u.y>cut)discard;
  if(bk>0.){vec3 nb=rot*vec3(0.,0.,1.);float lb=.35+.9*max(-nb.z,0.)*step(.9,bk)+.25*abs(nb.x);vec3 c=mix(vec3(.30,.165,.09)*(.75+.5*texture2D(X,u*vec2(.55,.75)+sd).r),vec3(.52,.33,.14),met)*(1.2-.35*bk)*lb*fog;gl_FragColor=vec4(c*al,al);return;}
  vec2 m=k.rg*2.-1.;vec3 n=normalize(rot*normalize(vec3(m.x*1.15,yd*m.y*1.15,-sqrt(max(1.-dot(m,m),.06)))));
  vec3 w;float ao;if(col>.5){w=pow(texture2D(C,u).rgb,vec3(2.2))*1.25;ao=1.;}else{w=wal(mix(.62,texture2D(X,u*vec2(.55,.75)+sd).r,.6))*1.5;w=mix(w,vec3(.50,.29,.095),met);ao=mix(1.,k.a,.9);}
  vec3 a=lp-W,b=lp2-W;float da=dot(a,a)/(f*f),db=dot(b,b)/(f*f);a=normalize(a);b=normalize(b);
  float d=max(dot(n,a),0.)/(.35+da*2.2),e=max(dot(n,b),0.)/(.25+db*3.),s=pow(max(dot(n,normalize(a+vec3(0.,0.,-1.))),0.),30.)/(.35+da*2.2);
  vec3 c=w*(vec3(.075,.062,.06)+vec3(1.,.84,.64)*d*1.05+vec3(1.,.56,.26)*e*.75)*ao+mix(vec3(1.,.8,.55)*.07,vec3(1.,.74,.36)*.55,met)*s*ao;
  c*=fog;c+=vec3(1.,.32,.06)*hot*(pow(1.-k.b,2.)*.55+.9*smoothstep(.35,.9,length(m)));
  c=c/(1.+c*.35);c=pow(c,vec3(1./2.2));gl_FragColor=vec4(c*ms*al,ms*al);}`;
function sheets(gl,nx,ny){const v=[],ix=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)v.push(i/nx,j/ny);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;ix.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1);}
 const P=prog(gl,VR,FR),V=gl.createBuffer(),I=gl.createBuffer(),l=gl.getAttribLocation(P.p,'p');gl.bindBuffer(gl.ARRAY_BUFFER,V);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,I);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
 return{on(u){gl.useProgram(P.p);gl.bindBuffer(gl.ARRAY_BUFFER,V);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,I);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);P.set(Object.assign({bk:0,sd:0,al:1,yd:-1,col:0,met:0,mn:.38,hot:0,cut:2,fog:1},u));},
  one(u){P.set(u);gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0);}};}

/* ================= SPARKS ================= */
const VP=`attribute vec4 a;attribute vec2 e;${PRJ}uniform sampler2D Y,C,P;uniform vec2 Pa,at,bs;uniform vec4 rc;uniform mat3 rot;uniform vec3 pos;uniform float t,hz,ps,cool,jump,fr;varying vec4 c;
vec2 cov(vec2 u,vec2 im,vec2 bx){float s=max(bx.x/im.x,bx.y/im.y);return .5+(u-.5)*bx/(im*s);}
vec3 fire(float x){return vec3(1.,.93,.80)*smoothstep(.72,1.15,x)*.9+vec3(1.,.50,.12)*smoothstep(.15,.85,x)+vec3(.75,.10,.02)*smoothstep(0.,.35,x)*.55;}
void main(){vec2 u=a.xy,r=a.zw;vec4 k=texture2DLod(Y,u,0.);float lm=dot(texture2DLod(C,u,0.).rgb,vec3(.4,.45,.15));
  /* where it starts: a grain of the photo */
  vec2 s=rc.xy+e*rc.zw;float d=distance(s,at)/R.y;vec3 ph=texture2DLod(P,.5+(cov(e,Pa,rc.zw)-.5)/1.07,0.).rgb;
  float go=clamp((t-.03-d*.30-.05*r.x)/(1.02+.30*r.y),0.,1.),g=go*go*(3.-2.*go);
  vec3 T=rot*vec3((u-.5)*bs,-(k.b-.35)*hz)+pos;
  /* on the way: one big turning cloud */
  vec2 cn=mix(at,pos.xy,smoothstep(0.,.6,go));float q1=fract(r.x*91.7),q2=fract(r.y*57.3),rn=.05+.95*pow(r.y,.62),ra=rn*min(R.y,R.x*1.05)*.78*smoothstep(0.,.45,go);
  float an=floor(r.x*3.)*2.0944+(q1+q2-1.)*(.30+.75*q1)*1.3+rn*3.6-t*(2.2+1.3/(rn+.35));
  vec3 dk=vec3(cos(an)*ra*1.18,(q2-.5)*(q1-.5)*R.y*.55*(1.1-.7*rn),sin(an)*ra);vec3 sw=vec3(cn,0.)+vec3(dk.x+dk.y*.25,dk.y*.80+dk.z*.52+dk.x*.16,dk.z*.80-dk.y*.55);
  vec3 q=mix(mix(vec3(s,0.),T,g),sw,pow(sin(g*3.14159),1.2)*.92);
  /* cooling: most settle into the wood, some jump off */
  float fly=step(.86,r.x),ex=jump*fly;q+=vec3((r.y-.5)*R.y*.9,-R.y*(.30+.6*r.y)+R.y*.9*ex,-R.y*.5*r.y)*ex;
  float lt=smoothstep(.02,.16,go),form=smoothstep(.72,1.,go),edge=length(k.rg*2.-1.),hd=smoothstep(.30,.62,k.b),br=mix(.42+.4*r.y,.15+1.35*pow(lm,1.3)*(.45+.75*hd)+.50*edge,form),fk=.78+.22*sin(t*(20.+30.*r.x)+r.y*60.);
  c.rgb=mix(ph*.9,fire(mix(.30+.65*r.y,min(.20+1.12*pow(lm,1.05),.93),form))*br*fk*1.05,lt);
  float dead=(1.-fly)*smoothstep(0.,.85,cool)+fly*smoothstep(.45,1.,jump);c.a=smoothstep(.35,.6,k.a)*(1.-dead);c.rgb*=c.a;c.a*=1.-lt;
  gl_Position=prj(q);float z=clamp(f/max(q.z+f,f*.08),.3,4.);gl_PointSize=clamp(ps*mix(fr,mix(1.35+1.3*r.y,1.45+.9*hd,form),lt)*z,1.,14.);if(c.a+c.r+c.g<.01)gl_Position=vec4(2.,2.,2.,1.);}`;
const FP=`precision mediump float;varying vec4 c;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=c*(c.a>.5?1.:smoothstep(.5,.12,d));}`;
MODES.SPARKS={T:3.3,mesh:1,scal:1,mid:.9,arrive:'done',
 async prep(){const[D,Z,X,Y,C]=await Promise.all([load(still('laser','3')),load(still('laser','4')),load(M+'grain_walnut.jpg'),load(M+'door/deer_pot.webp'),load(M+'door/deer_col.webp')]);return{D,Z,X,Y,C};},
 init(gl){if(!gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS))throw new Error('vtf');return{pr:null,p:prog(gl,VP,FP),s:sheets(gl,48,92),bg:quad(gl)};},
 setup(S){const{gl,X,assets:a,rect:q}=S;start(S);tex(gl,0,S.photo);tex(gl,1,a.D);tex(gl,2,a.X,'wrap');tex(gl,3,a.Y,true);tex(gl,4,a.Z);tex(gl,5,a.C,true);S.bo=put(S,'board');
  const n=mob()?52000:105000,nx=Math.round(Math.sqrt(n*S.bo.w/S.bo.h)),ny=Math.round(n/nx),N=nx*ny,v=new Float32Array(N*6),px=Math.round(Math.sqrt(N*q.width/q.height)),py=Math.ceil(N/px);
  /* a shuffled pairing, so the photo does not simply slide into the stag */
  const gcd=(a,b)=>b?gcd(b,a%b):a;let st=Math.floor(N*.38);while(gcd(st,N)>1)st++;
  for(let i=0;i<N;i++){const x=i%nx,y=(i/nx)|0,j=(i*st)%N;v.set([(x+.5+(Math.random()-.5)*.8)/nx,(y+.5+(Math.random()-.5)*.8)/ny,Math.random(),Math.random(),(j%px+.5)/px,(((j/px)|0)+.5)/py],i*6);}
  S.n=N;S.fr=q.width/px*1.5;X.b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,X.b);gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);},
 draw(S,t){const{gl,X,W,H,rect:q,bo:b}=S,F=1.25*H;wipe(gl);const h1=Math.min(H*.90,W*.92*b.h/b.w),k=io(2.12,2.98,t),h=mix(h1,b.h,k),w=h*b.w/b.h,pos=[mix(W/2,b.x,k),mix(H*.505,b.y,k),0];
  const c=path([[0,.95,-.30],[1.0,.80,-.24],[1.75,-.48,.10],[2.35,-.30,.05],[2.98,0,0]],Math.min(t,2.98)),rot=mul(rx(c[1]),ry(c[0]));
  X.bg(S,{lum:sm(.04,.34,t),c0:[.105,.052,.028],c1:[.022,.013,.010],k:sm(2.2,2.8,t)});
  const cool=sm(1.62,2.12,t),hz=mix(w*.36,w*.055,io(1.55,2.25,t));
  if(t>1.6){gl.enable(gl.DEPTH_TEST);X.s.on({R:[W,H],f:F,Y:3,X:2,C:5,col:1,yd:1,lp:[W*mix(-.1,.25,sm(1.6,2.9,t)),-H*.25,-F*.55],lp2:[W*.5,H*.4,-F*.5]});
   X.s.one({ce:[0,0,1,1],sz:[w,h],pos:pos.map((v,i)=>v+rot[6+i]*.35*hz),mn:0,rot,hz,hot:(1-sm(1.75,2.5,t))*.75,al:cool});}
  if(t<2.95){gl.disable(gl.DEPTH_TEST);gl.useProgram(X.p.p);gl.bindBuffer(gl.ARRAY_BUFFER,X.b);const a=gl.getAttribLocation(X.p.p,'a'),e=gl.getAttribLocation(X.p.p,'e');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,4,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(e);gl.vertexAttribPointer(e,2,gl.FLOAT,false,24,16);
   X.p.set({R:[W,H],f:F,Y:3,C:5,P:0,Pa:[S.photo.naturalWidth,S.photo.naturalHeight],at:S.at,bs:[w,h],rc:[q.left,q.top,q.width,q.height],rot,pos,t,hz,ps:S.z,fr:S.fr,cool,jump:clamp((t-1.62)/1.25,0,1)});gl.drawArrays(gl.POINTS,0,S.n);
   gl.disableVertexAttribArray(e);gl.disableVertexAttribArray(a);}
  const g=sm(2.86,3.22,t);if(g>0)X.bg(S,{D:4,k:g});}};

LKD.use=o=>{for(const h in o)if(MODES[o[h]]){MODES['3'+h]=MODES[o[h]];(LKD.now=LKD.now||{})[h]=o[h];}};
LKD.shaders=[[VS,FB],[VR,FR],[VP,FP]];
LKD.h={sheets,FP,put,mul,rx,ry,rz,rnd,path,PRJ,NO:'',WAL,FB,quad,start,wipe};
/* let the graphics driver translate the programs while nobody is waiting; the results stay in its cache */
LKD.warm=()=>{const c=document.createElement('canvas');c.width=c.height=1;const gl=c.getContext('webgl',{powerPreference:'high-performance'});if(!gl||!gl.getExtension('KHR_parallel_shader_compile'))return;
  for(const[v,f]of LKD.shaders){const p=gl.createProgram();for(const[k,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(k);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(p,h);}gl.linkProgram(p);}
  gl.flush();setTimeout(()=>{const x=gl.getExtension('WEBGL_lose_context');x&&x.loseContext();},6000);};
LKD.use({laser:'SPARKS'});
})();
