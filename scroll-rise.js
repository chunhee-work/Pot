/* Scroll gradient reveal between the home hero and the Projects heroes (#rise).
   Vanilla port of "Scroll Gradient Reveal" by Cycloto (https://cycloto.com): the screen stays pinned
   while a soft hill of colour rises from the bottom; its edge is a blurred band of the gradient, its inside
   the "after" colour. WebGL with film grain; without WebGL it falls back to a plain fade.
   Looks: ?sr=a gold glow + "Selected work" (default), ?sr=b silver glow, no words,
          ?sr=c the four project colours + "Four projects", ?sr=0 off (old page).
   The page runtime may re-render sections, so the stage is looked up again when it goes missing. */
(function () {
  var MAX = 8;
  var LOOKS = {
    a: { colors: ['#0a0a0a', '#2a1a0c', '#8a5520', '#e0a14e', '#f6d79a', '#b8742c', '#3a2410', '#0a0a0a'],
         height: 0.6, width: 0.3, soft: 0.85, before: ['', ''], after: ['Selected work', '2025 — 2026'] },
    b: { colors: ['#0a0a0a', '#1c1c1a', '#59584f', '#b3b2ab', '#f4f2ec', '#86857e', '#262624', '#0a0a0a'],
         height: 0.6, width: 0.25, soft: 0.5, before: ['', ''], after: ['', ''] },
    c: { colors: ['#0a0a0a', '#3b2a12', '#d79a3c', '#8d5cf6', '#2f6bff', '#22c7a9', '#0d2a2a', '#0a0a0a'],
         height: 0.6, width: 0.3, soft: 0.62, before: ['Four projects', 'one at a time'], after: ['', ''] }
  };
  var q = /[?&]sr=([abc0])/.exec(location.search);
  var key = q ? q[1] : 'a';
  var d = document.documentElement;
  d.setAttribute('data-sr', key);
  if (key === '0') return;
  var look = LOOKS[key];

  var clamp01 = function (v) { return Math.min(1, Math.max(0, v)); };
  function smooth(a, b, v) { var t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); }
  // The gradient uses the first 85% of the scroll; the last 15% holds still so the words can be read.
  var revealOf = function (raw) { return clamp01(raw / 0.85); };

  function toRGB(hex) {
    var n = parseInt(hex.slice(1, 7), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }

  var VERT = 'attribute vec2 aPos; void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }';
  var FRAG = [
    'precision highp float;',
    'uniform vec2 uRes; uniform float uP; uniform vec3 uCol[' + MAX + ']; uniform float uCount;',
    'uniform float uAmp; uniform float uWidth; uniform float uCenter; uniform float uBand; uniform float uGrain;',
    'float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }',
    'vec3 ramp(float t){ float seg = t * (uCount - 1.0); vec3 c = uCol[0];',
    '  for (int i = 1; i < ' + MAX + '; i++) { if (float(i) < uCount) { c = mix(c, uCol[i], clamp(seg - float(i - 1), 0.0, 1.0)); } }',
    '  return c; }',
    'void main(){',
    '  vec2 uv = gl_FragCoord.xy / uRes; float p = clamp(uP, 0.0, 1.0);',
    '  float g = clamp(p / 0.5, 0.0, 1.0); float grow = 1.0 - (1.0 - g) * (1.0 - g);',
    '  float rise = p * p * (3.0 - 2.0 * p); rise = pow(rise, 1.35);',
    '  float aspect = uRes.x / uRes.y; float w = uWidth * clamp(1.6 / aspect, 1.0, 1.9);',
    '  float a = (uv.x - uCenter) / max(w, 0.01); float bell = exp(-a * a);',
    '  float edge = rise * (1.0 + uBand + 0.02) + uAmp * grow * bell;',
    '  float t = clamp((edge - uv.y) / max(uBand, 0.001), 0.0, 1.0); t = t * t * (3.0 - 2.0 * t);',
    '  vec3 col = ramp(t);',
    '  col += (hash(gl_FragCoord.xy + fract(uP * 97.0)) - 0.5) * (uGrain / 255.0);',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  function compile(gl, type, src) {
    var sh = gl.createShader(type); if (!sh) return null;
    gl.shaderSource(sh, src); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { gl.deleteShader(sh); return null; }
    return sh;
  }
  function initGL(canvas) {
    var gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false });
    if (!gl) return null;
    var vs = compile(gl, gl.VERTEX_SHADER, VERT), fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return null;
    var prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var u = {};
    ['uRes', 'uP', 'uCol', 'uCount', 'uAmp', 'uWidth', 'uCenter', 'uBand', 'uGrain'].forEach(function (n) { u[n] = gl.getUniformLocation(prog, n); });
    return { gl: gl, u: u };
  }

  var colors = new Float32Array(MAX * 3);
  look.colors.slice(0, MAX).forEach(function (c, i) { colors.set(toRGB(c), i * 3); });
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');

  var S = null; // { track, stage, canvas, fade, before, after, gl }
  var shown = 0, target = 0, raf = 0;

  function fill(el, lines) {
    if (!el) return;
    var ps = el.querySelectorAll('p');
    ps[0].textContent = lines[0]; ps[1].textContent = lines[1];
    el.hidden = !(lines[0] || lines[1]);
  }
  function setup() {
    var track = document.querySelector('#rise .sr-track');
    if (!track) return null;
    var s = {
      track: track, stage: track.querySelector('.sr-stage'), canvas: track.querySelector('.sr-cv'),
      fade: track.querySelector('.sr-fade'), before: track.querySelector('.sr-before'), after: track.querySelector('.sr-after')
    };
    fill(s.before, look.before); fill(s.after, look.after);
    s.fade.style.background = look.colors[4];
    s.gl = initGL(s.canvas);
    track.classList.toggle('no-gl', !s.gl);
    s.canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); s.gl = null; track.classList.add('no-gl'); });
    return s;
  }
  function ok() {
    if (!S || !S.track.isConnected) { S = setup(); }
    return S;
  }

  function draw() {
    var s = S, reveal = revealOf(shown);
    if (!s.gl) { s.fade.style.opacity = String(0.5 * Math.sin(reveal * Math.PI)); return; }
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var w = Math.max(1, Math.round(s.canvas.clientWidth * dpr)), h = Math.max(1, Math.round(s.canvas.clientHeight * dpr));
    if (s.canvas.width !== w || s.canvas.height !== h) { s.canvas.width = w; s.canvas.height = h; }
    var c = s.gl.gl, u = s.gl.u;
    c.viewport(0, 0, w, h);
    c.uniform2f(u.uRes, w, h); c.uniform1f(u.uP, reveal);
    c.uniform3fv(u.uCol, colors); c.uniform1f(u.uCount, look.colors.length);
    c.uniform1f(u.uAmp, look.height); c.uniform1f(u.uWidth, look.width); c.uniform1f(u.uCenter, 0.5);
    c.uniform1f(u.uBand, look.soft); c.uniform1f(u.uGrain, 4);
    c.drawArrays(c.TRIANGLES, 0, 3);
  }
  function place(el, base, opacity, shift, blur) {
    if (!el || el.hidden) return;
    el.style.opacity = String(opacity);
    el.style.transform = base + ' translateY(' + shift + 'px)';
    el.style.filter = blur > 0.05 ? 'blur(' + blur + 'px)' : 'none';
  }
  function moveText() {
    var reveal = revealOf(shown), out = smooth(0.12, 0.45, reveal), inn = smooth(0.7, 0.95, reveal);
    place(S.before, 'translate(-50%,-50%)', 1 - out, -out * 24, out * 6);
    place(S.after, 'translate(-50%,-50%)', inn, (1 - inn) * 24, (1 - inn) * 6);
  }
  function read() {
    var rect = S.track.getBoundingClientRect(), total = rect.height - S.stage.offsetHeight;
    target = total > 0 ? clamp01(-rect.top / total) : 0;
    return rect.bottom > 0 && rect.top < innerHeight;
  }
  function tick() {
    raf = 0;
    if (!ok()) return;
    var k = reduced.matches ? 1 : 1 - 0.12 * 0.9, diff = target - shown;
    shown = Math.abs(diff) < 0.0005 ? target : shown + diff * k;
    draw(); moveText();
    if (shown !== target) raf = requestAnimationFrame(tick);
  }
  function kick() {
    if (!ok() || d.getAttribute('data-view') !== 'home') return;
    if (!read()) return;
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function start() {
    if (!ok()) return;
    read(); shown = target; draw(); moveText();
    addEventListener('scroll', kick, { passive: true });
    addEventListener('resize', function () { if (ok()) { read(); shown = target; draw(); moveText(); } });
    // testing hook: window.__srAt(p) draws progress p (0–1) right away
    window.__srAt = function (p) { if (!ok()) return; target = shown = p; draw(); moveText(); };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
