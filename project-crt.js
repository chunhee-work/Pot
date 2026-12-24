/* ?pt=d — the Projects heroes as one continuous film (Chun Hee 2026-12-18, "exactly the same as the video";
   round 3 "no tv blue": no TV frame, bulge, scan lines, blur or glitch — clean rounded screens only).
   Each project arrives as a curved, glass-fronted screen rising from below, opens up to fill the screen,
   then the camera keeps pushing into it as you scroll; leaving, it folds back into a screen
   and drifts off the top while the next one rises. Drawn with WebGL on the projects' own videos.
   2026-12-23 "make the switching better": the hand-over never leaves an empty black screen, the next name arrives
   half way, and a scroll that stops half way finishes by itself. Looks: ?sw=b the next project opens as a
   window in the middle while the camera flies on into it; a: the next one slides up over this one; c: the camera pulls
   back a little and pans sideways to it.
   Same day, after seeing them: "keep with what it is, but the empty black behind becomes something huge" → ?sw=0 is the
   default again (both fold to small screens) and the black is now a painted world per project (project-worlds.js, ?wd=).
   Its hand-over is longer, with a stretch where the world has the whole screen. The oeru picture is the live cube of
   oeru.com (oeru-cube.js).
   Once the worlds were live: "the BG is taking over the middle playing video … it should be the hero focus". So a film on the screen has the stage: it is larger,
   never dimmed, throws its own light around it, and the world behind it steps back; the world has its moment when the film has left. ?fo= a the world goes out
   of focus, as behind a lens that is focused on the film (default) · b the lights go down, the film lights a dark room · c the film stays almost full size and
   the world is only a rim · 0 as before.
   No WebGL or reduced motion: the page keeps the plain cross-fade. Exposes window.__crtK (which project
   is showing) for project-hero.js. */
