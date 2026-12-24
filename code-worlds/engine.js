/* The worlds behind the project cards drawn by code alone (Chun Hee 2026-12-23: "another version just using code for the BG, go all out"). The home page
   starts with them; project-worlds.js decides who gets the painted ones instead (?wd=d skips that).
   No pictures: every wall, card, tower, car and cloud is geometry and light worked out while you look. This file is the machine they share:
   a high-range picture with bloom, soft contact shadow, a mirror for polished floors and water, the light the pointer paints, a wave that
   turns a world over, and the hand-over from one world to the next, both standing in the same space.
   The four worlds are in tcg.js, oeru.js, apc.js, loh.js and register with __code.world(name, make).
   Same outside as project-worlds.js: window.__codeWorlds(gl) -> { draw, want, wave, rest, look }. Needs WebGL2; without it the painted worlds are used. */
(function () {
  if (window.__code) return;
  var ORDER = ['loh', 'tcg', 'oeru', 'apc'], make = {}, C = window.__code = { world: function (k, f) { make[k] = f; }, all: function () { return ORDER.every(function (k) { return make[k] || k === 'apc' && window.__apcCar; }); } };

  /* ---------- small maths ---------- */
  var V = C.V = {
    sub: function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }, add: function (a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; },
    mul: function (a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }, dot: function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; },
    cross: function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; },
    len: function (a) { return Math.hypot(a[0], a[1], a[2]); }, norm: function (a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
    mix: function (a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  };
  C.lerp = function (a, b, t) { return a + (b - a) * t; };
  C.sm = function (a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  C.rng = function (s) { s = s % 2147483647 || 7; return function () { return (s = (s * 16807) % 2147483647) / 2147483647; }; };
  /* turn about y, x, z, as a quaternion */
  C.quat = function (y, x, z) { var a = Math.sin(y / 2), b = Math.cos(y / 2), c = Math.sin((x || 0) / 2), d = Math.cos((x || 0) / 2), e = Math.sin((z || 0) / 2), f = Math.cos((z || 0) / 2); return [b * c * f + a * d * e, a * d * f - b * c * e, b * d * e - a * c * f, b * d * f + a * c * e]; };
  /* a smooth line through points; t 0..1 */
  C.path = function (p, t) { var n = p.length - 1, f = Math.max(0, Math.min(.99999, t)) * n, i = Math.floor(f), u = f - i, a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(n, i + 2)]; return b.map(function (_, k) { return .5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u); }); };
  function persp(f, asp, n, r) { var t = 1 / Math.tan(f / 2), k = 1 / (n - r); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (r + n) * k, -1, 0, 0, 2 * r * n * k, 0]; }
  function ortho(s, n, r) { return [1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, -2 / (r - n), 0, 0, 0, -(r + n) / (r - n), 1]; }
  function look(e, a, roll) { var z = V.norm(V.sub(e, a)), up = [Math.sin(roll || 0), Math.cos(roll || 0), 0]; if (Math.abs(z[1]) > .999) up = [0, 0, -1]; var x = V.norm(V.cross(up, z)), y = V.cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1]; }
  function mm(a, b) { var o = new Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[r + 4] * b[c * 4 + 1] + a[r + 8] * b[c * 4 + 2] + a[r + 12] * b[c * 4 + 3]; return o; }
  function inv(m) { var i, b = new Array(16), a = m, s = [a[0] * a[5] - a[1] * a[4], a[0] * a[6] - a[2] * a[4], a[0] * a[7] - a[3] * a[4], a[1] * a[6] - a[2] * a[5], a[1] * a[7] - a[3] * a[5], a[2] * a[7] - a[3] * a[6]], c = [a[8] * a[13] - a[9] * a[12], a[8] * a[14] - a[10] * a[12], a[8] * a[15] - a[11] * a[12], a[9] * a[14] - a[10] * a[13], a[9] * a[15] - a[11] * a[13], a[10] * a[15] - a[11] * a[14]], d = s[0] * c[5] - s[1] * c[4] + s[2] * c[3] + s[3] * c[2] - s[4] * c[1] + s[5] * c[0];
    b[0] = a[5] * c[5] - a[6] * c[4] + a[7] * c[3]; b[1] = a[2] * c[4] - a[1] * c[5] - a[3] * c[3]; b[2] = a[13] * s[5] - a[14] * s[4] + a[15] * s[3]; b[3] = a[10] * s[4] - a[9] * s[5] - a[11] * s[3];
    b[4] = a[6] * c[2] - a[4] * c[5] - a[7] * c[1]; b[5] = a[0] * c[5] - a[2] * c[2] + a[3] * c[1]; b[6] = a[14] * s[2] - a[12] * s[5] - a[15] * s[1]; b[7] = a[8] * s[5] - a[10] * s[2] + a[11] * s[1];
    b[8] = a[4] * c[4] - a[5] * c[2] + a[7] * c[0]; b[9] = a[1] * c[2] - a[0] * c[4] - a[3] * c[0]; b[10] = a[12] * s[4] - a[13] * s[2] + a[15] * s[0]; b[11] = a[9] * s[2] - a[8] * s[4] - a[11] * s[0];
    b[12] = a[5] * c[1] - a[4] * c[3] - a[6] * c[0]; b[13] = a[0] * c[3] - a[1] * c[1] + a[2] * c[0]; b[14] = a[13] * s[1] - a[12] * s[3] - a[14] * s[0]; b[15] = a[8] * s[3] - a[9] * s[1] + a[10] * s[0];
    for (i = 0; i < 16; i++) b[i] /= d; return b; }

  /* ---------- shapes: { p positions, n normals, u two numbers for the surface, i triangles } ---------- */
  var G = C.G = {
    box: function (r, open) { /* 1x1x1; r = rounded edge, 0 for a plain box; open leaves out the back */
      var p = [], n = [], u = [], ix = [], ax = [[0, 1, 2], [0, 2, 1], [1, 2, 0]], g = r ? [-1, -1 + 1e-4, 0, 1 - 1e-4, 1].length : 2; r = r || 0;
      ax.forEach(function (a) { [1, -1].forEach(function (s) { if (open && a[2] === 2 && s < 0) return;
        var b = p.length / 3, S = r ? [-.5, -.5 + r * .3, -.5 + r, .5 - r, .5 - r * .3, .5] : [-.5, .5], N = S.length;
        for (var j = 0; j < N; j++) for (var i = 0; i < N; i++) { var q = [0, 0, 0]; q[a[0]] = S[i]; q[a[1]] = S[j]; q[a[2]] = s * .5; var c = q.map(function (v) { return Math.max(-.5 + r, Math.min(.5 - r, v)); }), m = r ? V.norm(V.sub(q, c)) : [0, 0, 0]; if (!r) m[a[2]] = s; if (r) q = V.add(c, V.mul(m, r)); p.push(q[0], q[1], q[2]); n.push(m[0], m[1], m[2]); u.push(S[i] + .5, S[j] + .5); }
        var fl = (a[1] === (a[0] + 1) % 3) === (s > 0); for (j = 0; j < N - 1; j++) for (i = 0; i < N - 1; i++) { var k = b + j * N + i; if (fl) ix.push(k, k + 1, k + N, k + 1, k + N + 1, k + N); else ix.push(k, k + N, k + 1, k + 1, k + N, k + N + 1); } }); });
      return { p: p, n: n, u: u, i: ix };
    },
    grid: function (w, h, f) { /* f(s,t) -> [x,y,z]; normals from neighbours */
      var p = [], n = [], u = [], ix = [], e = 1e-3; for (var j = 0; j <= h; j++) for (var i = 0; i <= w; i++) { var s = i / w, t = j / h, a = f(s, t), s2 = s > .5 ? -e : e, t2 = t > .5 ? -e : e, b = f(s + s2, t), c = f(s, t + t2), m = V.norm(V.mul(V.cross(V.sub(b, a), V.sub(c, a)), s2 * t2 > 0 ? 1 : -1)); p.push(a[0], a[1], a[2]); n.push(m[0], m[1], m[2]); u.push(s, t); }
      for (j = 0; j < h; j++) for (i = 0; i < w; i++) { var k = j * (w + 1) + i; ix.push(k, k + 1, k + w + 1, k + 1, k + w + 2, k + w + 1); } return { p: p, n: n, u: u, i: ix };
    },
    lathe: function (pr, seg, wob) { /* pr: [[radius, height], …] from below; wob(angle, height) scales the radius */
      return G.grid(seg, pr.length - 1, function (s, t) { var f = t * (pr.length - 1), i = Math.min(pr.length - 2, Math.floor(f + 1e-9)), k = f - i, r = C.lerp(pr[i][0], pr[i + 1][0], k), y = C.lerp(pr[i][1], pr[i + 1][1], k), a = -s * Math.PI * 2; if (wob) r *= wob(a, y); return [Math.cos(a) * r, y, Math.sin(a) * r]; });
    },
    sphere: function (a, b) { return G.grid(a, b, function (s, t) { var x = -s * Math.PI * 2, y = (t - .5) * Math.PI * .9999; return [Math.cos(x) * Math.cos(y), Math.sin(y), Math.sin(x) * Math.cos(y)]; }); },
    torus: function (R, r, a, b, flat) { return G.grid(a, b, function (s, t) { var x = -s * Math.PI * 2, y = t * Math.PI * 2, q = R + Math.cos(y) * r; return [Math.cos(x) * q, Math.sin(y) * r * (flat || 1), Math.sin(x) * q]; }); },
    join: function (list) { var o = { p: [], n: [], u: [], i: [] }; list.forEach(function (m) { var b = o.p.length / 3; ['p', 'n', 'u'].forEach(function (k) { for (var i = 0; i < m[k].length; i++) o[k].push(m[k][i]); }); for (var i = 0; i < m.i.length; i++) o.i.push(m.i[i] + b); }); return o; },
    move: function (m, s, t, ry, uv) { var c = Math.cos(ry || 0), k = Math.sin(ry || 0), p = [], n = []; if (typeof s === 'number') s = [s, s, s]; for (var i = 0; i < m.p.length; i += 3) { var x = m.p[i] * s[0], y = m.p[i + 1] * s[1], z = m.p[i + 2] * s[2]; p.push(x * c + z * k + t[0], y + t[1], z * c - x * k + t[2]); var a = m.n[i] / s[0], b = m.n[i + 1] / s[1], d = m.n[i + 2] / s[2], l = Math.hypot(a, b, d) || 1; n.push((a * c + d * k) / l, b / l, (d * c - a * k) / l); } return { p: p, n: n, u: uv ? m.u.map(function (_, i) { return uv[i % 2]; }) : m.u.slice(), i: m.i.slice() }; }
  };

  /* ---------- what every shader knows ---------- */
  var FRAME = 'layout(std140) uniform Frame{mat4 uVP,uVP0,uIVP,uV;vec4 uEye,uRes,uWave,uFlip,uPtr,uClip,uAt,uAir;};';
  /* uEye xyz, time · uRes w,h,aspect,small · uWave origin, radius · uFlip wave on, resting state, which side of the hand-over (-1,0,1), hand-over 0..1
     uPtr screen xy, speed, dt · uClip mirror height, pass (0 picture, 1 mirror, 2 shadow), pixel ratio, build 0..1 · uAt where in the visit (-1..1), coming apart 0..1, exposure, _ */
  var COMMON = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;\n' + FRAME +
    /* a graphics card gives "not a number" for a power of something just below zero, which happens at the smoothed edge of a shape: one such dot turns into a black hole with a glow */
    'uniform sampler2D uTrail,uGate,uMirror,uN2;uniform highp sampler3D uN3;\n#define T uEye.w\n#define PI 3.14159265\n#define pow(a,b) pow(max(a,0.),b)\n' +
    'float sat(float x){return clamp(x,0.,1.);}float sq(float x){return x*x;}' +
    'float h1(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}' +
    'float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}' +
    /* soft noise, read from two small pictures filled once: a fraction of the work of adding it up at every point, so the picture can be drawn at the full sharpness of the screen */
    'float ns(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return textureLod(uN2,(mod(i,256.)+f+.5)/256.,0.).r;}' +
    'float n3(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return textureLod(uN3,(mod(i,32.)+f+.5)/32.,0.).r;}' +
    'float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}float fb3(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n3(p);p=p*2.03+vec3(3.1,1.7,5.3);a*=.5;}return s;}' +
    'vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}' +
    'vec2 scr(vec3 w){vec4 p=uVP0*vec4(w,1.);return p.xy/max(p.w,1e-3)*.5+.5;}' +
    /* how much of the second state shows at a point of the world: the painted light, the resting state, the wave */
    'float waveAt(vec3 w,float n){return uFlip.x<.5?0.:smoothstep(uWave.w,uWave.w*.93-1.2,distance(w,uWave.xyz)*(.94+.12*n));}' +
    'float state(vec3 w,float fr){float n=n3(w*fr)*.65+n3(w*fr*3.7)*.35;float t=textureLod(uTrail,scr(w),0.).r;float r=smoothstep(.40,.60,t+(n-.5)*.9*(1.-t*.85)*smoothstep(0.,.15,t));r=mix(r,1.-r,uFlip.y);float v=waveAt(w,n);return mix(r,1.-r,v);}' +
    'float rest(vec3 w){float r=uFlip.y;return mix(r,1.-r,waveAt(w,.5));}' +
    'float touch(vec3 w){return textureLod(uTrail,scr(w),0.).a;}' +
    'float ring(vec3 w){return uFlip.x<.5?0.:exp(-sq((distance(w,uWave.xyz)-uWave.w)*2.2/(1.+.05*uWave.w)));}';
  var VSH = COMMON + 'layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aU;layout(location=3)in vec4 iP;layout(location=4)in vec4 iQ;layout(location=5)in vec4 iS;layout(location=6)in vec4 iC;out vec3 vW,vN;out vec2 vU;\n' +
    'vec4 put(vec3 w){vec4 p=uVP*vec4(w,1.);return p;}\n';
  /* surfaces baked once when a world is built (see bake below): colour and a spare number in uMA, slope, height and hollow in uMB.
     skin() lays one on any shape from its three sides, taking only the sides that face enough; the slope turns the normal, so the light finds every crack. */
  var SURF = 'struct Skin{vec3 c;float a;vec3 n;float h;float o;};' +
    'Skin skin(vec3 p,vec3 n,float l,float k){vec3 dx=dFdx(p),dy=dFdy(p),w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z;Skin s=Skin(vec3(0.),0.,vec3(0.),0.,0.);float t=0.;' +
    'if(w.x>.08){vec4 A=textureGrad(uMA,vec3(p.zy,l),dx.zy,dy.zy),B=textureGrad(uMB,vec3(p.zy,l),dx.zy,dy.zy);vec2 m=(B.xy*2.-1.)*k;s.c+=A.rgb*A.rgb*w.x;s.a+=A.a*w.x;s.h+=B.z*w.x;s.o+=B.w*w.x;s.n+=vec3(n.x,m.y+n.y,m.x+n.z)*w.x;t+=w.x;}' +
    'if(w.y>.08){vec4 A=textureGrad(uMA,vec3(p.xz,l),dx.xz,dy.xz),B=textureGrad(uMB,vec3(p.xz,l),dx.xz,dy.xz);vec2 m=(B.xy*2.-1.)*k;s.c+=A.rgb*A.rgb*w.y;s.a+=A.a*w.y;s.h+=B.z*w.y;s.o+=B.w*w.y;s.n+=vec3(m.x+n.x,n.y,m.y+n.z)*w.y;t+=w.y;}' +
    'if(w.z>.08){vec4 A=textureGrad(uMA,vec3(p.xy,l),dx.xy,dy.xy),B=textureGrad(uMB,vec3(p.xy,l),dx.xy,dy.xy);vec2 m=(B.xy*2.-1.)*k;s.c+=A.rgb*A.rgb*w.z;s.a+=A.a*w.z;s.h+=B.z*w.z;s.o+=B.w*w.z;s.n+=vec3(m.x+n.x,m.y+n.y,n.z)*w.z;t+=w.z;}' +
    's.c/=t;s.a/=t;s.h/=t;s.o/=t;s.n=normalize(s.n);return s;}' +
    /* the same on a surface that has its own two directions (a round wall, a roof, a leaf): u, the directions, the normal */
    'Skin wrap(vec2 u,vec3 tx,vec3 ty,vec3 n,float l,float k){vec4 A=texture(uMA,vec3(u,l)),B=texture(uMB,vec3(u,l));vec2 m=(B.xy*2.-1.)*k;return Skin(A.rgb*A.rgb,A.a,normalize(n+tx*m.x+ty*m.y),B.z,B.w);}' +
    /* one of four twigs on a card; q 0..1 over the card, k which twig. The cut-out keeps its fullness when it gets small */
    'Skin twig(vec2 q,float k,vec3 w,vec3 n,float l){vec2 g=clamp(q,.015,.985),u=(vec2(mod(k,2.),floor(k*.5))+g)*.5;vec2 a1=dFdx(q),a2=dFdy(q);vec2 z=max(abs(a1),abs(a2))*float(textureSize(uMA,0).x)*.5;float lod=max(0.,log2(max(z.x,z.y)));vec4 A=textureGrad(uMA,vec3(u,l),a1*.5,a2*.5),B=textureGrad(uMB,vec3(u,l),a1*.5,a2*.5);float al=A.a*(1.+lod*.22);al=clamp((al-.5)/max(fwidth(al),.05)+.5,0.,1.);' +
    'vec3 p1=dFdx(w),p2=dFdy(w);float dt=a1.x*a2.y-a2.x*a1.y;vec3 tx=(p1*a2.y-p2*a1.y)*sign(dt),ty=(p2*a1.x-p1*a2.x)*sign(dt);tx/=max(length(tx),1e-6);ty/=max(length(ty),1e-6);vec2 m=B.xy*2.-1.;return Skin(A.rgb*A.rgb,al,normalize(n+(tx*m.x+ty*m.y)*.9),B.z,B.w);}\n';
  var FSH = COMMON + 'in vec3 vW,vN;in vec2 vU;out vec4 oC;uniform sampler2DShadow uShadow;uniform mat4 uSun;uniform highp sampler2DArray uMA,uMB;\n' + SURF +
    'void gate(){if(uClip.y<1.5){if(uFlip.z!=0.){float m=texture(uGate,gl_FragCoord.xy/uRes.xy).r;if(m*uFlip.z>0.)discard;}if(uClip.y>.5&&vW.y<uClip.x)discard;}}\n#define DEPTHONLY if(uClip.y>1.5){oC=vec4(0.);return;}\n' +
    'float sun(vec3 w,vec3 n){vec4 p=uSun*vec4(w+n*.12,1.);vec3 q=p.xyz*.5+.5;if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.))))return 1.;float s=0.;vec2 px=2.3/vec2(textureSize(uShadow,0));float r=h2(gl_FragCoord.xy)*6.28;for(int i=0;i<6;i++){float a=r+float(i)*2.4;s+=texture(uShadow,vec3(q.xy+vec2(cos(a),sin(a))*sqrt(float(i)+.5)*px,q.z-.0012));}return s/6.;}' +
    'float ggx(vec3 n,vec3 v,vec3 l,float r){vec3 h=normalize(v+l);float a=r*r,d=sq(max(dot(n,h),0.))*(a*a-1.)+1.;float D=a*a/(PI*d*d);float k=sq(r+1.)/8.,nl=max(dot(n,l),0.),nv=max(dot(n,v),1e-3);return D*nl/(4.*(nl*(1.-k)+k)*(nv*(1.-k)+k));}' +
    /* fine grain that fades by itself where it would be smaller than a point of the screen */
    'float grit(vec3 p){vec3 e=fwidth(p);return mix(n3(p),.5,smoothstep(.35,1.1,max(e.x,max(e.y,e.z))));}float fine(vec3 p){return grit(p*9.)*.45+grit(p*23.+4.)*.33+grit(p*61.+9.)*.22;}' +
    /* the same for relief: only what is several points wide, because a slope is measured over two points and anything finer turns into dots */
    'float soft(float v,float e){return mix(v,.5,smoothstep(.10,.34,e));}float fineH(vec3 p){vec3 e=fwidth(p);float m=max(e.x,max(e.y,e.z));return soft(n3(p*9.),m*9.)*.62+soft(n3(p*23.+4.),m*23.)*.38;}' +
    'float fres(vec3 n,vec3 v,float f0){return f0+(1.-f0)*pow(1.-sat(dot(n,v)),5.);}' +
    /* bend a surface with a height given by a function of the world, without any picture */
    'vec3 bump(vec3 n,vec3 w,float h,float k){vec3 a=dFdx(w),b=dFdy(w);float x=dFdx(h),y=dFdy(h);vec3 r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);vec3 g=sign(d)*(x*r1+y*r2)*k;float m=length(g),t=1.3*abs(d);if(m>t)g*=t/m;return normalize(abs(d)*n-g);}\n';
  C.COMMON = COMMON;
  var QV = COMMON + 'layout(location=0)in vec3 aP;out vec2 vUv;void main(){vUv=aP.xy*.5+.5;gl_Position=vec4(aP.xy,0.,1.);}';

  window.__codeWorlds = function (gl) {
    if (!gl || typeof WebGL2RenderingContext === 'undefined' || !(gl instanceof WebGL2RenderingContext)) return null;
    var fl = gl.getExtension('EXT_color_buffer_float'), hf = fl || gl.getExtension('EXT_color_buffer_half_float'); if (!hf) return null;
    gl.getExtension('OES_texture_float_linear');
    var small = innerWidth < 768 || innerHeight > innerWidth * 1.15, par = gl.getExtension('KHR_parallel_shader_compile');
    var soft = false; try { var ex = gl.getExtension('WEBGL_debug_renderer_info'); soft = /swiftshader|llvmpipe|software/i.test(gl.getParameter(ex ? ex.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); } catch (e) {}
    var fq = /[?&]wq=([\d.]+)/.exec(location.search), scale = fq ? +fq[1] : soft ? .3 : small ? .85 : 1, SAMP = Math.min(soft && !fq ? 0 : small ? 2 : 4, gl.getParameter(gl.MAX_SAMPLES));
    var HDR = fl ? [gl.R11F_G11F_B10F, gl.RGB, gl.HALF_FLOAT] : [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT], H16 = [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT];

    /* ---------- graphics card helpers ---------- */
    function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }
    var all = [];
    function prog(v, f, raw) { var p = gl.createProgram(), a = sh(gl.VERTEX_SHADER, raw ? v : VSH + v), b = sh(gl.FRAGMENT_SHADER, raw ? f : FSH + f); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); var o = { p: p, u: {}, ok: false, a: a, b: b }; all.push(o); return o; }
    function ready(o) { if (o.ok) return true; if (par && !gl.getProgramParameter(o.p, par.COMPLETION_STATUS_KHR)) return false; if (!gl.getProgramParameter(o.p, gl.LINK_STATUS)) throw new Error('code world: ' + (gl.getShaderInfoLog(o.a) || '') + (gl.getShaderInfoLog(o.b) || '') + gl.getProgramInfoLog(o.p)); var i = gl.getUniformBlockIndex(o.p, 'Frame'); if (i < 1e6) gl.uniformBlockBinding(o.p, i, 0); gl.useProgram(o.p); [['uTrail', 7], ['uGate', 6], ['uMirror', 5], ['uShadow', 4], ['uN2', 8], ['uN3', 9], ['uMA', 10], ['uMB', 11]].forEach(function (n) { var l = gl.getUniformLocation(o.p, n[0]); if (l) gl.uniform1i(l, n[1]); }); return o.ok = true; }
    function U(o, n) { return n in o.u ? o.u[n] : (o.u[n] = gl.getUniformLocation(o.p, n)); }
    function set(o, vals) { for (var k in vals) { var v = vals[k], l = U(o, k); if (!l) continue; if (typeof v === 'number') gl.uniform1f(l, v); else if (v.tex !== undefined) { gl.activeTexture(gl.TEXTURE0 + v.at); gl.bindTexture(gl.TEXTURE_2D, v.tex); gl.uniform1i(l, v.at); } else if (v.length === 2) gl.uniform2fv(l, v); else if (v.length === 3) gl.uniform3fv(l, v); else if (v.length === 4) gl.uniform4fv(l, v); else if (v.length === 16) gl.uniformMatrix4fv(l, false, v); } }
    function vbo(d) { var b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d instanceof Float32Array ? d : new Float32Array(d), gl.STATIC_DRAW); return b; }
    /* a shape on the card, once or many times over; inst: { iP, iQ, iS, iC } four numbers each */
    function mesh(g, inst) {
      var a = gl.createVertexArray(); gl.bindVertexArray(a);
      if (!g.gl) g.gl = { p: vbo(g.p), n: g.n && vbo(g.n), u: g.u && vbo(g.u), i: null };
      [['p', 3], ['n', 3], ['u', 2]].forEach(function (k, i) { if (!g.gl[k[0]]) return; gl.bindBuffer(gl.ARRAY_BUFFER, g.gl[k[0]]); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k[1], gl.FLOAT, false, 0, 0); });
      if (g.i) { if (!g.gl.i) { g.gl.i = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.gl.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(g.i), gl.STATIC_DRAW); } gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.gl.i); }
      var n = 0; if (inst) ['iP', 'iQ', 'iS', 'iC'].forEach(function (k, i) { if (!inst[k]) return; n = inst[k].length / 4; vbo(inst[k]); gl.enableVertexAttribArray(3 + i); gl.vertexAttribPointer(3 + i, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(3 + i, 1); });
      gl.bindVertexArray(null); return { a: a, c: g.i ? g.i.length : g.p.length / 3, ix: !!g.i, n: n };
    }
    function paint(o, m, vals, frac) { if (!m || !ready(o)) return; gl.useProgram(o.p); if (o.sun === undefined) o.sun = gl.getUniformLocation(o.p, 'uSun'); if (o.sun && E && E.sun) gl.uniformMatrix4fv(o.sun, false, E.sun); if (vals) set(o, vals); gl.bindVertexArray(m.a); var n = m.n && frac !== undefined ? Math.max(1, Math.round(m.n * frac)) : m.n; if (m.pts) gl.drawArrays(gl.POINTS, 0, frac !== undefined ? m.c * frac | 0 : m.c); else if (m.ix) { if (n) gl.drawElementsInstanced(gl.TRIANGLES, m.c, gl.UNSIGNED_INT, 0, n); else gl.drawElements(gl.TRIANGLES, m.c, gl.UNSIGNED_INT, 0); } else if (n) gl.drawArraysInstanced(gl.TRIANGLES, 0, m.c, n); else gl.drawArrays(gl.TRIANGLES, 0, m.c); }
    function points(d) { var a = gl.createVertexArray(); gl.bindVertexArray(a); vbo(d); gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 4, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null); return { a: a, c: d.length / 4, pts: true }; }
    function tx(w, h, f, near) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, near ? gl.NEAREST : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, near ? gl.NEAREST : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, f[0], w, h, 0, f[1], f[2], null); return t; }
    /* something drawn once with the 2D canvas (a card, a pack), with smaller copies for the distance */
    function canvasTex(cv) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); var an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; }
    function target(w, h, f, depth) { var t = tx(w, h, f), b = gl.createFramebuffer(), o = { t: t, f: b, w: w, h: h }; gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); if (depth) { o.d = tx(w, h, [gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT], true); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, o.d, 0); } return o; }
    function multi(w, h) { if (!SAMP) return null; var o = { f: gl.createFramebuffer(), c: gl.createRenderbuffer(), d: gl.createRenderbuffer() }; gl.bindFramebuffer(gl.FRAMEBUFFER, o.f); gl.bindRenderbuffer(gl.RENDERBUFFER, o.c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, SAMP, HDR[0], w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, o.c); gl.bindRenderbuffer(gl.RENDERBUFFER, o.d); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, SAMP, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, o.d); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { SAMP = 0; return null; } return o; }
    /* ---------- surfaces made by arithmetic: each one is a height drawn once, then its slope, its hollows and its colour are read off it ----------
       a recipe gives vec4 H(vec2 u) (height first, three numbers of its own) and vec4 A(vec2 u, vec4 h, float o, float c) (colour, a spare number); o hollow, c how much it stands out. All of it repeats without a seam. */
    var BLIB = COMMON + 'in vec2 vUv;layout(location=0)out vec4 oA;layout(location=1)out vec4 oB;uniform sampler2D uH;uniform float uStep,uAmp,uSize;' +
      'vec2 h22(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}' +
      'float gn(vec2 p,vec2 r){vec2 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.);float a[4];for(int k=0;k<4;k++){vec2 g=vec2(k&1,k>>1);float t=h2(mod(i+g,r)+r*1.7+3.)*6.2832;a[k]=dot(vec2(cos(t),sin(t)),f-g);}return .5+.75*mix(mix(a[0],a[1],u.x),mix(a[2],a[3],u.x),u.y);}' +
      'float gf(vec2 u,vec2 r,int n){float a=.5,s=0.,t=0.;for(int i=0;i<n;i++){s+=a*gn(u*r,r);t+=a;a*=.5;r*=2.;}return s/t;}' +
      'float rf(vec2 u,vec2 r,int n){float a=.5,s=0.,t=0.;for(int i=0;i<n;i++){float v=1.-abs(gn(u*r,r)*2.-1.);s+=a*v*v;t+=a;a*=.5;r*=2.;}return s/t;}' +
      /* cells: nearest point, distance to the joint, a number for the cell, and where in the cell */
      'vec2 cd;float ce,ci;vec2 cj;void cell(vec2 p,vec2 r,float j){vec2 i=floor(p),f=p-i,b=vec2(0.);float m=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=.5+(h22(mod(i+g,r)+r*.37)-.5)*j,d=g+o-f;float l=dot(d,d);if(l<m){m=l;b=g;cd=-d;cj=h22(mod(i+g,r)+r*.71+5.);}}ci=h2(mod(i+b,r)+r*.13+9.);ce=9.;vec2 mr=-cd;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=b+vec2(x,y),o=.5+(h22(mod(i+g,r)+r*.37)-.5)*j,d=g+o-f;if(dot(mr-d,mr-d)>1e-5)ce=min(ce,dot(.5*(mr+d),normalize(d-mr)));}}\n';
    var BEND = 'vec4 hh(ivec2 p){int n=int(uSize);return texelFetch(uH,(p+n*4)%n,0);}void main(){if(uStep<.5){oA=H(vUv);oB=vec4(0.);return;}ivec2 p=ivec2(gl_FragCoord.xy);vec4 h=hh(p);float x=hh(p+ivec2(1,0)).x-hh(p-ivec2(1,0)).x,y=hh(p+ivec2(0,1)).x-hh(p-ivec2(0,1)).x;vec2 s=-vec2(x,y)*uSize*.5*uAmp;' +
      'float o=0.,av=0.,w=0.;for(int i=0;i<40;i++){float k=(float(i)+.5)/40.,r=2.+k*k*uSize*.05,a=float(i)*2.4;float q=hh(p+ivec2(vec2(cos(a),sin(a))*r)).x-h.x;o+=clamp(q*uAmp*uSize/r,0.,2.);av-=q*(1.-k);w+=1.-k;}o=exp(-o/40.*1.6);float c=av/w;s/=max(1.,length(s)/3.);oA=A(vUv,h,o,c);oA.rgb=sqrt(clamp(oA.rgb,0.,1.));vec3 n=normalize(vec3(s,1.));oB=vec4(n.xy*.5+.5,h.x,o);}';
    function bake(n, list) { /* list: [GLSL, how deep the relief is against the width of the tile] -> steps to run once the shaders are ready */
      var o = { a: null, b: null }, lv = Math.log2(n) + 1 | 0, ps = list.map(function (q) { return prog(QV, BLIB + q[0] + BEND, true); }), tmp;
      o.steps = list.map(function (q, i) { return function () {
        if (!i) { tmp = target(n, n, H16); ['a', 'b'].forEach(function (k) { var t = o[k] = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, lv, gl.RGBA8, n, n, list.length); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR); var an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D_ARRAY, an.TEXTURE_MAX_ANISOTROPY_EXT, small ? 4 : 8); gl.bindTexture(gl.TEXTURE_2D_ARRAY, null); }); }
        gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); noise(); gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, ubo); gl.activeTexture(gl.TEXTURE10); gl.bindTexture(gl.TEXTURE_2D_ARRAY, null); gl.activeTexture(gl.TEXTURE11); gl.bindTexture(gl.TEXTURE_2D_ARRAY, null); gl.activeTexture(gl.TEXTURE0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, tmp.f); gl.viewport(0, 0, n, n); paint(ps[i], quad, { uStep: 0, uAmp: q[1], uSize: n, uH: { tex: zero, at: 0 } });
        var f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, o.a, 0, i); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, o.b, 0, i); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); paint(ps[i], quad, { uStep: 1, uAmp: q[1], uSize: n, uH: { tex: tmp.t, at: 0 } }); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); gl.deleteProgram(ps[i].p);
        if (i === list.length - 1) { drop(tmp); [o.a, o.b].forEach(function (t) { gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.bindTexture(gl.TEXTURE_2D_ARRAY, null); }); }
      }; });
      return o;
    }
    function drop(o) { if (!o) return; gl.deleteFramebuffer(o.f); if (o.t) gl.deleteTexture(o.t); if (o.d && o.t) gl.deleteTexture(o.d); if (o.c) { gl.deleteRenderbuffer(o.c); gl.deleteRenderbuffer(o.d); } }

    /* the two noise pictures */
    var N2, N3; (function () {
      var g = C.rng(91), a = new Float32Array(65536), b = new Float32Array(32768), i; for (i = 0; i < 65536; i++) a[i] = g(); for (i = 0; i < 32768; i++) b[i] = g();
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); N2 = gl.createTexture(); N3 = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, N2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, 256, 256, 0, gl.RED, gl.FLOAT, a); gl.bindTexture(gl.TEXTURE_3D, N3); gl.texImage3D(gl.TEXTURE_3D, 0, gl.R16F, 32, 32, 32, 0, gl.RED, gl.FLOAT, b);
      [gl.TEXTURE_2D, gl.TEXTURE_3D].forEach(function (t) { gl.texParameteri(t, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(t, gl.TEXTURE_MAG_FILTER, gl.LINEAR); }); gl.bindTexture(gl.TEXTURE_3D, null);
    })();
    function noise() { gl.activeTexture(gl.TEXTURE8); gl.bindTexture(gl.TEXTURE_2D, N2); gl.activeTexture(gl.TEXTURE9); gl.bindTexture(gl.TEXTURE_3D, N3); gl.activeTexture(gl.TEXTURE0); }

    /* ---------- the passes after the picture ---------- */
    var Q = {}, quad, ubo, trail, trail2;
    try {
      /* the painted light: r shows the second state, gb where it was going, a a slower memory that pushes the geometry */
      Q.trail = prog(QV, COMMON + 'in vec2 vUv;out vec4 oC;uniform sampler2D uT;uniform vec4 uSeg;uniform vec2 uVel,uPx;uniform float uAsp,uRad,uAmt,uKeep,uKeep2,uSub;void main(){vec2 v=texture(uT,vUv).gb;vec2 b=vUv-v*.012;vec4 t=texture(uT,b)*.4+(texture(uT,b+vec2(uPx.x,0))+texture(uT,b-vec2(uPx.x,0))+texture(uT,b+vec2(0,uPx.y))+texture(uT,b-vec2(0,uPx.y)))*.15;' +
        'vec2 k=vec2(uAsp,1.),p=(vUv-uSeg.xy)*k,q=(uSeg.zw-uSeg.xy)*k;float h=clamp(dot(p,q)/max(dot(q,q),1e-6),0.,1.),d=length(p-q*h),s=exp(-d*d/(uRad*uRad))*uAmt,w=exp(-d*d/(uRad*uRad*2.6))*uAmt;float r=max(0.,t.r*uKeep-uSub);r=min(1.,r+s*(1.-r*.4));float a=max(0.,t.a*uKeep2-uSub*.4);a=min(1.,a+w*(1.-a)*.8);oC=vec4(r,mix(t.gb*.94,clamp(uVel,-1.,1.),sat(s)*.8),a);}', true);
      /* the edge between two worlds: a signed number, negative the old one, positive the new one */
      Q.gate = prog(QV, COMMON + 'in vec2 vUv;out vec4 oC;uniform float uMix,uAsp;void main(){vec2 k=vec2(uAsp,1.),d=(vUv-.5)*k;float n=ns(vUv*k*3.+T*.12)*.55+ns(vUv*k*9.-T*.1)*.3+ns(vUv*k*27.)*.15;float key=length(d)/(1.+uAsp*.62)*.75+n*.42;oC=vec4(uMix*1.42-.15-key,0.,0.,1.);}', true);
      Q.down = prog(QV, COMMON + 'in vec2 vUv;out vec4 oC;uniform sampler2D uT;uniform vec2 uPx;uniform float uCut;void main(){vec3 c=texture(uT,vUv).rgb*4.;c+=texture(uT,vUv+uPx).rgb+texture(uT,vUv-uPx).rgb+texture(uT,vUv+vec2(uPx.x,-uPx.y)).rgb+texture(uT,vUv-vec2(uPx.x,-uPx.y)).rgb;c/=8.;c=clamp(c,0.,24.);if(uCut>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(uCut*.6,uCut*1.8,l);}oC=vec4(c,1.);}', true);
      Q.up = prog(QV, COMMON + 'in vec2 vUv;out vec4 oC;uniform sampler2D uT;uniform vec2 uPx;uniform float uK;void main(){vec3 c=(texture(uT,vUv+vec2(uPx.x*2.,0)).rgb+texture(uT,vUv-vec2(uPx.x*2.,0)).rgb+texture(uT,vUv+vec2(0,uPx.y*2.)).rgb+texture(uT,vUv-vec2(0,uPx.y*2.)).rgb)+2.*(texture(uT,vUv+uPx).rgb+texture(uT,vUv-uPx).rgb+texture(uT,vUv+vec2(uPx.x,-uPx.y)).rgb+texture(uT,vUv-vec2(uPx.x,-uPx.y)).rgb);oC=vec4(c/12.*uK,1.);}', true);
      /* soft contact shadow from the depth of the picture */
      Q.ao = prog(QV, COMMON + 'in vec2 vUv;out vec4 oC;uniform sampler2D uD;uniform vec2 uNF,uTan;uniform float uR;float z(vec2 u){float d=textureLod(uD,u,0.).r*2.-1.;return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-d*(uNF.y-uNF.x));}vec3 P(vec2 u){float d=z(u);return vec3((u*2.-1.)*uTan*d,d);}' +
        'void main(){vec3 p=P(vUv);if(p.z>uNF.y*.9){oC=vec4(1.);return;}vec2 e=1./uRes.xy;vec3 a=P(vUv+vec2(e.x,0))-p,b=p-P(vUv-vec2(e.x,0)),c=P(vUv+vec2(0,e.y))-p,d=p-P(vUv-vec2(0,e.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));if(n.z>0.)n=-n;' +
        'float r=uR*(1.+p.z*.012),o=0.,g=h2(gl_FragCoord.xy)*6.283;vec2 s=r/p.z/uTan*.5;s=min(s,vec2(.12));for(int i=0;i<10;i++){float k=(float(i)+.5)/10.,t=g+float(i)*2.4;vec3 v=P(vUv+vec2(cos(t),sin(t))*s*sqrt(k))-p;float l=length(v);o+=max(0.,dot(v,n)/(l+.001)-.06)*smoothstep(r*1.6,r*.2,l);}oC=vec4(sat(1.-o/10.*2.3));}', true);
      Q.blur = prog(QV, COMMON + 'in vec2 vUv;out vec4 oC;uniform sampler2D uT;uniform vec2 uPx;void main(){float s=0.;for(int y=-1;y<=2;y++)for(int x=-1;x<=2;x++)s+=texture(uT,vUv+(vec2(x,y)-.5)*uPx).r;oC=vec4(s/16.);}', true);
      /* everything together: bloom, bend at the edges, film curve, card shadows, grain */
      Q.end = prog(QV, COMMON + 'in vec2 vUv;out vec4 oC;uniform sampler2D uS,uB,uO,uD;uniform vec3 uAccA,uAccB;uniform vec4 uLkA,uLkB,uC1,uC2,uW;uniform vec2 uCS,uSh;uniform float uHas;uniform sampler2D uL;uniform vec3 uCalm,uFo;' +
        'vec3 film(vec3 x){x*=.82;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}vec3 clean(vec3 x){return mix(x,1.-exp(-(x-.72)*3.57)*.28,step(.72,x));}' +
        'float sh(vec4 c,vec2 p){if(c.z<1.)return 0.;vec2 q=abs(p-c.xy+vec2(0.,uSh.y*.25))-c.zw;float d=length(max(q,0.))+min(max(q.x,q.y),0.);return exp(-sq(max(d,0.)/uSh.y))*uSh.x;}' +
        'void main(){vec2 uv=vUv,k=vec2(uRes.z,1.);vec4 t=texture(uTrail,uv);uv-=t.gb*.022*smoothstep(0.,.5,t.r);' +
        'vec2 wd=(uv-uW.xy)*k;float wl=length(wd);if(uW.w>.5)uv-=wd/max(wl,1e-3)/k*exp(-sq((wl-uW.z)*11.))*.03*smoothstep(0.,.1,uW.z);' +
        'float g=0.,m=0.,e=0.;if(uFlip.z>.5){g=texture(uGate,uv).r;vec2 dd=(uv-.5)*k;e=exp(-sq(g*16.));uv+=dd/max(length(dd),1e-3)/k*e*.045;g=texture(uGate,uv).r;m=smoothstep(-.006,.006,g);}' +
        'vec3 c=vec3(0.);if(uFo.x<1.){vec2 cd=vUv-.5;float ca=dot(cd,cd)*.0009;c=vec3(texture(uS,uv+cd*ca).r,texture(uS,uv).g,texture(uS,uv-cd*ca).b);c=clamp(c,0.,60.);' +
        /* crisp edges, never brighter or darker than what is next to them */
        'vec2 e=1./vec2(textureSize(uS,0));vec3 a1=texture(uS,uv+vec2(e.x,0.)).rgb,a2=texture(uS,uv-vec2(e.x,0.)).rgb,a3=texture(uS,uv+vec2(0.,e.y)).rgb,a4=texture(uS,uv-vec2(0.,e.y)).rgb;vec3 lo=min(c,min(min(a1,a2),min(a3,a4))),hi=max(c,max(max(a1,a2),max(a3,a4)));c=clamp(c+(c-(a1+a2+a3+a4)*.25)*.75,lo,min(hi,60.));}' +
        'if(uFo.x>0.)c=mix(c,texture(uL,uv).rgb,uFo.x);' +
        'vec4 L=mix(uLkA,uLkB,m);if(uHas>.5){float o=texture(uO,uv).r;o=mix(1.,o,L.w*(1.-uFo.x));float l=max(c.r,max(c.g,c.b));c*=mix(o,1.,smoothstep(.7,2.4,l));}' +
        'c+=texture(uB,uv).rgb*L.y;' +
        'vec3 ac=mix(uAccA,uAccB,m);if(uFlip.z>.5){c+=ac*(exp(-sq(g*52.))*2.2+e*.28)*(.35+dot(c,vec3(.33)));c+=(ac*.5+.5)*exp(-sq(g*170.))*3.;}' +
        'c*=L.z*uCalm;c=mix(film(c),clean(c),L.x);c=pow(c,vec3(1./2.2));float lt=L.x;c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,uFo.y);' +
        'vec2 px=(vUv-.5)*uRes.xy;float s=max(sh(uC1,px)*uCS.x,sh(uC2,px)*uCS.y);c*=1.-vec3(.62,.56,.48)*s*mix(1.,.2,lt);vec2 vn=vUv*2.-1.;c*=1.-(mix(.13,.015,lt)+uFo.z)*dot(vn,vn);' +
        'c+=(h2(gl_FragCoord.xy+fract(T)*61.)-.5)*mix(.018,.007,lt);oC=vec4(c,1.);}', true);
      Q.copy = prog(QV, COMMON + 'in vec2 vUv;out vec4 oC;uniform sampler2D uT;void main(){oC=vec4(texture(uT,vUv).rgb,1.);}', true);
      /* a camera that is focused on the film in front: everything behind it is seen through a round opening, so a lamp becomes a disc of light */
      Q.lens = prog(QV, COMMON + 'in vec2 vUv;out vec4 oC;uniform sampler2D uT;uniform vec2 uR;void main(){vec3 s=vec3(0.);float k=0.;for(int i=0;i<44;i++){float r=sqrt((float(i)+.5)/44.),a=float(i)*2.39996;vec3 c=min(texture(uT,vUv+vec2(cos(a),sin(a))*r*uR).rgb,vec3(6.));float w=1.+min(dot(c,vec3(.33)),3.)*.5;s+=c*w;k+=w;}oC=vec4(s/k,1.);}', true);
      quad = mesh({ p: [-1, -1, 0, 3, -1, 0, -1, 3, 0] });
      trail = target(small ? 128 : 320, small ? 256 : 192, H16); trail2 = target(trail.w, trail.h, H16);
      [trail, trail2].forEach(function (t) { gl.bindFramebuffer(gl.FRAMEBUFFER, t.f); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); });
      ubo = gl.createBuffer(); gl.bindBuffer(gl.UNIFORM_BUFFER, ubo); gl.bufferData(gl.UNIFORM_BUFFER, 96 * 4, gl.DYNAMIC_DRAW);
    } catch (e) { console.warn(e); return null; }
    var FB = new Float32Array(96), zero = tx(1, 1, H16), shadow0 = depthTex(1);
    function depthTex(n) { var t = tx(n, n, [gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT]); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); return t; }
    function pass(o, vals, to, w, h) { if (!ready(o)) return false; gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.f : null); gl.viewport(0, 0, to ? to.w : w, to ? to.h : h); paint(o, quad, vals); return true; }
    function bindShared(mir) { gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, trail.t); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, R.gate ? R.gate.t : zero); gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, mir || zero); }

    /* ---------- the worlds: built a piece per frame, when their project is near ---------- */
    var E = { gl: gl, C: C, G: G, V: V, small: small, soft: soft, prog: prog, mesh: mesh, points: points, paint: paint, set: set, tex: canvasTex, target: target, bake: bake,
      add: function () { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); }, over: function () { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); }, solid: function () { gl.disable(gl.BLEND); gl.depthMask(true); },
      two: function (y) { if (y) gl.disable(gl.CULL_FACE); else gl.enable(gl.CULL_FACE); }, scene: function () { return R.copy && R.copy.t; },
      /* are the edges of the picture smoothed? remembered, never asked of the card: gl.getParameter(gl.SAMPLES) waits until everything drawn so far is done, 40 ms a frame on an M4 */
      smooth: function () { return !!R.ms; } };
    var W4 = ORDER.map(function (k) { return { k: k, st: 0, flip: 0, on: false }; });
    function want(i) { var w = W4[i]; if (!w || w.st || !make[w.k]) return; w.st = 1; try { var n = all.length; w.w = make[w.k](E); w.steps = w.w.build.slice(); w.from = n; } catch (e) { console.warn(e); w.bad = true; } }
    function feed(ms) { if (gl.isContextLost()) return; var t = performance.now(); for (var i = 0; i < 4; i++) { var w = W4[i]; if (!w.w || w.on || w.bad) continue; try { while (w.steps.length) { w.steps.shift()(); if (performance.now() - t > ms) return; } if (!w.wait) w.wait = all.slice(w.from); while (w.wait.length) { if (!ready(w.wait[0])) return; w.wait.shift(); if (performance.now() - t > ms) return; } if (!w.after) w.after = w.w.mat ? w.w.mat.steps.slice() : []; while (w.after.length) { w.after.shift()(); if (performance.now() - t > ms) return; } w.on = true; w.born = performance.now(); } catch (e) { console.warn(e); w.bad = true; w.err = String(e); } } }

    /* ---------- the hand: pointer, finger, or a slow light of its own when nobody touches anything ---------- */
    var hand = { x: .5, y: .5, px: .5, py: .5, sx: .5, sy: .5, t: -1e9, v: 0 }, cam = [0, 0], pan = null, drag = null, live = false, wave = null, box = null, tilt = null;
    function put(x, y) { if (!box) return; hand.x = (x - box.left) / box.width; hand.y = 1 - (y - box.top) / box.height; hand.t = performance.now(); }
    addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch') put(e.clientX, e.clientY); }, { passive: true });
    addEventListener('touchstart', function (e) { var t = e.touches[0]; put(t.clientX, t.clientY); hand.px = hand.x; hand.py = hand.y; drag = { x: t.clientX, p: cam[0] }; }, { passive: true });
    addEventListener('touchmove', function (e) { var t = e.touches[0]; put(t.clientX, t.clientY); if (drag && box) pan = Math.max(-1, Math.min(1, drag.p - (t.clientX - drag.x) / box.width * 1.6)); }, { passive: true });
    addEventListener('touchend', function () { drag = null; }, { passive: true });
    addEventListener('deviceorientation', function (e) { if (e.gamma == null) return; tilt = [Math.max(-1, Math.min(1, e.gamma / 28)), Math.max(-1, Math.min(1, (e.beta - 45) / 28))]; });
    addEventListener('click', function (e) { if (!live || performance.now() - last > 250 || !box || e.defaultPrevented || (e.target.closest && e.target.closest('a,button,input,textarea,select,label,[role=button],[tabindex]:not([tabindex="-1"])'))) return; if (e.clientY < box.top || e.clientY > box.bottom) return; put(e.clientX, e.clientY); hit(hand.x, hand.y); });
    function hit(x, y) { if (wave) land(); wave = { x: x, y: y, t: performance.now(), o: {} }; }
    function land() { W4.forEach(function (w) { if (w.seen) w.flip = 1 - w.flip; }); wave = null; }

    var last = 0, R = {}, sets = [R, {}], dbg = null, late = 0, broken = false;
    /* every point of a Retina laptop screen (2880 x 1800); only a bigger screen gets fewer than one each */
    function dense(o) { return o.dpr * scale * (fq || dbg ? 1 : Math.min(1, Math.sqrt((small ? 2.6e6 : 5.3e6) / (o.W * o.dpr * o.H * o.dpr)))); }
    /* z points of the picture for one of the page. far: the world is completely out of focus, half of them each way are plenty then, and never more than at the third sharpness;
       that smaller set is kept beside the full one */
    function sizes(o, z, far) {
      if (far) z *= Math.min(1, .74 / scale) / 2; var w = Math.max(2, Math.round(o.W * z)), h = Math.max(2, Math.round(o.H * z)); R = sets[far]; if (R.w === w && R.h === h) return;
      [R.ms, R.main, R.mir, R.gate, R.ao, R.ao2, R.copy].concat(R.bl || [], R.ln || []).forEach(drop); R = sets[far] = { w: w, h: h };
      R.main = target(w, h, HDR, true); R.ms = multi(w, h); R.mir = target(Math.max(2, w >> 1), Math.max(2, h >> 1), HDR, true); R.gate = target(Math.max(2, w >> 1), Math.max(2, h >> 1), H16);
      R.ao = target(Math.max(2, w >> 1), Math.max(2, h >> 1), [gl.R8, gl.RED, gl.UNSIGNED_BYTE]); R.ao2 = target(R.ao.w, R.ao.h, [gl.R8, gl.RED, gl.UNSIGNED_BYTE]);
      R.bl = []; var bw = w, bh = h; for (var i = far; i < 6 && Math.min(bw, bh) > 8; i++) { bw = Math.max(2, bw >> 1); bh = Math.max(2, bh >> 1); R.bl.push(target(bw, bh, HDR)); }
    }
    /* Sharpness follows what the card can do. It is judged by the last frames (five or more, .9 s or more): their average, without the longest tenth and with none counted for more than twice the middle one,
       so one hitch, a sleep or a slow start after waking says nothing, but every second frame coming late does.
       Over 21 ms: one step down (much slower: straight to the lowest). Still over 38 ms there, three times in a row: stuck, this machine cannot do it. Runs well again (or every picture on the
       beat of a screen that shows 48 or 50 a second): back up.
       A hidden tab and a world still being built are not measured. A big picture starts two steps down: smooth at once, sharper for whoever stays and looks. */
    var STEP = soft ? [scale] : small ? [1, .85, .7, .6] : [1, .86, .74, .64], lvl = !soft && !small && innerWidth * innerHeight * Math.pow(devicePixelRatio || 1, 2) > 4e6 ? 2 : 0, ps = { f: [], s: 0, at: [], cap: 0, good: 0, ban: 0, stuck: 0 }; if (!fq) scale = STEP[lvl];
    function pace(now, raw, far) {
      if (fq || dbg || soft) return; if (document.hidden || raw <= 0 || W4.some(function (w) { return w.w && !w.on && !w.bad; })) { ps.f = []; ps.s = 0; return; }
      ps.f.push(raw); ps.s += raw; if (ps.s < 900 || ps.f.length < 5) return;
      ps.f.sort(function (a, b) { return a - b; }); var mid = ps.f[ps.f.length >> 1], use = ps.f.slice(0, -Math.ceil(ps.f.length / 10)), ms = use.reduce(function (t, f) { return t + Math.min(f, mid * 2.1); }, 0) / use.length, well = ms < 18.5 || ms < 21 && ms < mid * 1.06, end = STEP.length - 1, to = lvl; ps.f = []; ps.s = 0; ps.at[lvl] = { ms: ms, t: now }; ps.stuck = lvl === end && ms > 38 ? ps.stuck + 1 : 0; if (well) ps.cap = 0;
      if (ms > Math.max(21, ps.cap)) {
        ps.good = 0; if (lvl < end) { to = ms > 90 ? end : lvl + 1; ps.ban = now + 60000; }
        /* fewer points did not make it faster, so something else sets the pace (a phone that saves its battery draws 30 a second): back to the sharpest one that was as fast in the last minute, and past it to those never tried */
        else if (ms <= 38) { to = ps.at.findIndex(function (m) { return m && m.ms < ms * 1.07 && now - m.t < 60000; }); while (to && to < lvl && !ps.at[to - 1]) to--; ps.cap = ms * 1.15; }
      } else if (lvl && well && !far) { if (++ps.good >= 3 && now > ps.ban) { to = lvl - 1; ps.good = 0; } } else ps.good = 0;
      lvl = to; scale = STEP[lvl];
    }
    function frame(o) { /* the shared numbers of one pass */
      FB.set(o.vp, 0); FB.set(o.vp0, 16); FB.set(o.ivp, 32); FB.set(o.v, 48); FB.set(o.eye, 64); FB[67] = o.T; FB.set([o.w, o.h, o.asp, small ? 1 : 0], 68); FB.set(o.wave, 72); FB.set(o.flip, 76); FB.set([hand.sx, hand.sy, hand.v, o.dt], 80); FB.set([o.clip || 0, o.pass || 0, o.px, o.build], 84); FB.set([o.P, o.apart, 1, 0], 88); FB.set([0, 0, 0, 0], 92);
      gl.bindBuffer(gl.UNIFORM_BUFFER, ubo); gl.bufferSubData(gl.UNIFORM_BUFFER, 0, FB); gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, ubo);
    }

    /* o: a, b which projects; mix how far a has become b; qa, qb how far through each; cards [x, y, w, h, shade, the part of the screen it surely covers]; W, H, dpr, rect;
       calm: how much a film in front has the stage { on 0..1, blur radius in px, light, grey, edge }: the world steps back and leaves the pointer alone */
    function draw(o) {
      var now = o.now, cm = o.calm || {}, on = cm.on || 0, raw = last ? now - last : 0, dt = Math.min(60, raw); if (last === 0 || now - last > 400 || dt <= 0) { dt = 16; hand.px = hand.x; hand.py = hand.y; } last = now; box = o.rect; live = o.live; want(o.a); want(o.b); feed(soft ? 40 : 7);
      var wa = W4[o.a], wb = W4[o.b]; late = wa.on && wb.on ? 0 : late + Math.min(2000, raw);   /* how long somebody has been looking at a hand-over with a world missing */
      var asp = o.W / o.H, k = 1 - Math.exp(-dt / 40), TT = now / 1000 % 3600; W4.forEach(function (w) { w.seen = w === wa || w === wb; });
      var idle = now - hand.t > 1600; if (idle) { var g = TT * .55; hand.x += (.5 + .36 * Math.sin(g * 1.3) * Math.cos(g * .37) - hand.x) * .035 * dt / 16; hand.y += (.5 + .33 * Math.sin(g * .9 + 1.2) - hand.y) * .035 * dt / 16; }
      hand.sx += (hand.x - hand.sx) * k; hand.sy += (hand.y - hand.sy) * k;
      var vx = (hand.x - hand.px) / dt * 16, vy = (hand.y - hand.py) / dt * 16, sp = Math.hypot(vx * asp, vy); hand.v += (Math.min(1, sp * 26) - hand.v) * .35;
      var kc = 1 - Math.exp(-dt / 95), tx0 = pan !== null ? pan : tilt && small ? tilt[0] : small && idle ? Math.sin(TT * .25) * .7 : (hand.sx - .5) * 2, ty0 = tilt && small ? tilt[1] : (hand.sy - .5) * 2; cam[0] += (tx0 * (1 - .6 * on) - cam[0]) * kc; cam[1] += (ty0 * (1 - .6 * on) - cam[1]) * kc; if (dbg) cam = dbg.slice();
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.depthMask(true);
      /* out of focus: b how far the light spreads, in points of the page; lens how much of the picture is the blurred one */
      var z = dense(o), b = on * (cm.blur || 0), bz = b * z * Math.max(1, .74 / scale), lens = bz > .5 && ready(Q.lens) && ready(Q.down) && ready(Q.up) ? Math.min(1, (bz - .5) / 5) : 0, far = lens < 1 ? 0 : 1; sizes(o, z, far); noise();
      /* the painted light */
      frame({ vp: ID, vp0: ID, ivp: ID, v: ID, eye: [0, 0, 0], T: TT, w: trail.w, h: trail.h, asp: asp, wave: [0, 0, 0, 0], flip: [0, 0, 0, 0], dt: dt / 1000, px: 1, build: 1, P: 0, apart: 0 });
      pass(Q.trail, { uT: { tex: trail.t, at: 0 }, uSeg: [hand.px, hand.py, hand.x, hand.y], uVel: [vx * 30, vy * 30], uPx: [1.2 / trail.w, 1.2 / trail.h], uAsp: asp, uRad: (small ? .085 : .115) * (1 + .5 * hand.v), uAmt: Math.min(1, (idle ? .1 : .42 + hand.v * .6) * dt / 16) * (1 - on), uKeep: Math.exp(-dt / (idle ? 1500 : 950) / (1 - .75 * on)), uKeep2: Math.exp(-dt / 1500), uSub: .0022 * dt / 16 }, trail2);
      var sw = trail; trail = trail2; trail2 = sw; hand.px = hand.x; hand.py = hand.y;
      pace(now, raw, far);
      var ra = wa.on, rb = wb.on, mix = o.mix; if (!ra && rb) mix = 1; if (!rb) mix = 0;
      if (!ra && !rb) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, Math.round(o.W * o.dpr), Math.round(o.H * o.dpr)); return; }
      var wr = 0; if (wave) { wr = (now - wave.t) / 1700; if (wr >= 1) { land(); wr = 0; } }
      /* who is on, and from where each is seen */
      var list = []; if (ra && mix < 1) list.push(view(wa, o.qa, mix, mix > 0 ? 1 : 0)); if (rb && mix > 0) list.push(view(wb, -Math.min(1, o.qb / .8), 1 - mix, mix < 1 ? -1 : 0));
      function view(w, P, gone, side) {
        var c = w.w.cam(P, TT, cam[0], cam[1], asp), f = c.fov * Math.PI / 180; if (asp < 1.2) f = Math.min(1.9, 2 * Math.atan(Math.tan(f / 2) * Math.min(1.55, Math.pow(1.2 / asp, .55))));
        var n = c.near || .3, r = c.far || 600, p = persp(f, asp, n, r), v = look(c.eye, c.at, c.roll), vp = mm(p, v), iv = inv(vp), wv = [0, 0, 0, 0], on = 0;
        if (wave) { var q = wave.o[w.k]; if (!q) { var h4 = un(iv, wave.x * 2 - 1, wave.y * 2 - 1, .9), dir = V.norm(V.sub(h4, c.eye)); q = wave.o[w.k] = V.add(c.eye, V.mul(dir, w.w.reach || 20)); } var e = wr * wr * .6 + wr * .4; wv = [q[0], q[1], q[2], e * (w.w.span || 90)]; on = 1; }
        return { w: w, c: c, vp: vp, v: v, p: p, ivp: iv, wave: wv, flip: [on, w.flip, side, mix], P: P, apart: gone, build: Math.min(1, (now - w.born) / 900), n: n, r: r, tan: [Math.tan(f / 2) * asp, Math.tan(f / 2)] };
      }
      if (list.length === 2 || mix > 0 && mix < 1) { frame({ vp: ID, vp0: ID, ivp: ID, v: ID, eye: [0, 0, 0], T: TT, w: R.gate.w, h: R.gate.h, asp: asp, wave: [0, 0, 0, 0], flip: [0, 0, 0, 0], dt: 0, px: 1, build: 1, P: 0, apart: 0 }); pass(Q.gate, { uMix: mix, uAsp: asp }, R.gate); }
      function go(x, ps, w, h) { var c = x.c, vp = x.vp, eye = c.eye, iv = x.ivp; if (ps === 1) { var y = x.w.w.mirror, mr = [1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 2 * y, 0, 1]; vp = mm(x.vp, mr); eye = [eye[0], 2 * y - eye[1], eye[2]]; iv = inv(vp); }
        frame({ vp: vp, vp0: x.vp, ivp: iv, v: x.v, eye: eye, T: TT, w: w, h: h, asp: asp, wave: x.wave, flip: x.flip, clip: x.w.w.mirror || 0, pass: ps, dt: dt / 1000, px: R.w / o.W, build: x.build, P: x.P, apart: x.apart }); }
      function sunOn(x) { var s = x.w.sun; gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, s ? s.t : shadow0); E.sun = s ? s.m : ID; skinOn(x); }
      function skinOn(x) { var k = x.w.w.mat; gl.activeTexture(gl.TEXTURE10); gl.bindTexture(gl.TEXTURE_2D_ARRAY, k ? k.a : null); gl.activeTexture(gl.TEXTURE11); gl.bindTexture(gl.TEXTURE_2D_ARRAY, k ? k.b : null); gl.activeTexture(gl.TEXTURE0); }
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
      /* shadows of the sun, once per world */
      list.forEach(function (x) { var s = x.w.w.shadow; if (!s || x.w.sun) return; var n = small ? 2048 : 4096, t = depthTex(n), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.viewport(0, 0, n, n); gl.clear(gl.DEPTH_BUFFER_BIT); var e = V.add(s.at, V.mul(V.norm(s.dir), s.size * 2)), m = mm(ortho(s.size, .1, s.size * 4), look(e, s.at)); bindShared(); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, shadow0); E.sun = ID; skinOn(x); frame({ vp: m, vp0: x.vp, ivp: x.ivp, v: x.v, eye: x.c.eye, T: TT, w: n, h: n, asp: 1, wave: [0, 0, 0, 0], flip: [0, 0, 0, 0], pass: 2, dt: 0, px: 1, build: 1, P: x.P, apart: 0 }); E.solid(); x.w.w.draw(2, x); x.w.sun = { t: t, m: m, f: f }; });
      /* the mirror */
      var mir = list.filter(function (x) { return x.w.w.mirror !== undefined; });
      if (mir.length) { gl.bindFramebuffer(gl.FRAMEBUFFER, R.mir.f); gl.viewport(0, 0, R.mir.w, R.mir.h); gl.depthMask(true); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); bindShared(); gl.frontFace(gl.CW); mir.forEach(function (x) { sunOn(x); go(x, 1, R.mir.w, R.mir.h); E.solid(); x.w.w.draw(1, x); }); gl.frontFace(gl.CCW); }
      /* the picture */
      var ms = R.ms; gl.bindFramebuffer(gl.FRAMEBUFFER, ms ? ms.f : R.main.f); gl.viewport(0, 0, R.w, R.h); gl.depthMask(true); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); bindShared(R.mir.t);
      var glass = list.filter(function (x) { return x.w.w.glass; });
      /* what a film in front covers is marked as nearest of all, so nothing is worked out there (not with glass about, which shows what is behind the card). It stays inside the card by as much as
         the blur spreads and as a click, the pointer and the edge between two worlds push the picture (Q.end) */
      if (!glass.length) { (o.cards || []).forEach(function (c) { var b = c[5], s = R.w / o.W, m = (cm.blur || 0) * 1.4 + 8 + (1 - on) * .022 * o.W + ((wave ? .03 : 0) + (list.length > 1 ? .045 : 0)) * o.H; if (!b) return; b = [b[0] + m, b[1] + m, b[2] - m, b[3] - m].map(function (v, i) { return Math.round(v * s + (i % 2 ? R.h : R.w) / 2); }); if (b[2] - b[0] < 9 || b[3] - b[1] < 9) return;
        gl.enable(gl.SCISSOR_TEST); gl.scissor(b[0], b[1], b[2] - b[0], b[3] - b[1]); gl.clearDepth(0); gl.clear(gl.DEPTH_BUFFER_BIT); gl.clearDepth(1); gl.disable(gl.SCISSOR_TEST); }); }
      list.forEach(function (x) { sunOn(x); go(x, 0, R.w, R.h); E.solid(); x.w.w.draw(0, x); });
      if (glass.length) { if (!R.copy) R.copy = target(R.w, R.h, HDR); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, ms ? ms.f : R.main.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, R.copy.f); gl.blitFramebuffer(0, 0, R.w, R.h, 0, 0, R.w, R.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, ms ? ms.f : R.main.f); glass.forEach(function (x) { sunOn(x); go(x, 0, R.w, R.h); E.solid(); x.w.w.glass(x); }); }
      E.solid(); gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST);
      if (ms) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, R.main.f); gl.blitFramebuffer(0, 0, R.w, R.h, 0, 0, R.w, R.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.blitFramebuffer(0, 0, R.w, R.h, 0, 0, R.w, R.h, gl.DEPTH_BUFFER_BIT, gl.NEAREST); }
      var top = list[list.length - 1], hasAo = false; if (!far && list.length === 1 && (top.w.w.look.ao || 0) > 0) { go(top, 0, R.ao.w, R.ao.h); hasAo = pass(Q.ao, { uD: { tex: R.main.d, at: 0 }, uNF: [top.n, top.r], uTan: top.tan, uR: top.w.w.look.aoR || 1 }, R.ao) && pass(Q.blur, { uT: { tex: R.ao.t, at: 0 }, uPx: [1 / R.ao.w, 1 / R.ao.h] }, R.ao2); }
      var src = R.main; R.bl.forEach(function (b, i) { pass(Q.down, { uT: { tex: src.t, at: 0 }, uPx: [1 / src.w, 1 / src.h], uCut: i ? 0 : list.some(function (x) { return x.w.w.look.clean; }) ? 1.7 : .9 }, b); src = b; });
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); for (var i = R.bl.length - 1; i > 0; i--) pass(Q.up, { uT: { tex: R.bl[i].t, at: 0 }, uPx: [.5 / R.bl[i].w, .5 / R.bl[i].h], uK: .85 }, R.bl[i - 1]); gl.disable(gl.BLEND);
      /* the blur is worked out on a quarter of the size */
      if (lens) { if (!R.ln) R.ln = (far ? [1, 1] : [1, 2, 2]).map(function (s) { return target(Math.max(2, R.w >> s), Math.max(2, R.h >> s), HDR); }); var n2 = R.ln[R.ln.length - 1], n1 = R.ln[R.ln.length - 2], n0 = R.main;
        R.ln.slice(0, -1).forEach(function (n) { pass(Q.down, { uT: { tex: n0.t, at: 0 }, uPx: [1 / n0.w, 1 / n0.h], uCut: 0 }, n); n0 = n; }); pass(Q.lens, { uT: { tex: n1.t, at: 0 }, uR: [b / o.W, b / o.H] }, n2); pass(Q.up, { uT: { tex: n2.t, at: 0 }, uPx: [.5 / n2.w, .5 / n2.h], uK: 1 }, n1); }
      var tn = ((mix < .5 ? wa : wb).w || {}).look, lt = cm.light === undefined ? 1 : cm.light; tn = tn && tn.calm || [1, 1, 1];
      var W = Math.round(o.W * o.dpr), H = Math.round(o.H * o.dpr), cs = o.cards || [], la = lk(wa.on ? wa : wb), lb = lk(wb.on ? wb : wa), both = mix > 0 && mix < 1; function lk(w) { var l = w.w.look; return [l.clean || 0, (l.bloom || .12) * (far ? 1.12 : 1), l.exp || 1, l.ao || 0]; }   /* the smaller set has one ring of glow less */
      frame({ vp: ID, vp0: ID, ivp: ID, v: ID, eye: [0, 0, 0], T: TT, w: W, h: H, asp: asp, wave: [0, 0, 0, 0], flip: [0, 0, both ? 1 : 0, mix], dt: 0, px: 1, build: 1, P: 0, apart: 0 }); bindShared();
      function cd(i) { var c = cs[i] || [0, 0, 0, 0, 0]; return [c[0] * o.dpr, c[1] * o.dpr, c[2] * o.dpr / 2, c[3] * o.dpr / 2]; }
      if (!both && mix >= 1) { la = lb; }
      pass(Q.end, { uS: { tex: R.main.t, at: 0 }, uB: { tex: R.bl[0].t, at: 1 }, uO: { tex: R.ao2.t, at: 2 }, uL: { tex: lens ? n1.t : zero, at: 3 }, uFo: [lens, 1 - on * (cm.grey || 0), on * (cm.edge || 0)], uCalm: tn.map(function (v) { return 1 + (v * lt - 1) * on; }), uHas: hasAo ? 1 : 0, uAccA: (wa.w || wb.w).acc, uAccB: (wb.w || wa.w).acc, uLkA: la, uLkB: lb, uC1: cd(0), uC2: cd(1), uCS: [cs[0] ? cs[0][4] : 0, cs[1] ? cs[1][4] : 0], uSh: [1 - .5 * on, 56.6 * (1 - on) + o.dpr * 120 * on], uW: [wave ? wave.x : 0, wave ? wave.y : 0, wr * (1.2 + asp * .6), wave ? 1 : 0] }, null, W, H);
      gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0); gl.depthMask(true); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    }
    var ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    function un(m, x, y, z) { var w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, (m[2] * x + m[6] * y + m[10] * z + m[14]) / w]; }
    /* the page draws its films on the same canvas: hand it back as it was (a vertex array or a frame buffer of ours left open turns a resting film black) */
    function shut() {
      gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE0); gl.depthMask(true); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    }
    shut();
    /* one of the shared programs does not work on this card: said once, and stuck() below asks for the painted worlds */
    function show(o) { if (broken) return; try { draw(o); } catch (e) { if (!gl.isContextLost()) { console.warn(e); broken = true; } } }
    return { draw: function (o) { show(o); shut(); }, want: function (i) { want(i); shut(); }, wave: hit, rest: function () { live = false; last = 0; feed(soft ? 40 : 5); shut(); }, code: true, /* still a stutter at the lowest sharpness, three seconds in a row, a world that is not there after twenty, or one that will not work here at all */ stuck: function () { return ps.stuck >= 3 || !gl.isContextLost() && (late > 20000 || broken || W4.some(function (w) { return w.bad; })); }, mats: function (i) { return W4[i].w && W4[i].w.mat; },
      look: function () { return { scale: scale, on: W4.map(function (w) { return !!w.on; }), bad: W4.map(function (w) { return w.err || !!w.bad; }), flip: W4.map(function (w) { return w.flip; }), samples: SAMP }; },
      test: function (s) { dbg = s.cam || dbg || [0, 0]; if (s.scale) scale = s.scale; if (s.samples !== undefined) { SAMP = s.samples; sets[0].w = sets[1].w = 0; } if (s.hand) { hand.x = s.hand[0]; hand.y = s.hand[1]; hand.t = 1e15; } if (s.flip) s.flip.forEach(function (f, i) { W4[i].flip = f; }); } };
  };
})();
