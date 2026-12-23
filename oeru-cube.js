/* The oeru picture on the home page (Chun Hee 2026-12-23: "change this to the oeru.com visual, but not the buttons"):
   the shut glass-blue cube of oeru.com in its ring of falling bars, on white, drawn live so it is sharp at every size.
   Same numbers as the opening of oeru.com: cube 4.4 wide, 21 bars on a circle of pi cubes, camera 18.8 degrees below, lens 35.
   window.__oeruCube(w, h, seconds, mx, my, kick) draws one frame and gives back its canvas (null without WebGL). */
(function () {
  if (window.__oeruCube) return;
  var cv = null, gl, pC, pB, cube, bar, mat, dead = false, spin = -.6, vel = .2, last = 0, bars = [];
  var BOX = 4.4, R = .05 * BOX, HF = BOX / 2 + .015, RAD = Math.PI * BOX, FOV = 35 * Math.PI / 180;
  function lamps() {
    var n = 1024, k = n / 512, c = document.createElement('canvas'); c.width = c.height = n; var x = c.getContext('2d'); x.scale(k, k);
    var g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#0B2746'); g.addColorStop(.45, '#071C35'); g.addColorStop(.78, '#0C2E52'); g.addColorStop(1, '#3B8BD6');
    x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    [[52, 30, -.2, 30, 360], [138, 12, -.11, 60, 300], [212, 44, -.03, 10, 330], [296, 10, .05, 80, 290], [366, 34, .12, 24, 350], [448, 14, .2, 50, 310]].forEach(function (l) {
      x.save(); x.translate(l[0], 175); x.rotate(l[2]);
      x.shadowColor = 'rgba(96,176,255,.95)'; x.shadowBlur = 30 * k; x.fillStyle = '#CFE6FF'; x.fillRect(-l[1] / 2, l[3] - 175, l[1], l[4] - l[3]);
      x.shadowBlur = 8 * k; x.fillStyle = '#FFFFFF'; x.fillRect(-l[1] / 2 + 1, l[3] - 175, l[1] - 2, l[4] - l[3]); x.restore();
    });
    return c;
  }
  var CV = 'attribute vec3 aP,aN;uniform mat4 uV,uP;uniform float uTurn,uLift;varying vec3 vN,vE,vO;void main(){float c=cos(uTurn),s=sin(uTurn);mat3 r=mat3(c,0.,-s,0.,1.,0.,s,0.,c);' +
    'vec4 e=uV*vec4(r*aP+vec3(0.,uLift,0.),1.);vE=-e.xyz;vN=mat3(uV)*(r*aN);vO=aN;gl_Position=uP*e;}';
  var CF = 'precision highp float;varying vec3 vN,vE,vO;uniform sampler2D uT;void main(){vec3 v=normalize(vE),n=normalize(vN);vec3 x=normalize(vec3(v.z,0.,-v.x)),y=cross(v,x);' +
    'vec3 c=texture2D(uT,vec2(dot(x,n),dot(y,n))*.495+.5).rgb;' +
    /* the edges under the cube carry a hair of white light, as on oeru.com */
    'vec3 o=normalize(vO);float d=max(-o.y,0.),t=2.*d*d-1.,f=1.-t*t;c=mix(c,vec3(.62,.82,1.),pow(f,2.5)*.45);c=mix(c,vec3(.96,.985,1.),pow(f,12.)*.95);gl_FragColor=vec4(c,1.);}';
  var BV = 'attribute vec3 aP;uniform mat4 uV,uP;uniform vec3 uAt;uniform float uLen;varying float vY;void main(){vec3 p=aP;float h=uLen*.5;vY=(p.y+(p.y>0.?h:-h))/(uLen+.176)+.5;p.y+=p.y>0.?h:-h;gl_Position=uP*uV*vec4(p+uAt,1.);}';
  var BF = 'precision highp float;varying float vY;void main(){float y=1.-clamp(vY,0.,1.);vec3 a=vec3(.953,.976,1.),b=vec3(.663,.824,.98),c=vec3(.373,.675,.953);gl_FragColor=vec4(y<.45?mix(a,b,y/.45):mix(b,c,(y-.45)/.55),1.);}';
  function prog(v, f) {
    var p = gl.createProgram();
    [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (s) { var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); });
    gl.linkProgram(p); return p;
  }
  function mesh(v, ix) {
    var a = gl.createBuffer(), b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, a); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, b); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); return { a: a, b: b, n: ix.length };
  }
  function roundBox() {
    /* six faces of a grid that is dense only over the round edges; each point is pushed out from the inner box */
    var S = 9, g = [], v = [], ix = [], q = HF - R, i, j;
    for (i = 0; i <= S; i++) g.push(-q - R * Math.tan((1 - i / S) * Math.PI / 4)); for (i = 0; i <= S; i++) g.push(q + R * Math.tan(i / S * Math.PI / 4));
    var N = g.length;
    for (var f = 0; f < 6; f++) {
      var ax = f >> 1, sg = f & 1 ? -1 : 1, u = (ax + 1) % 3, w = (ax + 2) % 3, b0 = v.length / 6;
      for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
        var p = [0, 0, 0]; p[ax] = sg * HF; p[u] = g[i]; p[w] = g[j];
        var inn = p.map(function (c) { return Math.max(-q, Math.min(q, c)); }), n = p.map(function (c, k) { return c - inn[k]; }), l = Math.hypot(n[0], n[1], n[2]); n = n.map(function (c) { return c / l; });
        v.push(inn[0] + n[0] * R, inn[1] + n[1] * R, inn[2] + n[2] * R, n[0], n[1], n[2]);
      }
      for (j = 0; j < N - 1; j++) for (i = 0; i < N - 1; i++) { var a = b0 + j * N + i; ix.push(a, a + 1, a + N, a + 1, a + N + 1, a + N); }
    }
    return mesh(v, ix);
  }
  function capsule() {
    var r = .02 * BOX, A = 20, B = 12, v = [], ix = [];
    for (var j = 0; j <= B; j++) { var k = j < B / 2 + .5 ? j : j, th = -Math.PI / 2 + Math.PI * k / B, y = Math.sin(th) * r; if (j === B / 2) y = -1e-5; for (var i = 0; i <= A; i++) { var a = i / A * Math.PI * 2; v.push(Math.cos(a) * Math.cos(th) * r, y, Math.sin(a) * Math.cos(th) * r); } if (j === B / 2) for (i = 0; i <= A; i++) { a = i / A * Math.PI * 2; v.push(Math.cos(a) * r, 1e-5, Math.sin(a) * r); } }
    var rows = B + 2; for (j = 0; j < rows - 1; j++) for (i = 0; i < A; i++) { var o = j * (A + 1) + i; ix.push(o, o + 1, o + A + 1, o + 1, o + A + 2, o + A + 1); }
    return mesh(v, ix);
  }
  function setup() {
    cv = document.createElement('canvas'); gl = cv.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) return false;
    cv.addEventListener('webglcontextlost', function () { dead = true; });
    pC = prog(CV, CF); pB = prog(BV, BF); cube = roundBox(); bar = capsule();
    mat = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, mat); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, lamps());
    gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    var sd = 7; function rnd() { return (sd = (sd * 16807) % 2147483647) / 2147483647; }
    for (var i = 0; i < 21; i++) { var len = (.5 + rnd()) * BOX; bars.push({ x: -Math.sin(i * .3) * RAD, z: -Math.cos(i * .3) * RAD, len: len, y: (rnd() - rnd()) * .5 * BOX }); }
    gl.enable(gl.DEPTH_TEST); return true;
  }
  function look(e, W, H) {
    var l = Math.hypot(e[0], e[1], e[2]), z = [e[0] / l, e[1] / l, e[2] / l], xl = Math.hypot(z[2], z[0]), x = [z[2] / xl, 0, -z[0] / xl], y = [z[1] * x[2] - z[2] * x[1], z[2] * x[0] - z[0] * x[2], z[0] * x[1] - z[1] * x[0]];
    function d(a) { return -(a[0] * e[0] + a[1] * e[1] + a[2] * e[2]); }
    var f = 1 / Math.tan(FOV / 2), n = .1, r = 200;
    return { v: [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, d(x), d(y), d(z), 1], p: [f * H / W, 0, 0, 0, 0, f, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0] };
  }
  window.__oeruCube = function (w, h, t, mx, my, kick) {
    if (dead) return null; if (!cv) { try { if (!setup()) { dead = true; return null; } } catch (e) { console.warn('cube', e); dead = true; return null; } }
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    var dt = Math.max(0, Math.min(.1, t - last)); last = t; mx = mx || 0; my = my || 0;
    /* it turns by itself, and a pointer that moves quickly makes it spin up, as the button does on oeru.com */
    vel += ((.2 + Math.min(1.6, kick || 0)) - vel) * (1 - Math.exp(-dt * 2)); spin += vel * dt;
    var tn = Math.tan(FOV / 2), dist = Math.max(13.4 / (2 * tn), 9.7 / (2 * tn * w / h)), D = Math.PI / 180;
    var az = spin + (mx * 7 + Math.sin(t * .31) * .22) * D, el = (-18.8 - my * 5 + Math.sin(t * .23 + 1) * .12) * D;
    var c = look([dist * Math.sin(az) * Math.cos(el), dist * Math.sin(el), dist * Math.cos(az) * Math.cos(el)], w, h);
    gl.viewport(0, 0, w, h); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    function U(p, n) { return p[n] || (p[n] = gl.getUniformLocation(p, n)); }
    gl.useProgram(pC); gl.uniformMatrix4fv(U(pC, 'uV'), false, c.v); gl.uniformMatrix4fv(U(pC, 'uP'), false, c.p); gl.uniform1f(U(pC, 'uTurn'), Math.sin(t * .37) * .05); gl.uniform1f(U(pC, 'uLift'), Math.sin(t * .8) * .07); gl.uniform1i(U(pC, 'uT'), 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, cube.a); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, cube.b);
    gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); var ap = gl.getAttribLocation(pC, 'aP'), an = gl.getAttribLocation(pC, 'aN');
    gl.vertexAttribPointer(ap, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(an, 3, gl.FLOAT, false, 24, 12); gl.drawElements(gl.TRIANGLES, cube.n, gl.UNSIGNED_SHORT, 0);
    gl.useProgram(pB); gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(0); var bp = gl.getAttribLocation(pB, 'aP'); gl.enableVertexAttribArray(bp);
    gl.bindBuffer(gl.ARRAY_BUFFER, bar.a); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bar.b); gl.vertexAttribPointer(bp, 3, gl.FLOAT, false, 12, 0);
    gl.uniformMatrix4fv(U(pB, 'uV'), false, c.v); gl.uniformMatrix4fv(U(pB, 'uP'), false, c.p);
    for (var i = 0; i < bars.length; i++) { var b = bars[i]; gl.uniform3f(U(pB, 'uAt'), b.x, b.y + Math.sin(t * .6 + i * 1.9) * .14, b.z); gl.uniform1f(U(pB, 'uLen'), b.len); gl.drawElements(gl.TRIANGLES, bar.n, gl.UNSIGNED_SHORT, 0); }
    return cv;
  };
})();
