/* The home hero's name as a 3D object. Modelled, lit and rendered in Blender.
   ?h3=a  solid letters, drawn live, each one turns towards the pointer
   ?h3=b  the name stands on a dark glossy floor, the camera drifts slowly (loop)
   ?h3=c  a black silk is pulled off the name (plays once per visit)
   ?h3=0  the flat name, as before
   No new libraries: (a) uses the three.js bundle the site already ships. */
(function () {
  if (window.__h3) return; window.__h3 = 1; // the page runtime runs this file twice: one copy is enough
  var root = document.documentElement;
  var q = /[?&]h3=([abc0])/.exec(location.search), look = q ? q[1] : 'b';
  if (look === '0') return;
  var DIR = 'assets/hero3d/';
  var F = {
    glb: 'name-d9d33eb5e9.glb',
    b: { d: ['studio-d-6d8e89876b', 'studio-d-6d8e89876b-still'], p: ['studio-p-7182964516', 'studio-p-7182964516-still'] },
    c: { d: ['silk-d-c520da44ae', 'silk-d-c520da44ae-still', 'silk-d-c520da44ae-end'], p: ['silk-p-dda10637ae', 'silk-p-dda10637ae-still', 'silk-p-dda10637ae-end'] }
  };
  var BUNDLE = 'assets/gameui/three-ec08179080.js';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var phone = matchMedia('(max-width:640px)');
  var name, box;

  function el(t, c) { var e = document.createElement(t); if (c) e.className = c; return e; }
  function img(src, c) { var i = el('img', c); i.alt = ''; i.decoding = 'async'; i.src = DIR + src + '.webp'; return i; }
  function onHome() { return (root.getAttribute('data-view') || 'home') === 'home'; }

  function boot(n) {
    if (n === 200) return;
    /* the page runtime redraws the markup once on start and stamps it; anything added before that is lost */
    name = document.querySelector('.hx-name');
    if (!name || (!name.hasAttribute('data-dc-tpl') && n < 60)) return setTimeout(function () { boot(n + 1); }, 50);
    if (!onHome()) return;
    root.setAttribute('data-h3', look);
    box = el('span', 'h3'); box.setAttribute('aria-hidden', 'true');
    name.insertBefore(box, name.firstChild);
    if (look === 'a') letters(); else film();
    /* if it redraws again, put the same box back */
    var mo = new MutationObserver(function () {
      if (box.isConnected) return;
      var nm = document.querySelector('.hx-name'); if (!nm || dead) return;
      name = nm; name.insertBefore(box, name.firstChild);
      var v = box.querySelector('video'); if (v && !v.ended) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    });
    mo.observe(document.body, { childList: true, subtree: true });
    setTimeout(function () { mo.disconnect(); }, 15000);
  }
  var dead = false;
  function drop() { dead = true; box.remove(); root.classList.remove('h3-on', 'h3-veil', 'h3-wait'); }

  /* ---------- b, c: rendered film ---------- */
  function film(shown) {
    var f = F[look][phone.matches ? 'p' : 'd'], once = look === 'c';
    var seen = !!shown, v = null, io = null, end = null, done = false;
    try { seen = seen || once && !q && sessionStorage.getItem('h3c') === '1'; } catch (e) {}
    var rest = once && (reduce || seen);
    var still = img(rest ? f[2] : f[1]);
    still.fetchPriority = 'high';
    /* the flat name stays until the picture is there, and comes back if it never arrives */
    still.onload = function () { root.classList.add('h3-on'); };
    still.onerror = drop;
    box.appendChild(still);
    /* turned or resized across the phone width: stop this film for good, then start the other cut (the silk is not pulled twice) */
    phone.addEventListener('change', function () {
      if (dead) return;
      var was = rest || done; done = true;
      if (io) io.disconnect();
      if (v) v.pause();
      still.onload = still.onerror = null;
      box.remove(); root.classList.remove('h3-on', 'h3-veil');
      box = el('span', 'h3'); box.setAttribute('aria-hidden', 'true'); name.insertBefore(box, name.firstChild); film(once && was);
    }, { once: true });
    if (reduce || rest) return;
    if (once) root.classList.add('h3-veil');
    v = el('video'); v.muted = true; v.playsInline = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    v.preload = 'auto'; v.loop = !once; v.tabIndex = -1; v.disablePictureInPicture = true;
    [['webm', 'video/webm'], ['mp4', 'video/mp4']].forEach(function (s) { var o = el('source'); o.src = DIR + f[0] + '.' + s[0]; o.type = s[1]; v.appendChild(o); });
    v.addEventListener('playing', function () { if (done) return; v.classList.add('on'); root.classList.add('h3-on'); });
    box.appendChild(v);
    function reveal() { root.classList.remove('h3-veil'); }
    function finish() {
      if (done) return; done = true; reveal(); end.classList.add('on');
      try { sessionStorage.setItem('h3c', '1'); } catch (e) {}
    }
    if (once) {
      end = img(f[2], 'h3-end'); box.appendChild(end);
      v.addEventListener('timeupdate', function () { if (v.currentTime > 1.75) reveal(); });
      v.addEventListener('ended', finish);
      /* only when the last source has failed too: the browser is still trying the others before that */
      v.lastChild.addEventListener('error', finish); v.addEventListener('error', finish);
      /* autoplay refused or a slow line: never leave a visitor in front of a closed curtain */
      setTimeout(function () { if (!v.classList.contains('on')) finish(); }, 4000);
    }
    var hero = document.getElementById('hero');
    io = new IntersectionObserver(function (es) {
      if (done || dead) return;
      if (es[es.length - 1].isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () { if (once) finish(); }); }
      else v.pause();
    });
    io.observe(hero);
  }

  /* ---------- a: live letters ---------- */
  function letters() {
    function go() { try { build(window.__GACHA3__); } catch (e) { console.warn('[hero-3d]', e); drop(); } }
    if (window.__GACHA3__) return go();
    var s = document.querySelector('script[data-gacha3]');
    if (!s) { s = el('script'); s.src = BUNDLE; s.setAttribute('data-gacha3', ''); document.head.appendChild(s); }
    s.addEventListener('load', go);
  }
  function build(G) {
    var T = G.THREE, cv = el('canvas'); box.appendChild(cv);
    var r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    r.setClearColor(0, 0); r.setPixelRatio(Math.min(2, Math.max(1.5, devicePixelRatio || 1)));
    r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
    var sc = new T.Scene(), VH = 3, D = 6.2, cam = new T.PerspectiveCamera(2 * Math.atan(VH / 2 / (D - .143)) * 180 / Math.PI, 3.7 / 3, .1, 50);
    cam.position.z = D;
    /* the Blender light rig, rebuilt as glowing panels for the chrome edges to mirror */
    var room = new T.Scene();
    function panel(x, y, z, w, h, c, k) { var m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); }
    room.background = new T.Color(0x060606);
    panel(-3.2, 4, 2.4, 5, 1.2, '#fff4e6', 9); panel(1.5, 3.6, -3.4, 6, .8, '#eef3ff', 8); panel(0, -4, 1.5, 6, .5, '#ffffff', 1.6);
    /* tall strips either side: this is what the turned chrome edges run through */
    [-1, 1].forEach(function (m) { panel(m * 5, .8, -1.6, .5, 6, '#ffffff', 7); panel(m * 5, 1.2, .3, 1.1, 3.4, '#f2efe8', 3.2); panel(m * 4.6, -.6, 2.2, .35, 5, '#ffffff', 6); });
    sc.environment = new T.PMREMGenerator(r).fromScene(room, .015).texture;
    var key = new T.DirectionalLight(0xfffaf2, 3.1); key.position.set(-2.4, 3.4, 4.2); sc.add(key);
    var fill = new T.DirectionalLight(0xdbe6ff, .5); fill.position.set(4, 0, 3); sc.add(fill);
    var L = [], px = 0, py = 0, tx = 0, ty = 0, moved = 0, live = false, raf = 0, seen = true, t0 = 0;
    function size() { var w = box.clientWidth, h = box.clientHeight; if (w && h) { r.setSize(w, h, false); kick(); } }
    new ResizeObserver(size).observe(box);
    addEventListener('pointermove', function (e) {
      var b = box.getBoundingClientRect();
      tx = (e.clientX - b.left - b.width / 2) / b.width * 3.7; ty = -(e.clientY - b.top - b.height / 2) / b.height * 3; moved = performance.now(); kick();
    }, { passive: true });
    new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; if (seen) kick(); }).observe(box);
    function kick() { if (!raf && live && seen) raf = requestAnimationFrame(loop); }
    function cl(v, m) { return Math.max(-m, Math.min(m, v)); }
    var last = 0;
    function loop(now) {
      raf = 0; if (!live || !seen) return;
      var dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
      var t = (now - t0) / 1000;
      /* nobody pointing: a slow breath runs through the row instead */
      var idle = !moved || now - moved > 2600;
      if (idle) { tx = Math.sin(t * .55) * 2.6; ty = Math.cos(t * .4) * .5; }
      var k = 1 - Math.exp(-dt * (idle ? 1.6 : 6)); px += (tx - px) * k; py += (ty - py) * k;
      var hp = parseFloat(getComputedStyle(document.getElementById('hero')).getPropertyValue('--hp')) || 0;
      L.forEach(function (o, i) {
        var u = o.userData, dx = px - u.x, dy = py - u.y;
        var gy = cl(dx * .23, .5), gx = cl(-dy * .16, .3);
        var a = Math.max(0, t - i * .07);
        gy += reduce ? 0 : 1.5 * Math.exp(-a * 3.1) * Math.cos(a * 5.2);           // swings in, heavy
        gy += hp * 1.5;                                                            // and turns away with the scroll
        /* a spring with some weight to it */
        u.vy += ((gy - o.rotation.y) * 60 - u.vy * 11) * dt; o.rotation.y += u.vy * dt;
        u.vx += ((gx - u.rx) * 60 - u.vx * 11) * dt; u.rx += u.vx * dt; o.rotation.x = u.rx;
      });
      r.render(sc, cam);
      if (!root.classList.contains('h3-on')) root.classList.add('h3-on');
      if (!reduce) kick();
    }
    new G.GLTFLoader().load(DIR + F.glb, function (g) {
      g.scene.updateMatrixWorld(true);
      var ms = []; g.scene.children.slice().forEach(function (o) { ms.push(o); });
      ms.sort(function (a, b) { return a.name < b.name ? -1 : 1; });
      ms.forEach(function (o) {
        /* the pivot sits in the middle of each letter; the mesh keeps the turn Blender gave it */
        var p = new T.Group(); p.position.copy(o.position); o.position.set(0, 0, 0); p.add(o); p.rotation.order = 'YXZ';
        p.userData = { x: p.position.x, y: p.position.y, vx: 0, vy: 0, rx: 0 }; if (!reduce) p.rotation.y = 1.5;
        o.traverse(function (m) { if (m.isMesh) m.material.envMapIntensity = m.material.metalness > .5 ? .95 : .55; });
        sc.add(p); L.push(p);
      });
      live = true; t0 = last = performance.now(); size(); kick();
    }, null, function (e) { console.warn('[hero-3d] model', e); drop(); });
  }
  boot(0);
})();
