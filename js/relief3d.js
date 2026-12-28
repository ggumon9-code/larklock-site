/* Larklock relief 3D — the same height map as a solid board you can turn in your hand.
   Front: a displaced mesh shaded exactly like relight2 (normals, AO, ray-marched shadows, wood, lacquer).
   Body: the board's walls and back, built from stacked slices of the outline, so any shape (arch, rococo frame) is solid.
   Light is given in the board's own unrotated frame (texture px, y down) like relight2, so the lamp stays put
   while the carving turns under it.
   Usage: const b = Relief3D(canvas, url, {pad}); b.ready.then(...); b.draw({...relight2 fields, yaw, pitch}) */
(function () {
  const VS = `attribute vec3 a;uniform float kind,zq,hmax,yaw,pitch,D;uniform vec2 res,hb,off;
  varying vec2 uv;varying float zo;
  void main(){uv=a.xy;float z=kind<.5?a.z*hmax:zq;zo=z;
    vec3 p=vec3(a.x*res.x-res.x*.5,-(a.y*res.y-res.y*.5),z);
    float c=cos(yaw),s=sin(yaw);p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);
    c=cos(pitch);s=sin(pitch);p=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);
    float w=D-p.z;gl_Position=vec4(p.x*D/hb.x+off.x*w,p.y*D/hb.y+off.y*w,-p.z*D/(res.y*1.6),w);}`;
  const FS = `precision highp float;varying vec2 uv;varying float zo;
  uniform sampler2D t,stamp,gr;uniform vec2 res;uniform vec3 P,V,lc,fc,fdir,wood;uniform float point,R,gain,amb,hmax,nk,spec,kind,zq,T,near;
  float hash(float n){n=fract(n*.1031);n*=n+33.33;n*=n+n;return fract(n);}
  float vn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);float n=i.x+i.y*57.;return mix(mix(hash(n),hash(n+1.),f.x),mix(hash(n+57.),hash(n+58.),f.x),f.y);}
  float mk(vec2 q){vec4 s=texture2D(t,q);return step(.001,s.b)*step(.1,s.a);}
  float hgt(vec2 q){return texture2D(t,q).b*hmax;}
  /* close up: the map is read with a smooth curve instead of straight lines, so facets never show */
  vec4 soft(vec2 q){vec2 x=q*res-.5,f=fract(x);x-=f;vec2 f2=f*f,f3=f2*f,w0=(1.-3.*f+3.*f2-f3)/6.,w1=(4.-6.*f2+3.*f3)/6.,w3=f3/6.,w2=1.-w0-w1-w3,g0=w0+w1,g1=w2+w3,a=(x-.5+w1/g0)/res,b=(x+1.5+w3/g1)/res;
    return (texture2D(t,a)*g0.x+texture2D(t,vec2(b.x,a.y))*g1.x)*g0.y+(texture2D(t,vec2(a.x,b.y))*g0.x+texture2D(t,b)*g1.x)*g1.y;}
  void main(){
    vec4 s=texture2D(t,uv);
    if(s.b<=0.||s.a<.1)discard;
    vec2 px=uv*res;float h0;vec3 n;float ao=1.,sh=1.;
    if(kind<.5){if(near>0.){vec4 q=soft(uv);if(q.a>.1&&mk(uv+4./res)*mk(uv-4./res)>.5)s=mix(s,q,near);}h0=s.b*hmax;n=normalize(vec3((s.r*2.-1.)*nk,(s.g*2.-1.)*nk,1.));ao=s.a;}
    else if(kind<1.5){if(zq>s.b*hmax-1.5)discard;h0=zq;
      vec2 e=vec2(4./res.x,0.),f=vec2(0.,4./res.y);
      float gx=mk(uv+e)-mk(uv-e),gy=mk(uv+f)-mk(uv-f);
      vec2 g=vec2(-gx,gy);n=length(g)>.01?normalize(vec3(g,0.)):vec3(0.,0.,1.);}
    else{h0=-T;n=vec3(0.,0.,-1.);}
    vec3 Lt=point>.5?P-vec3(px,h0):P;
    float dist=length(Lt);vec3 lt=Lt/max(dist,1e-3);vec3 l=vec3(lt.x,-lt.y,lt.z);
    float d=max(dot(n,l),0.);
    float att=point>.5?gain/(1.+dist*dist/(R*R)):gain;
    if(kind<.5&&d>0.){float hd=length(Lt.xy);vec2 dir=Lt.xy/max(hd,1e-3);float slope=Lt.z/max(hd,1e-3);float m=1.5;
      for(int i=0;i<56;i++){if(point>.5&&m>hd)break;if(near<=0.&&i>=42)break;vec2 q=uv+dir*m/res;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)break;
        float hq=hgt(q);if(near>0.&&i<14)hq=mix(hq,soft(q).b*hmax,near);float dh=hq-(h0+m*slope);
        float hard=clamp(1.-dh*1.7/(1.+m*.08),0.,1.),mild=1.-smoothstep(.25,3.2+m*.13,dh)*.9;sh=min(sh,mix(hard,mild,near));m*=1.12-.05*near;m+=.6;}}
    vec2 gp=kind<1.5&&kind>.5?vec2(px.x+px.y*.2,zo*3.):px;
    float g=texture2D(gr,gp/res.y*vec2(1.05,.62)+vec2(.31,.17)).r;
    if(near>0.){float g3=texture2D(gr,gp/res.y*vec2(3.4,1.7)+vec2(.13,.41)).r;g=mix(g,g*.72+g3*.28,near);}
    float g2=vn(vec2(gp.x*.6,gp.y*.02));
    vec3 w=wood*(kind>.5&&kind<1.5?.82:1.);
    vec3 a=pow(w*(.52+.95*g)*(.95+.08*g2),vec3(2.2));a=mix(a,a*a*1.9,.22);
    if(kind>1.5){vec4 st=texture2D(stamp,vec2(1.-uv.x,uv.y));a*=1.-st.a*.93;}
    vec3 hv=normalize(l+V);float nh=max(dot(n,hv),0.);
    float sp=(pow(nh,90.)*.8+pow(nh,24.)*.12+pow(nh,20.)*.05)*spec*sh*d;
    float fd=max(dot(n,normalize(fdir)),0.);
    vec3 c=a*(amb*ao*(.55+.45*abs(n.z))+fc*fd*ao+lc*d*sh*att*1.25)+lc*sp*att;
    c=c/(1.+c*.35);c=pow(c,vec3(1./2.2));
    gl_FragColor=vec4(c,1.);
  }`;
  function stampCanvas(label, asp) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    x.translate(512, 600); x.scale(1 / asp, 1); x.textAlign = 'center'; x.fillStyle = '#000';
    x.font = '700 92px Cinzel, Georgia, serif'; x.fillText('LARKLOCK', 0, 0);
    x.font = '600 36px Manrope, system-ui, sans-serif'; x.fillText(label, 0, 66);
    x.lineWidth = 6; x.strokeStyle = '#000'; x.beginPath(); x.arc(0, -178, 70, 0, 6.283); x.stroke();
    x.font = '700 76px Cinzel, Georgia, serif'; x.fillText('L', 0, -152);
    return c;
  }
  function Relief3D(cv, url, opt) {
    opt = opt || {};
    const pad = opt.pad || .15;
    const gl = cv.getContext('webgl', { premultipliedAlpha: false, alpha: true, antialias: true, depth: true });
    const api = { ok: !!gl, w: 0, h: 0, ver: 0 };
    if (!gl) { api.ready = Promise.resolve(api); api.draw = () => {}; return api; }
    const sh = (ty, src) => { const o = gl.createShader(ty); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { api.ok = false; api.ready = Promise.resolve(api); api.draw = () => {}; return api; } gl.useProgram(pr);
    const U = {}; ['res', 'hb', 'P', 'V', 'point', 'R', 'gain', 'amb', 'hmax', 'nk', 'spec', 'lc', 'fc', 'fdir', 'wood', 'kind', 'zq', 'T', 'yaw', 'pitch', 'D', 't', 'stamp', 'gr', 'off', 'near'].forEach(n => U[n] = gl.getUniformLocation(pr, n));
    const loc = gl.getAttribLocation(pr, 'a');
    let mesh = null, nIdx = 0;
    const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0]), gl.STATIC_DRAW);
    api.ready = new Promise(res => {
      const img = new Image(); window.LKS ? LKS(img, url) : (img.src = url);
      img.onload = () => {
        const W = img.width, H = img.height; api.w = W; api.h = H;
        const c2 = document.createElement('canvas'); c2.width = W; c2.height = H; const x2 = c2.getContext('2d'); x2.drawImage(img, 0, 0);
        const px = x2.getImageData(0, 0, W, H).data;
        let st = 4; while ((Math.floor((W - 1) / st) + 1) * (Math.floor((H - 1) / st) + 1) > 65000) st++;
        const gx = Math.floor((W - 1) / st) + 1, gy = Math.floor((H - 1) / st) + 1;
        const v = new Float32Array(gx * gy * 3);
        for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) {
          const X = Math.min(W - 1, i * st), Y = Math.min(H - 1, j * st), k = (j * gx + i) * 3;
          v[k] = (X + .5) / W; v[k + 1] = (Y + .5) / H; v[k + 2] = px[(Y * W + X) * 4 + 2] / 255;
        }
        const idx = []; for (let j = 0; j < gy - 1; j++) for (let i = 0; i < gx - 1; i++) {
          const a = j * gx + i, b = a + 1, c = a + gx, d = c + 1;
          if (v[a * 3 + 2] + v[b * 3 + 2] + v[c * 3 + 2] + v[d * 3 + 2] <= 0) continue;
          idx.push(a, c, b, b, c, d);
        }
        mesh = { vb: gl.createBuffer(), ib: gl.createBuffer() };
        gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vb); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW); nIdx = idx.length;
        const tx = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR));
        [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
        const s2 = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, s2);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, stampCanvas(opt.label || 'WALNUT · HAND FINISHED', W / H));
        [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR));
        [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
        gl.uniform1i(U.t, 0); gl.uniform1i(U.stamp, 1); gl.uniform1i(U.gr, 2);
        const gi = new Image(); gi.src = (opt.grain || window.LARK_GRAIN || '/media/grain_walnut.jpg');
        gi.onload = () => { const g = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, g); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, gi);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT); gl.activeTexture(gl.TEXTURE0); api.ver++; };
        gl.uniform2f(U.res, W, H);
        res(api);
      };
      img.onerror = () => res(api);
    });
    let cw = 0;
    /* rotate a vector given in the y-up board frame into the world, or back (inv) */
    function rot(p, yaw, pitch, inv) {
      let [x, y, z] = p;
      if (!inv) { let c = Math.cos(yaw), s = Math.sin(yaw);[x, z] = [x * c + z * s, -x * s + z * c]; c = Math.cos(pitch); s = Math.sin(pitch);[y, z] = [y * c - z * s, y * s + z * c]; }
      else { let c = Math.cos(pitch), s = Math.sin(pitch);[y, z] = [y * c + z * s, -y * s + z * c]; c = Math.cos(yaw); s = Math.sin(yaw);[x, z] = [x * c - z * s, x * s + z * c]; }
      return [x, y, z];
    }
    api.draw = s => {
      if (!mesh) return;
      const W = api.w, H = api.h, sc = Math.min(1, s.scale || 1);
      const nw = Math.round(W * (1 + 2 * pad) * sc), nh = Math.round(H * (1 + 2 * pad) * sc);
      /* view {w,h,k,x,y}: the canvas is the whole stage in device px, k = device px per map px, x,y = the piece's middle from the stage's middle */
      const q = s.view;
      if (q) { if (cv.width !== q.w || cv.height !== q.h) { cv.width = q.w; cv.height = q.h; } }
      else if (Math.abs(nw - cw) > W * .08 || !cw) { cv.width = cw = nw; cv.height = nh; }
      const yaw = s.yaw || 0, pitch = s.pitch || 0, D = H * 3.5, T = s.hmax * .22;
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      /* light and eye into the board's frame */
      let P;
      if (s.point) { const w = [s.P[0] - W / 2, -(s.P[1] - H / 2), s.P[2]]; const o = rot(w, yaw, pitch, true); P = [o[0] + W / 2, -o[1] + H / 2, o[2]]; }
      else { const o = rot([s.P[0], -s.P[1], s.P[2]], yaw, pitch, true); P = [o[0], -o[1], o[2]]; }
      gl.uniform3fv(U.P, P); gl.uniform3fv(U.V, rot([0, 0, 1], yaw, pitch, true));
      if (q) { gl.uniform2f(U.hb, q.w / 2 / q.k, q.h / 2 / q.k); gl.uniform2f(U.off, q.x * 2 / q.w, -q.y * 2 / q.h); gl.uniform1f(U.near, Math.max(0, Math.min(1, (q.k - .9) / .8))); }
      else { gl.uniform2f(U.hb, W * (1 + 2 * pad) / 2, H * (1 + 2 * pad) / 2); gl.uniform2f(U.off, 0, 0); gl.uniform1f(U.near, 0); }
      gl.uniform1f(U.yaw, yaw); gl.uniform1f(U.pitch, pitch); gl.uniform1f(U.D, D); gl.uniform1f(U.T, T);
      gl.uniform1f(U.point, s.point ? 1 : 0); gl.uniform1f(U.R, s.R || 600); gl.uniform1f(U.gain, s.gain); gl.uniform1f(U.amb, s.amb);
      gl.uniform1f(U.hmax, s.hmax); gl.uniform1f(U.nk, s.nk); gl.uniform1f(U.spec, s.spec);
      gl.uniform3fv(U.lc, s.lc); gl.uniform3fv(U.fc, s.fc || [0, 0, 0]); gl.uniform3fv(U.fdir, s.fdir || [0, .3, 1]); gl.uniform3fv(U.wood, s.wood);
      /* front */
      gl.uniform1f(U.kind, 0); gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vb); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ib); gl.drawElements(gl.TRIANGLES, nIdx, gl.UNSIGNED_SHORT, 0);
      /* back and walls, only when they can be seen */
      gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0);
      const side = Math.abs(Math.sin(yaw)) + Math.abs(Math.sin(pitch));
      if (Math.cos(yaw) * Math.cos(pitch) < .2) { gl.uniform1f(U.kind, 2); gl.uniform1f(U.zq, -T); gl.drawArrays(gl.TRIANGLES, 0, 6); }
      if (side > .01) {
        const tot = T + s.hmax, n = q ? Math.min(70, Math.max(6, Math.ceil(tot * q.k * side * .7))) : Math.min(30, Math.max(6, Math.ceil(tot * sc * side * .7)));
        gl.uniform1f(U.kind, 1);
        for (let k = 0; k <= n; k++) { gl.uniform1f(U.zq, -T + tot * k / n); gl.drawArrays(gl.TRIANGLES, 0, 6); }
      }
    };
    api.pad = pad;
    return api;
  }
  window.Relief3D = Relief3D;
})();
