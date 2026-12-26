/* Larklock relight 2 — a carved relief lit by a lamp you hold, from its own height map.
   WebGL1, no libraries. Texture: R,G = normal (y up), B = height 0..1 (0 = outside), A = ambient occlusion.
   Point lamp (with distance falloff) or directional sun, ray-marched self-shadows across the height field,
   lacquer highlights, optional cool sky fill, live wood colour, live carving depth, and a "height map | relief" wipe.
   Usage: const r = Relight(canvas, url); r.ready.then(...); r.draw({...}) — all positions in texture pixels, y down. */
(function () {
  const VS = 'attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;varying vec2 uv;
  uniform sampler2D t,gr;uniform vec2 res;uniform vec3 P;uniform float point,R,gain,amb,hmax,nk,spec,wipe,wipeOn,cut,oil,gdir,stain;
  uniform vec3 lc,fc,fdir,wood;
  const float RR=18.,RF=84.;
  /* has the router bit already passed this point? serpentine raster, c in 0..1 */
  float passed(vec2 q,float c,float rows){float r=floor(q.y*rows),cr=c*rows,cur=floor(cr),fx=fract(cr);
    if(r<cur)return 1.;if(r>cur)return 0.;float x=mod(r,2.)<.5?q.x:1.-q.x;return step(x,fx);}
  /* height of the board at q while it is being cut; cut<0 = finished carving */
  float hgt(vec2 q){float H=texture2D(t,q).b*hmax;if(cut<0.)return H;
    float stock=hmax*1.03;
    if(passed(q,clamp(cut-1.,0.,1.),RF)>.5)return H-hmax*.012*(1.-cos(6.2832*fract(q.y*RF)))*step(.001,H);
    if(passed(q,clamp(cut,0.,1.),RR)>.5)return max(H,ceil(H/hmax*5.-.02)/5.*hmax);
    return stock;}
  float hash(float n){n=fract(n*.1031);n*=n+33.33;n*=n+n;return fract(n);}
  float vn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);float n=i.x+i.y*57.;return mix(mix(hash(n),hash(n+1.),f.x),mix(hash(n+57.),hash(n+58.),f.x),f.y);}
  void main(){
    vec4 s=texture2D(t,uv);
    float h0=hgt(uv);
    bool fin=cut<0.||passed(uv,clamp(cut-1.,0.,1.),RF)>.5;
    if(h0<=0.0001&&s.b<=0.0){gl_FragColor=vec4(0.);return;}
    vec2 px=uv*res;
    vec3 n;
    if(fin)n=normalize(vec3((s.r*2.-1.)*nk,(s.g*2.-1.)*nk,1.0));
    else{vec2 e=vec2(1.5/res.x,0.),f=vec2(0.,1.5/res.y);n=normalize(vec3(-(hgt(uv+e)-hgt(uv-e))/3.,(hgt(uv+f)-hgt(uv-f))/3.,1.));}
    vec3 Lt=point>.5?P-vec3(px,h0):P;
    float dist=length(Lt);vec3 lt=Lt/max(dist,1e-3);
    vec3 l=vec3(lt.x,-lt.y,lt.z);
    float d=max(dot(n,l),0.);
    float att=point>.5?gain/(1.+dist*dist/(R*R)):gain;
    float hd=length(Lt.xy);vec2 dir=Lt.xy/max(hd,1e-3);float slope=Lt.z/max(hd,1e-3);
    float sh=1.,m=1.5;
    for(int i=0;i<42;i++){
      if(point>.5&&m>hd)break;
      vec2 q=uv+dir*m/res;
      if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)break;
      float dh=hgt(q)-(h0+m*slope);
      sh=min(sh,clamp(1.-dh*1.7/(1.+m*.08),0.,1.));
      m*=1.12;m+=.6;
    }
    vec2 gp=gdir>.5?px.yx:px;
    float g=texture2D(gr,gp/res.y*vec2(1.05,.62)+vec2(.31,.17)).r;
    float g2=vn(vec2(gp.x*.6,gp.y*.02));
    /* raw planed wood until the oil reaches it */
    float wet=cut<0.?1.:smoothstep(-.06,.06,oil*1.25-.12-uv.x+(vn(px*.02)-.5)*.12);
    vec3 w=mix(min(wood*1.55+.06,vec3(1.)),wood,wet);
    vec3 a=pow(w*(.52+.95*g)*(.95+.08*g2),vec3(2.2));a=mix(a,a*a*1.9,.22*wet);
    a*=(1.-stain*wet*(1.-smoothstep(.36,.62,s.b)))*(1.+stain*2.*wet*smoothstep(.80,.87,s.b));   /* darker stain in the ground behind raised letters */
    vec3 hv=normalize(l+vec3(0.,0.,1.));float nh=max(dot(n,hv),0.);
    float sp=(pow(nh,90.)*.8+pow(nh,24.)*.12*wet+pow(nh,20.)*.05)*spec*sh*d*mix(.12,1.,wet);
    float fd=max(dot(n,normalize(fdir)),0.);
    float ao=fin?s.a:1.;
    vec3 c=a*(amb*ao*(.55+.45*n.z)+fc*fd*ao+lc*d*sh*att*1.25)+lc*sp*att;
    c=c/(1.+c*.35);
    c=pow(c,vec3(1./2.2));
    if(wipeOn>.5){
      float e=uv.x-wipe;
      if(e<0.){
        float hg=s.b;vec3 hm=mix(vec3(.06,.05,.045),vec3(.97,.94,.88),pow(hg,.9));
        float iso=smoothstep(.06,0.,abs(fract(hg*22.)-.5)-.44);
        hm=mix(hm,vec3(.86,.62,.32),iso*.35);
        c=hm;
      }
      float glow=exp(-abs(e)*res.x*.06)*smoothstep(0.,.03,wipe)*smoothstep(1.,.97,wipe);
      c+=vec3(1.,.62,.28)*glow*.9;
    }
    gl_FragColor=vec4(c,1.);
  }`;
  function Relight(cv, url) {
    const gl = cv.getContext('webgl', { premultipliedAlpha: false, alpha: true, antialias: false });
    const api = { ok: !!gl, w: 0, h: 0 };
    if (!gl) { api.ready = Promise.resolve(api); api.draw = () => {}; return api; }
    const sh = (ty, src) => { const o = gl.createShader(ty); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = {}; ['t', 'gr', 'res', 'P', 'point', 'R', 'gain', 'amb', 'hmax', 'nk', 'spec', 'wipe', 'wipeOn', 'lc', 'fc', 'fdir', 'wood', 'cut', 'oil', 'gdir', 'stain'].forEach(n => U[n] = gl.getUniformLocation(pr, n));
    api.ready = new Promise(res => {
      const live = url && url.getContext, img = live ? url : new Image();
      api.update = c => { if (!api.tx || c.width !== api.w || c.height !== api.h) return; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, api.tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); };
      const onload = () => {
        cv.width = api.w = img.width; cv.height = api.h = img.height;
        const tx = api.tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR));
        [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
        gl.uniform2f(U.res, img.width, img.height);
        gl.uniform1i(U.t, 0); gl.uniform1i(U.gr, 1);
        const gi = new Image(); gi.src = (window.LARK_GRAIN || '/media/grain_walnut.jpg');
        gi.onload = () => { const g = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, g); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, gi);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT); gl.activeTexture(gl.TEXTURE0); api.grain = true; res(api); };
        gi.onerror = () => res(api);
      };
      if (live) onload(); else { img.onload = onload; img.onerror = () => res(api); img.src = url; }
    });
    /* s: {P:[x,y,z], point, R, gain, amb, lc:[r,g,b], fc, fdir, wood, hmax, nk, spec, wipe} */
    let cw = 0, ch = 0;
    api.draw = s => {
      if (!api.w) return;
      const sc = Math.min(1, s.scale || 1), nw = Math.round(api.w * sc), nh = Math.round(api.h * sc);
      if (Math.abs(nw - cw) > api.w * .08 || !cw) { cv.width = cw = nw; cv.height = ch = nh; }
      gl.viewport(0, 0, cw, ch); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform3fv(U.P, s.P); gl.uniform1f(U.point, s.point ? 1 : 0); gl.uniform1f(U.R, s.R || 600);
      gl.uniform1f(U.gain, s.gain); gl.uniform1f(U.amb, s.amb); gl.uniform1f(U.hmax, s.hmax); gl.uniform1f(U.nk, s.nk);
      gl.uniform1f(U.spec, s.spec); gl.uniform1f(U.wipe, s.wipe == null ? -1 : s.wipe); gl.uniform1f(U.wipeOn, s.wipe == null ? 0 : 1);
      gl.uniform3fv(U.lc, s.lc); gl.uniform3fv(U.fc, s.fc || [0, 0, 0]); gl.uniform3fv(U.fdir, s.fdir || [0, .3, 1]); gl.uniform3fv(U.wood, s.wood); gl.uniform1f(U.cut, s.cut == null ? -1 : s.cut); gl.uniform1f(U.oil, s.oil == null ? 1 : s.oil); gl.uniform1f(U.gdir, s.gdir || 0); gl.uniform1f(U.stain, s.stain || 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    return api;
  }
  window.Relight = Relight;
})();
