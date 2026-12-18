/* Scroll gradient reveal between "Projects" and the first project hero (Land of Hope).
   Vanilla port of "Scroll Gradient Reveal" by Cycloto (https://cycloto.com), reshaped: a whole arch of light
   stands on the hero, its top just under "Projects" (where a hard line used to be) and both feet inside the
   picture, so it is never cut at the sides. Inside the arch the picture is clear; outside, a light veil
   (about 20%) that turns into page black at the very top. Scrolling grows the arch taller (feet stay in
   the picture), then it fades away. Adds no scroll length: it runs while the hero arrives and in the first part of its pinned scroll.
   WebGL with film grain; without WebGL nothing covers the hero.
   Looks: ?sr=a gold edge (default), ?sr=b silver edge, ?sr=c the four project colours, ?sr=0 off.
   Only with the scroll-driven project heroes (?pc=c, the default). The page runtime may re-render the
   section, so the canvas is put back when it goes missing. */
(function () {
  var MAX = 8, BLACK = '#0a0a0a';
  var LOOKS = {
    a: ['#2a1a0c', '#8a5520', '#e0a14e', '#f6d79a', '#c98a3c'],
    b: ['#1c1c1a', '#59584f', '#b3b2ab', '#f4f2ec', '#9a9890'],
    c: ['#3b2a12', '#d79a3c', '#8d5cf6', '#2f6bff', '#22c7a9']
  };
  var q = /[?&]sr=([abc0])/.exec(location.search);
  var key = q ? q[1] : 'a';
  var d = document.documentElement;
  d.setAttribute('data-sr', key);
  if (key === '0') return;
  var list = [BLACK].concat(LOOKS[key]);

  var clamp01 = function (v) { return Math.min(1, Math.max(0, v)); };
  function toRGB(hex) { var n = parseInt(hex.slice(1, 7), 16); return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; }

  var VERT = 'attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }';
  var FRAG = [
    'precision highp float;',
    'uniform vec2 uRes; uniform float uP; uniform vec3 uCol[' + MAX + ']; uniform float uCount;',
    'uniform float uGrain; uniform float uVeil; uniform float uTop;',
    'float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }',
    'vec3 ramp(float t){ float seg = t * (uCount - 1.0); vec3 c = uCol[0];',
    '  for (int i = 1; i < ' + MAX + '; i++) { if (float(i) < uCount) { c = mix(c, uCol[i], clamp(seg - float(i - 1), 0.0, 1.0)); } }',
    '  return c; }',
    'void main(){',
    '  vec2 uv = gl_FragCoord.xy / uRes; float p = clamp(uP, 0.0, 1.0);',
    '  float rise = p * p * (3.0 - 2.0 * p); rise = pow(rise, 1.35);',
    // a whole arch of light: its top sits just under "Projects", both feet stand inside the picture at the
    // bottom, so it is never cut at the sides; while you scroll it grows taller (its feet stay in the picture)
    // and at the end the whole thing fades away
    '  float aspect = uRes.x / uRes.y;',
    '  vec2 q = vec2((uv.x - 0.5) * aspect, uv.y + 0.1);',
    '  vec2 r = vec2(0.43 * aspect * mix(1.0, 1.1, rise), 0.98 * mix(1.0, 2.0, rise));',
    '  float d = length(q / r);',
    '  float t = clamp((1.0 - d) / 0.3, 0.0, 1.0); t = t * t * (3.0 - 2.0 * t);',
    '  float glow = sin(3.14159 * clamp(t / 0.8, 0.0, 1.0));',
    // outside the curve: a light veil (about 20%) over the picture, turning into page black at the very top,
    // so the edge under "Projects" has no line; the curve glows; inside it the picture is clear
    '  float veil = mix(uVeil, 1.0, smoothstep(0.72, 1.0, uv.y) * uTop);',
    '  float alpha = (veil + (0.78 - veil) * glow) * (1.0 - smoothstep(0.55, 0.9, t));',
    '  vec3 col = ramp(min(t / 0.85, 1.0));',
    '  col += (hash(gl_FragCoord.xy + fract(uP * 97.0)) - 0.5) * (uGrain / 255.0);',
    '  alpha *= 1.0 - smoothstep(0.6, 1.0, p);',
    '  vec4 o = vec4(col * alpha, alpha);',
    // a thin feather on the very top edge while it is on screen
    '  float topF = smoothstep(0.96, 1.0, uv.y) * uTop;',
    '  o = vec4(o.rgb * (1.0 - topF) + uCol[0] * topF, o.a * (1.0 - topF) + topF);',
    '  gl_FragColor = o;',
    '}'
  ].join('\n');

  function compile(gl, type, src) {
    var sh = gl.createShader(type); if (!sh) return null;
    gl.shaderSource(sh, src); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { gl.deleteShader(sh); return null; }
    return sh;
  }
  function initGL(canvas) {
    var gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true });
    if (!gl) return null;
    var vs = compile(gl, gl.VERTEX_SHADER, VERT), fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return null;
    var prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var u = {};
    ['uRes', 'uP', 'uCol', 'uCount', 'uGrain', 'uVeil', 'uTop'].forEach(function (n) { u[n] = gl.getUniformLocation(prog, n); });
    return { gl: gl, u: u };
  }

  var colors = new Float32Array(MAX * 3);
  list.forEach(function (c, i) { colors.set(toRGB(c), i * 3); });
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  var S = null, shown = 0, target = 0, raf = 0;

  function on() { return d.getAttribute('data-pc') === 'c' && d.getAttribute('data-view') === 'home'; }
  function ok() {
    if (!on()) return null;
    if (S && S.canvas.isConnected) return S;
    var track = document.querySelector('#wheel [data-ph-track]'), stage = track && track.querySelector('.ph-stage');
    if (!stage) return null;
    var canvas = document.createElement('canvas');
    canvas.className = 'sr-cv'; canvas.setAttribute('aria-hidden', 'true');
    stage.appendChild(canvas);
    S = { track: track, canvas: canvas, gl: initGL(canvas) };
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (S) S.gl = null; canvas.style.display = 'none'; });
    if (!S.gl) canvas.style.display = 'none';
    return S;
  }

  function draw() {
    var s = S; if (!s.gl) return;
    // fully open: hide the canvas so the hero is untouched
    s.canvas.style.visibility = shown >= 0.999 ? 'hidden' : 'visible';
    if (shown >= 0.999) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var w = Math.max(1, Math.round(s.canvas.clientWidth * dpr)), h = Math.max(1, Math.round(s.canvas.clientHeight * dpr));
    if (s.canvas.width !== w || s.canvas.height !== h) { s.canvas.width = w; s.canvas.height = h; }
    var c = s.gl.gl, u = s.gl.u;
    c.viewport(0, 0, w, h);
    c.uniform2f(u.uRes, w, h); c.uniform1f(u.uP, shown);
    c.uniform3fv(u.uCol, colors); c.uniform1f(u.uCount, list.length);
    c.uniform1f(u.uGrain, 4); c.uniform1f(u.uVeil, 0.2);
    // the top edge only needs hiding while it is on screen under "Projects"; once pinned, let it go
    var edge = clamp01(s.track.getBoundingClientRect().top / (0.1 * innerHeight));
    c.uniform1f(u.uTop, edge);
    c.clearColor(0, 0, 0, 0); c.clear(c.COLOR_BUFFER_BIT);
    c.drawArrays(c.TRIANGLES, 0, 3);
  }
  // 0 while the hero's top is still below 85% of the screen; 1 once it has been pinned for 20% of a screen
  function read() {
    var top = S.track.getBoundingClientRect().top, vh = innerHeight;
    target = clamp01((0.85 * vh - top) / (1.05 * vh));
  }
  function tick() {
    raf = 0;
    if (!ok()) return;
    read();
    var k = reduced.matches ? 1 : 0.8, diff = target - shown;
    shown = Math.abs(diff) < 0.0005 ? target : shown + diff * k;
    draw();
    if (shown !== target) raf = requestAnimationFrame(tick);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  var tries = 0;
  function start() {
    if (!ok()) { if (on() && ++tries < 25) setTimeout(start, 400); return; }
    read(); shown = target; draw();
    addEventListener('scroll', kick, { passive: true });
    addEventListener('resize', kick);
    // testing hook: window.__srAt(p) draws progress p (0–1) right away and stops following the scroll
    window.__srAt = function (p) { if (!ok()) return; removeEventListener('scroll', kick); target = shown = p; draw(); };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