(function () {
  /* the page runtime runs this file a second time when it mounts: keep one copy */
  if (window.__crtOnce) return; window.__crtOnce = true;
  var d = document.documentElement;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var SW = (/[?&]sw=([abc0])/.exec(location.search) || [0, '0'])[1], K = SW === '0' ? .5 : .4;   /* K: where the next project takes over */
  var WD = SW === '0' && !!window.__worlds && !/[?&]wd=0/.test(location.search), worlds = null;
  var FO = WD ? (/[?&]fo=([abc0])/.exec(location.search) || [0, 'a'])[1] : '0';
  var F = { 0: { size: .5, tall: .74 }, a: { size: .66, tall: .76, blur: 14, light: .42, edge: .1, glow: .35 }, b: { size: .66, tall: .76, light: .035, edge: .2, glow: 1 }, c: { size: .88, tall: .9, light: .7, glow: .3 } }[FO];
  var T = WD ? 2 : .8, H = 1;              /* stretch of scroll for a hand-over and for a hold, in project units */
  if (WD) d.setAttribute('data-wd', '1');  /* the longer track, see project-hero.css */
  /* without the film the page goes back to its shorter track; whoever is in it stays at the same project */
  function plain() {
    var tr = document.querySelector('[data-ph-track]'), a = tr && tr.getBoundingClientRect(), sp = tr ? tr.offsetHeight - innerHeight : 0, f = sp > 0 ? -a.top / sp : -1;
    WD = false; worlds = null; T = .8; d.removeAttribute('data-wd'); lightOff();
    if (f >= 0) requestAnimationFrame(function () { var h = tr.offsetHeight - innerHeight, y = tr.getBoundingClientRect().top + scrollY; if (h !== sp) scrollTo({ top: f <= 1 ? y + (Math.min(3, window.__crtK0 || 0) + .4) / 4 * h : scrollY + h - sp, behavior: 'instant' }); });
  }
  function lightOff() { d.classList.remove('ph-light'); var st = document.querySelector('.ph-stage.is-light'); if (st) st.classList.remove('is-light'); }

  function on() { return d.getAttribute('data-pc') === 'c' && d.getAttribute('data-pt') === 'd' && d.getAttribute('data-view') === 'home'; }
  function sm(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  var VS = 'attribute vec2 aUv;uniform vec2 uRes,uC,uSize;uniform float uTilt,uBulge,uF,uBow,uGrow;varying vec2 vUv;' +
    'void main(){vUv=(aUv-.5)*(1.+2.*uGrow/uSize)+.5;vec2 n=vUv*2.-1.;vec2 p=(vUv-.5)*uSize*vec2(1.+uBow*(1.-n.y*n.y),1.+uBow*(1.-n.x*n.x));float z=uBulge*(1.-n.x*n.x)*(1.-n.y*n.y);' +
    'float c=cos(uTilt),s=sin(uTilt);vec3 q=vec3(p.x,p.y*c-z*s,p.y*s+z*c);q.xy+=uC;' +
    'float w=uF/max(uF-q.z,1.);gl_Position=vec4(q.xy*w/(uRes*.5),0.,1.);}';
  var FS = 'precision highp float;varying vec2 vUv;uniform sampler2D uTex,uMark;uniform vec2 uTexSize,uSize,uPos,uCropC;' +
    'uniform float uZoom,uBarrel,uCA,uGlitch,uTime,uBezel,uRadius,uBlur,uAlpha,uCrop,uMarkOn,uMarkTurn,uDim,uLine;uniform vec4 uMarkR;' +
    'float h1(float n){return fract(sin(n)*43758.5453);}' +
    'vec2 cov(vec2 uv){float qa=uSize.x/uSize.y,ta=uTexSize.x/uTexSize.y;vec2 sc=qa>ta?vec2(1.,ta/qa):vec2(qa/ta,1.);' +
    'vec2 t=(1.-sc)*uPos+uv*sc;return (t-uCropC)/uCrop+uCropC;}' +
    'vec3 pic(vec2 uv){vec2 d=uv-.5;float r2=dot(d,d);vec3 c=vec3(0.);' +
    'int taps=uBlur>.001?5:1;' +
    'for(int i=0;i<5;i++){if(i>=taps)break;float k=1.-uBlur*float(i)/4.;vec2 b=d*k;' +
    'vec2 ur=.5+b*(1.+(uBarrel+uCA)*(r2-.5)),ug=.5+b*(1.+uBarrel*(r2-.5)),ub=.5+b*(1.+(uBarrel-uCA)*(r2-.5));' +
    'c+=vec3(texture2D(uTex,cov(ur)).r,texture2D(uTex,cov(ug)).g,texture2D(uTex,cov(ub)).b);}' +
    'c/=float(taps);' +
    /* the oeru mark sits in the sky over the city and turns, as on the plain hero */
    'if(uMarkOn>.5){vec2 m=(uv-uMarkR.xy)/uMarkR.zw;m.x=(m.x-.5)/max(uMarkTurn,.05)+.5;' +
    'if(m.x>0.&&m.x<1.&&m.y>0.&&m.y<1.){vec4 k=texture2D(uMark,m);c=mix(c,k.rgb/max(k.a,.001),k.a*.92);}}' +
    'return c;}' +
    'void main(){vec2 uv=vUv;' +
    'float tt=floor(uTime*18.);float row=floor(uv.y*46.+h1(tt)*7.);' +
    'float g=uGlitch*step(.5,h1(row*1.73+tt));uv.x+=(h1(row+tt*3.1)-.5)*.22*g;' +
    'if(uGlitch>.35){uv.x=mix(uv.x,floor(uv.x*24.)/24.,step(.82,h1(row*.37+tt)));}' +
    'vec2 z=(uv-.5)/uZoom+.5;vec3 c=pic(z);' +
    'if(uGlitch>.02){c.r=mix(c.r,pic(z+vec2(.012*uGlitch,0.)).r,uGlitch);c.b=mix(c.b,pic(z-vec2(.012*uGlitch,0.)).b,uGlitch);}' +
    'vec2 pp=(vUv-.5)*uSize;vec2 q=abs(pp)-(uSize*.5-uRadius);float dist=length(max(q,0.))+min(max(q.x,q.y),0.)-uRadius;' +
    'float mask=1.-smoothstep(-1.,1.,dist);' +
    'float scr=smoothstep(-uBezel-1.5,-uBezel+1.5,-dist);' +
    'vec2 vn=vUv*2.-1.;float vig=1.-.28*dot(vn,vn)*step(.5,uBezel);' +
    'c*=vig;' +
    'vec3 bez=vec3(.035)+.06*smoothstep(-uBezel,-uBezel*.2,-dist)*(.6+.4*vUv.y);' +
    'c=mix(bez,c,scr);c*=uDim;c+=uLine*smoothstep(1.3,.3,abs(dist+1.1))*(1.-c);gl_FragColor=vec4(c*mask*uAlpha,mask*uAlpha);}';

  var cv, gl, pr, buf, ib, loc, nIdx, U = {}, tex = [], markTex = null, srcs = [], vel = 0, lastY = scrollY, t0 = performance.now(), ok = false, shown = -1;
  function link(v, f) { /* the points of the card are always attribute 0 */
    var p = gl.createProgram(), u = {};
    [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (s) { var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); });
    gl.bindAttribLocation(p, 0, 'aUv'); gl.linkProgram(p); return { p: p, u: function (n) { return n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n)); } };
  }
  function setup(stage) {
    if (cv && gl && worlds && worlds.code) { var old = gl.getExtension('WEBGL_lose_context'); cv = null; if (old) old.loseContext(); }   /* the built worlds are large: give the old ones back first */
    cv = document.createElement('canvas'); cv.className = 'ph-crt'; cv.setAttribute('aria-hidden', 'true');
    stage.insertBefore(cv, stage.firstChild);
    var how = { premultipliedAlpha: true, antialias: false, depth: false, alpha: false };   /* the edges are smoothed in the shader: a smoothed canvas costs a large screen a fifth of its time */
    gl = (WD && window.__worldsCode && cv.getContext('webgl2', how)) || cv.getContext('webgl', how);
    if (!gl) { plain(); d.setAttribute('data-pt', 'b'); return false; }
    /* the browser dropped the drawing surface (memory, sleep): fall back to the plain hand-over, never a black stage */
    cv.addEventListener('webglcontextlost', function () { if (this !== cv) return; if (worlds && worlds.code && window.__worldsSlow(true)) { this.remove(); return; } ok = false; this.remove(); plain(); d.setAttribute('data-pt', 'b'); });
    glow = null; try { pr = link(VS, FS).p; }
    catch (e) { console.warn('crt', e); plain(); d.setAttribute('data-pt', 'b'); cv.remove(); return false; }
    gl.useProgram(pr);
    var N = 40, v = [], ix = [];
    for (var j = 0; j <= N; j++) for (var i = 0; i <= N; i++) v.push(i / N, j / N);
    for (j = 0; j < N; j++) for (i = 0; i < N; i++) { var a = j * (N + 1) + i; ix.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); }
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); nIdx = ix.length;
    loc = gl.getAttribLocation(pr, 'aUv'); film();
    ['uBow', 'uRes', 'uC', 'uSize', 'uTilt', 'uBulge', 'uF', 'uTex', 'uMark', 'uTexSize', 'uPos', 'uCropC', 'uZoom', 'uBarrel', 'uCA', 'uGlitch', 'uTime', 'uBezel', 'uRadius', 'uBlur', 'uAlpha', 'uCrop', 'uMarkOn', 'uMarkTurn', 'uMarkR', 'uDim', 'uLine', 'uGrow'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    if (WD) { worlds = window.__worlds(gl); if (!worlds) plain(); window.__w = worlds; }
    return true;
  }
  /* back to the film's own drawing after the worlds have used the canvas */
  function film() {
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  function mkTex() { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([7, 7, 7, 255])); return t; }
  function pos(css) { var p = (css || '50% 50%').split(' ').map(function (x) { return parseFloat(x) / 100; }); return [isNaN(p[0]) ? .5 : p[0], 1 - (isNaN(p[1]) ? .5 : p[1])]; }
  function source(i, it) {
    var s = srcs[i]; if (s) return s;
    var vid = it.querySelector('video'), img = new Image();
    s = srcs[i] = { it: it, vid: vid, img: img, ready: false, w: 16, h: 9, pos: pos(vid && vid.style.objectPosition), crop: 1, cropC: [.5, .5], white: !!it.querySelector('.ph-oeru-still'), cube: !!it.querySelector('.ph-oeru-still') && !!window.__oeruCube };
    img.onload = function () { s.ready = true; s.w = img.naturalWidth; s.h = img.naturalHeight; s.dirty = true; };
    if (vid && vid.getAttribute('data-poster')) img.src = vid.getAttribute('data-poster');
    else if (it.querySelector('.ph-oeru-still')) img.src = it.querySelector('.ph-oeru-still').getAttribute('src');
    tex[i] = mkTex();
    /* a film has 24 pictures a second and the screen 60 or more: each picture is sent to the graphics card once (a browser that does not say when a new one is there gets them all) */
    s.fresh = true; if (vid && vid.requestVideoFrameCallback) (function next() { vid.requestVideoFrameCallback(function () { s.fresh = true; s.said = performance.now(); next(); }); })();
    return s;
  }
  /* the pointer turns the oeru cube a little; moving fast makes it spin up */
  var pm = { x: 0, y: 0, tx: 0, ty: 0, kick: 0, lx: 0 };
  function aim(x, y) { pm.tx = x / innerWidth * 2 - 1; pm.ty = y / innerHeight * 2 - 1; pm.kick = Math.min(1.6, pm.kick + Math.abs(x - pm.lx) / innerWidth * 3); pm.lx = x; }
  addEventListener('pointermove', function (e) { aim(e.clientX, e.clientY); }, { passive: true });
  addEventListener('touchmove', function (e) { aim(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  function upload(i, W, Hh, now) {
    var s = srcs[i], v = s.vid; gl.bindTexture(gl.TEXTURE_2D, tex[i]);
    if (v && s.css !== v.style.objectPosition) s.pos = pos(s.css = v.style.objectPosition);   /* a phone shows another part, and turning it changes that */
    if (s.cube) {
      var dp = Math.min(devicePixelRatio || 1, 1.5); pm.x += (pm.tx - pm.x) * .16; pm.y += (pm.ty - pm.y) * .16; pm.kick *= .96;
      var c = window.__oeruCube(Math.round(W * dp), Math.round(Hh * dp), now / 1000, pm.x, pm.y, pm.kick);
      if (c) { s.w = c.width; s.h = c.height; s.pos = [.5, .5]; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); return; }
      s.cube = false; s.dirty = true;
    }
    if (v && v.readyState >= 2 && v.videoWidth && !v.paused && v.currentTime > 0) { if (!s.fresh && now - s.said < 120) return; s.fresh = false; s.w = v.videoWidth; s.h = v.videoHeight; try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v); } catch (e) {} s.dirty = false; s.live = true; }
    else if (s.ready && s.dirty) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s.img); s.dirty = false; }
  }
  /* where a project is on the film: hold (full screen, camera pushing in) or hand-over to the next */
  function at(x, n) {
    /* the first project is already full screen: the glowing hill of scroll-rise.js opens onto its picture */
    var y = x, i = Math.floor(y / (H + T)), r = y - i * (H + T);
    if (i >= n - 1) return { k: n - 1, list: [{ i: n - 1, role: 'hold', h: Math.min(1, (y - (n - 1) * (H + T)) / H) }] };
    if (r < H) return { k: i, list: [{ i: i, role: 'hold', h: r / H }] };
    var q = (r - H) / T;
    return { k: q < K ? i : i + 1, list: [{ i: i, role: 'out', q: q }, { i: i + 1, role: 'in', q: q }] };
  }
  function place(W, Hh, st) {
    var mob = W < 768, cs = mob ? F.tall : F.size, hero = FO !== '0', cw = W * cs, ch = Hh * cs, off = Hh / 2 + ch / 2 + 60;
    var o = { bow: 0, x: 0, y: 0, w: W + 3, h: Hh + 3, tilt: 0, bulge: 0, zoom: 1, bezel: 0, rad: 0, glitch: 0, blur: 0, dim: 1, barrel: 0 };
    function card(e) { o.w = lerp(cw, W + 3, e); o.h = lerp(ch, Hh + 3, e); o.rad = lerp(mob ? 16 : 20, 0, e); }
    var push = 1.22, alpha = 1, q0 = st.q, incoming = st.role === 'in';
    if (st.role === 'hold') { o.zoom = 1 + (push - 1) * st.h; }
    else if (SW === 'b') {
      /* one unbroken push: this picture keeps coming closer, the next opens in its middle and becomes the screen */
      if (incoming) {
        var g = Math.pow(sm(q0), 1.25), s0 = mob ? .3 : .2; g = s0 + (1 - s0) * g;
        o.w = W * g; o.h = Hh * g; o.rad = (mob ? 18 : 26) * Math.min(1, (1 - g) * 5); o.zoom = 1 + .3 * (1 - g); alpha = sm(q0 / .14);
      } else { o.zoom = push + 1.1 * q0 * q0; o.dim = 1 - .38 * sm(q0 * 1.3); }
    } else if (SW === 'a') {
      /* the next picture slides up over this one, which sinks back a little */
      var ea = sm(q0);
      if (incoming) { o.y = -(1 - ea) * (Hh + 2); o.rad = (mob ? 24 : 36) * Math.min(1, (1 - ea) * 6); o.zoom = 1 + .22 * (1 - ea); }
      else { var k1 = 1 - .1 * ea; o.w = W * k1; o.h = Hh * k1; o.y = ea * Hh * .07; o.rad = (mob ? 24 : 36) * Math.min(1, ea * 6); o.zoom = push; o.dim = 1 - .65 * ea; }
    } else if (SW === 'c') {
      /* the camera steps back a little, pans to the picture hanging next to this one and steps in again */
      var pull = sm(q0 / .32) * sm((1 - q0) / .32), k2 = 1 - (mob ? .12 : .16) * pull, tr = sm((q0 - .1) / .8), gap = (mob ? 14 : 28) * pull, dist = W * k2 + gap;
      o.w = W * k2; o.h = Hh * k2; o.rad = (mob ? 18 : 24) * pull; o.x = incoming ? (1 - tr) * dist : -tr * dist;
      o.zoom = incoming ? 1 + .12 * (1 - tr) : push;
    }
    else if (st.role === 'in') {
      /* with the worlds the same move is told in three parts: this one leaves, the world alone, the next one comes */
      var q = st.q, a = WD ? sm((q - .6) / .2) : sm(q / .55), b = WD ? sm((q - .8) / .2) : sm((q - .55) / .45);
      card(b); o.y = -(1 - a) * off; o.tilt = -(1 - a) * .7; 
      if (!hero) o.dim = .55 + .45 * a;
    } else {
      var q2 = st.q, a2 = WD ? sm(q2 / .2) : sm(q2 / .45), b2 = WD ? sm((q2 - .2) / .2) : sm((q2 - .45) / .55);
      card(1 - a2); o.zoom = push; o.y = b2 * off; o.tilt = b2 * .6; if (!hero) o.dim = 1 - .45 * b2;
    }
    o.zoom = Math.max(1, o.zoom); o.alpha = alpha; o.gone = Math.abs(o.y) >= off - 1;
    return o;
  }
  /* the largest upright rectangle a (tilted) card surely covers, from the middle of the screen: the worlds need not be worked out behind it */
  function inside(o, F) { var e = [-1, 1].map(function (s) { var p = s * o.h / 2, k = F / (F - p * Math.sin(o.tilt)); return [(p * Math.cos(o.tilt) + o.y) * k, k]; }), k = Math.min(e[0][1], e[1][1]); return [o.x - o.w / 2 * k, Math.min(e[0][0], e[1][0]), o.x + o.w / 2 * k, Math.max(e[0][0], e[1][0])]; }
  /* 1 while a film has the stage, 0 while the world is alone */
  function stageOf(q) { return FO === '0' ? 0 : Math.max(1 - sm((q - .25) / .15), sm((q - .6) / .13)); }
  /* the light a film throws on what is around it: the picture averaged to 32 x 18 points, a little of each frame at a time, then spread out from the edges of the card. That is so soft that
     64 x 36 points are plenty (soak, before the screen is painted); only how it fades is worked out for every point of the screen (shine) */
  var glow = null;
  /* what the light needs, one piece a call (some computers take a moment over each): made while the page above is still being looked at, so that nothing halts when the first film starts to shrink;
     all: whatever is still missing, now */
  function lamp(all) {
    if (glow === false || glow && glow.to) return; glow = glow || { i: -1 };
    try {
      var flat = 'attribute vec2 aUv;varying vec2 vUv;void main(){vUv=aUv;gl_Position=vec4(aUv*2.-1.,0.,1.);}', pic = 'precision highp float;varying vec2 vUv;uniform sampler2D uTex;',
        off = 'uniform vec2 uSize,uCard;uniform float uRadius,uW;float off(vec2 p){vec2 q=abs(p)-(uCard*.5-uRadius);return max(0.,length(max(q,0.))+min(max(q.x,q.y),0.)-uRadius)/uW;}';
      do {
        if (!glow.a) glow.a = link(flat, pic + 'uniform vec4 uMap;uniform float uA;void main(){vec3 c=vec3(0.);for(int y=0;y<6;y++)for(int x=0;x<6;x++)c+=texture2D(uTex,uMap.xy+(vUv+(vec2(float(x),float(y))-2.5)/vec2(192.,108.))*uMap.zw).rgb;gl_FragColor=vec4(c/36.,uA);}');
        else if (!glow.s) glow.s = link(flat, pic + off + 'void main(){vec2 p=(vUv-.5)*uSize,u=clamp(p/uCard+.5,.06,.94);vec3 c=vec3(0.);float n=0.,k=.09+off(p)*.35;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 o=vec2(float(x),float(y));float w=exp(-dot(o,o)*.2);c+=texture2D(uTex,u+o*k).rgb*w;n+=w;}gl_FragColor=vec4(c/n,1.);}');
        else if (!glow.b) glow.b = link(VS, pic + off + 'uniform float uK;void main(){vec2 e=abs(vUv-.5)*2.;float d=off((vUv-.5)*uSize),a=(.6*exp(-d*14.)+.4*exp(-d*4.5))*smoothstep(1.,.6,max(e.x,e.y));vec3 c=texture2D(uTex,vUv).rgb*a*uK;' +
          'c*=1.-.5*dot(c,vec3(.3,.59,.11));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/255.;gl_FragColor=vec4(max(c,0.),0.);}');
        else { glow.to = [[32, 18], [64, 36]].map(function (n) { var t = mkTex(), f = gl.createFramebuffer(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n[0], n[1], 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t: t, f: f, w: n[0], h: n[1] }; }); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
      } while (all && !glow.to);
    } catch (e) { console.warn('glow', e); glow = false; }
  }
  function soak(W, st, s, o) {
    function to(p, i, t) { gl.useProgram(p.p); gl.bindFramebuffer(gl.FRAMEBUFFER, glow.to[i].f); gl.viewport(0, 0, glow.to[i].w, glow.to[i].h); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(p.u('uTex'), 0); }
    lamp(1);
    if (glow) {
      var qa = o.w / o.h, ta = s.w / s.h, sx = qa > ta ? 1 : qa / ta, sy = qa > ta ? ta / qa : 1, z = 1 / o.zoom, g = glow.a;
      to(g, 0, tex[st.i]); gl.uniform4f(g.u('uMap'), (1 - sx) * s.pos[0] + (1 - z) / 2 * sx, (1 - sy) * s.pos[1] + (1 - z) / 2 * sy, sx * z, sy * z); gl.uniform1f(g.u('uA'), glow.i === st.i ? .2 : 1); glow.i = st.i;
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.drawElements(gl.TRIANGLES, nIdx, gl.UNSIGNED_SHORT, 0); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      g = glow.s; to(g, 1, glow.to[0].t); around(g, W, o); gl.drawElements(gl.TRIANGLES, nIdx, gl.UNSIGNED_SHORT, 0);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(pr);
  }
  function around(g, W, o) { gl.uniform2f(g.u('uSize'), o.w + W * .9, o.h + W * .9); gl.uniform2f(g.u('uCard'), o.w, o.h); gl.uniform1f(g.u('uRadius'), o.rad); gl.uniform1f(g.u('uW'), W); }
  function shine(W, Hh, o, k) {
    if (!glow) return; var g = glow.b; gl.useProgram(g.p); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, glow.to[1].t); gl.uniform1i(g.u('uTex'), 0);
    around(g, W, o); gl.uniform2f(g.u('uRes'), W, Hh); gl.uniform2f(g.u('uC'), o.x, o.y); gl.uniform1f(g.u('uTilt'), o.tilt); gl.uniform1f(g.u('uF'), Math.max(W, Hh) * 1.4); gl.uniform1f(g.u('uK'), k);
    gl.drawElements(gl.TRIANGLES, nIdx, gl.UNSIGNED_SHORT, 0); gl.useProgram(pr); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  function draw(W, Hh, now, st, s, o) {
    var mob = W < 768, alpha = o.alpha;
    gl.uniform2f(U.uRes, W, Hh); gl.uniform2f(U.uC, o.x, o.y); gl.uniform2f(U.uSize, o.w, o.h);
    gl.uniform1f(U.uBow, o.bow); gl.uniform1f(U.uTilt, o.tilt); gl.uniform1f(U.uBulge, o.bulge); gl.uniform1f(U.uF, Math.max(W, Hh) * 1.4);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[st.i]); gl.uniform1i(U.uTex, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, markTex || tex[st.i]); gl.uniform1i(U.uMark, 1);
    gl.uniform2f(U.uTexSize, s.w, s.h); gl.uniform2f(U.uPos, s.pos[0], s.pos[1]); gl.uniform1f(U.uCrop, s.crop); gl.uniform2f(U.uCropC, s.cropC[0], s.cropC[1]);
    gl.uniform1f(U.uZoom, o.zoom); gl.uniform1f(U.uBarrel, o.barrel); gl.uniform1f(U.uCA, 0);
    gl.uniform1f(U.uGlitch, o.glitch); gl.uniform1f(U.uTime, (now - t0) / 1000); gl.uniform1f(U.uBezel, o.bezel); gl.uniform1f(U.uRadius, o.rad);
    gl.uniform1f(U.uBlur, o.blur); gl.uniform1f(U.uAlpha, alpha); gl.uniform1f(U.uDim, o.dim); gl.uniform1f(U.uLine, FO !== '0' && o.rad > .5 ? .16 : 0); gl.uniform1f(U.uGrow, 1.5);
    var mk = !s.cube && !!markTex && !!s.it.querySelector('.ph-oeru-mark'), mw = mob ? .58 : Math.min(.3, 380 / W), mh = mw * W / Hh;
    gl.uniform1f(U.uMarkOn, mk ? 1 : 0); gl.uniform1f(U.uMarkTurn, Math.cos(Math.sin((now - t0) / 1000 * Math.PI / 5) * 24 * Math.PI / 180));
    gl.uniform4f(U.uMarkR, mob ? .5 - mw / 2 : .5, 1 - (mob ? .12 : .09) - mh, mw, mh);
    gl.drawElements(gl.TRIANGLES, nIdx, gl.UNSIGNED_SHORT, 0);
  }
  /* the words type themselves in, the way a terminal prints */
  var GL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*/<>+=';
  function scramble(el) {
    if (!el) return; var full = el.getAttribute('data-full'); if (full == null) { full = el.textContent; el.setAttribute('data-full', full); }
    var s = performance.now(), D = 480;
    (function f(n) {
      var k = Math.min(1, (n - s) / D), shown = Math.floor(full.length * k), out = '';
      for (var i = 0; i < full.length; i++) out += i < shown || full[i] === ' ' ? full[i] : GL[(Math.random() * GL.length) | 0];
      el.textContent = out; if (k < 1) requestAnimationFrame(f);
    })(s);
  }
  /* a scroll that stops in the middle of a hand-over finishes it, in the direction it was going */
  var still = 0, dir = 1, held = false, glide = null, lastTop = null, fx = null;
  function letGo() { glide = null; still = performance.now(); }
  addEventListener('wheel', letGo, { passive: true }); addEventListener('keydown', letGo);
  addEventListener('pointerdown', function () { held = true; letGo(); }); addEventListener('pointerup', function () { held = false; letGo(); });
  addEventListener('touchstart', function () { held = true; letGo(); }, { passive: true });
  ['touchend', 'touchcancel', 'pointercancel', 'blur'].forEach(function (e) { addEventListener(e, function (v) { held = !!(v.touches && v.touches.length); letGo(); }); });
  function settle(now, x, n, top, span, total) {
    var y = scrollY;
    if (glide) {
      var g = Math.min(1, (now - glide.t) / glide.ms), e = g < .5 ? 2 * g * g : 1 - Math.pow(-2 * g + 2, 2) / 2;
      scrollTo({ top: glide.a + (glide.b - glide.a) * e, behavior: 'instant' }); lastTop = scrollY; if (g >= 1) { glide = null; still = now; } return;
    }
    if (lastTop === null || Math.abs(y - lastTop) > .5) { if (lastTop !== null) dir = y > lastTop ? 1 : -1; lastTop = y; still = now; return; }
    if (held || now - still < 160 || x <= 0 || x >= total) return;
    var i = Math.floor(x / (H + T)), q = (x - i * (H + T) - H) / T; if (i >= n - 1 || q <= .001 || q >= .999) return;
    var fwd = dir > 0 ? q > .2 : q > .8, to = (fwd ? (i + 1) * (H + T) : i * (H + T) + H) / total * span + top, far = Math.abs(to - y);
    if (far > 1) glide = { a: y, b: fwd ? Math.ceil(to) : Math.floor(to), t: now, ms: Math.max(260, Math.min(700, far * 1.8)) };
  }
  /* how many points of the canvas make one of the page: never more than the worlds are worked out with (every point of a Retina laptop screen, 2880 x 1800), which is also more than the films have */
  function dense(W, Hh) { return Math.min(devicePixelRatio || 1, worlds && worlds.code ? 2 : 1.5, Math.max(1, Math.sqrt(5.3e6 / (W * Hh)))); }
  var wasOn = false;
  function frame(now) {
    requestAnimationFrame(frame);
    var stage = document.querySelector('.ph-stage'), track = document.querySelector('[data-ph-track]');
    if (!on() || !stage || !track) { if (wasOn) { d.classList.remove('crt-on'); window.__crtK = undefined; lightOff(); } wasOn = false; return; }
    if (!cv || !stage.contains(cv)) { if (WD && !window.__worldsReady()) return; if (!setup(stage)) return; srcs = []; tex = []; markTex = null; ok = true; }
    if (!ok) return;
    if (!wasOn) d.classList.add('crt-on'); wasOn = true;
    var y = scrollY, dt = Math.max(8, now - (frame.t || now - 16)); frame.t = now; vel = lerp(vel, (y - lastY) / dt * 16, .2); lastY = y;
    var its = [].slice.call(document.querySelectorAll('.ph-it')), n = its.length; if (!n) return;
    var rr = track.getBoundingClientRect(), span = track.offsetHeight - innerHeight, f = span > 0 ? Math.min(1, Math.max(0, -rr.top / span)) : 0;
    var total = n * H + (n - 1) * T, x = f * total;
    if (SW !== '0' || WD) {
      if (SW !== '0') settle(now, x, n, rr.top + scrollY, span, total);
      /* wheel steps are smoothed out; a jump (End key, a link, coming back) lands at once */
      fx = fx === null || Math.abs(x - fx) > 1.2 ? x : Math.abs(x - fx) < .0005 ? x : lerp(fx, x, 1 - Math.exp(-Math.min(100, dt) / 80)); x = fx;
    }
    var A = at(x, n);
    window.__crtK = window.__crtK0 = A.k;
    var sr = stage.getBoundingClientRect(), W = sr.width, Hh = sr.height, dpr = dense(W, Hh);
    if (sr.bottom < 0 || sr.top > innerHeight) {
      lightOff();
      /* the code worlds take a moment to build: done in small bites while the page above is still being looked at */
      if (worlds && worlds.code && sr.top > 0 && document.readyState === 'complete') { worlds.want(0); if (now > 6000) worlds.want(1); worlds.rest(); }
      if (F.glow && worlds && sr.top > 0 && document.readyState === 'complete') lamp();
      return;
    }
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(Hh * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(Hh * dpr); }
    gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(.027, .027, .027, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    var vis = {};
    A.list.forEach(function (st) { vis[st.i] = st; });
    its.forEach(function (it, i) {
      source(i, it);
      var cube = srcs[i].cube, near = !!vis[i], hold = A.list.length === 1 && A.list[0];
      /* the next film is running before its card comes up */
      if (hold && i === hold.i + 1 && hold.h > .35) near = true; it.classList.toggle('is-near', near); it.classList.toggle('is-cube', srcs[i].white);
      var sv = it.querySelector('section-video'); if (near && sv && !cube) { sv.offstage = false; if (sv.play) sv.play(); }
      /* the words show while the project fills the screen */
      var bd = it.querySelector('.ph-body'), st = vis[i], op = 0;
      if (st && SW !== '0') op = st.role === 'hold' ? 1 : st.role === 'in' ? sm((st.q - .36) / .2) : 1 - sm((st.q - .08) / .26);
      else if (st && WD) op = st.role === 'hold' ? 1 : st.role === 'in' ? sm((st.q - .93) / .07) : 1 - sm(st.q / .055);
      else if (st) op = st.role === 'hold' ? 1 : st.role === 'in' ? sm((st.q - .82) / .18) : 1 - sm(st.q / .14);
      var css = 'opacity: ' + op.toFixed(3) + '; visibility: ' + (op > .02 ? 'visible' : 'hidden') + (op < .5 ? '; pointer-events: none;' : ';');   /* unseen words must not take a click */
      if (bd && bd.__css !== css) { bd.__css = css; bd.style.cssText = css; }
      if (op > .5 && shown !== i) { shown = i; scramble(it.querySelector('.ph-t')); scramble(it.querySelector('.ph-s')); }
    });
    if (!A.list.some(function (s) { return s.i === shown; }) ) shown = -1;
    var put = A.list.map(function (st) { return place(W, Hh, st); });
    /* how much light a film throws around it; none when it fills the screen */
    function lit(st, o) { var k = F.glow && worlds && st.role !== 'hold' && o.w < W ? stageOf(st.q) : 0; return k > .01 ? k * F.glow : 0; }
    /* everything the screen needs is made ready first (the films, their light, the worlds) and the screen is painted once, at the end: leaving it half way and coming back costs a large screen as much as a world */
    film(); A.list.forEach(function (st, i) { if (put[i].gone) return; upload(st.i, W, Hh, now); if (lit(st, put[i])) soak(W, st, srcs[st.i], put[i]); });
    if (worlds) {
      /* fetched early: the next world while its project is on, the first when the section is close */
      worlds.want(A.k); if (A.k + 1 < n) worlds.want(A.k + 1);
      if (A.list.length === 2) {
        var q = A.list[0].q;
        worlds.draw({ a: A.list[0].i, b: A.list[1].i, mix: Math.max(0, Math.min(1, (q - .385) / .23)), qa: Math.min(1, q / .6), qb: Math.max(0, 1 - (q - .4) / .6) * .8, live: q > .04 && q < .96, calm: { on: stageOf(q), blur: (F.blur || 0) * (W < 768 ? .6 : Math.max(.55, Math.min(1.4, W / 1440))), light: F.light, grey: F.grey, edge: F.edge }, now: now, W: W, H: Hh, dpr: dpr, rect: sr,
          cards: put.map(function (o) { return [o.x, o.y, o.w, o.h, o.gone ? 0 : Math.max(0, Math.min(1, (1 - o.w / W) * 4)), o.gone ? null : inside(o, Math.max(W, Hh) * 1.4)]; }) });
      } else worlds.rest();
      if (worlds.code && (!window.__worldsCode || worlds.stuck() && window.__worldsSlow())) { cv.remove(); return; }   /* the next frame sets the painted worlds up */
      film(); gl.viewport(0, 0, cv.width, cv.height);
    }
    /* on the white oeru picture the marks of the page turn dark (its world is white too, unless the lights are off) */
    var light = A.list.some(function (st, i) { return st.i === 2 && (st.role === 'hold' || put[i].w > W * .9 || worlds && FO !== '0' && F.light > .1 && (st.role === 'in' ? st.q > .55 : st.q < .45)); });
    light = !!(light && srcs[2] && srcs[2].white); stage.classList.toggle('is-light', light); d.classList.toggle('ph-light', light && sr.top < 60 && sr.bottom > 60);
    A.list.forEach(function (st, i) { if (put[i].gone) return; var k = lit(st, put[i]); if (k) shine(W, Hh, put[i], k); draw(W, Hh, now, st, srcs[st.i], put[i]); });
  }
  requestAnimationFrame(frame);
})();
