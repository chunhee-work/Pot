/* Land of Hope, "Press play. Meet the cast.": the characters stand in a circle that turns slowly.
   Click one: it lifts off, comes forward, says its line, and the words light up as they are spoken.
   ?cast=a  the title stands inside the circle and they walk round it (default)
   ?cast=b  seen from above; the chosen one floats up in the middle
   ?cast=c  they float in a tilted ring among the floating islands, every face turned to you
   ?cast=0  the twelve cards, as before
   The cards stay in the page: they come back if WebGL or the models fail, and when printing.
   Everyone has a model of their own in MODELS, under the name of their voice file.
   Models: .glb, Y up, face to +Z, origin on the ground between the feet, about 1 unit tall.
   How many stand in the circle follows from CAST; the words above it say twelve. */
(function () {
  if (window.__cast) return; window.__cast = 1; // the page runtime runs this file twice: one copy is enough
  var root = document.documentElement, look = root.getAttribute('data-castv');
  if (!look || look === '0') return;
  /* ?glow=a light along the outline and one line of light they stand on (default), b a stage spotlight, c the line and a ring behind the chosen one */
  var glow = { b: 1, c: 3 }[(/[?&]glow=([abc])/.exec(location.search) || [])[1]] || 2, WARM = '#ffeedb';
  /* other parts of the page ask for the same 3D file: when their request failed, its tag must not be waited for */
  addEventListener('error', function (e) { var t = e.target; if (t && t.matches && t.matches('script[data-gacha3]')) t.remove(); }, true);
  var BUNDLE = 'assets/gameui/three-ec08179080.js';
  /* d the model in the circle, z a finer one that takes over when the character is chosen (optional) */
  var MODELS = {
    zeyo: { d: 'assets/cast/zeyo-8b43cda5de.glb', z: 'assets/cast/zeyo-zoom-4fcc5314fa.glb' },
    sket: { d: 'assets/cast/sket-898b51ea2e.glb', z: 'assets/cast/sket-zoom-c35e7d73d0.glb' },
    gst: { d: 'assets/cast/gst-d36108fbc8.glb', z: 'assets/cast/gst-zoom-2e90dfb612.glb' },
    ketdonut: { d: 'assets/cast/ketdonut-8511f222ae.glb', z: 'assets/cast/ketdonut-zoom-78995fcd80.glb' },
    lychee: { d: 'assets/cast/lychee-33f918125e.glb', z: 'assets/cast/lychee-zoom-12451bab2b.glb' },
    ccats: { d: 'assets/cast/ccats-c3d34ec4d8.glb', z: 'assets/cast/ccats-zoom-cf665a040f.glb' },
    wick: { d: 'assets/cast/wick-e6a4a37691.glb', z: 'assets/cast/wick-zoom-4d01fd192a.glb' },
    hearta: { d: 'assets/cast/hearta-6506717dcf.glb', z: 'assets/cast/hearta-zoom-d3ea2403e2.glb' },
    keeper: { d: 'assets/cast/keeper-a8a6da90fe.glb', z: 'assets/cast/keeper-zoom-6c86c8d41e.glb' },
    froak: { d: 'assets/cast/froak-9b7cb37c7e.glb', z: 'assets/cast/froak-zoom-64c88b3b8f.glb' },
    ecox: { d: 'assets/cast/ecox-4c2b006408.glb', z: 'assets/cast/ecox-zoom-4d9ff38d91.glb' },
    fot: { d: 'assets/cast/fot-ae3d748ad8.glb', z: 'assets/cast/fot-zoom-2178684bf1.glb' }
  };
  /* s voice file, n name, r who they are, c the colour of their artwork, h how tall in the circle (1 = like most), up how far off the ground, f how far it turns to face the visitor,
     g the light of its place: key, its side, from behind left and right, sky, ground, how bright,
     l the line they say, t when each word starts (s), e loudness every 50 ms (0-z) */
  var CAST = [
    { s: 'zeyo', n: 'Zeyo', r: 'Origami master', c: '#e9b26a', f: .06, g: ['#ffdcae', 4, '#ffbf6e', '#ffd999', '#8f6f4c', '#4a3018', .95], p: ['58a9efe61e', 'p-05fe7e8120'],
      l: "Watch closely. One fold, and the paper becomes whatever I tell it to be. A dragon? A crane? Try to keep up.",
      t: [0.0,0.54,1.74,2.08,2.92,3.02,3.16,3.5,4.02,4.76,5.14,5.36,5.54,5.64,7.2,7.28,8.42,8.46,9.68,9.86,10.0,10.2],
      e: '00027homlc6898xzzn33aja42000000000016bnqtuk1qzzzp410000004figg4045ls2cue8m59doqprrc23000047ahslqr9wztkg22oopxg1g9cd4220000000000211ve0hg00133212pmacxxnilbwrk5000000009m3ec6rqkmptnj90000000000029bolnvb4nzk0vqmb40210' },
    { s: 'sket', n: 'Sket', r: 'Samurai cat', c: '#7fc4b6', f: .1, g: ['#fff0dc', -4, '#cfdcec', '#ffe9cc', '#a9b4c4', '#6b5a44', 1], p: ['9147d6e71d', 'p-fb1e679b34'],
      l: "A blade is patience. Strike only when the moment is certain.",
      t: [0.0,0.26,0.62,0.92,2.74,2.8,3.2,3.5,3.66,3.94,4.26],
      e: '002dcamyzwphb5496112bjga8753100012100000000000000153ozyue6yzxwtuwvljsnmjkmqroiedb2595124iog455542' },
    { s: 'lychee', n: 'Lychee', r: 'Orchard keeper', c: '#ff5a52', f: 0, g: ['#ffe6c4', 4, '#e9d2c0', '#ffdf9f', '#b9a894', '#5a4a30', 1], p: ['44db27b9ae', 'p-7fa90a153c'],
      l: "Give it sun and time, and even the smallest seed turns red and sweet.",
      t: [0.0,0.28,0.4,0.76,1.06,1.9,2.04,2.34,2.56,3.08,3.74,4.22,4.64,5.14],
      e: '001uzkzd102monotrb3rpg24aeaacffc110005gi60enrpzzun6002rpiigghd1001000687698540022bknm5aaeecb98540000cmj1006b4000000' },
    { s: 'ccats', n: 'Ccats', r: 'Café keeper', c: '#e0924e', f: .36, g: ['#ffdcb0', -4, '#ffbe74', '#dfe9f8', '#8f8070', '#5c3c20', 1], p: ['5566bd8a08', 'p-3871991200'],
      l: "Pull up a stool, friend. First cup's always on the house here.",
      t: [0.0,0.28,0.4,0.54,0.82,1.92,2.08,2.5,2.76,3.02,3.14,3.42],
      e: '0007tzz6gojc4otmd8322dhhgie20000000002yzi36kys29gosuopqsbkqnonoqrpg8587nf964' },
    { s: 'gst', n: 'GST', r: 'Street electrician', c: '#4aa3ff', f: .36, g: ['#cfe0ff', -4, '#4f9dff', '#ffb878', '#3a5488', '#1c2740', .92], p: ['a6df0eb90c', 'p-62dcf0c9c1'],
      l: "Heh, stand back and watch this. One touch from me and the whole street lights up. Yeah, I'm kind of a big deal around here.",
      t: [0.0,0.6,0.94,1.24,1.44,1.68,2.6,2.86,3.08,3.34,3.58,3.78,3.92,4.18,4.62,4.92,5.86,6.66,7.04,7.24,7.38,7.48,7.66,7.9,8.18],
      e: '01gmb60002330005pmih9xllh2defmqtj7209knh5300000000007tzui81qxr252rhizztrbiniid8pwzzzl1125itm54jtmf102lle900000000000000002ipke833100006cmune25ummkfb83nn726smjcabca74256531' },
    { s: 'ketdonut', n: 'Ketdonut', r: 'Donut baker', c: '#ff86b4', h: .92, up: .04, f: .24, g: ['#ffdcc4', 4, '#ffb39a', '#ffc07c', '#a07468', '#6b4030', 1], p: ['0b2096b27d', 'p-b5123dd28a'],
      l: "Fresh, warm, and just a little bit magic. Quick, before they vanish!",
      t: [0.84,1.9,2.76,2.84,3.02,3.22,3.54,3.8,5.06,5.68,5.98,6.22],
      e: '000011fn1bb15000100000000ozzz31111035dhelrmla300000027882ch302b9763chnqn1gng109myum804100000000000000018rl201100001811rvvcmp3pwzzfm81222100000' },
    { s: 'keeper', n: 'Old Keeper', r: 'Keeper of the town', c: '#f2c57c', h: .96, f: .3, g: ['#ffd9a4', 4, '#6f9be0', '#ffb552', '#3c527c', '#5a3a1c', .9], p: ['174f2f86c6', 'p-225248fba1'],
      l: "Rest now, travelers. This town remembers every name that ever mattered.",
      t: [0.0,0.44,1.28,2.52,2.78,3.24,3.96,4.58,5.06,5.58,6.08],
      e: '00edkwzw11014zzzytqlg246qpke4caa97773000000000009hamyh100003jqrrplifjihmronemnmla0400aqm9eurnjnsmifdaba92002cgd51002psf39a9beeca465330' },
    { s: 'froak', n: 'Froak', r: 'River sage', c: '#86c48a', h: .96, f: .04, g: ['#fff2e2', -4, '#d5e4f2', '#ffe2ba', '#a4b4c0', '#62583c', .9], p: ['dec7569cee', 'p-d0e48f6473'],
      l: "Patience, young one. Do not force the river. Even an old frog learns to flow with it.",
      t: [0.0,1.34,1.36,2.62,2.7,2.98,3.54,3.86,5.4,5.54,5.8,6.22,6.7,7.18,7.54,7.84,8.14],
      e: '000022ozzka9a58543122227bbb4223454212100000000000007lzzzul703232btj7323b611db598225663100000093000011111002bjd5dfhgf78isuzyk733bxomjb8631599ab8887916f3217caa7737939f700' },
    { s: 'wick', n: 'Wick', r: 'Young inventor', c: '#ffb250', h: .92, f: .05, g: ['#ffe2c4', 4, '#86a4e4', '#c9b4d4', '#50649a', '#463a34', .9], p: ['75e94b28a5', 'p-883545c5b7'],
      l: "I built it myself, out of the broken pieces nobody wanted. Do you really think it'll fly?",
      t: [0.0,0.2,1.56,1.76,3.3,3.46,3.56,3.66,4.0,4.5,4.82,6.64,6.76,7.02,8.46,8.88,9.12],
      e: 'zzn60000000000000000000005h96zv71pp0eji601hhfa500000000000000000005xzy6lm1izzl0erl322ic05oc1inpbphmcbjjga14411000000000000000000000008iixnc3000000000000000000007dpk86egpdmka00imcdmgb1009cb9779500' },
    { s: 'hearta', n: 'Hearta', r: 'Guardian healer', c: '#d884ff', f: .14, g: ['#ffe0d2', 4, '#ff9fb0', '#ffe3c0', '#a4707a', '#5c3438', .96], p: ['f50a477ac9', 'p-26afbb3e8a'],
      l: "There, there. You're safe now. Rest, little one.",
      t: [0.0,0.78,1.92,2.22,2.46,4.44,4.9,4.96],
      e: '008muxzz3fhfe9763100000000000000000000007zqg202bda443prlihc931000000000000000000000004nvyzuka41436o7eeec99a734' },
    { s: 'ecox', n: 'Ecox', r: 'Field medic', c: '#3fe0c2', f: .4, g: ['#ffeacb', 4, '#d9a468', '#ffe2ac', '#7c6a54', '#4c3620', .92], p: ['6e67eec499', 'p-ffc71211c5'],
      l: "It's okay, hold still for me. You're doing great. Almost done now. All better in three, two, one.",
      t: [0.0,0.36,0.88,1.06,1.38,1.6,2.5,2.62,2.86,4.02,4.26,4.6,5.9,6.3,6.6,7.04,8.24,10.14],
      e: '001g202ia51donoj346zr10005qs80droeba82000000000001yo24qzzzq2ggc62011100000000004pszzn5000eruzmb99756310000000000000000000dsvxta0tmqiwsqh0fffe20039fgfhom500000000000000000000123ovleabhd1000000000000000000000000kyzoeb84221100000000000000' },
    { s: 'fot', n: 'Fot', r: 'Ramen ninja', c: '#a678ff', f: .1, g: ['#ffd3a0', 4, '#7657d6', '#ffb45e', '#6e5450', '#6b4018', .95], p: ['0a08ef3ca8', 'p-e329f3cc00', '100%'],
      l: "Hot bowl coming through. Here, taste this. Go on, try it. It's my best one yet. I think you're really gonna like it.",
      t: [0.0,0.32,0.62,0.96,1.66,2.02,2.14,2.84,2.94,3.28,3.44,3.8,3.94,4.08,4.36,4.62,5.16,5.28,5.46,5.76,5.96,6.18,6.48],
      e: '004zsq20dqoged58zlcg71hvjled30008zuh6101npj00bo610000000ayqjffhe37yyn9d40000i62ahe40xji009miegjisc400004lb0hd82df86dzdae6ezde9gjnd1651000' }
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
    env = el('div', 'cc-env'); env.setAttribute('aria-hidden', 'true'); box.appendChild(env);
    cv = el('canvas', 'cc-cv'); cv.setAttribute('aria-hidden', 'true'); box.appendChild(cv);
    hits = el('div', 'cc-hits'); box.appendChild(hits);
    CAST.forEach(function (o, i) {
      var b = el('button', 'cc-hit'); b.type = 'button'; b.setAttribute('aria-label', o.n + ', ' + o.r.toLowerCase() + '. Play voice');
      b.appendChild(el('span', '', o.n)); b.style.setProperty('--c', o.c);
      b.addEventListener('click', function () { if (!moved) pick(i, true); });
      b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { over = i; setTimeout(function () { if (over === i && ready) { place(i); finer(i); } }, 120); kick(); } });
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
    say(i); finer(i); go(i); kick();
    if (byHit) focusOn(ui.play, 0);
  }
  /* the place each one lives in: fetched when the mouse is on them or they are chosen, shown once it can be drawn whole */
  var env = null, places = {}, onTop = 0;
  function place(i) {
    var up = C === L.p ? 1 : 0, o = CAST[i], id = o.s + up, e = places[id];
    if (!e) {
      e = places[id] = el('img'); e.k = id; e.alt = ''; e.decoding = 'async'; if (!up && o.p[2]) e.style.objectPosition = o.p[2] + ' 70%';
      e.ok = new Promise(function (ok, no) { e.onload = ok; e.onerror = function () { delete places[id]; e.remove(); no(); }; });
      e.src = 'assets/cast/env-' + o.s + '-' + o.p[up] + '.webp';
      e.ok = e.ok.then(function () { return e.decode ? e.decode().catch(function () {}) : 0; }); e.ok.catch(function () {});
    }
    return e;
  }
  function go(i) {
    var e = place(i); show(null);
    e.ok.then(function () { if (sel !== i || dead) return; if (e.k !== CAST[i].s + (C === L.p ? 1 : 0)) return go(i); show(e); if (!(navigator.connection || {}).saveData) { place((i + 1) % N); place((i + N - 1) % N); } }, function () {});
  }
  function show(e) {
    [].forEach.call(env.children, function (q) { if (q !== e) q.classList.remove('on'); });
    if (!e) return; if (e.style.zIndex !== '' + onTop) e.style.zIndex = ++onTop;   // the newest lies on top; one that is still here stays in the page, or its fade would start over
    if (e.parentNode !== env) { env.appendChild(e); void e.offsetWidth; } e.classList.add('on');
    [].filter.call(env.children, function (q) { return +q.style.zIndex < onTop - 1; }).forEach(function (q) { q.remove(); if (places[q.k] === q) delete places[q.k]; });
  }
  /* the control may still be hidden for a few frames; stop trying once the visitor is somewhere else */
  function focusOn(e, n) {
    e.focus({ preventScroll: true });
    var a = document.activeElement;
    if (a !== e && n < 90 && (!a || a === document.body || box.contains(a))) requestAnimationFrame(function () { focusOn(e, n + 1); });
  }
  function back(refocus) {
    if (sel < 0) return;
    var i = sel; sel = -1; hush(); show(null);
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
  var ready = false, fine = {}, ld, T, G, r, sc, cam, S = [], title = null, floor = null, seen = false, raf = 0, last = 0, clock = 0, camK = 0, camV = 0, born = 0, told = false, pose = null, ticks = 0;
  function bundle(again) {
    var go = function () { if (dead || r) return; try { build(window.__GACHA3__); } catch (e) { give(e); } };
    if (window.__GACHA3__) return go();
    var s = document.querySelector('script[data-gacha3]');
    if (!s) { s = el('script'); s.src = BUNDLE; s.setAttribute('data-gacha3', ''); document.head.appendChild(s); }
    s.addEventListener('load', go); s.addEventListener('error', function () { s.remove(); if (again) give('three did not load'); else bundle(1); });   // one more try
  }
  /* light only adds, so the page behind the picture is never covered by it; a is shade, which only takes away. A little grain keeps both from banding */
  function light(uni, frag) {
    return new T.ShaderMaterial({ uniforms: uni, transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide,
      blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
      vertexShader: 'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 vP;uniform float uA;' + frag[0] + 'void main(){vec3 c=vec3(0.);float a=0.;' + frag[1] +
        'c*=uA;c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/200.*step(.002,max(c.r,max(c.g,c.b)));gl_FragColor=vec4(max(c,0.),a*uA);}' });
  }
  /* the floor: one sheet that knows where everybody stands. uP x, z, size, strength; uC the colour there */
  function lightFloor() {
    var P = [], K = []; for (var i = 0; i < N; i++) { P.push(new T.Vector4()); K.push(new T.Vector3()); }
    var body = [
      /* a round pool with a soft edge, brightest in the middle */
      'c+=uC[i]*uP[i].w*(smoothstep(1.,.35,d)*.3+exp(-d*d*5.)*.9)*(1.-.8*foot);',
      /* a small sheen close to the feet, which cover the line */
      'sh*=1.-.9*foot;c+=uC[i]*uP[i].w*exp(-d*d*5.)*(1.-.7*foot);',
      /* the line lights up round whoever is pointed at */
      'sh*=1.-.9*foot;c+=uC[i]*uP[i].w*exp(-d*d*3.);'][glow - 1];
    floor = new T.Mesh(new T.PlaneGeometry(14, 14), light({ uA: { value: 0 }, uP: { value: P }, uC: { value: K }, uR: { value: 3 }, uE: { value: 1 }, uW: { value: new T.Color(WARM) }, uS: { value: 0 }, uL: { value: 1 }, uS1: { value: 0 }, uK: { value: new T.Vector2(.707, -.707) }, uO: { value: P.map(function () { return 0; }) } }, [
      'uniform vec4 uP[' + N + '];uniform vec3 uC[' + N + '];uniform float uR,uE,uS,uL,uS1,uO[' + N + '];uniform vec2 uK;uniform vec3 uW;',
      'vec2 q=vec2(vP.x,-vP.y);float sh=1.;for(int i=0;i<' + N + ';i++){float r=length(q-uP[i].xy),d=r/uP[i].z,foot=exp(-r*r*26.);vec2 v=q-uP[i].xy;float al=dot(v,uK),ac=dot(v,vec2(-uK.y,uK.x));sh*=1.-.8*uP[i].z*uO[i]*exp(-ac*ac*20.)*smoothstep(-.12,.1,al)*exp(-max(al,0.)*1.5);' + body + '}' +
      'vec2 pa=q-vec2(0.,uR*uE),pb=q-vec2(.75*uR,-.45*uR*uE);pa*=3.05/uR;pb*=3.05/uR;pa.x*=.8;pa.y/=uE;float st=length(vec2(q.x,q.y/uE))/uR;c+=uL*uS1*sh*(uW*(smoothstep(2.3,.5,length(pa))*.2+exp(-dot(pa,pa)*.55)*.1+exp(-st*st*1.5)*.05)+vec3(.35,.5,1.)*smoothstep(2.4,.3,length(pb))*.24);' +
      (glow > 1 ? 'float e=length(vec2(q.x,q.y/uE))-uR,l=abs(e),fr=mix(.12,1.,smoothstep(-1.,1.,q.y/(uR*uE)));float sw=smoothstep(uS+.05,uS-.05,abs(atan(q.x,-q.y))/3.14159);c+=uW*uL*sh*sw*fr*(exp(-l*l*2600.)*1.1+exp(-l*22.)*.3+exp(-l*4.5)*.1);' : '')]));
    floor.rotation.x = -Math.PI / 2; floor.position.y = .003; floor.renderOrder = -2; sc.add(floor);
  }
  /* the light round the chosen one: a sheet behind it, 1 unit = its height, 0 at its middle. uV how loud it speaks, uB how wide there is room */
  function aura(col) {
    /* where the feet would touch the ground */
    var ground = 'vec2 gd=vec2(vP.x/.36,(vP.y+.55)/.055);a=.62*exp(-dot(gd,gd)*1.6);';
    var q = new T.Mesh(aura.g || (aura.g = new T.PlaneGeometry(4, 3)), light({ uA: { value: 0 }, uV: { value: 0 }, uB: { value: 1 }, uH: { value: 1 }, uC: { value: col }, uW: { value: new T.Color(WARM) } }, ['uniform float uV,uB,uH;uniform vec3 uC,uW;', [
      /* a beam from above that ends in a pool under the feet */
      'float t=clamp((vP.y+.56)/1.75,0.,1.),w=mix(.5,.13,t),b=smoothstep(w,w*.35,abs(vP.x))*smoothstep(-.6,-.35,vP.y)*mix(.1,.36,t*t)*smoothstep(1.5,.9,vP.y)*smoothstep(1.,.86,gl_FragCoord.y/uH);vec2 f=vec2(vP.x/.62,(vP.y+.57)/.1);float d=length(f);' +
      'c=uW*(b*(.75+uV*.5)+(smoothstep(1.,.45,d)*.22+exp(-d*d*3.)*.3)*(.8+uV*.5));',
      /* light close behind the body, gone a hand's width away, and a sheen under the feet */
      'float d=length(vec2(vP.x/.42,(vP.y-.06)/.56)),f=length(vec2(vP.x/.4,(vP.y+.57)/.05));c=uC*(exp(-d*d*2.6)*(.34+uV*.4)+exp(-f*f*2.5)*(.3+uV*.3));',
      /* a thin ring behind it that breathes with the voice, and a flat one under the feet */
      'float R=uB*(1.+uV*.035),e=abs(length(vP-vec2(0.,.05))-R),f=(length(vec2(vP.x/.42,(vP.y+.575)/.062))-1.)*.42;float g=abs(f)*mix(.3,1.,abs(vP.x)/.42);' +
      'c=mix(uW,uC,.45)*((exp(-e*e*24000.)*1.1+exp(-e*30.)*(.34+uV*.5)+exp(-e*7.)*(.1+uV*.16))*smoothstep(-.42,.5,vP.y+vP.x*.35)+exp(-g*70.)*.5+exp(-g*14.)*.14);'][glow - 1] + ground]));
    q.renderOrder = -1; q.visible = false; sc.add(q); return q;
  }
  var here = 0;
  function fetchOne(i, n) {
    ld.load(MODELS[CAST[i].s][n < 5 ? 'd' : 'z'], function (m) { /* a small file that never comes: the finer one stands in for it */ if (dead) return; enter(S[i], m.scene); if (++here === Math.min(5, N)) open(); }, null, function (e) {
      if (dead) return; if (n > 2 && !ready) return give(e); if (n < 6) setTimeout(function () { fetchOne(i, n + 1); }, 400 * n * n);
    });
  }
  function build(g3) {
    G = g3; T = G.THREE;
    r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.setClearColor(0, 0); r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); give('context lost'); });
    sc = new T.Scene(); cam = new T.PerspectiveCamera(24, 1.6, .1, 60);
    r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; sc.environment = studio();
    /* The lamps hang still and never turn with anyone: whoever walks or turns moves through their light, and the shine and the shadows wander over them.
       A key from the side that throws shadows, two from behind for the edges. In the circle they are a stage, with someone chosen they are that place */
    [['#ffe4c4', 2.6, -6, 6, 3.4], ['#ffc88c', 7, -6, 4, -5], ['#8fb0ff', 10, 6, 4, -5]].forEach(function (a) { var q = new T.DirectionalLight(a[0], a[1]); q.position.set(a[2], a[3], a[4]); sc.add(q, q.target); lamps.push({ q: q, c: q.color.clone(), i: a[1], x: a[2], p: q.position.clone() }); });
    var sun = lamps[0].q; sun.castShadow = true; sun.shadow.mapSize.setScalar(innerWidth < 760 ? 1024 : 2048); sun.shadow.camera.near = 1; sun.shadow.camera.far = 24; sun.shadow.bias = -.0006; sun.shadow.normalBias = .018; sun.shadow.radius = 3;
    /* and two over the circle: a warm one on the place in front, a cool one far back on the right */
    [['#ffd9a8', 11, -3.4, 5, 8.6, -.05, 1, .2], ['#7c9fff', 12, 6.4, 4.4, -2.2, .7, -.4, .26]].forEach(function (a) { var q = new T.SpotLight(a[0], a[1], 0, a[7], 1, 0); q.position.set(a[2], a[3], a[4]); sc.add(q, q.target); cones.push({ q: q, i: a[1], x: a[5], z: a[6] }); });
    air = new T.HemisphereLight(0, 0, 0); sc.add(air);
    size();
    /* turning the phone moves the page under the visitor: keep the open introduction on screen */
    var vw = root.clientWidth; addEventListener('resize', function () { if (root.clientWidth === vw) return; vw = root.clientWidth; if (sel >= 0 && !dead) scrollBy({ top: box.getBoundingClientRect().top, behavior: 'instant' }); });
    ld = new G.GLTFLoader().setMeshoptDecoder(G.MeshoptDecoder); stage();
    /* whoever stands in front is asked for first; the circle opens with the first five, the others walk in as they arrive */
    CAST.map(function (o, i) { return i; }).sort(function (a, b) { return Math.cos(b * STEP) - Math.cos(a * STEP); }).forEach(function (i) { fetchOne(i, 1); });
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
  /* the light goes over from the stage to the place of whoever is chosen, and from place to place */
  var lamps = [], cones = [], air, spot, glare = 1, back1 = { value: null }, back2 = { value: null };
  /* what shiny things mirror: a dark room with a few long lamps, so that a turn sends a streak of light over metal, leather and hair */
  function studio() {
    var q = new T.Scene(), g = new T.BoxGeometry(1, 1, 1);
    [[0, 0, 0, 30, 20, 30, .3], [-9, 5, 5, .4, 9, 1.2, 60], [9, 4, 2, .4, 9, .8, 36], [0, 9.4, 1, 9, .4, 1.4, 22], [-7, 3, -11, 1.6, 9, .4, 22], [8, 4, -11, 1.6, 9, .4, 22], [2.5, 2, 13, 3, 4, .4, 3]].forEach(function (a, i) {
      var m = new T.Mesh(g, new T.MeshBasicMaterial({ side: i ? T.FrontSide : T.BackSide })); m.material.color.setScalar(a[6]); m.position.set(a[0], a[1], a[2]); m.scale.set(a[3], a[4], a[5]); q.add(m);
    });
    return new T.PMREMGenerator(r).fromScene(q, .015).texture;
  }
  function lightUp(K, dt) {
    if (sel >= 0) {
      var g = CAST[sel].g, t = spot && K > .05 && !reduce ? 1 - Math.exp(-dt * 5) : 1;
      if (!spot) spot = [0, 2, 3, 4, 5].map(function () { return new T.Color(); }).concat(0);
      [0, 2, 3, 4, 5].forEach(function (n, i) { spot[i].lerp(tint.set(g[n]), t); }); spot[5] = mix(spot[5], g[1], t); glare = mix(glare, g[6], t);
    }
    /* the lamps keep their direction; the key only looks at the part of the room where someone stands, for a sharp shadow */
    var me = sel >= 0 ? S[sel] : was, mid = me && me.g.position; if (sel >= 0) was = me;
    lamps.forEach(function (l, i) {
      if (spot) l.q.color.copy(l.c).lerp(spot[i], K); l.q.intensity = mix(l.i, [6.4, 9, 9][i], K);
      if (!i) { l.p.x = mix(l.x, spot ? spot[5] * 1.35 : l.x, K); if (mid) l.q.target.position.set(mid.x * K, mix(.5, mid.y + C.S * .5, K), mid.z * K); else l.q.target.position.set(0, .5, 0); }
      l.q.position.copy(l.p).add(l.q.target.position);
    });
    var sh = lamps[0].q.shadow.camera, half = mix(Math.max(C.R * (C.E || 1), C.R) + 1, C.S * 1.05, K); if (Math.abs(sh.right - half) > .001) { sh.left = sh.bottom = -half; sh.right = sh.top = half; sh.updateProjectionMatrix(); }
    cones.forEach(function (c) { c.q.intensity = c.i * (1 - K); c.q.target.position.set(c.x * C.R, .5, c.z * C.R * (C.E || 1)); });
    if (!back1.value) { back1.value = new T.Vector3(); back2.value = new T.Vector3(); }
    back1.value.copy(lamps[1].p).transformDirection(cam.matrixWorldInverse); back2.value.copy(lamps[2].p).transformDirection(cam.matrixWorldInverse);
    if (!spot) return;
    air.color.copy(spot[3]); air.groundColor.copy(spot[4]); air.intensity = .45 * K;
  }
  /* one dimmer per character, on the finished colour, so that skin, cloth and metal go dark together;
     the copy in the floor also fades with depth */
  function dimmer(m, mir) {
    var u = { value: 1, rim: { value: new T.Vector3() }, fade: { value: 1 }, m: m, e: m.envMapIntensity *= .11 }; m.roughness *= .84; m.forceSinglePass = true;
    /* a reflection only adds light: where it is dark the floor stays as it is, instead of turning into a hole */
    if (mir) { m.transparent = true; m.blending = T.CustomBlending; m.blendEquation = T.MaxEquation; m.blendEquationAlpha = T.AddEquation; m.blendSrc = m.blendDst = T.OneFactor; m.blendSrcAlpha = T.ZeroFactor; m.blendDstAlpha = T.OneFactor; }
    m.onBeforeCompile = function (s) {
      s.uniforms.uLit = u; s.uniforms.uRim = u.rim; s.uniforms.uFade = u.fade; s.uniforms.uB1 = back1; s.uniforms.uB2 = back2;
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLit,uFade;uniform vec3 uRim,uB1,uB2;' + (mir ? 'varying float vFl;' : ''))
        /* DOUBLE_SIDED: cloth as thin as paper, whose edges and inside would turn white */
        .replace('#include <opaque_fragment>', '#include <opaque_fragment>\n' + (mir ? 'gl_FragColor.rgb*=uLit*.5*pow(clamp(1.+vFl*1.5,0.,1.),2.2);'
          : 'vec3 rn=normalize(vNormal);float rd=dot(rn,normalize(vViewPosition)),re=smoothstep(.45,1.,1.-abs(rd));\n#ifdef USE_AOMAP\nre*=texture2D(aoMap,vAoMapUv).r;\n#endif\n#ifdef DOUBLE_SIDED\nre*=gl_FrontFacing?.7*smoothstep(-.02,.22,rd):0.;\n#endif\nif(rd<0.)rn=-rn;gl_FragColor.rgb=gl_FragColor.rgb*uLit+uRim*re*re*1.5*(max(dot(rn,uB1),0.)+max(dot(rn,uB2),0.));gl_FragColor.a=uFade;'));
      if (mir) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vFl;').replace('#include <project_vertex>', '#include <project_vertex>\nvFl=(modelMatrix*vec4(transformed,1.)).y;');
    };
    m.customProgramCacheKey = function () { return mir ? 'cc-floor' : 'cc-lit'; };
    return u;
  }
  function copy(src, mir) {
    var o = src.clone(true), ms = [];
    o.traverse(function (q) {
      if (!q.isMesh) return; q.castShadow = q.receiveShadow = !mir;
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
  /* the finer models, one at a time: whoever is chosen or has the mouse on them. The last few stay, older ones are let go: together they would fill a phone's memory */
  var asked = [], coming = {};
  function finer(i) {
    var k = CAST[i].s, z = MODELS[k].z; if (!ld || !z || (navigator.connection || {}).saveData) return;
    var had = asked.indexOf(k); if (had >= 0) asked.splice(had, 1); asked.push(k); spare();
    if (had >= 0 || coming[k]) return; coming[k] = 1;
    ld.load(z, function (m) {
      if (dead || asked.indexOf(k) < 0) { coming[k] = 0; return free(m.scene); }
      /* its pictures go to the graphics card one by one, so the flight does not stumble over them */
      var t = []; m.scene.traverse(function (q) { if (q.isMesh) ['map', 'normalMap', 'roughnessMap', 'emissiveMap'].forEach(function (n) { if (q.material[n]) t.push(q.material[n]); }); });
      (function next() { if (dead) return; if (t.length) { r.initTexture(t.pop()); return setTimeout(next, 30); } coming[k] = 0; if (asked.indexOf(k) < 0) return free(m.scene); fine[k] = stand(m.scene); kick(); })();
    }, null, function () { coming[k] = 0; var at = asked.indexOf(k); if (at >= 0) asked.splice(at, 1); });
  }
  function spare() {
    for (var n = 0; asked.length > (C === L.p ? 2 : 4) && n < asked.length;) {
      var k = asked[n], s = S.filter(function (q) { return q.o.s === k; })[0];
      if (s.i === sel || s.k > .02) { n++; continue; }
      asked.splice(n, 1); if (s.z) { sc.remove(s.z.o); s.z.m.forEach(function (u) { u.m.dispose(); }); s.z = null; }
      if (fine[k]) { free(fine[k]); delete fine[k]; }
    }
  }
  function free(o) { o.traverse(function (q) { if (!q.isMesh) return; q.geometry.dispose(); for (var n in q.material) if (q.material[n] && q.material[n].isTexture) q.material[n].dispose(); q.material.dispose(); }); }
  /* everyone has a place from the start, and stands in it once their model is here */
  function stage() {
    if (!L.fly) lightFloor();
    CAST.forEach(function (o, i) {
      var s = { o: o, i: i, g: new T.Group(), m: [], k: 0, v: 0, lit: 1, h: 0, wd: .6 };
      s.c = new T.Color(o.c); s.b = aura(s.c);
      S.push(s);
    });
  }
  function enter(s, m) {
    var g = stand(m), a = copy(g), b = new T.Box3().setFromObject(g);
    s.wd = 2 * Math.max(b.max.x, -b.min.x); s.g = a.o; s.m = a.m; sc.add(a.o);
    if (look !== 'c' && innerWidth >= 760) { b = copy(g, true); s.f = b.o; s.fm = b.m; sc.add(b.o); }
    s.in = born; kick();
  }
  function open() {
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
  function begin() { box.classList.add('is-ready'); size(); kick(); }
  function size() {
    var w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
    C = w / h < .85 ? L.p : L.d; box.classList.toggle('is-tall', C === L.p);
    /* between a phone and a wide screen, step back until the whole circle fits */
    pose = { far: C === L.d ? Math.max(1, 1.68 / (w / h)) : Math.max(1, .56 / (w / h)) };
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
  var was, cs = { k: 0, v: 0 }, rate = 1, A, B, Fw, Rt, Up, tmp, tint;
  function mix(a, b, k) { return a + (b - a) * k; }
  function loop(now) {
    raf = 0; if (dead || !seen) return; ticks++;
    var dt = Math.min(.06, (now - last) / 1000 || .016); last = now; clock += dt;
    if (!A) { A = new T.Vector3(); B = new T.Vector3(); Fw = new T.Vector3(); Rt = new T.Vector3(); Up = new T.Vector3(); tmp = new T.Vector3(); tint = new T.Color(); }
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
    if (floor) { var fu = floor.material.uniforms; fu.uA.value = 1; fu.uL.value = 1 - K; fu.uR.value = C.R; fu.uE.value = C.E || 1; fu.uS.value = (reduce ? 1.1 : Math.max(0, Math.min(1.1, (born - 1.1) / 1.5))) ; fu.uS1.value = Math.min(1, fu.uS.value); floor.position.z = -L.away * K; }
    lightUp(Math.max(0, Math.min(1, K)), dt);
    S.forEach(function (s) {
      var a = spin + s.i * STEP, me = s.i === sel; a = Math.atan2(Math.sin(a), Math.cos(a));
      ease(s, 'k', 'v', me ? 1 : 0, 4.2, dt); s.h += ((sel < 0 && (over === s.i || keyed === s.i) ? 1 : 0) - s.h) * soft;
      s.loud = mix(s.loud || 0, me ? loud : 0, 1 - Math.exp(-dt * 16));
      var k = s.k, near = (Math.cos(a) + 1) / 2;
      /* arrival: they come up out of the dark one after another, round the circle */
      var t0 = s.in === undefined ? 0 : reduce ? 1 : Math.max(0, Math.min(1, (born - Math.max(s.in, 1.1 + .07 * ((s.i + Math.ceil(N / 2)) % N))) / .8)); t0 = 1 - Math.pow(1 - t0, 3);
      var y = L.fly ? Math.sin(a) * C.tilt[1] - Math.cos(a) * C.tilt[0] + (C === L.d ? .4 : .38) + Math.sin(clock * .7 + s.i * 1.9) * .06 * sway : 0, x = Math.sin(a) * C.R, zz = Math.cos(a) * C.R * (C.E || 1) - L.away * K, sz = C.S * (s.o.h || 1);
      if (s.o.up) y += s.o.up + (reduce ? 0 : Math.sin(clock * 1.1) * .02);
      /* everyone looks at the visitor, wherever they stand */
      var yaw = Math.sin(a) * (L.fly ? .5 : .16) + (s.o.f || 0) * .7, float = reduce ? 0 : Math.sin(clock * 1.25) * .03 + s.loud * .03;
      y += s.h * .1; yaw += Math.atan2(Math.sin(-yaw), Math.cos(-yaw)) * s.h * .25;
      if (k > .02 && !s.z && fine[s.o.s]) { s.z = copy(fine[s.o.s]); sc.add(s.z.o); if (s.in === undefined) { s.in = born; kick(); } } /* here before the small one: they stand there all the same */
      if (s.z) { s.z.o.visible = k > .02; s.g.visible = !s.z.o.visible; }
      if (k > .0005) {
        var fx, fy, fz, fs, at = C.at;
        if (at.c) { fs = at.s; fx = 0; fy = at.y; fz = 0; }
        else { fs = C.S; var dist = fs * Math.max(1 / at.h, s.wd / cam.aspect / (C === L.p ? .84 : .48)) / (2 * th); tmp.copy(A).addScaledVector(Fw, dist).addScaledVector(Rt, at.x * dist * th * cam.aspect).addScaledVector(Up, (at.y - at.h + .04) * dist * th); fx = tmp.x; fy = tmp.y; fz = tmp.z; /* the feet of all on one height, tall or wide */ }
        fy += float * fs;
        var arc = Math.sin(Math.PI * Math.min(1, k)) * .35, face = Math.atan2(A.x - fx, A.z - fz) - (C === L.d ? .1 : 0) + (s.o.f || 0) + (reduce ? 0 : Math.sin(clock * .6) * .26) + own;
        x = mix(x, fx, k); y = mix(y, fy, k) + arc; zz = mix(zz, fz, k); sz = mix(sz, fs, k);
        yaw += (Math.atan2(Math.sin(face - own - yaw), Math.cos(face - own - yaw)) + own) * k;
      }
      s.g.position.set(x, y - (1 - t0) * .25, zz); s.g.rotation.set(k * (reduce ? 0 : Math.sin(clock * .9) * .03) - (look === 'b' ? .34 * (1 - k) : 0), yaw, k * (reduce ? 0 : Math.sin(clock * .7) * .025)); s.g.scale.setScalar(sz);
      if (s.z && s.z.o.visible) { s.z.o.position.copy(s.g.position); s.z.o.rotation.copy(s.g.rotation); s.z.o.scale.copy(s.g.scale); }
      /* light: the far side sits in the dusk, and everyone steps back when one is chosen */
      var lit = mix(look === 'a' ? .62 : .6, 1, Math.pow(near, 1.15)) * (1 + s.h * .35); lit = mix(lit * mix(1, (look === 'b' ? .3 : .16) * (1 - near * near), K), (1.08 + s.loud * .16) * glare, k) * t0;
      (s.z && s.z.o.visible ? s.z.m : s.m).forEach(function (u) { u.value = lit; u.m.envMapIntensity = u.e * mix(1, 1.1, k); });
      /* only the chosen one stays in front of its place, and nobody is a black shape before their light comes up */
      var fade = Math.max(k, 1 - Math.min(1, K * 1.5)) * Math.min(1, t0 * 1.2); if (fade < .02) s.g.visible = false; else if (!s.z || !s.z.o.visible) s.g.visible = true;
      (s.z && s.z.o.visible ? s.z.m : s.m).forEach(function (u) { u.fade.value = fade; u.m.transparent = fade < .995; });
      if (s.f) {
        lit *= 1 - Math.min(1, K * 1.5); s.f.visible = y < 1 && lit > .03; s.f.position.set(x, -s.g.position.y, zz); s.f.rotation.set(-s.g.rotation.x, yaw, -s.g.rotation.z); s.f.scale.set(sz, -sz, sz);
        s.fm.forEach(function (u) { u.value = lit; });
      }
      /* the floor under them, the edge of light along them, and the light round the chosen one */
      if (floor) {
        var fp = floor.material.uniforms.uP.value[s.i], fc = floor.material.uniforms.uC.value[s.i], away = Math.max(0, 1 - y / 1.2) * (1 - k) * mix(1, .12, K) * t0;
        fp.set(x, zz + L.away * K, [.8, .5, .7][glow - 1] * sz * (1 + s.h * .15), [Math.pow(near, 2.4) * .34 + s.h * .3, .1 + near * .16 + s.h * .3, s.h * .4][glow - 1] * away);
        floor.material.uniforms.uO.value[s.i] = away; fc.set.apply(fc, glow === 1 ? floor.material.uniforms.uW.value.toArray() : s.c.toArray());
      }
      var rim = [.16 + s.h * .3 + k * .5, .5 + near * .5 + s.h * .8 + k * .9 + s.loud * .8, .14 + s.h * .4 + k * .5 + s.loud * .3][glow - 1] * mix(1, .1, K * (1 - k)) * t0;
      (s.z && s.z.o.visible ? s.z.m : s.m).forEach(function (u) { if (glow === 2) { u.rim.value.set(s.c.r, s.c.g, s.c.b); if (k > 0) u.rim.value.lerp(tmp.setFromColor(tint.set(s.o.g[3])), k * .6); } else u.rim.value.setFromColor(s.w || (s.w = new T.Color(WARM))); u.rim.value.multiplyScalar(rim); });
      s.b.visible = k > .01 || !!L.fly && s.h > .01; if (s.b.visible) {
        var bu = s.b.material.uniforms; bu.uA.value = Math.max(k * k, L.fly ? s.h * .5 : 0); bu.uV.value = s.loud; bu.uH.value = cv.height;
        tmp.set(x, y + sz * .5, zz).addScaledVector(Fw, sz * .45); s.b.position.copy(tmp); s.b.quaternion.copy(cam.quaternion); s.b.scale.setScalar(sz);
        /* room to the nearest edge of the screen, so the ring is never cut */
        var bd = tmp.sub(cam.position).dot(Fw), bw = bd * th * cam.aspect; bu.uB.value = Math.min(.58, (bw - Math.abs(tmp.dot(Rt))) / sz - .05);
      }
      /* the button over each one: its name, its click, its keyboard focus */
      A.set(x, 0, zz); tmp.set(x, y + sz / 2, zz).project(cam); var dep = tmp.z < 1 ? 1 : 0;
      if (dep && k < .5) {
        var dc = B.set(x, y + sz / 2, zz).sub(cam.position).dot(Fw), ph = sz / (2 * dc * th) * H2, sx = (tmp.x + 1) / 2 * W2, sy = (1 - tmp.y) / 2 * H2, q2 = ph / 200, vis = dc > .5 && sx > -ph && sx < W2 + ph;
        s.o.b.style.visibility = vis ? 'visible' : 'hidden'; if (!vis) s.tag = null;
        if (vis) {
          s.o.b.style.transform = 'translate(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px) scale(' + q2.toFixed(3) + ')'; s.o.b.style.setProperty('--q', (1 / q2).toFixed(3)); s.o.b.style.zIndex = 100 + Math.round(50 * near) * (dc > 0 ? 1 : 0);
          s.tag = [sx, sy + ph * .52 + 18, sx - ph * Math.max(.24, s.wd * .3), sx + ph * Math.max(.24, s.wd * .3), sy - ph * .5, sy + ph * .5, dc];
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
    if (env.firstChild) env.style.transform = 'translate3d(' + (-px * 1.1 * sway).toFixed(3) + '%,' + (-py * .8 * sway).toFixed(3) + '%,0)';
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
