/* Larklock doors: what happens between clicking a house and standing in it. WebGL1, no libraries, one canvas that exists only while a door opens.
   LKD.run({mode, house, rect, photo, at}) -> Promise. Every house has its own way in: doors_fx3.js, doors_fx_new.js, doors_fx_dust.js.
   The picture behind the door is a small still of the page you are going to, so nothing has to load twice. */
(function(){
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);},io=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;},out=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return 1-Math.pow(1-t,3);},mix=(a,b,k)=>a+(b-a)*k;
const M='/media/',mob=()=>innerWidth<innerHeight*.8,imgs={};
const load=src=>imgs[src]||(imgs[src]=new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error(src));i.src=src;}));
const HOUSE={
 studio:{wall:[.105,.066,.043],glow:[1.,.76,.50],metal:[.80,.58,.27],door:[.34,.185,.10],wood:1,still:'home'},
 laser:{wall:[.075,.048,.036],glow:[1.,.58,.30],metal:[.52,.48,.46],door:[.20,.135,.095],wood:1,still:'laser'},
 party:{wall:[.20,.055,.15],glow:[1.,.84,.80],metal:[.88,.60,.48],door:[.33,.075,.215],wood:0,still:'table'},
 print:{wall:[.115,.155,.125],glow:[1.,.93,.80],metal:[.78,.70,.50],door:[.27,.35,.28],wood:0,still:'print'}};
const still=(h,k)=>M+'door/'+HOUSE[h].still+(h==='print'?'':h==='party'?'1':k)+(mob()?'_m':'_w')+'.webp';
/* where the still sits on screen: the same way background-size:cover puts it */
const cover=(iw,ih,W,H)=>{const s=Math.max(W/iw,H/ih);return{s,x:(W-iw*s)/2,y:(H-ih*s)/2};};

const HEAD=`precision highp float;uniform vec2 R,Pa,Da,at;uniform float t,seed;uniform vec4 rc;uniform sampler2D P,D;uniform vec3 wall,glow,metal;
#define PI 3.14159265
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
vec2 cov(vec2 u,vec2 im,vec2 bx){float s=max(bx.x/im.x,bx.y/im.y);return .5+(u-.5)*bx/(im*s);}
vec3 dest(vec2 px,float k){vec2 u=cov(.5+(px/R-.5)/k,Da,R);return texture2D(D,clamp(u,0.,1.)).rgb;}
vec3 photo(vec2 u,vec2 bx){return texture2D(P,clamp(.5+(cov(u,Pa,bx)-.5)/1.07,0.,1.)).rgb;}
float rbox(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
`;
const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

function prog(gl,vs,fs){const p=gl.createProgram();for(const[k,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(k);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h));gl.attachShader(p,h);}
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
  const U={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);U[a.name.replace(/\[0\]$/,'')]={l:gl.getUniformLocation(p,a.name),t:a.type};}
  return{p,set(o){for(const k in o){const u=U[k];if(!u)continue;const v=o[k];
    if(u.t===gl.FLOAT)gl.uniform1f(u.l,v);else if(u.t===gl.FLOAT_VEC2)gl.uniform2fv(u.l,v);else if(u.t===gl.FLOAT_VEC3)gl.uniform3fv(u.l,v);else if(u.t===gl.FLOAT_VEC4)gl.uniform4fv(u.l,v);else if(u.t===gl.FLOAT_MAT3)gl.uniformMatrix3fv(u.l,false,v);else gl.uniform1i(u.l,v);}}};}
function tex(gl,unit,src,mip){const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
  const pot=mip&&!(src.width&(src.width-1))&&!(src.height&(src.height-1));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,pot?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);if(pot)gl.generateMipmap(gl.TEXTURE_2D);
  for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,pot&&mip==='wrap'?gl.REPEAT:gl.CLAMP_TO_EDGE);return t;}
const MODES={};

