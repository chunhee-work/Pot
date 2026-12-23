/* Land of Hope, "Press play. Meet the cast.": the twelve characters stand in a circle that turns slowly.
   Click one: it lifts off, comes forward, says its line, and the words light up as they are spoken.
   ?cast=a  the title stands inside the circle and they walk round it (default)
   ?cast=b  seen from above; the chosen one floats up in the middle
   ?cast=c  they float in a tilted ring among the floating islands, every face turned to you
   ?cast=0  the twelve cards, as before
   The cards stay in the page: they come back if WebGL or the models fail, and when printing.
   To give a character its own model: add the file to MODELS and put its key in that character's m.
   Models: .glb, Y up, face to +Z, origin on the ground between the feet, about 1 unit tall. */
(function () {
  if (window.__cast) return; window.__cast = 1; // the page runtime runs this file twice: one copy is enough
  var root = document.documentElement, look = root.getAttribute('data-castv');
  if (!look || look === '0') return;
  /* other parts of the page ask for the same 3D file: when their request failed, its tag must not be waited for */
  addEventListener('error', function (e) { var t = e.target; if (t && t.matches && t.matches('script[data-gacha3]')) t.remove(); }, true);
  var BUNDLE = 'assets/gameui/three-ec08179080.js';
  /* d the model in the circle, z a finer one that takes over when the character is chosen (optional) */
  var MODELS = {
    fot: { d: 'assets/cast/fot-d9fa74bff8.glb', z: 'assets/cast/fot-zoom-9bb29204a4.glb' }
  };
  /* s voice file, n name, r who they are, c the colour of their artwork, m model,
     l the line they say, t when each word starts (s), e loudness every 50 ms (0-z) */
  var CAST = [
    { s: 'zeyo', n: 'Zeyo', r: 'Origami master', c: '#e9b26a', m: 'fot',
      l: "Watch closely. One fold, and the paper becomes whatever I tell it to be. A dragon? A crane? Try to keep up.",
      t: [0.0,0.54,1.74,2.08,2.92,3.02,3.16,3.5,4.02,4.76,5.14,5.36,5.54,5.64,7.2,7.28,8.42,8.46,9.68,9.86,10.0,10.2],
      e: '00027homlc6898xzzn33aja42000000000016bnqtuk1qzzzp410000004figg4045ls2cue8m59doqprrc23000047ahslqr9wztkg22oopxg1g9cd4220000000000211ve0hg00133212pmacxxnilbwrk5000000009m3ec6rqkmptnj90000000000029bolnvb4nzk0vqmb40210' },
    { s: 'fot', n: 'Fot', r: 'Ramen ninja', c: '#a678ff', m: 'fot',
      l: "Hot bowl coming through. Here, taste this. Go on, try it. It's my best one yet. I think you're really gonna like it.",
      t: [0.0,0.32,0.62,0.96,1.66,2.02,2.14,2.84,2.94,3.28,3.44,3.8,3.94,4.08,4.36,4.62,5.16,5.28,5.46,5.76,5.96,6.18,6.48],
      e: '004zsq20dqoged58zlcg71hvjled30008zuh6101npj00bo610000000ayqjffhe37yyn9d40000i62ahe40xji009miegjisc400004lb0hd82df86dzdae6ezde9gjnd1651000' },
    { s: 'sket', n: 'Sket', r: 'Samurai cat', c: '#7fc4b6', m: 'fot',
      l: "A blade is patience. Strike only when the moment is certain.",
      t: [0.0,0.26,0.62,0.92,2.74,2.8,3.2,3.5,3.66,3.94,4.26],
      e: '002dcamyzwphb5496112bjga8753100012100000000000000153ozyue6yzxwtuwvljsnmjkmqroiedb2595124iog455542' },
    { s: 'ccats', n: 'Ccats', r: 'Café keeper', c: '#e0924e', m: 'fot',
      l: "Pull up a stool, friend. First cup's always on the house here.",
      t: [0.0,0.28,0.4,0.54,0.82,1.92,2.08,2.5,2.76,3.02,3.14,3.42],
      e: '0007tzz6gojc4otmd8322dhhgie20000000002yzi36kys29gosuopqsbkqnonoqrpg8587nf964' },
    { s: 'ketdonut', n: 'Ketdonut', r: 'Donut baker', c: '#ff86b4', m: 'fot',
      l: "Fresh, warm, and just a little bit magic. Quick, before they vanish!",
      t: [0.84,1.9,2.76,2.84,3.02,3.22,3.54,3.8,5.06,5.68,5.98,6.22],
      e: '000011fn1bb15000100000000ozzz31111035dhelrmla300000027882ch302b9763chnqn1gng109myum804100000000000000018rl201100001811rvvcmp3pwzzfm81222100000' },
    { s: 'gst', n: 'GST', r: 'Street electrician', c: '#4aa3ff', m: 'fot',
      l: "Heh, stand back and watch this. One touch from me and the whole street lights up. Yeah, I'm kind of a big deal around here.",
      t: [0.0,0.6,0.94,1.24,1.44,1.68,2.6,2.86,3.08,3.34,3.58,3.78,3.92,4.18,4.62,4.92,5.86,6.66,7.04,7.24,7.38,7.48,7.66,7.9,8.18],
      e: '01gmb60002330005pmih9xllh2defmqtj7209knh5300000000007tzui81qxr252rhizztrbiniid8pwzzzl1125itm54jtmf102lle900000000000000002ipke833100006cmune25ummkfb83nn726smjcabca74256531' },
    { s: 'hearta', n: 'Hearta', r: 'Guardian healer', c: '#d884ff', m: 'fot',
      l: "There, there. You're safe now. Rest, little one.",
      t: [0.0,0.78,1.92,2.22,2.46,4.44,4.9,4.96],
      e: '008muxzz3fhfe9763100000000000000000000007zqg202bda443prlihc931000000000000000000000004nvyzuka41436o7eeec99a734' },
    { s: 'ecox', n: 'Ecox', r: 'Field medic', c: '#3fe0c2', m: 'fot',
      l: "It's okay, hold still for me. You're doing great. Almost done now. All better in three, two, one.",
      t: [0.0,0.36,0.88,1.06,1.38,1.6,2.5,2.62,2.86,4.02,4.26,4.6,5.9,6.3,6.6,7.04,8.24,10.14],
      e: '001g202ia51donoj346zr10005qs80droeba82000000000001yo24qzzzq2ggc62011100000000004pszzn5000eruzmb99756310000000000000000000dsvxta0tmqiwsqh0fffe20039fgfhom500000000000000000000123ovleabhd1000000000000000000000000kyzoeb84221100000000000000' },
    { s: 'froak', n: 'Froak', r: 'River sage', c: '#86c48a', m: 'fot',
      l: "Patience, young one. Do not force the river. Even an old frog learns to flow with it.",
      t: [0.0,1.34,1.36,2.62,2.7,2.98,3.54,3.86,5.4,5.54,5.8,6.22,6.7,7.18,7.54,7.84,8.14],
      e: '000022ozzka9a58543122227bbb4223454212100000000000007lzzzul703232btj7323b611db598225663100000093000011111002bjd5dfhgf78isuzyk733bxomjb8631599ab8887916f3217caa7737939f700' },
    { s: 'lychee', n: 'Lychee', r: 'Orchard keeper', c: '#ff5a52', m: 'fot',
      l: "Give it sun and time, and even the smallest seed turns red and sweet.",
      t: [0.0,0.28,0.4,0.76,1.06,1.9,2.04,2.34,2.56,3.08,3.74,4.22,4.64,5.14],
      e: '001uzkzd102monotrb3rpg24aeaacffc110005gi60enrpzzun6002rpiigghd1001000687698540022bknm5aaeecb98540000cmj1006b4000000' },
    { s: 'wick', n: 'Wick', r: 'Young inventor', c: '#ffb250', m: 'fot',
      l: "I built it myself, out of the broken pieces nobody wanted. Do you really think it'll fly?",
      t: [0.0,0.2,1.56,1.76,3.3,3.46,3.56,3.66,4.0,4.5,4.82,6.64,6.76,7.02,8.46,8.88,9.12],
      e: 'zzn60000000000000000000005h96zv71pp0eji601hhfa500000000000000000005xzy6lm1izzl0erl322ic05oc1inpbphmcbjjga14411000000000000000000000008iixnc3000000000000000000007dpk86egpdmka00imcdmgb1009cb9779500' },
    { s: 'keeper', n: 'Old Keeper', r: 'Keeper of the town', c: '#f2c57c', m: 'fot',
      l: "Rest now, travelers. This town remembers every name that ever mattered.",
      t: [0.0,0.44,1.28,2.52,2.78,3.24,3.96,4.58,5.06,5.58,6.08],
      e: '00edkwzw11014zzzytqlg246qpke4caa97773000000000009hamyh100003jqrrplifjihmronemnmla0400aqm9eurnjnsmifdaba92002cgd51002psf39a9beeca465330' }
  ];
  var N = CAST.length, TAU = Math.PI * 2, STEP = TAU / N;
  var calm = matchMedia('(prefers-reduced-motion: reduce)'), reduce = calm.matches;
  if (calm.addEventListener) calm.addEventListener('change', function () { reduce = calm.matches; kick(); });
  /* camera: p where it stands, l what it looks at, f lens. w the whole circle, z zoomed in.
     R circle radius (E stretches it front to back, tilt lifts the far side and one flank), S size of the characters, at: where the chosen one floats
     (h share of the screen height, x/y -1..1 on screen) or c = the middle of the circle */
  var LOOKS = {
    a: { d: { R: 3.05, S: 1.12, w: { p: [0, 2.7, 11.3], l: [0, .4, 0], f: 24 }, z: { p: [0, 1.25, 8.6], l: [0, .72, 0], f: 24 }, at: { h: .7, x: .4, y: -.04 } },
         p: { R: 1.55, E: 1.5, S: .92, w: { p: [0, 5.6, 13.6], l: [0, .5, 0], f: 31 }, z: { p: [0, 2.2, 8.4], l: [0, .5, 0], f: 31 }, at: { h: .43, x: 0, y: .36 } }, turn: 80, away: 2.4 },
    b: { d: { R: 3.1, S: 1.12, w: { p: [0, 8.2, 10.4], l: [0, 0, .62], f: 27 }, z: { p: [0, 3.1, 7.6], l: [-1.2, .86, 0], f: 27 }, at: { c: 1, s: 1.9, y: .3 } },
         p: { R: 1.55, E: 1.4, S: .84, w: { p: [0, 12.6, 10], l: [0, 0, .5], f: 31 }, z: { p: [0, 3.6, 7.6], l: [0, .15, 0], f: 34 }, at: { c: 1, s: 1.7, y: .4 } }, turn: 80, away: 0 },
    c: { d: { R: 3.35, S: 1.12, w: { p: [0, 1.5, 12], l: [0, .78, 0], f: 26 }, z: { p: [0, 1.1, 9], l: [0, .8, 0], f: 26 }, at: { h: .7, x: .4, y: -.04 }, tilt: [.7, .2] },
         p: { R: 1.36, S: .84, w: { p: [0, 1.5, 14], l: [0, .62, 0], f: 30 }, z: { p: [0, 1.1, 10], l: [0, .6, 0], f: 30 }, at: { h: .43, x: 0, y: .36 }, tilt: [1.58, .26] }, turn: 90, fly: 1, away: 1.5 }
  };
  var L = LOOKS[look], C, wrap, box, cv, hits, card, ui = {}, dead = false;

  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; }
  function svg(d) { return '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">' + d + '</svg>'; }
  var ICON = {
    play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
    pause: '<path d="M8 6v12M16 6v12" stroke="currentColor" stroke-width="3" fill="none"/>',
    prev: '<path d="M14.5 5.5 8 12l6.5 6.5" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    next: '<path d="M9.5 5.5 16 12l-6.5 6.5" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
  };

  /* ---------- page ---------- */
  function boot(n) {
    if (n === 200) return give();
    /* the page runtime redraws the markup once on start and stamps it; anything added before that is lost */
    wrap = document.querySelector('[data-cast]');
    if (!wrap || (!wrap.hasAttribute('data-dc-tpl') && n < 60)) return setTimeout(function () { boot(n + 1); }, 50);
    make();
    wrap.insertBefore(box, wrap.firstChild);
    size(); new ResizeObserver(size).observe(box);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(heading);
    var mo = new MutationObserver(function () {
      if (dead || box.isConnected) return;
      var w = document.querySelector('[data-cast]'); if (w) { wrap = w; w.insertBefore(box, w.firstChild); }
    });
    mo.observe(document.body, { childList: true, subtree: true });
    setTimeout(function () { mo.disconnect(); }, 15000);
    /* nothing is downloaded until the visitor is on the way here */
    new IntersectionObserver(function (es, io) {
      if (!es.some(function (e) { return e.isIntersecting; })) return;
      io.disconnect(); bundle(0);
      /* a line too slow for the models: the cards are better than an empty stage */
      setTimeout(function () { if (!ready) give('the models took too long'); }, 15000);
    }, { rootMargin: '1400px 0px' }).observe(box);
  }
  /* back to the twelve cards */
  function give(why) {
    if (dead) return; dead = true; if (raf) cancelAnimationFrame(raf);
    if (why) console.warn('[cast-circle]', why);
    hush(); if (box) box.remove();
    root.setAttribute('data-castv', '0');
  }
  function make() {
    box = el('div', 'cc'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'The cast, standing in a circle');
    if (look === 'c') { var bg = el('img', 'cc-sky'); bg.alt = ''; bg.loading = 'lazy'; bg.src = 'assets/voices-bg-b4ae426957.webp'; box.appendChild(bg); }
    cv = el('canvas', 'cc-cv'); cv.setAttribute('aria-hidden', 'true'); box.appendChild(cv);
    hits = el('div', 'cc-hits'); box.appendChild(hits);
    CAST.forEach(function (o, i) {
      var b = el('button', 'cc-hit'); b.type = 'button'; b.setAttribute('aria-label', o.n + ', ' + o.r.toLowerCase() + '. Play voice');
      b.appendChild(el('span', '', o.n)); b.style.setProperty('--c', o.c);
      b.addEventListener('click', function () { if (!moved) pick(i, true); });
      b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { over = i; kick(); } });
      b.addEventListener('pointerleave', function () { if (over === i) { over = -1; kick(); } });
      b.addEventListener('focus', function () { if (b.matches(':focus-visible')) { keyed = i; kick(); } });
      b.addEventListener('blur', function () { if (keyed === i) { keyed = -1; kick(); } });
      hits.appendChild(b); o.b = b;
    });
    card = el('div', 'cc-card'); card.setAttribute('role', 'region'); card.inert = true;
    card.innerHTML = '<p class="cc-role"></p><h3 class="cc-name"></h3><p class="cc-line" tabindex="-1"></p>' +
      '<div class="cc-row"><button type="button" class="cc-play"><svg class="cc-ring" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="26.5"/><circle class="cc-arc" cx="28" cy="28" r="26.5" pathLength="1"/></svg><i></i></button>' +
      '<button type="button" class="cc-step" data-by="-1" aria-label="Previous character">' + svg(ICON.prev) + '</button><button type="button" class="cc-step" data-by="1" aria-label="Next character">' + svg(ICON.next) + '</button>' +
      '<button type="button" class="cc-back">Back to the circle</button></div>';
    box.appendChild(card);
    ui.role = card.querySelector('.cc-role'); ui.name = card.querySelector('.cc-name'); ui.line = card.querySelector('.cc-line');
    ui.play = card.querySelector('.cc-play'); ui.ico = ui.play.querySelector('i'); ui.arc = card.querySelector('.cc-arc');
    ui.play.addEventListener('click', function () { if (voice && !voice.paused && !voice.error) voice.pause(); else say(sel); });
    card.querySelectorAll('.cc-step').forEach(function (b) { b.addEventListener('click', function () { pick((sel + +b.dataset.by + N) % N); }); });
    card.querySelector('.cc-back').addEventListener('click', function () { back(true); });
    addEventListener('keydown', function (e) {
      if (sel < 0 || dead) return;
      if (e.key === 'Escape') { if (!document.querySelector('.pmenu.on')) back(true); }   // the menu on top closes first
      else if (card.contains(document.activeElement) && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); pick((sel + (e.key === 'ArrowLeft' ? N - 1 : 1)) % N); }
    }, true);
    hand();
  }

  /* ---------- choosing one ---------- */
  var sel = -1, over = -1, keyed = -1, moved = false, since = 0, voice = null, words = [], aim = false;
  function pick(i, byHit) {
    if (dead || !ready) return;
    if (sel === i) return;
    var o = CAST[i]; if (sel < 0) since = performance.now(); sel = i; aim = true; over = -1; own = ownV = 0; spinV = 0;
    ui.role.textContent = o.r; ui.name.textContent = o.n; card.setAttribute('aria-label', o.n);
    ui.line.textContent = ''; words = [];
    o.l.split(' ').forEach(function (w, k) { var s = el('span'); s.textContent = w; if (k) ui.line.appendChild(document.createTextNode(' ')); ui.line.appendChild(s); words.push(s); });
    ui.line.scrollTop = 0; fades();
    card.style.setProperty('--c', o.c);
    box.classList.add('is-in'); card.inert = false; hits.inert = true;
    /* restart the text entrance */
    card.classList.remove('go'); void card.offsetWidth; card.classList.add('go');
    say(i); finer(); kick();
    if (byHit) focusOn(ui.play, 0);
  }
  /* the control may still be hidden for a few frames; stop trying once the visitor is somewhere else */
  function focusOn(e, n) {
    e.focus({ preventScroll: true });
    var a = document.activeElement;
    if (a !== e && n < 90 && (!a || a === document.body || box.contains(a))) requestAnimationFrame(function () { focusOn(e, n + 1); });
  }
  function back(refocus) {
    if (sel < 0) return;
    var i = sel; sel = -1; hush();
    box.classList.remove('is-in'); card.inert = true; hits.inert = false; kick();
    if (refocus && card.contains(document.activeElement) || refocus && document.activeElement === document.body) focusOn(CAST[i].b, 0);
  }
  function fades() { requestAnimationFrame(function () { ui.line.classList.toggle('more', ui.line.scrollHeight - ui.line.clientHeight - ui.line.scrollTop > 4); }); }
  function say(i) {
    if (i < 0) return;
    if (!voice) {
      voice = new Audio(); voice.preload = 'auto';
      ['play', 'pause', 'ended', 'error'].forEach(function (n) { voice.addEventListener(n, button); });
      ui.line.addEventListener('scroll', fades, { passive: true });
    }
    var src = 'assets/voice-' + CAST[i].s + '.mp3';
    if (voice.getAttribute('src') !== src || voice.error) voice.src = src; else if (voice.ended) voice.currentTime = 0;
    var p = voice.play(); if (p && p.catch) p.catch(function () { button(); });
    button();
  }
  function hush() { if (voice) { voice.pause(); try { voice.currentTime = 0; } catch (e) {} } }
  function button() {
    if (sel < 0) return;
    var on = voice && !voice.paused && !voice.ended && !voice.error;
    ui.ico.innerHTML = svg(on ? ICON.pause : ICON.play);
    ui.play.setAttribute('aria-label', (on ? 'Pause ' : 'Play ') + CAST[sel].n + '\u2019s voice');
    kick();
  }

  /* ---------- the hand: drag to turn the circle, or the one in front ---------- */
  var spin = 0, spinV = 0, own = 0, ownV = 0, held = false, mx = 0, my = 0, px = 0, py = 0;
  function hand() {
    var id = null, x0 = 0, last = 0, t = 0;
    box.addEventListener('pointerdown', function (e) {
      if (e.button || card.contains(e.target)) return;
      id = e.pointerId; x0 = last = e.clientX; t = e.timeStamp; moved = false; held = true; spinV = ownV = 0; kick();
    });
    addEventListener('pointermove', function (e) {
      if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }
      if (e.pointerId !== id) return;
      if (!moved && Math.abs(e.clientX - x0) > 7) { moved = true; box.classList.add('is-held'); try { box.setPointerCapture(id); } catch (_) {} last = e.clientX; }
      if (!moved) return;
      var dx = e.clientX - last, dt = Math.max(8, e.timeStamp - t) / 1000; last = e.clientX; t = e.timeStamp;
      if (sel >= 0) { own += dx * .011; ownV = dx * .011 / dt; }
      else { var k = 2.6 / Math.max(420, box.clientWidth); spin += dx * k; spinV = dx * k / dt; }
      kick();
    }, { passive: true });
    function up(e) {
      if (e.pointerId !== id) return; id = null; held = false; box.classList.remove('is-held');
      if (e.timeStamp - t > 80) spinV = ownV = 0;
      spinV = Math.max(-4, Math.min(4, spinV)); ownV = Math.max(-9, Math.min(9, ownV));
      if (moved) setTimeout(function () { moved = false; }, 0);
    }
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
    /* a click on the empty stage goes back to the circle; the second half of a double click does not */
    box.addEventListener('click', function (e) { if (sel >= 0 && !moved && cs.k > .8 && e.timeStamp - since > 600 && !card.contains(e.target) && !hits.contains(e.target)) back(false); });
  }

  /* ---------- 3D ---------- */
  var ready = false, fine = {}, ld, T, G, r, sc, cam, S = [], title = null, seen = false, raf = 0, last = 0, clock = 0, camK = 0, camV = 0, born = 0, told = false, pose = null, ticks = 0;
  function bundle(again) {
    var go = function () { if (dead || r) return; try { build(window.__GACHA3__); } catch (e) { give(e); } };
    if (window.__GACHA3__) return go();
    var s = document.querySelector('script[data-gacha3]');
    if (!s) { s = el('script'); s.src = BUNDLE; s.setAttribute('data-gacha3', ''); document.head.appendChild(s); }
    s.addEventListener('load', go); s.addEventListener('error', function () { s.remove(); if (again) give('three did not load'); else bundle(1); });   // one more try
  }
  function dot(stops) {
    var c = document.createElement('canvas'); c.width = c.height = 256; var g = c.getContext('2d'), d = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    stops.forEach(function (s) { d.addColorStop(s[0], 'rgba(255,255,255,' + s[1] + ')'); }); g.fillStyle = d; g.fillRect(0, 0, 256, 256);
    return new T.CanvasTexture(c);
  }
  function build(g3) {
    G = g3; T = G.THREE;
    r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.setClearColor(0, 0); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); give('context lost'); });
    sc = new T.Scene(); cam = new T.PerspectiveCamera(24, 1.6, .1, 60);
    sc.environment = new T.PMREMGenerator(r).fromScene(new G.RoomEnvironment(), .04).texture;
    /* one warm key from the front left, two cool strips from behind for the outline */
    [[0xfff1de, 2.6, -4, 6, 7], [0xbfd0ff, 2.2, 5, 3.5, -6], [0xffffff, 1.3, -6, 3, -4]].forEach(function (a) { var q = new T.DirectionalLight(a[0], a[1]); q.position.set(a[2], a[3], a[4]); sc.add(q); });
    size();
    /* turning the phone moves the page under the visitor: keep the open introduction on screen */
    var vw = root.clientWidth; addEventListener('resize', function () { if (root.clientWidth === vw) return; vw = root.clientWidth; if (sel >= 0 && !dead) scrollBy({ top: box.getBoundingClientRect().top, behavior: 'instant' }); });
    var keys = {}; CAST.forEach(function (o) { keys[o.m] = 1; }); keys = Object.keys(keys);
    var left = keys.length, got = {}; ld = new G.GLTFLoader().setMeshoptDecoder(G.MeshoptDecoder);
    keys.forEach(function (k) {
      ld.load(MODELS[k].d, function (m) { got[k] = stand(m.scene); if (!--left) stage(got); }, null, function (e) { give(e); });
    });
    new IntersectionObserver(function (es) {
      var e = es[es.length - 1]; seen = e.isIntersecting;
      if (seen) { if (ready && !born) born = 1; kick(); } else back(false);
      /* scrolled on: do not keep talking from off screen */
      if (seen && e.intersectionRatio < .3 && voice && !voice.paused) voice.pause();
    }, { threshold: [0, .3] }).observe(box);
    document.addEventListener('visibilitychange', function () { if (document.hidden) { if (voice) voice.pause(); } else kick(); });
    addEventListener('pagehide', hush);
    /* iOS drops the frame stream around scroll momentum and does not always hand it back */
    var was = -1; setInterval(function () { if (dead || !seen || document.hidden) { was = -1; return; } if (was === ticks) { raf = 0; kick(); } was = ticks; }, 1500);
  }
  /* one dimmer per character, on the finished colour, so that skin, cloth and metal go dark together;
     the copy in the floor also fades with depth */
  function dimmer(m, mir) {
    var u = { value: 1 };
    m.onBeforeCompile = function (s) {
      s.uniforms.uLit = u;
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLit;' + (mir ? 'varying float vFl;' : ''))
        .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb*=uLit' + (mir ? '*.34*pow(clamp(1.+vFl*1.15,0.,1.),1.6)' : '') + ';');
      if (mir) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vFl;').replace('#include <project_vertex>', '#include <project_vertex>\nvFl=(modelMatrix*vec4(transformed,1.)).y;');
    };
    m.customProgramCacheKey = function () { return mir ? 'cc-floor' : 'cc-lit'; };
    m.envMapIntensity *= .55;
    return u;
  }
  function copy(src, mir) {
    var o = src.clone(true), ms = [];
    o.traverse(function (q) {
      if (!q.isMesh) return;
      q.material = Array.isArray(q.material) ? q.material.map(one) : one(q.material);
      function one(m) { m = m.clone(); ms.push(dimmer(m, mir)); return m; }
    });
    return { o: o, m: ms };
  }
  /* stand a model on the ground at 1 unit, whatever size it was saved at */
  function stand(m) {
    var b = new T.Box3().setFromObject(m), s = 1 / (b.max.y - b.min.y), g = new T.Group();
    m.scale.multiplyScalar(s); m.position.multiplyScalar(s); m.position.y -= b.min.y * s; g.add(m); return g;
  }
  /* the finer models: fetched once the circle is standing, so they never hold it up; on a phone, only when someone is chosen */
  function finer() {
    if (!ld || finer.on) return; finer.on = 1;
    Object.keys(MODELS).forEach(function (k) {
      if (MODELS[k].z) ld.load(MODELS[k].z, function (m) { if (dead) return; fine[k] = stand(m.scene); kick(); }, null, function () {});
    });
  }
  function stage(got) {
    if (dead) return;
    var halo = dot([[0, .9], [.18, .55], [.45, .16], [1, 0]]), plane = new T.PlaneGeometry(1, 1), mirror = look !== 'c' && innerWidth >= 760;
    CAST.forEach(function (o, i) {
      var a = copy(got[o.m]), s = { o: o, i: i, g: a.o, m: a.m, k: 0, v: 0, lit: 1, h: 0 };
      sc.add(a.o);
      if (mirror) { var b = copy(got[o.m], true); s.f = b.o; s.fm = b.m; sc.add(b.o); }
      function glow() { var q = new T.Mesh(plane, new T.MeshBasicMaterial({ map: halo, color: o.c, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: 0 })); sc.add(q); return q; }
      s.p = glow(); s.p.rotation.x = -Math.PI / 2; s.p.renderOrder = -2;       // pool of light at the feet
      s.b = glow(); s.b.renderOrder = -1;                                       // light behind the chosen one
      S.push(s);
    });
    function go() { if (dead || ready) return; if (look !== 'c') words3d(); ready = true; if (seen) born = 1; begin(); }
    var f = document.fonts; if (f && f.load) Promise.all([f.load('200 100px Archivo'), f.load('800 100px Archivo')]).then(go, go); else go();
  }
  /* the title is part of the scene, in the page's own typeface */
  var px3 = 300, two = [['200', 'Press play.'], ['800', 'Meet the cast.']];
  function font(g, w) { g.font = w + ' ' + px3 + 'px Archivo, Helvetica Neue, Arial, sans-serif'; if ('letterSpacing' in g) g.letterSpacing = (-.03 * px3) + 'px'; }
  function wide(g) { return Math.ceil(Math.max.apply(0, two.map(function (t) { font(g, t[0]); return g.measureText(t[1]).width; })) + 40); }
  /* until the first picture is drawn the page's own heading stands exactly where the one in the scene will be */
  function heading() {
    if (look !== 'a' || told || !C) return;
    var w = C.w, h = box.clientHeight, W = wide(document.createElement('canvas').getContext('2d')), tw = C === L.p ? 3.3 : 4.3, k = tw / W;
    var ay = w.l[1] + (w.p[1] - w.l[1]) * pose.far, az = w.p[2] * pose.far, fy = w.l[1] - ay, fz = w.l[2] - az, n = Math.hypot(fy, fz); fy /= n; fz /= n;
    var ty = (C === L.p ? 1.54 : 1.24) + k * px3 * .99 - ay, d = ty * fy - az * fz, u = h / (2 * Math.tan(w.f * Math.PI / 360) * d), size = px3 * k * u;
    wrap.style.setProperty('--cc-size', size.toFixed(1) + 'px'); wrap.style.setProperty('--cc-top', (h / 2 - (-ty * fz - az * fy) * u - .994 * size).toFixed(1) + 'px');
  }
  function words3d() {
    var c = document.createElement('canvas'), g = c.getContext('2d'), px = px3, W = wide(g), H = Math.round(px * 1.98);
    c.width = W; c.height = H; g.fillStyle = '#f5f5f2'; g.textAlign = 'center';
    two.forEach(function (t, i) { font(g, t[0]); g.fillText(t[1], W / 2, px * (.8 + i * .94)); });
    var tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;
    title = new T.Mesh(new T.PlaneGeometry(1, H / W), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, toneMapped: false, opacity: 0 }));
    title.userData.r = H / W; sc.add(title);
  }
  function begin() { if (matchMedia('(hover:hover)').matches) setTimeout(finer, 900); box.classList.add('is-ready'); size(); kick(); }
  function size() {
    var w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
    C = w / h < .85 ? L.p : L.d; box.classList.toggle('is-tall', C === L.p);
    /* between a phone and a wide screen, step back until the whole circle fits */
    pose = { far: C === L.d ? Math.max(1, 1.5 / (w / h)) : Math.max(1, .46 / (w / h)) };
    /* the sky ring is as tall as the space between title and caption, which do not shrink with the screen */
    if (L.fly) pose.far = Math.max(pose.far, Math.min(1.34, (C === L.d ? 800 : 740) / h));
    heading(); if (!r) return;
    r.setPixelRatio(Math.min(devicePixelRatio || 1, w < 760 ? 2 : 1.75)); r.setSize(w, h, false);
    cam.aspect = w / h; kick();
  }
  function kick() { if (!raf && ready && seen && !dead) { raf = requestAnimationFrame(loop); } }
  /* a spring without overshoot: starts gently, can be turned round half way */
  function ease(o, k, v, goal, w, dt) {
    if (reduce) { o[k] = goal; o[v] = 0; return; }
    for (var n = Math.ceil(dt / .012), d = dt / n; n--;) { o[v] += ((goal - o[k]) * w * w - 2 * w * o[v]) * d; o[k] += o[v] * d; }
  }
  var cs = { k: 0, v: 0 }, rate = 1, A, B, Fw, Rt, Up, tmp;
  function mix(a, b, k) { return a + (b - a) * k; }
  function loop(now) {
    raf = 0; if (dead || !seen) return; ticks++;
    var dt = Math.min(.06, (now - last) / 1000 || .016); last = now; clock += dt;
    if (!A) { A = new T.Vector3(); B = new T.Vector3(); Fw = new T.Vector3(); Rt = new T.Vector3(); Up = new T.Vector3(); tmp = new T.Vector3(); }
    if (born) born += dt;
    /* the turn: slow, slower while someone is pointing, and the hand always wins */
    ease(cs, 'k', 'v', sel >= 0 ? 1 : 0, 4.6, dt);
    var K = cs.k, want = held || reduce ? 0 : keyed >= 0 ? 0 : over >= 0 ? .12 : 1; rate = reduce ? 0 : rate + (want - rate) * (1 - Math.exp(-dt * 5));
    spin += rate * dt * TAU / L.turn;
    if (reduce) spinV = ownV = 0; else if (!held) { spin += spinV * dt; spinV *= Math.exp(-dt * 2.2); own += ownV * dt; ownV *= Math.exp(-dt * 2.4); own *= Math.exp(-dt * (Math.abs(ownV) > .2 ? 0 : .5)); }
    /* bring the chosen one (or the one with the keyboard on it) round to the front */
    var to = sel >= 0 ? (aim ? sel : -1) : held ? -1 : keyed;
    if (to >= 0) { var d = -(spin + to * STEP); d = Math.atan2(Math.sin(d), Math.cos(d)); spin += d * (reduce ? 1 : 1 - Math.exp(-dt * (sel >= 0 ? 3.2 : 6))); if (Math.abs(d) < .03 && sel >= 0) aim = false; }
    px += (mx - px) * (1 - Math.exp(-dt * 3)); py += (my - py) * (1 - Math.exp(-dt * 3));
    /* camera */
    var far = pose.far, w = C.w, z = C.z, sway = reduce ? 0 : 1;
    A.set(mix(w.p[0], z.p[0], K) + px * .34 * sway, mix(w.l[1] + (w.p[1] - w.l[1]) * far, z.p[1], K) - py * .16 * sway, mix(w.p[2] * far, z.p[2] * (look === 'b' ? far : 1), K));
    B.set(mix(w.l[0], z.l[0], K), mix(w.l[1], z.l[1], K), mix(w.l[2], z.l[2], K));
    cam.position.copy(A); cam.lookAt(B); cam.fov = mix(w.f, z.f, K); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.getWorldDirection(Fw); Rt.crossVectors(Fw, cam.up).normalize(); Up.crossVectors(Rt, Fw);
    /* how loud it is right now */
    var loud = 0;
    if (sel >= 0 && voice && !voice.paused) { var ct = voice.currentTime, e = CAST[sel].e; loud = parseInt(e.charAt(Math.floor(ct * 20)) || '0', 36) / 35 || 0; }
    /* with less motion there is no loop to finish a fade: everything takes its place in one frame */
    var soft = reduce ? 1 : 1 - Math.exp(-dt * 9), W2 = box.clientWidth, H2 = box.clientHeight, th = Math.tan(cam.fov * Math.PI / 360);
    S.forEach(function (s) {
      var a = spin + s.i * STEP, me = s.i === sel; a = Math.atan2(Math.sin(a), Math.cos(a));
      ease(s, 'k', 'v', me ? 1 : 0, 4.2, dt); s.h += ((sel < 0 && (over === s.i || keyed === s.i) ? 1 : 0) - s.h) * soft;
      s.loud = mix(s.loud || 0, me ? loud : 0, 1 - Math.exp(-dt * 16));
      var k = s.k, near = (Math.cos(a) + 1) / 2;
      /* arrival: they come up out of the dark one after another, round the circle */
      var t0 = reduce ? 1 : Math.max(0, Math.min(1, (born - 1 - .1 - .07 * ((s.i + 6) % N)) / .8)); t0 = 1 - Math.pow(1 - t0, 3);
      var y = L.fly ? Math.sin(a) * C.tilt[1] - Math.cos(a) * C.tilt[0] + (C === L.d ? .4 : .38) + Math.sin(clock * .7 + s.i * 1.9) * .06 * sway : 0, x = Math.sin(a) * C.R, zz = Math.cos(a) * C.R * (C.E || 1) - L.away * K, sz = C.S;
      /* they turn as they walk so that a face is never lost: nobody shows only a back */
      var yaw = Math.sin(a) * (L.fly ? .5 : .85), float = reduce ? 0 : Math.sin(clock * 1.25) * .045 + s.loud * .03;
      y += s.h * .1; yaw += Math.atan2(Math.sin(-yaw), Math.cos(-yaw)) * s.h * .25;
      if (k > .02 && !s.z && fine[s.o.m]) { s.z = copy(fine[s.o.m]); sc.add(s.z.o); }
      if (s.z) { s.z.o.visible = k > .02; s.g.visible = !s.z.o.visible; }
      if (k > .0005) {
        var fx, fy, fz, fs, at = C.at;
        if (at.c) { fs = at.s; fx = 0; fy = at.y; fz = 0; }
        else { fs = C.S; var dist = fs / (at.h * 2 * th); tmp.copy(A).addScaledVector(Fw, dist).addScaledVector(Rt, at.x * dist * th * cam.aspect).addScaledVector(Up, at.y * dist * th); fx = tmp.x; fy = tmp.y - fs / 2; fz = tmp.z; }
        fy += float * fs;
        var arc = Math.sin(Math.PI * Math.min(1, k)) * .35, face = Math.atan2(A.x - fx, A.z - fz) - (C === L.d ? .16 : 0) + (reduce ? 0 : Math.sin(clock * .55) * .22) + own;
        x = mix(x, fx, k); y = mix(y, fy, k) + arc; zz = mix(zz, fz, k); sz = mix(sz, fs, k);
        yaw += (Math.atan2(Math.sin(face - own - yaw), Math.cos(face - own - yaw)) + own) * k;
      }
      s.g.position.set(x, y - (1 - t0) * .25, zz); s.g.rotation.set(k * (reduce ? 0 : Math.sin(clock * .9) * .03) - (look === 'b' ? .34 * (1 - k) : 0), yaw, k * (reduce ? 0 : Math.sin(clock * .7) * .025)); s.g.scale.setScalar(sz);
      if (s.z && s.z.o.visible) { s.z.o.position.copy(s.g.position); s.z.o.rotation.copy(s.g.rotation); s.z.o.scale.copy(s.g.scale); }
      /* light: the far side sits in the dusk, and everyone steps back when one is chosen */
      var lit = mix(look === 'a' ? .34 : .6, 1, Math.pow(near, 1.15)) * (1 + s.h * .35); lit = mix(lit * mix(1, (look === 'b' ? .3 : .16) * (1 - near * near), K), 1.08 + s.loud * .22, k) * t0;
      (s.z && s.z.o.visible ? s.z.m : s.m).forEach(function (u) { u.value = lit; });
      if (s.f) {
        s.f.visible = y < 1 && lit > .03; s.f.position.set(x, -s.g.position.y, zz); s.f.rotation.set(-s.g.rotation.x, yaw, -s.g.rotation.z); s.f.scale.set(sz, -sz, sz);
        s.fm.forEach(function (u) { u.value = lit; });
      }
      var fl = Math.max(0, 1 - y / 1.4);
      s.p.visible = !L.fly || k > .01; s.p.position.set(x, .004, zz); s.p.scale.setScalar(sz * (1.25 + s.h * .3 + k * .8));
      s.p.material.opacity = (L.fly ? 0 : mix((.16 + near * .16 + s.h * .4) * mix(1, .25, K), .42 + s.loud * .4, k)) * fl * t0;
      s.b.visible = k > .01 || s.h > .01 && L.fly; if (s.b.visible) {
        s.b.position.set(x, y + sz * .55, zz).addScaledVector(Fw, sz * .5); s.b.quaternion.copy(cam.quaternion); s.b.scale.setScalar(sz * (2.1 + s.loud * .35)); s.b.material.opacity = Math.max(k * (.2 + s.loud * .24), L.fly ? s.h * .2 : 0);
      }
      /* the button over each one: its name, its click, its keyboard focus */
      A.set(x, 0, zz); tmp.set(x, y + sz / 2, zz).project(cam); var dep = tmp.z < 1 ? 1 : 0;
      if (dep && k < .5) {
        var dc = B.set(x, y + sz / 2, zz).sub(cam.position).dot(Fw), ph = sz / (2 * dc * th) * H2, sx = (tmp.x + 1) / 2 * W2, sy = (1 - tmp.y) / 2 * H2, q2 = ph / 200, vis = dc > .5 && sx > -ph && sx < W2 + ph;
        s.o.b.style.visibility = vis ? 'visible' : 'hidden'; if (!vis) s.tag = null;
        if (vis) {
          s.o.b.style.transform = 'translate(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px) scale(' + q2.toFixed(3) + ')'; s.o.b.style.setProperty('--q', (1 / q2).toFixed(3)); s.o.b.style.zIndex = 100 + Math.round(50 * near) * (dc > 0 ? 1 : 0);
          s.tag = [sx, sy + ph * .52 + 18, sx - ph * .24, sx + ph * .24, sy - ph * .5, sy + ph * .5, dc];
          s.to = (Math.max(0, 1 - K * 1.6) * t0 * Math.max(s.h, look !== 'a' ? .5 + near * .5 : Math.max(0, Math.min(1, (near - .42) * 4))) *
            Math.max(0, Math.min(1, (Math.min(sx, W2 - sx) - s.o.n.length * 5.6 - 4) / 14)));
        }
      } else { s.o.b.style.visibility = 'hidden'; s.tag = null; }
      A.copy(cam.position);
    });
    /* a name never lies across someone standing in front of it, or across their name */
    S.forEach(function (s) {
      var g = s.tag, w = s.o.n.length * 4.6, hid = g && S.some(function (o) { var h = o.tag; if (!h || o === s || h[6] >= g[6]) return false; var v = o.o.n.length * 4.6;
        return g[0] + w > h[2] && g[0] - w < h[3] && g[1] + 7 > h[4] && g[1] - 7 < h[5] || Math.abs(g[0] - h[0]) < w + v + 4 && Math.abs(g[1] - h[1]) < 15; });
      if (g) { s.n = mix(s.n || 0, hid && s.h < .3 ? 0 : 1, soft); s.o.b.firstChild.style.opacity = (s.to * s.n).toFixed(2); }
    });
    if (title) {
      var tall = C === L.p, tw = look === 'b' ? (tall ? 2.15 : 4.4) : (tall ? 3.3 : 4.3), t = title.userData.r;
      title.scale.setScalar(tw); title.material.opacity = Math.pow(1 - Math.min(1, K * 1.25), 2) * (look === 'b' ? .92 : 1); title.visible = title.material.opacity > .01;
      if (look === 'b') { title.rotation.x = -Math.PI / 2; title.position.set(0, .006, .1); } else title.position.set(0, (tall ? 1.54 : 1.24) + tw * t / 2, 0);
    }
    r.render(sc, cam);
    if (!told) { told = true; root.classList.add('cc-on'); }
    if (sel >= 0) {
      var tt = voice ? voice.currentTime : 0, du = voice && voice.duration || 0, o = CAST[sel], end = voice && voice.ended;
      for (var i = 0; i < words.length; i++) words[i].classList.toggle('on', end || tt >= o.t[i] - .05 && (tt > 0 || !voice.paused));
      ui.arc.style.strokeDashoffset = 1 - (end ? 1 : du ? Math.min(1, tt / du) : 0);
    }
    if (!reduce || held || sel >= 0 && voice && !voice.paused || Math.abs(cs.v) > .001) kick();
  }
  boot(0);
})();
