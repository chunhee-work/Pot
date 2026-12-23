/* The Chill Gallery: every screen of the live game, desktop and phone.
   ?gs=c one long strip (default, picked by Chun Hee 2026-12-23), ?gs=a one window that runs through all of them, ?gs=b a binder of cards, ?gs=0 none.
   Everything below is built once inside <gacha-screens>, so the page runtime never re-renders it. */
(function () {
  if (window.customElements && customElements.get('gacha-screens')) return;
  var BASE = 'assets/gameui/gs/';
  var DATA = [{"g":"Arrive","s":[{"id":"film","t":"Opening film","r":"","n":"Eighteen seconds with the card before anything is asked. Skip is there from the first frame.","d":["film-d-0a0cfc0dee.webp",1200,750,"film-d-9577c25535.webm","film-d-16d68d0dcc.mp4"],"p":["film-p-b84005c9c1.webp",390,844,"film-p-689a684c2a.webm","film-p-5c9a9b47b2.mp4"]},
{"id":"tour","t":"The tour","r":"","n":"Five slides, one idea on each: collect, battle, forge, trade, keep.","d":["tour-d-2337b821db.webp",1200,750,"tour-d-f34e6882f7.webm","tour-d-86a274405e.mp4"],"p":["tour-p-e58cc5c8cb.webp",390,844,"tour-p-b0b931b362.webm","tour-p-aca98cc922.mp4"]},
{"id":"pack","t":"Demo pack","r":"","n":"Open a pack before you have an account. One card of every rarity, every time.","d":["pack-d-6c7c116a6a.webp",1200,750,"pack-d-5bfd03855b.webm","pack-d-4bee01c4a9.mp4"],"p":["pack-p-f78b3cc635.webp",390,844,"pack-p-2f148329f7.webm","pack-p-53a3978b13.mp4"]},
{"id":"signin","t":"Create an account","r":"","n":"Email or Telegram, nothing else. The cards stay on the table behind the form.","d":["signin-d-dd034af414.webp",1320,825],"p":["signin-p-211d34e9dc.webp",390,844]},
{"id":"home","t":"Home","r":"home","n":"One bright button for the next thing to do. Everything else sits a size down.","d":["home-d-6ef06645ac.webp",1320,1650],"p":["home-p-6a74cf1468.webp",546,2362]}]},
{"g":"Collect","s":[{"id":"packs","t":"Packs","r":"","n":"The pack is the largest thing on the screen. What you own is one thin line above it.","d":["packs-d-a4c78f6a1b.webp",1320,825],"p":["packs-p-7ac527eb01.webp",546,1181]},
{"id":"refills","t":"Refill ring","r":"","n":"Ten refills circle the pack, so the count is something you tap, not something you read.","d":["refills-d-1e71e56f37.webp",1320,825],"p":["refills-p-f0f1441dd0.webp",546,1181]},
{"id":"reveal","t":"What you pulled","r":"","n":"One card at a time: rarity on the border, three stats, one fact.","p":["reveal-p-dd259dc21b.webp",546,1181]},
{"id":"vault","t":"The Vault","r":"treasury","n":"Every card you own. Rarity colours the border, so a full page still sorts itself by eye.","d":["vault-d-db3b143d57.webp",1320,1650],"p":["vault-p-08a2909688.webp",546,1181]},
{"id":"card","t":"Card details","r":"treasury","n":"Three stats, then three choices: defend, upgrade, release.","d":["card-d-e6ce391659.webp",1320,825],"p":["card-p-1af318ebd9.webp",546,1181]},
{"id":"upgrade","t":"Upgrade","r":"treasury","n":"Each stat carries its own price on its own button.","d":["upgrade-d-d0ea37c6e3.webp",1320,825],"p":["upgrade-p-cbf3ad2aed.webp",546,1181]},
{"id":"roster","t":"Defender’s Roster","r":"treasury","n":"The cards guarding your vault, and what they add up to together.","d":["roster-d-4ea85c34c4.webp",1320,825],"p":["roster-p-e58eef3829.webp",546,1181]},
{"id":"forge","t":"The Forge","r":"forge","n":"Duplicates in, a rarer card out. The whole price list fits in one panel.","d":["forge-d-db50900329.webp",1320,825],"p":["forge-p-6d210f5fba.webp",546,1181]},
{"id":"marketplace","t":"Marketplace","r":"marketplace","n":"Filtered to the cards you still need for a forge.","d":["marketplace-d-e327cdef36.webp",1320,825],"p":["marketplace-p-df6291a46f.webp",546,1181]},
{"id":"immortalised","t":"Immortalised Cards","r":"print","n":"Three steps to keep a card for good, and one button that takes you to the first.","d":["immortalised-d-0617ec00a7.webp",1320,825],"p":["immortalised-p-5131826616.webp",546,1181]}]},
{"g":"Battle","s":[{"id":"battle","t":"Choose a battle","r":"battle","n":"Two modes, two moods: a clean arena in teal, a wanted poster in gold.","d":["battle-d-f9b75e73c0.webp",1320,906],"p":["battle-p-efa220063f.webp",546,1384]},
{"id":"arena","t":"Pick your five","r":"battle","n":"Auto-pick for speed, filters for control. The team total updates as you choose.","d":["arena-d-73bd47537a.webp",1320,825],"p":["arena-p-b8572022f4.webp",546,1181]},
{"id":"bounty","t":"Bounty Hunter","r":"bounty-board","n":"Wanted posters pinned slightly crooked. The reward is the biggest number on each.","d":["bounty-d-7af359762e.webp",1320,1650],"p":["bounty-p-25d506d77b.webp",546,2362]},
{"id":"battles","t":"Past Battles","r":"battles","n":"Won, lost or drawn reads from the colour before you read a word.","d":["battles-d-6c9e3029d1.webp",1320,825],"p":["battles-p-9da748d8f9.webp",546,2362]},
{"id":"report","t":"Battle report","r":"battles","n":"Your five above, theirs below, same columns, so you can see where it turned.","d":["report-d-cc887c1dba.webp",1320,825],"p":["report-p-af13c6d883.webp",546,1181]},
{"id":"guild","t":"Guild Battles","r":"guild-battles","n":"Challenger left, defender right, and a clear word for whose move it is.","d":["guild-d-e1564087d7.webp",1320,825],"p":["guild-p-3ef627141b.webp",546,1181]},
{"id":"leaderboard","t":"Leaderboard","r":"leaderboard","n":"Medals for the top three, tabular numbers for everyone chasing them.","d":["leaderboard-d-2e04a8b36f.webp",1320,1558],"p":["leaderboard-p-335267b5f6.webp",546,2660]}]},
{"g":"Grow","s":[{"id":"skills","t":"Skill Trees","r":"skills","n":"Each skill says what you have now and what the next point buys.","d":["skills-d-5c87709821.webp",1320,1650],"p":["skills-p-c86019b947.webp",546,2362]},
{"id":"builds","t":"Recommended Builds","r":"skills","n":"Ready-made ways to spend points, compared bar by bar.","d":["builds-d-ee616ee114.webp",1320,825],"p":["builds-p-ac9c9a1f81.webp",546,1181]},
{"id":"quests","t":"The Steward’s Journey","r":"quests","n":"Five quests that teach the game in order. Each one unlocks something new.","d":["quests-d-b03e286f6d.webp",1320,1650],"p":["quests-p-45e71d358f.webp",546,2362]},
{"id":"badges","t":"Steward Badges","r":"badges","n":"The same path, kept short: done, done, next.","d":["badges-d-54b3885482.webp",1320,825],"p":["badges-p-5c5cb20fc0.webp",546,1181]}]},
{"g":"World","s":[{"id":"pulse","t":"Real-World Pulse","r":"pulse","n":"A five-question quiz with the prize on top and only two answers to choose from.","d":["pulse-d-114460c590.webp",1320,825],"p":["pulse-p-ed8150c7dd.webp",546,2362]},
{"id":"simulate","t":"Pulse Sunday","r":"pulse/simulate","n":"One countdown in four states. It heats up as the hour gets closer.","d":["simulate-d-f4527b5988.webp",1320,825],"p":["simulate-p-9effe0ffd4.webp",546,1181]},
{"id":"how","t":"How stats work","r":"pulse/how-it-works","n":"Where attack, defence and health come from, in the order people ask.","d":["how-d-164d975857.webp",1320,2108],"p":["how-p-548900a3de.webp",546,3360]},
{"id":"journey","t":"Journey of an @Name","r":"name-journey","n":"Nine stages from a name on a list to a card in a pack.","d":["journey-d-217fdb7aac.webp",1320,2383],"p":["journey-p-fd9f08a247.webp",546,3360]},
{"id":"series","t":"Card Series","r":"series","n":"Everyone’s damage fills one bar. The locked series shows how far there is to go.","d":["series-d-e642792b7e.webp",1320,825],"p":["series-p-4429c42b33.webp",546,1249]},
{"id":"transparency","t":"Transparency","r":"transparency","n":"The public ledger: how many cards exist, how many are claimed, by name.","d":["transparency-d-a7b2086a6b.webp",1320,1558],"p":["transparency-p-b3be02e281.webp",546,2660]},
{"id":"guide","t":"The Gallery Guide","r":"guide","n":"The rulebook, with calculators you can type into instead of tables to decode.","d":["guide-d-d2d1ea84e4.webp",1320,2338],"p":["guide-p-c60f86ef66.webp",546,3500]},
{"id":"loh","t":"Land of Hope","r":"land-of-hope","n":"An event page that explains itself before it asks for a wallet.","d":["loh-d-ef0dbe1d5e.webp",1320,1650],"p":["loh-p-8424417ce1.webp",546,2362]},
{"id":"land","t":"Steward gallery","r":"land","n":"One field and one button. Look up any wallet’s collection.","d":["land-d-740c21dc7b.webp",1320,825],"p":["land-p-c7835b8e4e.webp",546,1181]}]},
{"g":"Account","s":[{"id":"more","t":"Menu","r":"more","n":"Everything that is not a daily action, each with a line saying what it is.","p":["more-p-c38387592b.webp",546,1181]},
{"id":"referral","t":"Referral Program","r":"referral","n":"The link, the bonus and the earnings on one page, in that order.","d":["referral-d-b7e53ffb69.webp",1320,825],"p":["referral-p-b12e034139.webp",546,1181]},
{"id":"settings","t":"Settings","r":"settings","n":"Account, sound, connections. Sign out is the only red on the page.","d":["settings-d-e9c84a5291.webp",1320,825],"p":["settings-p-0ece75b11a.webp",546,1181]}]}];
  var m = /[?&]gs=([abc0])/.exec(location.search), LOOK = m ? m[1] : 'c';
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var apple = /Apple/.test(navigator.vendor || '');
  var ALL = [];
  DATA.forEach(function (g) { g.s.forEach(function (s) { s.g = g.g; s.i = ALL.length; ALL.push(s); }); });

  function h(tag, cls, attrs, kids) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    for (var k in attrs || {}) { if (k === 'text') n.textContent = attrs[k]; else if (k === 'html') n.innerHTML = attrs[k]; else n.setAttribute(k, attrs[k]); }
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function route(s) { return 'gacha.thechillgallery.com/#/' + s.r; }
  function alt(s, k) { return s.t + ', ' + (k === 'd' ? 'desktop' : 'phone') + ' screen of the live game.'; }
  var ICON = {
    play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.8v10.4L13 8z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 3h2.4v10H4.5zM9.1 3h2.4v10H9.1z" fill="currentColor"/></svg>',
    prev: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    next: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    close: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 3.5 9 9m0-9-9 9" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>'
  };
  function btn(icon, label) { return h('button', 'gs-btn', { type: 'button', 'aria-label': label, html: ICON[icon] }); }

  /* one picture or clip */
  function media(s, k, lazy) {
    var a = s[k];
    if (!a) return null;
    if (a.length > 3) {
      var v = h('video', 'gs-m', { width: a[1], height: a[2], playsinline: '', preload: 'none', 'aria-label': alt(s, k) });
      if (lazy) v._poster = BASE + a[0]; else v.poster = BASE + a[0];  /* a poster loads even while its page is hidden */
      v.muted = true; v.loop = true; v.defaultMuted = true;
      v._src = BASE + ((!apple && v.canPlayType('video/webm; codecs="vp9"')) ? a[3] : a[4]);
      return v;
    }
    var im = h('img', 'gs-m', { width: a[1], height: a[2], decoding: 'async', alt: alt(s, k) });
    if (lazy) im.loading = 'lazy';
    im.src = BASE + a[0];
    return im;
  }
  function run(v) { if (!v || v.tagName !== 'VIDEO' || reduced) return; if (!v.src) v.src = v._src; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  function halt(v) { if (v && v.tagName === 'VIDEO' && !v.paused) v.pause(); }

  /* a frame that keeps its size; long screens scroll inside it and fade out at the bottom while there is more */
  function frame(kind) {
    var sc = h('div', 'gs-sc', { tabindex: '0', role: 'region' });
    var box = h('div', 'gs-f gs-f' + kind, {}, [sc]);
    function more() { box.classList.toggle('gs-more', sc.scrollHeight - sc.clientHeight - sc.scrollTop > 6); }
    sc.addEventListener('scroll', more, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(more).observe(sc);
    return {
      box: box, sc: sc, cur: null, more: more,
      set: function (s) {
        var n = media(s, kind), old = this.cur, self = this;
        this.cur = n;
        box.classList.toggle('gs-none', !n);
        sc.setAttribute('aria-label', n ? alt(s, kind) : '');
        sc.tabIndex = n && n.tagName === 'IMG' ? 0 : -1;
        if (!n) return;
        n.classList.add('gs-in');
        function swap() {
          if (self.cur !== n) { return; }
          sc.scrollTop = 0; more();
          requestAnimationFrame(function () { n.classList.remove('gs-in'); });
          [].slice.call(sc.children).forEach(function (o) { if (o !== n) { halt(o); setTimeout(function () { o.remove(); more(); }, 340); } });
        }
        [].slice.call(sc.children).forEach(function (o) { o.classList.add('gs-old'); });
        sc.appendChild(n);
        if (n.tagName === 'IMG' && !(n.complete && n.naturalWidth)) { n.addEventListener('load', swap, { once: true }); n.addEventListener('error', swap, { once: true }); }
        else swap();
        if (n.tagName === 'IMG') n.addEventListener('load', more);
      }
    };
  }

  /* desktop window with the phone in front of it */
  function viewer() {
    var D = frame('d'), P = frame('p'), addr = h('span', 'gs-addr');
    var win = h('div', 'gs-win', {}, [h('div', 'gs-bar', { 'aria-hidden': 'true' }, [h('i'), h('i'), h('i'), addr]), D.box]);
    var ph = h('div', 'gs-ph', {}, [P.box]);
    var el = h('div', 'gs-view', {}, [win, ph]);
    return {
      el: el, D: D, P: P,
      show: function (s) {
        el.classList.toggle('gs-only-p', !s.d);
        addr.textContent = route(s);
        D.set(s); P.set(s);
      },
      play: function () { run(D.cur); run(P.cur); },
      halt: function () { halt(D.cur); halt(P.cur); }
    };
  }
  function near(el, fn, margin) {
    if (!('IntersectionObserver' in window)) { fn(true); return; }
    new IntersectionObserver(function (es) { fn(es[es.length - 1].isIntersecting, es[es.length - 1]); }, { rootMargin: margin || '0px', threshold: [0, .25, .5] }).observe(el);
  }
  function head(title, lede) {
    return h('div', 'gs-head', {}, [h('h2', 'gu-h', { html: title }), h('p', 'gu-lede', { html: lede })]);
  }
  var NOTE = 'Captured from the live game, December 2026. Other players’ names are swapped out.';

  /* ───────── A: one window, every screen ───────── */
  function lookA(root) {
    var v = viewer(), at = -1, auto = !reduced, seen = false, ready = false, clock = 0, raf = 0, last = 0, byHand = false;
    var groups = [], cap = h('h3', 'gs-cap'), note = h('p', 'gs-note'), live = h('p', 'gs-sr', { 'aria-live': 'polite' }), count = h('span', 'gs-count');
    var toggle = btn('pause', 'Pause'), prev = btn('prev', 'Previous screen'), next = btn('next', 'Next screen');
    var sw = h('div', 'gs-sw', { role: 'group', 'aria-label': 'Screen size' });
    ['Phone', 'Desktop'].forEach(function (t, i) {
      var b = h('button', '', { type: 'button', text: t, 'aria-pressed': i ? 'false' : 'true' });
      b.addEventListener('click', function () { stop(); mode(i); });
      sw.appendChild(b);
    });
    function mode(i) { root.classList.toggle('gs-wide', !!i); [].slice.call(sw.children).forEach(function (b, j) { b.setAttribute('aria-pressed', String(i === j)); }); v.D.more(); v.P.more(); }
    var nav = h('nav', 'gs-nav', { 'aria-label': 'Screens of the game' });
    DATA.forEach(function (g) {
      var list = h('ul', 'gs-list'), hd = h('button', 'gs-g', { type: 'button', 'aria-expanded': 'false', html: '<span>' + g.g + '</span><em>' + g.s.length + '</em>' });
      var wrap = h('div', 'gs-fold', {}, [list]), sec = h('div', 'gs-sec', {}, [hd, wrap]);
      var items = g.s.map(function (s) {
        var b = h('button', 'gs-i', { type: 'button', text: s.t });
        b.addEventListener('click', function () { stop(); go(s.i, true); });
        list.appendChild(h('li', '', {}, [b])); s._b = b; return b;
      });
      hd.addEventListener('click', function () { stop(); go(g.s[0].i, true); });
      groups.push({ g: g.g, sec: sec, hd: hd, wrap: wrap, items: items, list: list });
      nav.appendChild(sec);
    });
    function go(i, hand) {
      i = (i + ALL.length) % ALL.length;
      if (i === at) return;
      var s = ALL[i], o = ALL[at]; at = i; clock = 0;
      if (o) { o._b.removeAttribute('aria-current'); o._b.style.removeProperty('--p'); }
      s._b.setAttribute('aria-current', 'true');
      groups.forEach(function (g) {
        var on = g.g === s.g;
        g.sec.classList.toggle('gs-on', on); g.hd.setAttribute('aria-expanded', String(on)); g.wrap.inert = !on;
        if (on && g.list.scrollWidth > g.list.clientWidth) g.list.scrollTo({ left: s._b.offsetLeft - 22, behavior: reduced ? 'auto' : 'smooth' });
        if (on && nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: g.hd.offsetLeft - 22, behavior: reduced ? 'auto' : 'smooth' });
      });
      cap.textContent = s.t; note.textContent = s.n; count.textContent = (i + 1) + ' / ' + ALL.length;
      if (hand) live.textContent = s.t + '. ' + s.n;
      if (ready) v.show(s); if (seen) v.play();
      /* the next one is ready before it is needed */
      var n = ALL[(i + 1) % ALL.length];
      fetchAhead(n);
      if (hand && (!o || o.g !== s.g)) DATA.forEach(function (g) { if (g.g === s.g) g.s.forEach(fetchAhead); });  /* a group someone opened is ready for the next click */
    }
    function fetchAhead(x) { if (seen) ['d', 'p'].forEach(function (k) { if (x[k]) { var im = new Image(); im.src = BASE + x[k][0]; } }); }
    /* how long a screen stays: a clip plays once through, a long page gets time to scroll */
    function dwell() {
      var c = v.P.cur || v.D.cur;
      if (c && c.tagName === 'VIDEO') return Math.max(4, Math.min(19, (c.duration || 9)));
      return Math.max(room(v.D), room(v.P)) > 20 ? 6.4 : 4.2;
    }
    function room(f) { return f.cur && f.cur.tagName === 'IMG' ? f.sc.scrollHeight - f.sc.clientHeight : 0; }
    function tick(t) {
      raf = 0;
      if (!auto || !seen) return;
      var dt = Math.min(.1, (t - (last || t)) / 1000); last = t; clock += dt;
      var d = dwell(), k = clock / d;
      ALL[at]._b.style.setProperty('--p', Math.min(1, k));
      var e = Math.max(0, Math.min(1, (clock - 1.2) / (d - 2.4))); e = e * e * (3 - 2 * e);
      [v.D, v.P].forEach(function (f) { var r = room(f); if (r > 20) f.sc.scrollTop = Math.min(r, f.sc.clientHeight * 1.1) * e; });
      if (k >= 1) go(at + 1);
      raf = requestAnimationFrame(tick);
    }
    function start() { auto = true; last = 0; toggle.innerHTML = ICON.pause; toggle.setAttribute('aria-label', 'Pause'); root.classList.add('gs-auto'); if (!raf) raf = requestAnimationFrame(tick); v.play(); }
    function stop() { auto = false; toggle.innerHTML = ICON.play; toggle.setAttribute('aria-label', 'Run through every screen'); root.classList.remove('gs-auto'); if (at >= 0) ALL[at]._b.style.removeProperty('--p'); }
    toggle.addEventListener('click', function () { if (auto) stop(); else { clock = 0; start(); } });
    prev.addEventListener('click', function () { stop(); go(at - 1, true); });
    next.addEventListener('click', function () { stop(); go(at + 1, true); });
    ['wheel', 'touchmove', 'pointerdown', 'keydown'].forEach(function (e) { v.el.addEventListener(e, function (ev) { if (e !== 'keydown' || ev.key !== 'Tab') if (auto) stop(); }, { passive: true }); });

    root.appendChild(h('div', 'gs-wrap', {}, [
      head('Every screen, <b>in one window.</b>', ALL.length + ' screens of the live game, on desktop and phone. It runs by itself; pick one to stop and look.'),
      h('div', 'gs-a', {}, [nav, h('div', 'gs-stage', {}, [sw, v.el,
        h('div', 'gs-foot', {}, [h('div', 'gs-say', {}, [cap, note, live]), h('div', 'gs-ctl', {}, [count, prev, toggle, next])])])]),
      h('p', 'gs-src', { text: NOTE })
    ]));
    if (!auto) stop(); else root.classList.add('gs-auto');
    go(2);
    /* pictures load when the block is about to be reached, so the other pages never fetch them */
    near(v.el, function (on) { if (on && !ready) { ready = true; v.show(ALL[at]); } }, '900px 0px');
    near(v.el, function (on, en) {
      var was = seen; seen = on && (!en || en.intersectionRatio >= .25 || en.intersectionRect.height > innerHeight * .4);
      if (seen && !was) { v.play(); last = 0; if (auto && !raf) raf = requestAnimationFrame(tick); }
      if (!seen && was) v.halt();
    });
  }

  /* ───────── the opened card, used by B and C ───────── */
  function sheet(root) {
    var v = viewer(), at = 0, set = ALL, cap = h('h3', 'gs-cap'), note = h('p', 'gs-note'), count = h('span', 'gs-count');
    var close = btn('close', 'Close'), prev = btn('prev', 'Previous screen'), next = btn('next', 'Next screen'), back = null;
    var d = h('dialog', 'gs-dlg', { 'aria-label': 'Screen, enlarged', tabindex: '-1' }, [h('div', 'gs-dlgin', {}, [v.el,
      h('div', 'gs-foot', {}, [h('div', 'gs-say', {}, [cap, note]), h('div', 'gs-ctl', {}, [count, prev, next, close])])])]);
    function show(i) { at = (i + set.length) % set.length; var s = set[at]; cap.textContent = s.t; note.textContent = s.n; count.textContent = (at + 1) + ' / ' + set.length; v.show(s); v.play(); d.scrollTop = 0; }
    prev.addEventListener('click', function () { show(at - 1); });
    next.addEventListener('click', function () { show(at + 1); });
    close.addEventListener('click', function () { d.close(); });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    document.addEventListener('keydown', function (e) { var by = d.open && ({ ArrowLeft: -1, ArrowRight: 1 })[e.key]; if (!by) return; e.preventDefault(); show(at + by); });  /* on the document: the next screen can hide the focused frame, and then the strip behind would take the key */
    d.addEventListener('close', function () { v.halt(); document.body.style.removeProperty('overflow'); if (back) back.focus({ preventScroll: true }); root._shut = false; });
    root.appendChild(d);
    return function (s, list, from) { set = list; back = from; root._shut = true; document.body.style.overflow = 'hidden'; d.showModal(); show(set.indexOf(s)); d.focus({ preventScroll: true }); d.scrollTop = 0; };
  }

  /* ───────── B: the binder ───────── */
  function lookB(root) {
    var open, grid = h('ul', 'gs-grid'), chips = h('div', 'gs-chips', { role: 'group', 'aria-label': 'Filter screens' }), cards = [], pick = 'All';
    [{ g: 'All', s: ALL }].concat(DATA).forEach(function (g) {
      var b = h('button', 'gs-chip', { type: 'button', 'aria-pressed': String(g.g === 'All'), html: g.g + ' <em>' + g.s.length + '</em>' });
      b.addEventListener('click', function () {
        pick = g.g;
        [].slice.call(chips.children).forEach(function (c) { c.setAttribute('aria-pressed', String(c === b)); });
        cards.forEach(function (c) { c.li.hidden = pick !== 'All' && c.s.g !== pick; });
        box.scrollTop = 0; more();
        if (chips.scrollWidth > chips.clientWidth) chips.scrollTo({ left: b.offsetLeft - 22, behavior: reduced ? 'auto' : 'smooth' });
      });
      chips.appendChild(b);
    });
    ALL.forEach(function (s) {
      var im = h('img', '', { loading: 'lazy', decoding: 'async', alt: '', width: s.p[1], height: s.p[2], src: BASE + s.p[0] });
      var b = h('button', 'gs-card', { type: 'button', 'aria-label': 'Open ' + s.t }, [
        h('span', 'gs-ct', {}, [h('b', '', { text: s.t })]), h('span', 'gs-ci', {}, [im]),
        h('span', 'gs-cb', {}, [h('i', '', { text: s.g }), h('i', '', { text: (s.p.length > 3 ? 'Video' : (s.d ? 'Desktop + phone' : 'Phone')) })])]);
      b.addEventListener('click', function () { open(s, pick === 'All' ? ALL : ALL.filter(function (x) { return x.g === pick; }), b); });
      var li = h('li', '', {}, [b]); cards.push({ s: s, li: li }); grid.appendChild(li);
    });
    var box = h('div', 'gs-binder', { tabindex: '0', role: 'region', 'aria-label': 'All screens' }, [grid]), shell = h('div', 'gs-shell gs-more', {}, [box]);
    function more() { shell.classList.toggle('gs-more', box.scrollHeight - box.clientHeight - box.scrollTop > 6); }
    box.addEventListener('scroll', more, { passive: true });
    if (window.ResizeObserver) new ResizeObserver(more).observe(box);
    root.appendChild(h('div', 'gs-wrap', {}, [head('Every screen, <b>kept like a collection.</b>', ALL.length + ' screens of the live game, laid out the way the game lays out its cards. Filter them, then open one to see it on desktop and phone.'), chips, shell, h('p', 'gs-src', { text: NOTE })]));
    open = sheet(root);
  }

  /* ───────── C: one long strip ───────── */
  function lookC(root) {
    var pickC = ['film', 'pack', 'signin', 'home', 'refills', 'reveal', 'vault', 'card', 'forge', 'battle', 'arena', 'report', 'bounty', 'leaderboard', 'skills', 'pulse'];
    var WIDE = { film: 1, signin: 1, vault: 1, battle: 1, report: 1, leaderboard: 1, skills: 1 };
    var small = matchMedia('(max-width: 899px)'), coarse = matchMedia('(pointer: coarse)'), free = false;
    var list = pickC.map(function (id) { return ALL.filter(function (s) { return s.id === id; })[0]; });
    var track = h('div', 'gs-track'), bar = h('i'), open;
    track.appendChild(h('div', 'gs-first', {}, [h('h2', 'gu-h', { html: 'From the first tap <b>to the top of the board.</b>' }), h('p', 'gu-lede', { text: 'One player’s way through the live game, in the order the screens appear. Open one to step through all ' + ALL.length + '.' }), h('p', 'gs-src', { text: NOTE })]));
    var figs = list.map(function (s) {
      var b = h('button', 'gs-shot', { type: 'button', 'aria-label': 'Open ' + s.t });
      b.addEventListener('click', function () { open(s, ALL, b); });
      var f = h('figure', 'gs-fig', {}, [b, h('figcaption', '', {}, [h('b', '', { text: s.t }), h('span', '', { text: s.n })])]);
      track.appendChild(f); return { s: s, b: b, f: f, k: '' };
    });
    /* a small screen gets the phone version of every step, also when a window is made small later */
    function dress() {
      figs.forEach(function (o) {
        var k = WIDE[o.s.id] && !small.matches ? 'd' : 'p', s = o.s; if (o.k === k) return; o.k = k;
        var md = media(s, k, true), long = md.tagName === 'IMG' && s[k][2] / s[k][1] > (k === 'd' ? .63 : 2.18);  /* goes on below its frame: fade it, the rest is in the opened screen */
        o.b.className = 'gs-shot gs-s' + k + (long ? ' gs-long' : ''); o.f.className = 'gs-fig gs-fig' + k; o.b.textContent = ''; o.b.appendChild(md);
        if (md.tagName === 'VIDEO') { near(md, function (on) { if (on) md.poster = md._poster; }, '900px'); near(md, function (on) { if (on) run(md); else halt(md); }, '0px 200px'); }
      });
      free = reduced || small.matches || coarse.matches; root.classList.toggle('gs-free', free);
    }
    var view = h('div', 'gs-pin', {}, [track, h('div', 'gs-rail', { 'aria-hidden': 'true' }, [bar])]);
    var tall = h('div', 'gs-tall', {}, [view]);
    root.appendChild(tall); open = sheet(root);
    var span = 0, raf = 0;
    track.addEventListener('scroll', function () { if (free) bar.style.transform = 'scaleX(' + (track.scrollLeft / Math.max(1, track.scrollWidth - track.clientWidth)) + ')'; }, { passive: true });
    function size() { if (free) { tall.style.height = track.style.transform = ''; return; } span = Math.max(0, track.scrollWidth - innerWidth); tall.style.height = Math.round(innerHeight + span * .72) + 'px'; paint(); }
    function paint() { raf = 0; if (free) return; var r = tall.getBoundingClientRect(), k = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight))); track.style.transform = 'translate3d(' + (-k * span) + 'px,0,0)'; bar.style.transform = 'scaleX(' + k + ')'; }
    addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(paint); }, { passive: true });
    addEventListener('resize', size);
    if (window.ResizeObserver) new ResizeObserver(size).observe(track);
    /* keyboard focus brings its own shot into view */
    track.addEventListener('focusin', function (e) { var f = e.target.closest('.gs-fig'); if (free || !f || root._shut || !e.target.matches(':focus-visible')) return;  /* focus coming back from a closed screen moves nothing */ var r = f.getBoundingClientRect(); if (r.left >= 0 && r.right <= innerWidth && Math.abs(view.getBoundingClientRect().top) < 2) return; var want = Math.max(0, Math.min(1, (f.offsetLeft - innerWidth * .3) / Math.max(1, span))); view.scrollLeft = 0; scrollTo({ top: scrollY + tall.getBoundingClientRect().top + want * (tall.offsetHeight - innerHeight), behavior: 'instant' }); });
    [small, coarse].forEach(function (q) { if (q.addEventListener) q.addEventListener('change', function () { dress(); track.scrollLeft = 0; size(); }); });
    dress(); size();
  }

  function build(el) {
    if (el._gs || LOOK === '0') return;
    if (el.closest('x-dc')) return;  /* the page runtime copies its template from here: built now, everything below would be on the page twice */
    el._gs = 1; el.classList.add('gs', 'gs-' + LOOK);
    ({ a: lookA, b: lookB, c: lookC })[LOOK](el);
  }
  if (!window.customElements) return;
  customElements.define('gacha-screens', class extends HTMLElement { connectedCallback() { build(this); } });
})();