let busy=false;
async function run(o){if(busy)return;busy=true;const mode=MODES[o.mode===3?'3'+o.house:o.mode],W=innerWidth,H=innerHeight;let cv=null;
  try{
  const[assets,ph]=await Promise.race([Promise.all([mode.prep(o),load(o.photo)]),new Promise((_,no)=>setTimeout(()=>no(new Error('slow network, plain link')),2500))]);
  cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:98;opacity:0;transition:opacity .11s linear';
  const px=Math.min(1.5,devicePixelRatio||1),lim=Math.min(1,Math.sqrt(1.35e6/(W*H*px*px))),z=px*lim*(LKD.quality||1);cv.width=Math.round(W*z);cv.height=Math.round(H*z);document.body.appendChild(cv);
  const gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:!!mode.mesh,powerPreference:'high-performance',preserveDrawingBuffer:!!LKD.clock});if(!gl)throw new Error('webgl');
  const X=mode.init(gl,o),h=HOUSE[o.house];
  if(X.pr){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(X.pr.p,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);}
  gl.viewport(0,0,cv.width,cv.height);
  const S={gl,W,H,z,rect:o.rect,at:o.at,house:o.house,X,assets,photo:ph,h};
  if(X.pr){gl.useProgram(X.pr.p);tex(gl,0,ph);tex(gl,1,assets.D);if(assets.X)tex(gl,2,assets.X,assets.wrap?'wrap':true);if(assets.Y)tex(gl,3,assets.Y,true);if(assets.Z)tex(gl,4,assets.Z);
    X.pr.set({P:0,D:1,X:2,Y:3,Z:4,Pa:[ph.naturalWidth,ph.naturalHeight],Da:[assets.D.naturalWidth,assets.D.naturalHeight],wall:h.wall,glow:h.glow,metal:h.metal,R:[W,H],rc:[o.rect.left,o.rect.top,o.rect.width,o.rect.height],at:o.at});}
  else mode.setup(S);
  const paint=t=>{if(!X.pr){mode.draw(S,t);return;}const u=mode.draw(S,t);u.t=t;X.pr.set(u);X.pr.set({R:[cv.width,cv.height]});
    /* sizes in the shader are canvas pixels */
    X.pr.set({rc:[o.rect.left*z,o.rect.top*z,o.rect.width*z,o.rect.height*z],at:[o.at[0]*z,o.at[1]*z]});for(const k of['ctr','rel'])if(u[k])X.pr.set({[k]:u[k].map(v=>v*z)});
    gl.drawArrays(gl.TRIANGLES,0,3);};
  paint(0);gl.finish();cv.style.opacity=1;let mid=false,skip=2;const ft=[];
  await new Promise(done=>{let t0=0,last=0,lag=0;const tick=now=>{const n=LKD.clock?LKD.clock():now;if(!t0){t0=n;}if(last)ft.push(now-last);last=now;
    /* a slow card gets fewer pixels, not fewer frames */
    if(mode.scal&&!LKD.clock&&S.z>z*.70&&ft.length>=skip+6){const m=ft.slice(-6).sort((a,b)=>a-b)[3];if(m>23){S.z=Math.max(z*.68,S.z*Math.sqrt(19/m));cv.width=Math.round(W*S.z);cv.height=Math.round(H*S.z);gl.viewport(0,0,cv.width,cv.height);skip=ft.length+2;}}if(!LKD.clock&&ft.length)lag=Math.min(1200,lag+Math.max(0,ft[ft.length-1]-60));/* a browser that crawls skips ahead, nobody waits */const t=(n-t0-lag)/1000;
    if(!mid&&t>=(mode.mid||.95)){mid=true;o.onMid&&o.onMid();}
    paint(Math.min(t,mode.T));if(t<mode.T)requestAnimationFrame(tick);else done();};requestAnimationFrame(tick);});
  LKD.ft=ft;LKD.size=[cv.width,cv.height];if(!mid)o.onMid&&o.onMid();
  o.onEnd&&o.onEnd(mode.arrive||'start',still(o.house,mode.arrive==='done'?'4':'0'));
  if(o.stay){cv.style.transition='opacity .45s ease';cv.style.opacity=0;setTimeout(()=>{cv.remove();const e=gl.getExtension('WEBGL_lose_context');e&&e.loseContext();},480);}
  }catch(e){console.warn('door',e.message);cv&&cv.remove();o.onMid&&o.onMid();o.onEnd&&o.onEnd('start','');}
  busy=false;}
window.LKD={run,MODES,HOUSE,HEAD,VS,prog,tex,load,still,cover,mob,m:{clamp,sm,io,out,mix},M};
})();
